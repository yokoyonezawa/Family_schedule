<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['title', 'starts_at', 'ends_at', 'memo', 'reminder'])]
class Event extends Model
{
    // 選べるリマインドのタイミング
    public const REMINDERS = ['none', 'day_before_20', 'morning_7', 'hour_before'];

    protected $hidden = ['remind_at', 'reminded_at'];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'remind_at' => 'datetime',
            'reminded_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        // 予定の日時やリマインド設定が変わったら、通知する日時を計算し直す
        static::saving(function (Event $event) {
            if ($event->isDirty(['reminder', 'starts_at'])) {
                $event->remind_at = $event->calculateRemindAt();
                $event->reminded_at = null;
            }
        });
    }

    public function calculateRemindAt(): ?CarbonInterface
    {
        if (! $this->starts_at) {
            return null;
        }

        $start = $this->starts_at->copy();

        return match ($this->reminder) {
            'day_before_20' => $start->subDay()->setTime(20, 0),
            'morning_7' => $start->setTime(7, 0),
            'hour_before' => $start->subHour(),
            default => null,
        };
    }

    public function family(): BelongsTo
    {
        return $this->belongsTo(Family::class);
    }

    // 持ち物リスト
    public function checklistItems(): HasMany
    {
        return $this->hasMany(ChecklistItem::class)->orderBy('sort_order')->orderBy('id');
    }

    // この予定に関わる家族メンバー
    public function members(): BelongsToMany
    {
        return $this->belongsToMany(Member::class);
    }
}
