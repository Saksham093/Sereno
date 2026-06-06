<?php
declare(strict_types=1);

namespace Sereno\Tests;

use Sereno\Database;
use Sereno\Repository;
use Sereno\Auth;
use Sereno\AiClient;
use Sereno\Router;

require_once __DIR__ . '/../../api/src/Database.php';
require_once __DIR__ . '/../../api/src/Validator.php';
require_once __DIR__ . '/../../api/src/Repository.php';
require_once __DIR__ . '/../../api/src/Auth.php';
require_once __DIR__ . '/../../api/src/AiClient.php';
require_once __DIR__ . '/../../api/src/Router.php';

/** Build a fresh in-memory stack for each test. AiClient has no key, so chat
 *  uses the deterministic local fallback — tests never hit the network. */
final class Harness
{
    public Repository $repo;
    public Auth $auth;
    public AiClient $ai;
    public Router $router;

    public function __construct()
    {
        $db = new Database(':memory:');
        $this->repo = new Repository($db->pdo());
        $this->auth = new Auth($this->repo);
        $this->ai = new AiClient(null);
        $this->router = new Router($this->repo, $this->auth, $this->ai);
    }

    /** Register a user and return their bearer token. */
    public function tokenFor(string $email = 'student@test.com', string $name = 'Asha'): string
    {
        $res = $this->router->dispatch('POST', 'register',
            ['email' => $email, 'name' => $name, 'password' => 'password123'], null);
        return $res[1]['token'];
    }
}
