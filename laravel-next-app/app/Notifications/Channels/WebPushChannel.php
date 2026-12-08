<?php

namespace App\Notifications\Channels;

use App\Models\PushSubscription;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Log;
use Minishlink\WebPush\Subscription;
use Minishlink\WebPush\WebPush;

/**
 * プッシュ通知(Web Push)を送る「通知チャンネル」
 * Notification の via() にこのクラスを書くと、toWebPush() の内容がプッシュ通知で届く
 */
class WebPushChannel
{
    public function send(object $notifiable, Notification $notification): void
    {
        if (! method_exists($notification, 'toWebPush')) {
            return;
        }

        $subscriptions = $notifiable->pushSubscriptions ?? collect();
        if ($subscriptions->isEmpty()) {
            return; // 通知を許可したブラウザがない
        }

        $config = config('services.webpush');
        if (empty($config['public_key']) || empty($config['private_key'])) {
            Log::warning('VAPIDキーが設定されていないため、プッシュ通知を送れません(php artisan webpush:keys を実行してください)');

            return;
        }

        $webPush = new WebPush([
            'VAPID' => [
                'subject' => $config['subject'],
                'publicKey' => $config['public_key'],
                'privateKey' => $config['private_key'],
            ],
        ]);

        $payload = json_encode($notification->toWebPush($notifiable), JSON_UNESCAPED_UNICODE);

        foreach ($subscriptions as $subscription) {
            $webPush->queueNotification(
                Subscription::create([
                    'endpoint' => $subscription->endpoint,
                    'publicKey' => $subscription->public_key,
                    'authToken' => $subscription->auth_token,
                    'contentEncoding' => $subscription->content_encoding ?: 'aes128gcm',
                ]),
                $payload,
            );
        }

        foreach ($webPush->flush() as $report) {
            if ($report->isSubscriptionExpired()) {
                // 通知をオフにしたブラウザなど、もう届かない宛先は削除する
                PushSubscription::where(
                    'endpoint_hash',
                    PushSubscription::hashEndpoint($report->getEndpoint()),
                )->delete();
            } elseif (! $report->isSuccess()) {
                Log::warning('プッシュ通知の送信に失敗しました', ['reason' => $report->getReason()]);
            }
        }
    }
}
