<?php

namespace App\Notifications;

use App\Notifications\Channels\WebPushChannel;
use Illuminate\Notifications\Notification;

/**
 * 「テスト通知を送る」ボタン用の通知
 */
class TestPush extends Notification
{
    public function via(object $notifiable): array
    {
        return [WebPushChannel::class];
    }

    public function toWebPush(object $notifiable): array
    {
        return [
            'title' => '🎉 プッシュ通知のテスト',
            'body' => '通知が届きました!予定のリマインドもこのように届きます',
            'url' => '/',
            'tag' => 'test',
        ];
    }
}
