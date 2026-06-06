<?php
declare(strict_types=1);

namespace Sereno\Tests;

use PHPUnit\Framework\TestCase;
use Sereno\AiClient;

require_once __DIR__ . '/Harness.php';

final class ApiTest extends TestCase
{
    private Harness $h;
    private string $tok;

    protected function setUp(): void
    {
        $this->h = new Harness();
        $this->tok = $this->h->tokenFor();
    }

    public function testMoodRoundTrip(): void
    {
        [$status, $body] = $this->h->router->dispatch('POST', 'mood',
            ['score' => 4, 'label' => 'Good', 'triggers' => ['Sleep', 'Parents'], 'note' => 'tired'], $this->tok);

        $this->assertSame(201, $status);
        $this->assertSame(4, $body['mood']['score']);
        $this->assertSame(['Sleep', 'Parents'], $body['mood']['triggers']);

        [, $boot] = $this->h->router->dispatch('GET', 'bootstrap', [], $this->tok);
        $this->assertCount(1, $boot['moods']);
    }

    public function testMoodScoreOutOfRangeRejected(): void
    {
        foreach ([0, 6, 99, -1] as $bad) {
            [$status] = $this->h->router->dispatch('POST', 'mood', ['score' => $bad], $this->tok);
            $this->assertSame(422, $status, "score $bad should be rejected");
        }
    }

    public function testJournalCreateListDelete(): void
    {
        [$status, $body] = $this->h->router->dispatch('POST', 'journal',
            ['prompt' => 'How are you?', 'text' => 'Doing okay today.'], $this->tok);
        $this->assertSame(201, $status);
        $id = $body['entry']['id'];

        [, $boot] = $this->h->router->dispatch('GET', 'bootstrap', [], $this->tok);
        $this->assertCount(1, $boot['journal']);

        [, $del] = $this->h->router->dispatch('POST', 'journal.delete', ['id' => $id], $this->tok);
        $this->assertTrue($del['deleted']);

        [, $boot2] = $this->h->router->dispatch('GET', 'bootstrap', [], $this->tok);
        $this->assertCount(0, $boot2['journal']);
    }

    public function testEmptyJournalRejected(): void
    {
        [$status] = $this->h->router->dispatch('POST', 'journal', ['text' => '   '], $this->tok);
        $this->assertSame(422, $status);
    }

    public function testUsersCannotSeeEachOthersData(): void
    {
        $this->h->router->dispatch('POST', 'mood', ['score' => 5], $this->tok);

        $other = $this->h->tokenFor('other@test.com', 'Ben');
        [, $boot] = $this->h->router->dispatch('GET', 'bootstrap', [], $other);
        $this->assertCount(0, $boot['moods'], 'second user must not see first user moods');
    }

    public function testUserCannotDeleteAnothersJournal(): void
    {
        [, $body] = $this->h->router->dispatch('POST', 'journal',
            ['prompt' => '', 'text' => 'private'], $this->tok);
        $id = $body['entry']['id'];

        $other = $this->h->tokenFor('other2@test.com', 'Ben');
        [, $del] = $this->h->router->dispatch('POST', 'journal.delete', ['id' => $id], $other);
        $this->assertFalse($del['deleted'], 'cross-user delete must fail');

        // Original owner still has it.
        [, $boot] = $this->h->router->dispatch('GET', 'bootstrap', [], $this->tok);
        $this->assertCount(1, $boot['journal']);
    }

    public function testProfilePersists(): void
    {
        $this->h->router->dispatch('POST', 'profile',
            ['profile' => ['name' => 'Asha', 'exam' => 'JEE', 'focus' => ['Self-doubt']]], $this->tok);

        [, $boot] = $this->h->router->dispatch('GET', 'bootstrap', [], $this->tok);
        $this->assertSame('JEE', $boot['user']['profile']['exam']);
        $this->assertSame(['Self-doubt'], $boot['user']['profile']['focus']);
    }

    public function testChatStoresBothTurns(): void
    {
        [$status, $body] = $this->h->router->dispatch('POST', 'chat',
            ['message' => 'I cannot focus today'], $this->tok);
        $this->assertSame(200, $status);
        $this->assertSame('assistant', $body['reply']['role']);
        $this->assertNotEmpty($body['reply']['content']);

        [, $boot] = $this->h->router->dispatch('GET', 'bootstrap', [], $this->tok);
        $this->assertCount(2, $boot['chats']); // user + assistant
    }

    public function testCrisisMessageFlaggedAndSafeReply(): void
    {
        [, $body] = $this->h->router->dispatch('POST', 'chat',
            ['message' => 'I feel like I want to die'], $this->tok);
        $this->assertTrue($body['crisis']);
        $this->assertStringContainsString('14416', $body['reply']['content']);
    }

    public function testContactCreateAndDelete(): void
    {
        [$status, $body] = $this->h->router->dispatch('POST', 'contact',
            ['name' => 'Mom', 'phone' => '+91 98765 43210'], $this->tok);
        $this->assertSame(201, $status);
        $id = $body['contact']['id'];

        [, $del] = $this->h->router->dispatch('POST', 'contact.delete', ['id' => $id], $this->tok);
        $this->assertTrue($del['deleted']);
    }

    public function testInvalidPhoneRejected(): void
    {
        [$status] = $this->h->router->dispatch('POST', 'contact',
            ['name' => 'Mom', 'phone' => 'not a phone!!'], $this->tok);
        $this->assertSame(422, $status);
    }

    public function testSqlInjectionInEmailIsHarmless(): void
    {
        // Parameterised queries mean this is just an invalid email, not an exploit.
        [$status] = $this->h->router->dispatch('POST', 'login',
            ['email' => "' OR '1'='1", 'password' => 'password123'], null);
        $this->assertSame(422, $status);

        // Table still intact.
        [$s2] = $this->h->router->dispatch('GET', 'health', [], null);
        $this->assertSame(200, $s2);
    }

    public function testCrisisDetectionUnit(): void
    {
        $ai = new AiClient(null);
        $this->assertTrue($ai->isCrisis('I want to end my life'));
        $this->assertTrue($ai->isCrisis('thinking of self harm'));
        $this->assertFalse($ai->isCrisis('I am tired but okay'));
    }
}
