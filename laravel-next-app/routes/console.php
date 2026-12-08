<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// 1分ごとに「通知する時間になった予定」がないかチェックする
Schedule::command('reminders:send')->everyMinute()->withoutOverlapping();
