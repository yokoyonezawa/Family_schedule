<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Minishlink\WebPush\VAPID;

class GenerateVapidKeys extends Command
{
    protected $signature = 'webpush:keys {--force : すでにある鍵を上書きする}';

    protected $description = 'プッシュ通知用の鍵(VAPIDキー)を作って .env に書き込む';

    public function handle(): int
    {
        $path = base_path('.env');
        $env = file_get_contents($path);

        if (str_contains($env, 'VAPID_PUBLIC_KEY=') && ! $this->option('force')) {
            $this->warn('すでに鍵があります。作り直すと、今の通知設定は使えなくなります(作り直すときは --force を付けてください)');

            return self::SUCCESS;
        }

        $keys = VAPID::createVapidKeys();

        // 古い設定を消してから、新しい鍵を書き足す
        $env = preg_replace('/^VAPID_(PUBLIC_KEY|PRIVATE_KEY|SUBJECT)=.*\R?/m', '', $env);
        $env = rtrim($env)."\n\n"
            ."VAPID_PUBLIC_KEY={$keys['publicKey']}\n"
            ."VAPID_PRIVATE_KEY={$keys['privateKey']}\n"
            ."VAPID_SUBJECT=mailto:admin@example.com\n";

        file_put_contents($path, $env);

        $this->info('プッシュ通知用の鍵を .env に書き込みました');

        return self::SUCCESS;
    }
}
