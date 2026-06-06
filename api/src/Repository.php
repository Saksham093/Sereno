<?php
declare(strict_types=1);

namespace Sereno;

use PDO;

/**
 * Data access. Every query is parameterised; user-scoped reads/writes always
 * filter by user_id so one account can never touch another's rows.
 */
final class Repository
{
    public function __construct(private PDO $pdo)
    {
    }

    private function now(): int
    {
        return time();
    }

    /* ---------------- users / auth ---------------- */

    public function findUserByEmail(string $email): ?array
    {
        $st = $this->pdo->prepare('SELECT * FROM users WHERE email = ?');
        $st->execute([$email]);
        $row = $st->fetch();
        return $row ?: null;
    }

    public function findUserById(int $id): ?array
    {
        $st = $this->pdo->prepare('SELECT * FROM users WHERE id = ?');
        $st->execute([$id]);
        $row = $st->fetch();
        return $row ?: null;
    }

    public function createUser(string $email, string $name, string $passwordHash): int
    {
        $st = $this->pdo->prepare(
            'INSERT INTO users (email, name, password_hash, profile_json, created_at)
             VALUES (?, ?, ?, ?, ?)'
        );
        $st->execute([$email, $name, $passwordHash, '{}', $this->now()]);
        return (int) $this->pdo->lastInsertId();
    }

    public function saveProfile(int $userId, array $profile): void
    {
        $st = $this->pdo->prepare('UPDATE users SET profile_json = ?, name = ? WHERE id = ?');
        $name = isset($profile['name']) && is_string($profile['name']) && $profile['name'] !== ''
            ? $profile['name'] : 'Friend';
        $st->execute([json_encode($profile, JSON_UNESCAPED_UNICODE), $name, $userId]);
    }

    /* ---------------- sessions ---------------- */

    public function createSession(int $userId, int $ttlSeconds = 2592000): string
    {
        $token = bin2hex(random_bytes(32));
        $st = $this->pdo->prepare(
            'INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)'
        );
        $now = $this->now();
        $st->execute([$token, $userId, $now, $now + $ttlSeconds]);
        return $token;
    }

    public function userIdForToken(string $token): ?int
    {
        $st = $this->pdo->prepare(
            'SELECT user_id FROM sessions WHERE token = ? AND expires_at > ?'
        );
        $st->execute([$token, $this->now()]);
        $row = $st->fetch();
        return $row ? (int) $row['user_id'] : null;
    }

    public function deleteSession(string $token): void
    {
        $st = $this->pdo->prepare('DELETE FROM sessions WHERE token = ?');
        $st->execute([$token]);
    }

    public function purgeExpiredSessions(): void
    {
        $st = $this->pdo->prepare('DELETE FROM sessions WHERE expires_at <= ?');
        $st->execute([$this->now()]);
    }

    /* ---------------- moods ---------------- */

    public function addMood(int $userId, int $score, string $label, array $triggers, string $note): array
    {
        $st = $this->pdo->prepare(
            'INSERT INTO moods (user_id, score, label, triggers_json, note, created_at)
             VALUES (?, ?, ?, ?, ?, ?)'
        );
        $ts = $this->now();
        $st->execute([$userId, $score, $label, json_encode(array_values($triggers)), $note, $ts]);
        return [
            'id' => (int) $this->pdo->lastInsertId(),
            'score' => $score, 'label' => $label,
            'triggers' => array_values($triggers), 'note' => $note, 'ts' => $ts * 1000,
        ];
    }

    public function listMoods(int $userId, int $limit = 365): array
    {
        $st = $this->pdo->prepare(
            'SELECT * FROM moods WHERE user_id = ? ORDER BY created_at DESC LIMIT ?'
        );
        $st->bindValue(1, $userId, PDO::PARAM_INT);
        $st->bindValue(2, $limit, PDO::PARAM_INT);
        $st->execute();
        return array_map([$this, 'hydrateMood'], $st->fetchAll());
    }

    private function hydrateMood(array $r): array
    {
        return [
            'id' => (int) $r['id'],
            'score' => (int) $r['score'],
            'label' => $r['label'],
            'triggers' => json_decode($r['triggers_json'], true) ?: [],
            'note' => $r['note'],
            'ts' => (int) $r['created_at'] * 1000,
        ];
    }

