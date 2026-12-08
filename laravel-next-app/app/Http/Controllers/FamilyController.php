<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class FamilyController extends Controller
{
    /**
     * 家族の名前を変更する
     */
    public function update(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:50'],
        ], [
            'name.required' => '家族の名前を入力してください',
            'name.max' => '家族の名前は50文字以内にしてください',
        ]);

        $family = $request->user()->family;
        $family->update(['name' => $data['name']]);

        return $family;
    }
}
