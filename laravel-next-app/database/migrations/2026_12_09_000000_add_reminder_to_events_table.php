<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // 予定にリマインドの設定を追加する
    public function up(): void
    {
        Schema::table('events', function (Blueprint $table) {
            // none / day_before_20(前日20時) / morning_7(当日7時) / hour_before(1時間前)
            $table->string('reminder', 20)->default('none')->after('memo');
            $table->dateTime('remind_at')->nullable()->index()->after('reminder'); // 通知する日時
            $table->dateTime('reminded_at')->nullable()->after('remind_at');       // 通知した日時
        });
    }

    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn(['reminder', 'remind_at', 'reminded_at']);
        });
    }
};
