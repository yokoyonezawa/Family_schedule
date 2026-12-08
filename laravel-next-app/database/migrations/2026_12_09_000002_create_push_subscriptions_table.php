<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // プッシュ通知の宛先(ブラウザ・スマホごとに1件)
    public function up(): void
    {
        Schema::create('push_subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->text('endpoint');                       // 通知の送り先URL(ブラウザが発行する)
            $table->char('endpoint_hash', 64)->unique();    // endpoint は長いので、重複チェック用にハッシュを持つ
            $table->string('public_key');                   // 暗号化に使う鍵
            $table->string('auth_token');
            $table->string('content_encoding', 20)->default('aes128gcm');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('push_subscriptions');
    }
};
