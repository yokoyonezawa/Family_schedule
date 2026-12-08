<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // ユーザー・メンバー・予定に「どの家族のものか」を持たせる
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('family_id')->nullable()->after('id')
                ->constrained()->cascadeOnDelete();
        });

        Schema::table('members', function (Blueprint $table) {
            $table->foreignId('family_id')->nullable()->after('id')
                ->constrained()->cascadeOnDelete();
            // ログインする大人は、自分のユーザーと紐づける(子どもは null のまま)
            $table->foreignId('user_id')->nullable()->after('family_id')
                ->constrained()->nullOnDelete();
        });

        Schema::table('events', function (Blueprint $table) {
            $table->foreignId('family_id')->nullable()->after('id')
                ->constrained()->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropConstrainedForeignId('family_id');
        });
        Schema::table('members', function (Blueprint $table) {
            $table->dropConstrainedForeignId('user_id');
            $table->dropConstrainedForeignId('family_id');
        });
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('family_id');
        });
    }
};
