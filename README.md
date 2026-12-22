# 👨‍👩‍👧‍👦 Family Schedule(家族のスケジュール管理アプリ)

家族みんなの予定を、ひとつのカレンダーでまとめて管理できるWebアプリです。
メンバーごとに色分けされるので、同じ日に複数の予定があっても「誰の予定か」がひと目でわかります。

## 作った理由

子ども3人を含む5人家族で、保育園・学校の行事、予防接種、習い事などの予定が多く、紙のカレンダーや個人のスマホだけでは家族全員の予定を把握しきれませんでした。
「家族の予定を1か所にまとめて、色で見分けられるようにしたい」と思い、Laravel と Next.js の学習を兼ねて開発しました。

## 主な機能

- **月間カレンダー表示**
  - 前の月・次の月・今日への移動
  - 土日・今日の日付を色で区別
- **家族ごとの色分け**
  - 予定チップをメンバーの色で表示
  - 複数人の予定は、2人目以降の色をドットで表示
- **予定の登録・編集・削除**
  - 日付のマスをクリックすると、ポップアップでその日の予定確認と追加ができる
  - 予定をクリックすると詳細・編集ページへ移動
  - 予定名・日付・開始/終了時刻・メンバー・メモを登録できる
  - 削除時は確認ダイアログを表示
- **ログイン・家族の共有**
  - メールアドレスとパスワードでユーザー登録・ログイン(Laravel Sanctum のトークン認証)
  - 登録時に「新しく家族を作る」か「招待コードで家族に参加する」を選べる
  - 招待リンク・招待コードで家族を招待し、同じカレンダーを共有できる
  - 自分の家族の予定・メンバーだけが見える・操作できる
  - 一度ログインすると1年間ログインしたまま(トークンは httpOnly Cookie に保存)
- **持ち物リスト**
  - 予定ごとに持ち物を登録し、チェックを付けて準備の進み具合を管理できる
  - 予定の登録時に「1行に1つ」でまとめて入力でき、よく使う持ち物はワンタップで追加できる
  - カレンダーのポップアップに「🎒 持ち物 2/5」と進み具合を表示
  - リマインド通知に「まだ準備できていない持ち物」を載せる
- **リマインド通知**
  - 予定ごとに「前日の夜20時 / 当日の朝7時 / 1時間前」から通知のタイミングを選べる
  - Laravel のスケジューラーが1分ごとにチェックし、予定に入っている家族(いなければ家族全員)に通知
  - 画面右上の 🔔 に未読数のバッジを表示し、お知らせ一覧から予定を開ける
  - Laravel の Notification を使い、通知方法(アプリ内・プッシュ通知など)を簡単に追加できる設計
- **プッシュ通知(Web Push)**
  - アプリやブラウザを閉じていても、パソコン・スマホに通知が届く
  - 通知をタップすると、その予定のページが開く
  - 外部の通知サービスを使わず、VAPID 鍵と独自の通知チャンネル(`WebPushChannel`)で実装
  - 届かなくなった宛先(通知をオフにしたブラウザなど)は自動で削除
- **PWA 対応**
  - スマホのホーム画面に追加すると、アプリのように全画面で使える
  - 未読があると、ホーム画面のアイコンにバッジを表示(対応端末のみ)
- **家族メンバーの管理**
  - メンバーの追加・名前と色の変更・削除

## 使用技術

| 分類 | 技術 |
| --- | --- |
| 通知 | Laravel Notifications(データベース通知)、Web Push(minishlink/web-push)、Service Worker |
| フロントエンド | Next.js 16(App Router / Server Actions)、React 19、TypeScript、Tailwind CSS 4 |
| バックエンド | Laravel 13(REST API)、PHP 8.5 |
| データベース | MySQL 8.4 |
| 開発環境 | Docker(Laravel Sail) |

## 構成

バックエンド(Laravel)とフロントエンド(Next.js)を分離した構成です。
Next.js のサーバー側から Laravel の API を呼び出してデータを取得・保存しています。

```
.
├── laravel-next-app/    # バックエンド(Laravel API) http://localhost
└── next-frontend-app/   # フロントエンド(Next.js)   http://localhost:3000
```

```
[ブラウザ] ⇄ [Next.js (画面・Server Actions)] ⇄ [Laravel (API)] ⇄ [MySQL]
                       └ トークンを httpOnly Cookie に保存し、API に Bearer で送る
```

## テーブル設計

| テーブル | 内容 | 主なカラム |
| --- | --- | --- |
| `families` | 家族グループ | `name`, `invite_code` |
| `users` | ログインするユーザー | `family_id`, `name`, `email`, `password` |
| `events` | 予定 | `family_id`, `title`, `starts_at`, `ends_at`, `memo` |
| `members` | カレンダーに表示する家族メンバー(子どもはアカウントなし) | `family_id`, `user_id`, `name`, `color` |
| `checklist_items` | 予定ごとの持ち物 | `event_id`, `name`, `is_done`, `sort_order` |
| `event_member` | 予定とメンバーの中間テーブル(多対多) | `event_id`, `member_id` |

