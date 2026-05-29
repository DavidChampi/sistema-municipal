<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

/**
 * Runtime configuration stored in the database.
 * Avoids redeploys for simple value changes.
 *
 * Usage:
 *   Setting::get('recovery_token_ttl_hours', 24)
 *   Setting::set('max_animal_photos', 10)
 */
class Setting extends Model
{
    public $timestamps = false;

    protected $fillable = ['key', 'value', 'description'];

    /**
     * Get a setting value with optional default.
     */
    public static function get(string $key, mixed $default = null): mixed
    {
        return Cache::remember("setting:{$key}", 3600, function () use ($key, $default) {
            $setting = static::where('key', $key)->first();
            return $setting ? $setting->value : $default;
        });
    }

    /**
     * Set a setting value (creates or updates).
     */
    public static function set(string $key, mixed $value, ?string $description = null): void
    {
        static::updateOrCreate(
            ['key' => $key],
            array_filter([
                'value'       => $value,
                'description' => $description,
            ])
        );

        Cache::forget("setting:{$key}");
    }
}
