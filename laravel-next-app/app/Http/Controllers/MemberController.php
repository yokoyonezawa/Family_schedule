<?php

namespace App\Http\Controllers;

use App\Models\Member;
use Illuminate\Http\Request;

class MemberController extends Controller
{
    /**
     * 自分の家族のメンバー一覧
     */
    public function index(Request $request)
    {
        return Member::where('family_id', $request->user()->family_id)
            ->orderBy('id')
            ->get();
    }

    public function store(Request $request)
    {
        $data = $this->validateMember($request);

        return response()->json($request->user()->family->members()->create($data), 201);
    }

    public function update(Request $request, Member $member)
    {
        $this->authorizeFamily($request, $member);
        $member->update($this->validateMember($request, updating: true));

        return $member;
    }

    public function destroy(Request $request, Member $member)
    {
        $this->authorizeFamily($request, $member);
        $member->delete();

        return response()->noContent();
    }

    private function authorizeFamily(Request $request, Member $member): void
    {
        abort_unless((int) $member->family_id === (int) $request->user()->family_id, 404);
    }

    private function validateMember(Request $request, bool $updating = false): array
    {
        $required = $updating ? ['sometimes', 'required'] : ['required'];

        return $request->validate([
            'name' => [...$required, 'string', 'max:50'],
            'color' => [...$required, 'regex:/^#[0-9a-fA-F]{6}$/'],
        ], [
            'name.required' => '名前を入力してください',
            'color.regex' => '色の形式が正しくありません',
        ]);
    }
}
