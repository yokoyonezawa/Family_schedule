<?php

namespace App\Notifications;

use App\Models\Event;
use App\Notifications\Channels\WebPushChannel;
use Illuminate\Notifications\Notification;

/**
 * 予定のリマインド通知
 * via() に書いた方法(アプリ内のお知らせ・プッシュ通知)に、同じ内容をまとめて送る
 */
class EventReminder extends Notification
{
    public function __construct(public Event $event) {}

    public function via(object $notifiable): array
    {
        return ['database', WebPushChannel::class];
    }

    // 例:「明日 9:00 保育園の遠足」
    public function message(): string
    {
        $start = $this->event->starts_at;
        $day = match (true) {
            $start->isToday() => '今日',
            $start->isTomorrow() => '明日',
            default => $start->format('n/j'),
        };

        return "{$day} {$start->format('G:i')}「{$this->event->title}」";
    }

    // まだチェックが付いていない持ち物
    public function remainingItems(): array
    {
        return $this->event->checklistItems()
            ->where('is_done', false)
            ->pluck('name')
            ->all();
    }

    // アプリ内のお知らせ用
    public function toArray(object $notifiable): array
    {
        return [
            'event_id' => $this->event->id,
            'title' => $this->event->title,
            'starts_at' => $this->event->starts_at->toIso8601String(),
            'memo' => $this->event->memo,
            'remaining_items' => $this->remainingItems(),
            'message' => $this->message(),
        ];
    }

    // プッシュ通知用(スマホやパソコンに表示される内容)
    public function toWebPush(object $notifiable): array
    {
        return [
            'title' => '🔔 '.$this->message(),
            'body' => $this->pushBody(),
            'url' => "/events/{$this->event->id}",
            'tag' => "event-{$this->event->id}",
            // アイコンのバッジに出す未読数(アプリ内のお知らせを先に保存しているので、今回の分も含まれる)
            'badge_count' => $notifiable->unreadNotifications()->count(),
        ];
    }

    // 例:「🎒 水筒、お弁当 が未準備」+ メモ
    private function pushBody(): string
    {
        $lines = [];
        $remaining = $this->remainingItems();
        if ($remaining) {
            $lines[] = '🎒 '.implode('、', $remaining).' が未準備';
        }
        if ($this->event->memo) {
            $lines[] = "📝 {$this->event->memo}";
        }

        return $lines ? implode("\n", $lines) : 'タップして予定を確認';
    }
}
