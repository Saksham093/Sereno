<?php
declare(strict_types=1);

namespace Sereno;

/**
 * Server-side Claude client. The API key is read from the environment so it is
 * NEVER shipped to the browser. Builds a personalised, safety-aware prompt from
 * the student's profile + recent moods + recent chat turns.
 *
 * If no key is configured or the call fails, callers fall back to a local
 * supportive reply so the app never hard-breaks.
 */
final class AiClient
{
    private const CRISIS_RE = '/(kill myself|end my life|suicid|don\'?t want to live|want to die|hurt myself|self.?harm|no reason to live|better off dead)/i';

    public function __construct(
        private ?string $apiKey,
        private string $model = 'claude-sonnet-4-20250514'
    ) {
    }

    public function isCrisis(string $message): bool
    {
        return (bool) preg_match(self::CRISIS_RE, $message);
    }

    public function buildSystemPrompt(array $profile, array $moods, array $history, bool $crisis): string
    {
        $recent = array_slice($moods, 0, 6);
        $avg = $recent
            ? round(array_sum(array_column($recent, 'score')) / count($recent), 1)
            : 'n/a';

        $counts = [];
        foreach ($moods as $m) {
            foreach (($m['triggers'] ?? []) as $t) {
                $counts[$t] = ($counts[$t] ?? 0) + 1;
            }
        }
        arsort($counts);
        $trig = $counts ? implode(', ', array_slice(array_keys($counts), 0, 5)) : 'none logged yet';

        $lines = [];
        foreach ($history as $turn) {
            $who = ($turn['role'] ?? '') === 'user' ? 'Student' : 'Sereno';
            $lines[] = $who . ': ' . ($turn['content'] ?? '');
        }
        $convo = $lines ? implode("\n", $lines) : '(this is the first message)';

        $focus = isset($profile['focus']) && is_array($profile['focus'])
            ? implode(', ', $profile['focus']) : 'unknown';

        $p = function (string $k) use ($profile): string {
            return isset($profile[$k]) && is_string($profile[$k]) && $profile[$k] !== ''
                ? $profile[$k] : 'unknown';
        };

        $crisisLine = $crisis
            ? "- IMPORTANT: This student may be in crisis. Respond with deep warmth, take it seriously, and gently encourage them to call Tele-MANAS at 14416 or reach someone they trust right now. Do not give clinical advice."
            : '';

        return <<<PROMPT
You are Sereno, a warm, emotionally intelligent wellbeing companion for students under exam stress in India. You sound like a calm, caring human friend who also understands psychology — never clinical, never robotic, never preachy.

About this student:
- Name: {$p('name')}
- Exam: {$p('exam')}, stage: {$p('stage')}
- What weighs on them: {$focus}
- Sleep: {$p('sleep')}; what usually helps them: {$p('coping')}
- Recent mood average (1=struggling, 5=great): {$avg}; recurring stressors: {$trig}

Recent conversation:
{$convo}

Guidelines:
- Reply in 2-4 short sentences. Warm, specific, human. Use their name occasionally, not every time.
- Validate the feeling FIRST before any suggestion. Never dismiss or toxically reassure.
- Where natural, offer ONE small, concrete next step. Don't lecture.
- Plain language. No markdown, no bullet points, no emoji.
{$crisisLine}
PROMPT;
    }

    /**
     * @param array $messages list of ['role'=>..,'content'=>..]
     * @return string assistant text
     */
    public function complete(string $system, array $messages): string
    {
        if (!$this->apiKey) {
            return $this->fallback($messages);
        }

        $payload = json_encode([
            'model' => $this->model,
            'max_tokens' => 1000,
            'system' => $system,
            'messages' => $messages,
        ]);

        $ch = curl_init('https://api.anthropic.com/v1/messages');
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $payload,
            CURLOPT_TIMEOUT => 30,
            CURLOPT_HTTPHEADER => [
                'Content-Type: application/json',
                'x-api-key: ' . $this->apiKey,
                'anthropic-version: 2023-06-01',
            ],
        ]);
        $res = curl_exec($ch);
        $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($res === false || $code >= 400) {
            return $this->fallback($messages);
        }
        $data = json_decode((string) $res, true);
        $text = '';
        foreach (($data['content'] ?? []) as $block) {
            if (($block['type'] ?? '') === 'text') {
                $text .= $block['text'];
            }
        }
        $text = trim($text);
        return $text !== '' ? $text : $this->fallback($messages);
    }

    /** Local, dependency-free supportive reply when the API is unavailable. */
    public function fallback(array $messages): string
    {
        $last = '';
        for ($i = count($messages) - 1; $i >= 0; $i--) {
            if (($messages[$i]['role'] ?? '') === 'user') {
                $last = (string) $messages[$i]['content'];
                break;
            }
        }
        if ($this->isCrisis($last)) {
            return "I'm really glad you told me. What you're feeling matters, and you deserve real support right now — please call Tele-MANAS at 14416, they're kind and there 24/7. I'm here with you too.";
        }
        if (preg_match('/panic|anx|scared|fail|behind|stupid|can\'?t|overwhelm|stress|cry|tired|exhaust/i', $last)) {
            return "That sounds genuinely heavy, and it makes complete sense to feel this way with everything on you. Let's not fix it all at once. Could we try three slow breaths together, then look at just the next small step?";
        }
        return "I hear you, and thank you for sharing that with me. Tell me a little more about what today has felt like — I'm listening, and there's no rush.";
    }
}
