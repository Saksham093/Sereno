<?php
declare(strict_types=1);

namespace Sereno;

use PDO;
use PDOException;
use RuntimeException;

/**
 * Thin PDO/SQLite wrapper.
 *
 * - WAL mode + foreign keys ON for safe concurrent reads on shared hosting.
 * - Schema is created idempotently via migrate(); safe to call on every boot.
 * - All callers use prepared statements (see Repository) — never string SQL.
 */
final class Database
{
    private PDO $pdo;

    public function __construct(string $path)
    {
        try {
            $dsn = $path === ':memory:' ? 'sqlite::memory:' : 'sqlite:' . $path;
            $this->pdo = new PDO($dsn, null, null, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
        } catch (PDOException $e) {
            throw new RuntimeException('Database connection failed', 0, $e);
        }

        $this->pdo->exec('PRAGMA foreign_keys = ON');
        if ($path !== ':memory:') {
            $this->pdo->exec('PRAGMA journal_mode = WAL');
            $this->pdo->exec('PRAGMA busy_timeout = 5000');
        }
        $this->migrate();
    }

    public function pdo(): PDO
    {
        return $this->pdo;
    }

    /** Create tables if absent. Idempotent. */
    public function migrate(): void
    {
        $this->pdo->exec(<<<'SQL'
            CREATE TABLE IF NOT EXISTS users (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                email         TEXT    NOT NULL UNIQUE,
                name          TEXT    NOT NULL,
                password_hash TEXT    NOT NULL,
                profile_json  TEXT    NOT NULL DEFAULT '{}',
                created_at    INTEGER NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token      TEXT    PRIMARY KEY,
                user_id    INTEGER NOT NULL,
                created_at INTEGER NOT NULL,
                expires_at INTEGER NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS moods (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id      INTEGER NOT NULL,
                score        INTEGER NOT NULL CHECK (score BETWEEN 1 AND 5),
                label        TEXT    NOT NULL DEFAULT '',
                triggers_json TEXT   NOT NULL DEFAULT '[]',
                note         TEXT    NOT NULL DEFAULT '',
                created_at   INTEGER NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS journal (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id    INTEGER NOT NULL,
                prompt     TEXT    NOT NULL DEFAULT '',
                text       TEXT    NOT NULL,
                created_at INTEGER NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS chats (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id    INTEGER NOT NULL,
                role       TEXT    NOT NULL CHECK (role IN ('user','assistant')),
                content    TEXT    NOT NULL,
                created_at INTEGER NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS contacts (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id    INTEGER NOT NULL,
                name       TEXT    NOT NULL,
                phone      TEXT    NOT NULL,
                created_at INTEGER NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS idx_moods_user   ON moods(user_id, created_at DESC);
            CREATE INDEX IF NOT EXISTS idx_journal_user ON journal(user_id, created_at DESC);
            CREATE INDEX IF NOT EXISTS idx_chats_user   ON chats(user_id, created_at ASC);
            CREATE INDEX IF NOT EXISTS idx_sessions_exp ON sessions(expires_at);
        SQL);
    }
}
