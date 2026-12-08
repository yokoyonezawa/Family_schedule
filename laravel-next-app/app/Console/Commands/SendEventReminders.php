<?php

namespace App\Console\Commands;

use App\Models\Event;
use App\Notifications\EventReminder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Notification;

class SendEventReminders extends Command
{
    protected $signature = 'reminders:send';

    protected $description = '通知する時間になった予定を、家族に通知する';

    public function handle(): int
    {
        $events = Event::with(['members.user', 'family.users'])
            ->whereNotNull('remind_at')
            ->whereNull('reminded_at')
            ->where('remind_at', '<=', now())
            ->where('starts_at', '>', now()) // もう始まった予定には送らない
            ->get();

        foreach ($events as $event) {
            // 予定に入っている「ログインできる人」に送る。いなければ家族全員に送る
            $users = $event->members->pluck('user')->filter();
            if ($users->isEmpty()) {
                $users = $event->family?->users ?? collect();
            }

            Notification::send($users->unique('id'), new EventReminder($event));

            // 二重に送らないように記録(saveQuietly で、通知日時の再計算をさせない)
            $event->reminded_at = now();
            $event->saveQuietly();

            $this->info("通知しました: {$event->title} → {$users->count()}人");
        }

        return self::SUCCESS;
    }
}
