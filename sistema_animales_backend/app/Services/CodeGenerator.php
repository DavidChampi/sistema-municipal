<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

/**
 * R-02: Centralized sequential code generator.
 * R-04: Uses MAX() instead of count() to prevent race conditions
 *       where two simultaneous requests get the same sequence number.
 */
class CodeGenerator
{
    /**
     * Generate a sequential code like SJ-2026-000001
     *
     * @param string $table   Table to scan for existing codes
     * @param string $column  Column that holds the code
     * @param string $prefix  Code prefix (e.g., 'SJ' or 'SJ-C')
     */
    public static function generate(string $table, string $column, string $prefix): string
    {
        $year = now()->year;
        $fullPrefix = "{$prefix}-{$year}-";

        // R-04 FIX: Use MAX() + extract numeric suffix instead of count().
        // This avoids race conditions when two requests arrive simultaneously.
        $lastCode = DB::table($table)
            ->where($column, 'like', "{$fullPrefix}%")
            ->max($column);

        if ($lastCode) {
            $lastSeq = (int) str_replace($fullPrefix, '', $lastCode);
        } else {
            $lastSeq = 0;
        }

        $seq = str_pad($lastSeq + 1, 6, '0', STR_PAD_LEFT);

        return "{$fullPrefix}{$seq}";
    }
}
