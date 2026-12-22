# CLAUDE.md(Claude Code 向けのプロジェクト説明)

## 大事なルール

- **返答は必ず日本語で**。説明はプログラミング学習中の人にもわかるよう、やさしく書く
- コードのコメントも日本語で書く
- 新しいテーブルやカラムを追加したら、必ず `./vendor/bin/sail artisan migrate` まで実行する
- 変更後は、Next.js 側で型チェック(`npx tsc --noEmit`)と ESLint(`npx eslint src`)を通す

## アプリの概要

家族の予定を共有するカレンダーアプリ(ポートフォリオ用)。詳しくは README.md を参照。

- 月間カレンダー、家族メンバーごとの色分け
- 予定の追加・編集・削除、持ち物リスト(チェック)
- ログイン・ユーザー登録(家族を作る / 招待コードで参加)
- リマインド通知(アプリ内のお知らせ + Web Push)、PWA 対応

## 構成

```
laravel_Next.js/           ← Git リポジトリのルート(git コマンドはここで)
├── laravel-next-app/      ← バックエンド: Laravel 13 API(Sail / Docker)  http://localhost
└── next-frontend-app/     ← フロントエンド: Next.js 16 App Router      http://localhost:3000
```

- ルート直下の `vendor/`・`composer.json` は誤ってインストールされたもので不要(.gitignore 済み)

## コマンド

| 場所 | コマンド | 内容 |
| --- | --- | --- |
| `laravel-next-app` | `./vendor/bin/sail up -d` | Laravel(Docker)を起動 |
| `laravel-next-app` | `./vendor/bin/sail artisan migrate` | テーブルを作成 |
| `laravel-next-app` | `./vendor/bin/sail artisan schedule:work` | リマインド通知のチェック(1分ごと) |
| `laravel-next-app` | `./vendor/bin/sail composer require ...` | PHP パッケージの追加 |
| `next-frontend-app` | `npm run dev` | Next.js を起動 |

- PHP / composer / artisan はホストに入っていないので、必ず `./vendor/bin/sail` 経由で実行する
- ログ: `laravel-next-app/storage/logs/laravel.log`

## バックエンド(Laravel)の決まりごと

- Laravel 13 の書き方に合わせる:モデルの fillable は `#[Fillable([...])]` 属性、casts は `casts()` メソッド
- 認証: Sanctum の API トークン。API はすべて `routes/api.php` の `auth:sanctum` グループ内
- データは家族単位: `events` / `members` は `family_id` を持つ。コントローラーで
  `$request->user()->family_id` と比較し、ほかの家族のデータは 404 にする
- バリデーションのエラーメッセージは日本語で個別に指定する
- タイムゾーンは `Asia/Tokyo`(.env の `APP_TIMEZONE`)
- 通知: `App\Notifications\EventReminder`(`database` + 自作の `App\Notifications\Channels\WebPushChannel`)
  `reminders:send` コマンドを `routes/console.php` で毎分実行。Web Push の鍵は `php artisan webpush:keys`(.env)

主なテーブル: `families`, `users`(family_id), `members`(family_id, user_id, name, color),
`events`(family_id, title, starts_at, ends_at, memo, reminder, remind_at, reminded_at),
`event_member`, `checklist_items`(event_id, name, is_done, sort_order), `notifications`, `push_subscriptions`

## フロントエンド(Next.js)の決まりごと

- App Router + Server Components + Server Actions(`src/app/actions.ts`, `src/app/auth-actions.ts`)
- API 呼び出しは `src/lib/api.ts` の `apiFetch`(Cookie `family_token` のトークンを Bearer で付ける。401 ならログイン画面へ)
- ログインチェックは `src/proxy.ts`(Next.js 16 の proxy)
- フォームは Server Actions、エラーは `?error=` でページに戻して表示する
- スタイルは Tailwind CSS 4。背景は白、カレンダーは薄いブルー(sky 系)
- Service Worker: `public/sw.js`(プッシュ通知の受信・表示)
- `next.config.ts` の cacheComponents などの実験的な機能は使わない

## 今後やりたいこと

- 本番環境へのデプロイ(HTTPS)と、スマホでのプッシュ通知
- React Native(Expo)でスマホアプリ版(同じ Laravel API を使う)
- 繰り返し予定、週表示・日表示、パスワードリセット
