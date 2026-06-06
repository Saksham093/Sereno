<?php
declare(strict_types=1);

namespace Sereno;

use RuntimeException;

/**
 * Authentication. Passwords are hashed with PASSWORD_DEFAULT (bcrypt/argon).
 * A failed login returns the same generic error whether the email exists or
 * not, to avoid user enumeration.
 */
final class Auth
{
    public function __construct(private Repository $repo)
    {
    }

    public function register(string $email, string $name, string $password): array
    {
        if ($this->repo->findUserByEmail($email) !== null) {
            throw new RuntimeException('An account with this email already exists.');
        }
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $userId = $this->repo->createUser($email, $name, $hash);
        $token = $this->repo->createSession($userId);
        return ['token' => $token, 'user' => $this->publicUser($this->repo->findUserById($userId))];
    }

    public function login(string $email, string $password): array
    {
        $user = $this->repo->findUserByEmail($email);
        // Always run a hash check to keep timing roughly constant.
        $hash = $user['password_hash'] ?? '$2y$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva';
        if (!password_verify($password, $hash) || $user === null) {
            throw new RuntimeException('Email or password is incorrect.');
        }
        $token = $this->repo->createSession((int) $user['id']);
        return ['token' => $token, 'user' => $this->publicUser($user)];
    }

    /** Resolve a bearer token to a user id, or null. */
    public function authenticate(?string $token): ?int
    {
        if ($token === null || $token === '') {
            return null;
        }
        return $this->repo->userIdForToken($token);
    }

    public function logout(string $token): void
    {
        $this->repo->deleteSession($token);
    }

    public function publicUser(array $user): array
    {
        $profile = json_decode($user['profile_json'] ?? '{}', true) ?: [];
        return [
            'id' => (int) $user['id'],
            'email' => $user['email'],
            'name' => $user['name'],
            'profile' => $profile,
        ];
    }
}
