<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Family;
use App\Models\Member;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * ユーザー登録
     * mode=create … 新しく家族を作る / mode=join … 招待コードで家族に参加する
     */
    public function register(Request $request)
    {
        $data = $request->validate([
            'mode' => ['required', Rule::in(['create', 'join'])],
            'name' => ['required', 'string', 'max:50'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'family_name' => ['required_if:mode,create', 'nullable', 'string', 'max:50'],
            'invite_code' => ['required_if:mode,join', 'nullable', 'string', 'max:20'],
        ], [
            'name.required' => '名前を入力してください',
            'email.required' => 'メールアドレスを入力してください',
            'email.email' => 'メールアドレスの形式が正しくありません',
            'email.unique' => 'このメールアドレスはすでに登録されています',
            'password.required' => 'パスワードを入力してください',
            'password.min' => 'パスワードは8文字以上にしてください',
            'password.confirmed' => 'パスワード(確認)が一致しません',
            'family_name.required_if' => '家族の名前を入力してください',
            'invite_code.required_if' => '招待コードを入力してください',
        ]);

        $user = DB::transaction(function () use ($data) {
            if ($data['mode'] === 'join') {
                $family = Family::where('invite_code', strtoupper(trim($data['invite_code'])))->first();
                if (! $family) {
                    throw ValidationException::withMessages([
                        'invite_code' => '招待コードが正しくありません',
                    ]);
                }
            } else {
                $family = Family::create([
                    'name' => $data['family_name'],
                    'invite_code' => Family::generateInviteCode(),
                ]);

                // ログイン機能を作る前に登録した予定・メンバーは、最初に作られた家族に引き継ぐ
                if (Family::count() === 1) {
                    Event::whereNull('family_id')->update(['family_id' => $family->id]);
                    Member::whereNull('family_id')->update(['family_id' => $family->id]);
                }
            }

            $user = $family->users()->create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'], // User モデルで自動的にハッシュ化される
            ]);

            // カレンダー上の「自分」を用意する(同じ名前のメンバーがいればそれと紐づける)
            $member = $family->members()
                ->whereNull('user_id')
                ->where('name', $user->name)
                ->first();

            if ($member) {
                $member->update(['user_id' => $user->id]);
            } else {
                $usedColors = $family->members()->pluck('color')->all();
                $color = collect(Member::COLORS)->first(
                    fn ($c) => ! in_array($c, $usedColors, true),
                    Member::COLORS[0],
                );
                $family->members()->create([
                    'name' => $user->name,
                    'color' => $color,
                    'user_id' => $user->id,
                ]);
            }

            return $user;
        });

        return response()->json([
            'token' => $user->createToken('web')->plainTextToken,
            'user' => $user->load('family'),
        ], 201);
    }

    /**
     * ログイン
     */
    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ], [
            'email.required' => 'メールアドレスを入力してください',
            'email.email' => 'メールアドレスの形式が正しくありません',
            'password.required' => 'パスワードを入力してください',
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => 'メールアドレスかパスワードが違います',
            ]);
        }

        return response()->json([
            'token' => $user->createToken('web')->plainTextToken,
            'user' => $user->load('family'),
        ]);
    }

    /**
     * ログアウト(今使っているトークンを無効にする)
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }

    /**
     * ログイン中のユーザー情報(家族の情報・招待コードつき)
     */
    public function me(Request $request)
    {
        return $request->user()->load('family');
    }

    /**
     * 招待コードを作り直す(コードが広まってしまったとき用)
     */
    public function regenerateInviteCode(Request $request)
    {
        $family = $request->user()->family;
        $family->update(['invite_code' => Family::generateInviteCode()]);

        return $family;
    }
}