## API

| メソッド | URL | 内容 |
| --- | --- | --- |
| POST | `/api/register` | ユーザー登録(家族の作成 or 招待コードで参加) |
| POST | `/api/login` | ログイン(トークンを発行) |
| POST | `/api/logout` | ログアウト |
| GET | `/api/me` | ログイン中のユーザーと家族の情報 |
| POST | `/api/family/invite-code` | 招待コードの再発行 |
| GET | `/api/events?from=YYYY-MM-DD&to=YYYY-MM-DD` | 予定の一覧(期間で絞り込み) |
| POST | `/api/events` | 予定の登録 |
| GET | `/api/events/{id}` | 予定の詳細 |
| PUT | `/api/events/{id}` | 予定の更新 |
| DELETE | `/api/events/{id}` | 予定の削除 |
| GET | `/api/members` | メンバーの一覧 |
| POST | `/api/members` | メンバーの登録 |
| PUT | `/api/members/{id}` | メンバーの更新 |
| DELETE | `/api/members/{id}` | メンバーの削除 |

## 環境構築

### 必要なもの

- Docker Desktop
- Node.js(v20 以上)

### バックエンド(Laravel)

```bash
cd laravel-next-app
cp .env.example .env
docker run --rm -v "$(pwd)":/var/www/html -w /var/www/html laravelsail/php84-composer:latest composer install
./vendor/bin/sail up -d
./vendor/bin/sail artisan key:generate
./vendor/bin/sail artisan migrate
./vendor/bin/sail artisan webpush:keys   # プッシュ通知用の鍵を .env に作成
```

`.env.example` は Sail(MySQL)用と日本時間(`APP_TIMEZONE=Asia/Tokyo`)の設定になっているので、コピーするだけで動きます。

### フロントエンド(Next.js)

```bash
cd next-frontend-app
npm install
echo "API_URL=http://localhost/api" > .env.local
npm run dev
```

ブラウザで http://localhost:3000 を開き、「ユーザー登録」から家族を作るとカレンダーが表示されます。

## 毎回の起動・終了手順

### 起動

ターミナルのタブを2つ使います。

**① Laravel を起動(1つ目のタブ)**

```bash
cd ~/coachtech/laravel_Next.js/laravel-next-app
./vendor/bin/sail up -d
```

**①-2 リマインド通知のチェックを動かす(Command + T で別のタブを開く)**

```bash
cd ~/coachtech/laravel_Next.js/laravel-next-app
./vendor/bin/sail artisan schedule:work
```

1分ごとに「通知する時間になった予定」がないかをチェックします。動かしている間だけ通知が届きます。

**② Next.js を起動(Command + T で2つ目のタブを開く)**

```bash
cd ~/coachtech/laravel_Next.js/next-frontend-app
npm run dev
```

**③ ブラウザで http://localhost:3000 を開く**

### 終了

- Next.js のタブで `Control + C`
- Laravel のタブで `./vendor/bin/sail down`

### コマンドを打つ場所の覚え方

| フォルダ | 使うコマンド | 用途 |
| --- | --- | --- |
| `laravel-next-app` | `./vendor/bin/sail ...` | Laravel(起動・マイグレーションなど) |
| `next-frontend-app` | `npm ...` | Next.js(起動など) |
| `laravel_Next.js`(一番上) | `git ...` | GitHub へのアップロード |

### よくあるエラー

| エラー | 原因と対処 |
| --- | --- |
| `sh: vite: command not found` | `laravel-next-app` で `npm run dev` を実行している → `next-frontend-app` に移動して実行する |
| `Could not read package.json` | 一番上のフォルダで `npm run dev` を実行している → `next-frontend-app` に移動して実行する |
| 画面に「データの取得に失敗しました」 | Laravel が起動していない → `laravel-next-app` で `./vendor/bin/sail up -d` |
| `Table '...' doesn't exist` | テーブルが作られていない → `laravel-next-app` で `./vendor/bin/sail artisan migrate` |

## 今後追加したい機能

- [x] ログイン機能と、家族ごとのデータの分離
- [x] 予定ごとの持ち物チェックリスト
- [x] リマインド通知(アプリ内のお知らせ)
- [x] プッシュ通知(Web Push)
- [ ] 本番環境へのデプロイ(HTTPS)と、スマホでのプッシュ通知の受け取り
- [ ] React Native(Expo)でスマホアプリ版を作り、同じ Laravel API を使う
- [ ] 毎週の習い事など、繰り返し予定の登録
- [ ] 週表示・日表示