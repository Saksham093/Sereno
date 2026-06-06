<?php
declare(strict_types=1);

/**
 * Sereno API front controller.
 * Single entry point: /api/index.php?action=<name>
 *
 * Deploy on Hostinger: place this whole /api folder under public_html,
 * set the SERENO_DB_PATH and ANTHROPIC_API_KEY env vars (or edit the
 * config block below), and ensure the data/ dir is writable + non-public.
 */

namespace Sereno;

require __DIR__ . '/src/Database.php';
require __DIR__ . '/src/Validator.php';
require __DIR__ . '/src/Repository.php';
require __DIR__ . '/src/Auth.php';
require __DIR__ . '/src/AiClient.php';
require __DIR__ . '/src/Router.php';

/* ----------------------------- config ----------------------------- */
$dbPath = getenv('SERENO_DB_PATH') ?: __DIR__ . '/data/sereno.sqlite';
$apiKey = getenv('ANTHROPIC_API_KEY') ?: null;

$dataDir = dirname($dbPath);
if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0750, true);
}

/* ----------------------------- headers ----------------------------- */
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');

// CORS: same-origin only by default. Set SERENO_ALLOW_ORIGIN to open up.
$allowOrigin = getenv('SERENO_ALLOW_ORIGIN') ?: '';
if ($allowOrigin !== '') {
    header('Access-Control-Allow-Origin: ' . $allowOrigin);
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
}
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/* ------------------------- naive rate limit ------------------------ */
/* Per-IP token bucket in a temp file — enough to blunt brute-force on
   shared hosting without extra infrastructure. */
function rate_limit(string $bucket, int $max, int $windowSec): bool
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'cli';
    $file = sys_get_temp_dir() . '/sereno_rl_' . md5($bucket . $ip);
    $now = time();
    $hits = [];
    if (is_file($file)) {
        $hits = json_decode((string) @file_get_contents($file), true) ?: [];
    }
    $hits = array_filter($hits, fn($t) => $t > $now - $windowSec);
    if (count($hits) >= $max) {
        return false;
    }
    $hits[] = $now;
    @file_put_contents($file, json_encode(array_values($hits)), LOCK_EX);
    return true;
}

/* ----------------------------- request ----------------------------- */
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string) ($_GET['action'] ?? '');

$raw = file_get_contents('php://input') ?: '';
$input = $method === 'GET' ? $_GET : (json_decode($raw, true) ?: []);
if (!is_array($input)) {
    $input = [];
}

// Bearer token from Authorization header.
// Read from multiple sources because getallheaders() and the various
// $_SERVER keys are unreliable across PHP's built-in server, Apache, and
// Hostinger's CGI/FPM setups.
$token = null;
$authHeader = '';

if (function_exists('getallheaders')) {
    foreach (getallheaders() as $k => $v) {
        if (strtolower($k) === 'authorization') {
            $authHeader = $v;
            break;
        }
    }
}
if ($authHeader === '') {
    foreach (['HTTP_AUTHORIZATION', 'REDIRECT_HTTP_AUTHORIZATION'] as $key) {
        if (!empty($_SERVER[$key])) {
            $authHeader = $_SERVER[$key];
            break;
        }
    }
}
// Last resort: explicit token in the request body / query (?token= or {"token":..}).
if ($authHeader === '' && !empty($input['token']) && is_string($input['token'])) {
    $token = $input['token'];
}
if ($authHeader !== '' && preg_match('/Bearer\s+(\S+)/i', $authHeader, $m)) {
    $token = $m[1];
}

// Tighter limit on auth endpoints.
$isAuth = in_array($action, ['login', 'register'], true);
if (!rate_limit($isAuth ? 'auth' : 'api', $isAuth ? 10 : 120, 60)) {
    http_response_code(429);
    echo json_encode(['error' => 'Too many requests. Please wait a moment.']);
    exit;
}

/* ----------------------------- dispatch ----------------------------- */
try {
    $db = new Database($dbPath);
    $repo = new Repository($db->pdo());
    $repo->purgeExpiredSessions();
    $auth = new Auth($repo);
    $ai = new AiClient($apiKey);
    $router = new Router($repo, $auth, $ai);

    [$status, $payload] = $router->dispatch($method, $action, $input, $token);
} catch (\Throwable $e) {
    $status = 500;
    $payload = ['error' => 'Service unavailable.'];
}

http_response_code($status);
echo json_encode($payload, JSON_UNESCAPED_UNICODE);
