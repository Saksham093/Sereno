<?php
declare(strict_types=1);

namespace Sereno;

use InvalidArgumentException;
use RuntimeException;
use Throwable;

/**
 * Tiny JSON router. Dispatches on (method, action) and returns an array
 * [statusCode, payload]. Keeping dispatch pure (no echo/header here) makes it
 * straightforward to unit-test without HTTP.
 */
final class Router
{
    public function __construct(
        private Repository $repo,
        private Auth $auth,
        private AiClient $ai
    ) {
    }

    /**
     * @param array $input  decoded JSON body (or query for GET)
     * @return array{0:int,1:array}
     */
    public function dispatch(string $method, string $action, array $input, ?string $token): array
    {
        try {
            // Public routes
            if ($method === 'POST' && $action === 'register') {
                return [201, $this->register($input)];
            }
            if ($method === 'POST' && $action === 'login') {
                return [200, $this->login($input)];
            }
            if ($action === 'health') {
                return [200, ['ok' => true]];
            }

            // Everything else needs a valid session
            $userId = $this->auth->authenticate($token);
            if ($userId === null) {
                return [401, ['error' => 'Please sign in to continue.']];
            }

            return match (true) {
                $method === 'POST' && $action === 'logout'        => [200, $this->logout($token)],
                $method === 'GET'  && $action === 'bootstrap'      => [200, $this->bootstrap($userId)],
                $method === 'POST' && $action === 'profile'        => [200, $this->saveProfile($userId, $input)],
                $method === 'POST' && $action === 'mood'           => [201, $this->addMood($userId, $input)],
                $method === 'POST' && $action === 'journal'        => [201, $this->addJournal($userId, $input)],
                $method === 'POST' && $action === 'journal.delete' => [200, $this->deleteJournal($userId, $input)],
                $method === 'POST' && $action === 'chat'           => [200, $this->chat($userId, $input)],
                $method === 'POST' && $action === 'chat.clear'     => [200, $this->clearChat($userId)],
                $method === 'POST' && $action === 'contact'        => [201, $this->addContact($userId, $input)],
                $method === 'POST' && $action === 'contact.delete' => [200, $this->deleteContact($userId, $input)],
                default => [404, ['error' => 'Unknown action.']],
            };
        } catch (InvalidArgumentException $e) {
            return [422, ['error' => $e->getMessage()]];
        } catch (RuntimeException $e) {
            return [409, ['error' => $e->getMessage()]];
        } catch (Throwable $e) {
            return [500, ['error' => 'Something went wrong on our end.']];
        }
    }

    /* ---------------- handlers ---------------- */

    private function register(array $in): array
    {
        $email = Validator::email($in['email'] ?? null);
        $name = Validator::name($in['name'] ?? null);
        $pass = Validator::password($in['password'] ?? null);
        return $this->auth->register($email, $name, $pass);
    }

    private function login(array $in): array
    {
        $email = Validator::email($in['email'] ?? null);
        $pass = Validator::password($in['password'] ?? null);
        return $this->auth->login($email, $pass);
    }

    private function logout(string $token): array
    {
        $this->auth->logout($token);
        return ['ok' => true];
    }

    private function bootstrap(int $userId): array
    {
        $user = $this->repo->findUserById($userId);
        return [
            'user' => $this->auth->publicUser($user),
            'moods' => $this->repo->listMoods($userId),
            'journal' => $this->repo->listJournal($userId),
            'chats' => $this->repo->listChats($userId),
            'contacts' => $this->repo->listContacts($userId),
        ];
    }

    private function saveProfile(int $userId, array $in): array
    {
        $profile = is_array($in['profile'] ?? null) ? $in['profile'] : [];
        // Cap profile size defensively.
        if (strlen(json_encode($profile)) > 10000) {
            throw new InvalidArgumentException('Profile is too large.');
        }
        $this->repo->saveProfile($userId, $profile);
        return ['ok' => true];
    }

    private function addMood(int $userId, array $in): array
    {
        $score = Validator::score($in['score'] ?? null);
        $label = Validator::text($in['label'] ?? '', 40, true);
        $triggers = Validator::tags($in['triggers'] ?? []);
        $note = Validator::text($in['note'] ?? '', 1000, true);
        return ['mood' => $this->repo->addMood($userId, $score, $label, $triggers, $note)];
    }

    private function addJournal(int $userId, array $in): array
    {
        $prompt = Validator::text($in['prompt'] ?? '', 300, true);
        $text = Validator::text($in['text'] ?? null, 10000);
        return ['entry' => $this->repo->addJournal($userId, $prompt, $text)];
    }

    private function deleteJournal(int $userId, array $in): array
    {
        $id = (int) ($in['id'] ?? 0);
        return ['deleted' => $this->repo->deleteJournal($userId, $id)];
    }

    private function chat(int $userId, array $in): array
    {
        $message = Validator::text($in['message'] ?? null, 4000);
        $this->repo->addChat($userId, 'user', $message);

        $user = $this->repo->findUserById($userId);
        $profile = json_decode($user['profile_json'] ?? '{}', true) ?: [];
        $moods = $this->repo->listMoods($userId, 30);
        $history = $this->repo->recentChatContext($userId, 8);
        $crisis = $this->ai->isCrisis($message);

        $system = $this->ai->buildSystemPrompt($profile, $moods, $history, $crisis);
        $messages = array_map(
            fn($t) => ['role' => $t['role'], 'content' => $t['content']],
            $history
        );
        $reply = $this->ai->complete($system, $messages);

        $saved = $this->repo->addChat($userId, 'assistant', $reply);
        return ['reply' => $saved, 'crisis' => $crisis];
    }

    private function clearChat(int $userId): array
    {
        $this->repo->clearChats($userId);
        return ['ok' => true];
    }

    private function addContact(int $userId, array $in): array
    {
        $name = Validator::name($in['name'] ?? null);
        $phone = Validator::phone($in['phone'] ?? null);
        return ['contact' => $this->repo->addContact($userId, $name, $phone)];
    }

    private function deleteContact(int $userId, array $in): array
    {
        $id = (int) ($in['id'] ?? 0);
        return ['deleted' => $this->repo->deleteContact($userId, $id)];
    }
}
