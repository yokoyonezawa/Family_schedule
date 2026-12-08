<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * お知らせの一覧(新しい順に30件)と、未読の数
     */
    public function index(Request $request)
    {
        $user = $request->user();

        return [
            'unread_count' => $user->unreadNotifications()->count(),
            'items' => $user->notifications()->latest()->take(30)->get()
                ->map(fn ($n) => [
                    'id' => $n->id,
                    'data' => $n->data,
                    'read_at' => $n->read_at,
                    'created_at' => $n->created_at,
                ]),
        ];
    }

    /**
     * 1件を既読にする
     */
    public function read(Request $request, string $id)
    {
        $request->user()->notifications()->findOrFail($id)->markAsRead();

        return response()->noContent();
    }

    /**
     * すべて既読にする
     */
    public function readAll(Request $request)
    {
        $request->user()->unreadNotifications->markAsRead();

        return response()->noContent();
    }
}
