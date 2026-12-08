<?php

namespace App\Http\Controllers;

use App\Models\PushSubscription;
use App\Notifications\TestPush;
use Illuminate\Http\Request;

class PushSubscriptionController extends Controller
{
    /**
     * ブラウザが通知を受け取るために必要な公開鍵
     */
    public function publicKey()
    {
        return ['public_key' => config('services.webpush.public_key')];
    }

    /**
     * 通知の宛先を登録する(ブラウザで「通知を受け取る」を押したとき)
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'endpoint' => ['required', 'url', 'max:1000'],
            'keys.p256dh' => ['required', 'string', 'max:255'],
            'keys.auth' => ['required', 'string', 'max:255'],
            'content_encoding' => ['nullable', 'string', 'max:20'],
        ]);

        $subscription = PushSubscription::updateOrCreate(
            ['endpoint_hash' => PushSubscription::hashEndpoint($data['endpoint'])],
            [
                'user_id' => $request->user()->id,
                'endpoint' => $data['endpoint'],
                'public_key' => $data['keys']['p256dh'],
                'auth_token' => $data['keys']['auth'],
                'content_encoding' => $data['content_encoding'] ?? 'aes128gcm',
            ],
        );

        return response()->json(['id' => $subscription->id], 201);
    }

    /**
     * 通知の宛先を削除する(「通知をオフにする」を押したとき)
     */
    public function destroy(Request $request)
    {
        $data = $request->validate(['endpoint' => ['required', 'string']]);

        $request->user()->pushSubscriptions()
            ->where('endpoint_hash', PushSubscription::hashEndpoint($data['endpoint']))
            ->delete();

        return response()->noContent();
    }

    /**
     * 自分にテスト通知を送る
     */
    public function test(Request $request)
    {
        $user = $request->user();

        if ($user->pushSubscriptions()->doesntExist()) {
            return response()->json(['message' => '通知を受け取る設定をしたブラウザがありません'], 422);
        }

        $user->notify(new TestPush);

        return response()->noContent();
    }
}
