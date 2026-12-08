<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable(['name', 'color', 'user_id'])]
class Member extends Model
{
    // 新しいメンバーに順番に割り当てる色
    public const COLORS = [
        '#0ea5e9', '#f43f5e', '#f59e0b', '#10b981',
        '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
    ];

    public function family(): BelongsTo
    {
        return $this->belongsTo(Family::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function events(): BelongsToMany
    {
        return $this->belongsToMany(Event::class);
    }
}
