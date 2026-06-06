<?php
declare(strict_types=1);

namespace Sereno\Tests;

use PHPUnit\Framework\TestCase;

require_once __DIR__ . '/Harness.php';

final class AuthTest extends TestCase
{
    private Harness $h;

    protected function setUp(): void
    {
        $this->h = new Harness();
    }

    public function testRegisterReturnsTokenAndUser(): void
    {
        [$status, $body] = $this->h->router->dispatch('POST', 'register',
            ['email' => 'a@b.com', 'name' => 'Asha', 'password' => 'password123'], null);

        $this->assertSame(201, $status);
        $this->assertArrayHasKey('token', $body);
        $this->assertSame('a@b.com', $body['user']['email']);
        $this->assertSame('Asha', $body['user']['name']);
    }

    public function testPasswordIsHashedNotStored(): void
    {
        $this->h->tokenFor('h@b.com');
        $user = $this->h->repo->findUserByEmail('h@b.com');
        $this->assertNotSame('password123', $user['password_hash']);
        $this->assertTrue(password_verify('password123', $user['password_hash']));
    }

    public function testDuplicateEmailRejected(): void
    {
        $this->h->tokenFor('dup@b.com');
        [$status, $body] = $this->h->router->dispatch('POST', 'register',
            ['email' => 'dup@b.com', 'name' => 'X', 'password' => 'password123'], null);

        $this->assertSame(409, $status);
        $this->assertArrayHasKey('error', $body);
    }

    public function testLoginWithWrongPasswordIsGenericError(): void
    {
        $this->h->tokenFor('login@b.com');
        [$status, $body] = $this->h->router->dispatch('POST', 'login',
            ['email' => 'login@b.com', 'password' => 'wrongpassword'], null);

        $this->assertSame(409, $status);
        // Must not reveal whether the email exists.
        $this->assertSame('Email or password is incorrect.', $body['error']);
    }

    public function testLoginUnknownEmailGivesSameError(): void
    {
        [$status, $body] = $this->h->router->dispatch('POST', 'login',
            ['email' => 'nobody@b.com', 'password' => 'whatever12'], null);

        $this->assertSame(409, $status);
        $this->assertSame('Email or password is incorrect.', $body['error']);
    }

    public function testShortPasswordRejected(): void
    {
        [$status] = $this->h->router->dispatch('POST', 'register',
            ['email' => 'x@b.com', 'name' => 'X', 'password' => 'short'], null);
        $this->assertSame(422, $status);
    }

    public function testInvalidEmailRejected(): void
    {
        [$status] = $this->h->router->dispatch('POST', 'register',
            ['email' => 'not-an-email', 'name' => 'X', 'password' => 'password123'], null);
        $this->assertSame(422, $status);
    }

    public function testProtectedRouteRequiresToken(): void
    {
        [$status, $body] = $this->h->router->dispatch('GET', 'bootstrap', [], null);
        $this->assertSame(401, $status);
        $this->assertArrayHasKey('error', $body);
    }

    public function testInvalidTokenRejected(): void
    {
        [$status] = $this->h->router->dispatch('GET', 'bootstrap', [], 'deadbeef-not-real');
        $this->assertSame(401, $status);
    }

    public function testLogoutInvalidatesToken(): void
    {
        $tok = $this->h->tokenFor('out@b.com');
        $this->h->router->dispatch('POST', 'logout', [], $tok);
        [$status] = $this->h->router->dispatch('GET', 'bootstrap', [], $tok);
        $this->assertSame(401, $status);
    }
}
