<?php

namespace App\Services;

use App\Models\Friendship;
use App\Models\User;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Support\Str;

class NotificationService
{
    /**
     * Create a lightweight in-app notification row for the given user.
     *
     * @param  array<string, mixed>  $data
     */
    public function notify(User $user, string $type, array $data = []): DatabaseNotification
    {
        /** @var DatabaseNotification $notification */
        $notification = $user->notifications()->create([
            'id' => (string) Str::uuid(),
            'type' => $type,
            'data' => $data,
        ]);

        return $notification;
    }

    /**
     * Notify every accepted friend of the user, optionally excluding the actor.
     *
     * @param  array<string, mixed>  $data
     */
    public function notifyFriends(User $user, string $type, array $data = []): void
    {
        foreach ($this->friendIds($user->id) as $friendId) {
            $friend = User::find($friendId);
            if ($friend) {
                $this->notify($friend, $type, $data);
            }
        }
    }

    /**
     * @return array<int, int>
     */
    public function friendIds(int $userId): array
    {
        $rows = Friendship::query()
            ->where('status', Friendship::STATUS_ACCEPTED)
            ->where(function ($query) use ($userId): void {
                $query->where('requester_id', $userId)->orWhere('addressee_id', $userId);
            })
            ->get(['requester_id', 'addressee_id']);

        return $rows
            ->map(fn ($row) => $row->requester_id === $userId ? (int) $row->addressee_id : (int) $row->requester_id)
            ->unique()
            ->values()
            ->all();
    }
}
