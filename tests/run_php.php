<?php
declare(strict_types=1);

/**
 * Zero-dependency test runner.
 *
 * Lets the PHPUnit-style tests in tests/php/ run without PHPUnit installed,
 * by providing a tiny compatible TestCase with the assertions used. On a
 * machine with real PHPUnit, run `composer test` instead — the same test
 * files work unchanged.
 */

namespace PHPUnit\Framework;

class AssertionFailedError extends \Exception
{
}

abstract class TestCase
{
    public static int $passed = 0;
    public static int $failed = 0;
    public static array $fails = [];

    protected function setUp(): void
    {
    }

    public function run(): void
    {
        $methods = array_filter(get_class_methods($this), fn ($m) => str_starts_with($m, 'test'));
        foreach ($methods as $m) {
            $this->setUp();
            try {
                $this->$m();
                self::$passed++;
            } catch (\Throwable $e) {
                self::$failed++;
                self::$fails[] = static::class . "::$m — " . $e->getMessage();
            }
        }
    }

    public function assertSame($e, $a, $msg = ''): void
    {
        if ($e !== $a) {
            throw new AssertionFailedError(($msg ?: '') . ' expected ' . json_encode($e) . ' got ' . json_encode($a));
        }
    }

    public function assertTrue($c, $msg = ''): void
    {
        if ($c !== true) {
            throw new AssertionFailedError($msg ?: 'expected true');
        }
    }

    public function assertFalse($c, $msg = ''): void
    {
        if ($c !== false) {
            throw new AssertionFailedError($msg ?: 'expected false');
        }
    }

    public function assertCount($n, $a, $msg = ''): void
    {
        if (count($a) !== $n) {
            throw new AssertionFailedError(($msg ?: '') . " expected count $n got " . count($a));
        }
    }

    public function assertNotEmpty($a, $msg = ''): void
    {
        if (empty($a)) {
            throw new AssertionFailedError($msg ?: 'expected non-empty');
        }
    }

    public function assertNotSame($e, $a, $msg = ''): void
    {
        if ($e === $a) {
            throw new AssertionFailedError($msg ?: 'expected different values');
        }
    }

    public function assertArrayHasKey($k, $a, $msg = ''): void
    {
        if (!array_key_exists($k, $a)) {
            throw new AssertionFailedError(($msg ?: '') . " missing key $k");
        }
    }

    public function assertStringContainsString($n, $h, $msg = ''): void
    {
        if (!str_contains($h, $n)) {
            throw new AssertionFailedError(($msg ?: '') . " '$n' not found in string");
        }
    }
}

namespace Sereno\Tests\Runner;

use PHPUnit\Framework\TestCase;

require __DIR__ . '/php/AuthTest.php';
require __DIR__ . '/php/ApiTest.php';

(new \Sereno\Tests\AuthTest())->run();
(new \Sereno\Tests\ApiTest())->run();

echo "\nPASSED: " . TestCase::$passed . "  FAILED: " . TestCase::$failed . "\n";
foreach (TestCase::$fails as $f) {
    echo "  x $f\n";
}
exit(TestCase::$failed > 0 ? 1 : 0);
