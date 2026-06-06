<?php
declare(strict_types=1);

namespace Sereno;

use InvalidArgumentException;

/**
 * Input validation. Every public method throws InvalidArgumentException with a
 * user-safe message on bad input, so the router can map it to HTTP 422.
 */
final class Validator
{
    public static function email(mixed $v): string
    {
        if (!is_string($v)) {
            throw new InvalidArgumentException('Email is required.');
        }
        $v = trim($v);
        $clean = filter_var($v, FILTER_VALIDATE_EMAIL);
        if ($clean === false || strlen($v) > 254) {
            throw new InvalidArgumentException('Please enter a valid email.');
        }
        return strtolower($clean);
    }

    public static function password(mixed $v): string
    {
        if (!is_string($v) || strlen($v) < 8) {
            throw new InvalidArgumentException('Password must be at least 8 characters.');
        }
        if (strlen($v) > 200) {
            throw new InvalidArgumentException('Password is too long.');
        }
        return $v;
    }

    public static function name(mixed $v): string
    {
        if (!is_string($v)) {
            throw new InvalidArgumentException('Name is required.');
        }
        $v = trim($v);
        if ($v === '' || mb_strlen($v) > 80) {
            throw new InvalidArgumentException('Name must be 1–80 characters.');
        }
        return $v;
    }

    public static function score(mixed $v): int
    {
        if (!is_int($v) && !(is_string($v) && ctype_digit($v))) {
            throw new InvalidArgumentException('Mood score must be a number.');
        }
        $n = (int) $v;
        if ($n < 1 || $n > 5) {
            throw new InvalidArgumentException('Mood score must be between 1 and 5.');
        }
        return $n;
    }

    /** Bound free text so a single row can't blow up the DB. */
    public static function text(mixed $v, int $max = 5000, bool $allowEmpty = false): string
    {
        if (!is_string($v)) {
            if ($allowEmpty) {
                return '';
            }
            throw new InvalidArgumentException('Text is required.');
        }
        $v = trim($v);
        if (!$allowEmpty && $v === '') {
            throw new InvalidArgumentException('Text cannot be empty.');
        }
        if (mb_strlen($v) > $max) {
            throw new InvalidArgumentException('Text is too long.');
        }
        return $v;
    }

    public static function phone(mixed $v): string
    {
        if (!is_string($v)) {
            throw new InvalidArgumentException('Phone is required.');
        }
        $v = trim($v);
        if (!preg_match('/^[0-9+\-\s()]{3,20}$/', $v)) {
            throw new InvalidArgumentException('Please enter a valid phone number.');
        }
        return $v;
    }

    /** Normalise a list of short string tags. */
    public static function tags(mixed $v): array
    {
        if ($v === null) {
            return [];
        }
        if (!is_array($v)) {
            throw new InvalidArgumentException('Triggers must be a list.');
        }
        $out = [];
        foreach (array_slice($v, 0, 20) as $tag) {
            if (is_string($tag)) {
                $tag = trim($tag);
                if ($tag !== '' && mb_strlen($tag) <= 40) {
                    $out[] = $tag;
                }
            }
        }
        return $out;
    }
}
