<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

/**
 * Centralizes mass notification broadcasting.
 * R-01: Eliminates 3x duplicated notification logic.
 * S-12/S-13: Uses chunked queries instead of loading all users into memory.
 */
class NotificationService
{
    /**
     * Broadcast a notification to all active users except the current one.
     *
     * @param string          $title           Notification title (truncated to 40 chars from source)
     * @param string          $message         Notification body
     * @param Model|null      $notifiable      The related model (Post, Campaign, etc.)
     */
    public static function broadcastToActiveUsers(
        string $title,
        string $message,
        ?Model $notifiable = null,
    ): void {
        $currentUserId = Auth::id();

        // S-12/S-13 FIX: Use chunkById instead of ->get() to avoid loading
        // all users into memory at once (prevents OOM with large user bases).
        User::where('status', 'ACTIVE')
            ->select('id')
            ->chunkById(500, function ($users) use ($title, $message, $notifiable, $currentUserId) {
                $notifications = [];

                foreach ($users as $user) {
                    if ($user->id === $currentUserId) {
                        continue;
                    }

                    $notifications[] = [
                        'user_id'         => $user->id,
                        'title'           => $title,
                        'message'         => $message,
                        'type'            => 'SYSTEM',
                        'is_read'         => false,
                        'notifiable_type' => $notifiable ? get_class($notifiable) : null,
                        'notifiable_id'   => $notifiable?->id,
                        'created_at'      => now(),
                    ];
                }

                if (!empty($notifications)) {
                    Notification::insert($notifications);
                }
            });
    }
}