    /* ---------------- journal ---------------- */

    public function addJournal(int $userId, string $prompt, string $text): array
    {
        $st = $this->pdo->prepare(
            'INSERT INTO journal (user_id, prompt, text, created_at) VALUES (?, ?, ?, ?)'
        );
        $ts = $this->now();
        $st->execute([$userId, $prompt, $text, $ts]);
        return ['id' => (int) $this->pdo->lastInsertId(), 'prompt' => $prompt, 'text' => $text, 'ts' => $ts * 1000];
    }

    public function listJournal(int $userId, int $limit = 500): array
    {
        $st = $this->pdo->prepare(
            'SELECT * FROM journal WHERE user_id = ? ORDER BY created_at DESC LIMIT ?'
        );
        $st->bindValue(1, $userId, PDO::PARAM_INT);
        $st->bindValue(2, $limit, PDO::PARAM_INT);
        $st->execute();
        return array_map(fn($r) => [
            'id' => (int) $r['id'], 'prompt' => $r['prompt'],
            'text' => $r['text'], 'ts' => (int) $r['created_at'] * 1000,
        ], $st->fetchAll());
    }

    public function deleteJournal(int $userId, int $id): bool
    {
        $st = $this->pdo->prepare('DELETE FROM journal WHERE id = ? AND user_id = ?');
        $st->execute([$id, $userId]);
        return $st->rowCount() > 0;
    }

    /* ---------------- chats ---------------- */

    public function addChat(int $userId, string $role, string $content): array
    {
        $st = $this->pdo->prepare(
            'INSERT INTO chats (user_id, role, content, created_at) VALUES (?, ?, ?, ?)'
        );
        $ts = $this->now();
        $st->execute([$userId, $role, $content, $ts]);
        return ['id' => (int) $this->pdo->lastInsertId(), 'role' => $role, 'content' => $content, 'ts' => $ts * 1000];
    }

    public function listChats(int $userId, int $limit = 100): array
    {
        $st = $this->pdo->prepare(
            'SELECT * FROM chats WHERE user_id = ? ORDER BY created_at ASC LIMIT ?'
        );
        $st->bindValue(1, $userId, PDO::PARAM_INT);
        $st->bindValue(2, $limit, PDO::PARAM_INT);
        $st->execute();
        return array_map(fn($r) => [
            'id' => (int) $r['id'], 'role' => $r['role'],
            'content' => $r['content'], 'ts' => (int) $r['created_at'] * 1000,
        ], $st->fetchAll());
    }

    public function clearChats(int $userId): void
    {
        $st = $this->pdo->prepare('DELETE FROM chats WHERE user_id = ?');
        $st->execute([$userId]);
    }

    /** Recent chat turns oldest-first, for building AI context. */
    public function recentChatContext(int $userId, int $limit = 8): array
    {
        $st = $this->pdo->prepare(
            'SELECT role, content FROM chats WHERE user_id = ? ORDER BY created_at DESC LIMIT ?'
        );
        $st->bindValue(1, $userId, PDO::PARAM_INT);
        $st->bindValue(2, $limit, PDO::PARAM_INT);
        $st->execute();
        return array_reverse($st->fetchAll());
    }

    /* ---------------- contacts ---------------- */

    public function addContact(int $userId, string $name, string $phone): array
    {
        $st = $this->pdo->prepare(
            'INSERT INTO contacts (user_id, name, phone, created_at) VALUES (?, ?, ?, ?)'
        );
        $st->execute([$userId, $name, $phone, $this->now()]);
        return ['id' => (int) $this->pdo->lastInsertId(), 'name' => $name, 'phone' => $phone];
    }

    public function listContacts(int $userId): array
    {
        $st = $this->pdo->prepare('SELECT id, name, phone FROM contacts WHERE user_id = ? ORDER BY id');
        $st->execute([$userId]);
        return array_map(fn($r) => ['id' => (int) $r['id'], 'name' => $r['name'], 'phone' => $r['phone']], $st->fetchAll());
    }

    public function deleteContact(int $userId, int $id): bool
    {
        $st = $this->pdo->prepare('DELETE FROM contacts WHERE id = ? AND user_id = ?');
        $st->execute([$id, $userId]);
        return $st->rowCount() > 0;
    }
}
