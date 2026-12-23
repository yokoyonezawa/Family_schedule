<?php

namespace App\Http\Controllers;

use App\Models\ChecklistItem;
use App\Models\Event;
use Illuminate\Http\Request;

class ChecklistItemController extends Controller
{
    /**
     * 持ち物を追加
     */
    public function store(Request $request, Event $event)
    {
        $this->authorizeFamily($request, $event);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
        ], [
            'name.required' => '持ち物を入力してください',
        ]);

        $item = $event->checklistItems()->create([
            'name' => trim($data['name']),
            'sort_order' => ($event->checklistItems()->max('sort_order') ?? -1) + 1,
        ]);

        return response()->json($item, 201);
    }

    /**
     * 複数の持ち物をまとめて追加(セット機能用)
     */
    public function bulkStore(Request $request, Event $event)
    {
        $this->authorizeFamily($request, $event);

        $data = $request->validate([
            'names'   => ['required', 'array', 'max:50'],
            'names.*' => ['required', 'string', 'max:100'],
        ], [
            'names.required' => '持ち物を入力してください',
        ]);

        $names = collect($data['names'])
            ->map(fn ($name) => trim((string) $name))
            ->filter()
            ->values();

        if ($names->isEmpty()) {
            return response()->json([], 201);
        }

        $nextOrder = ($event->checklistItems()->max('sort_order') ?? -1) + 1;
        $items = $event->checklistItems()->createMany(
            $names->map(fn ($name, $i) => [
                'name'       => $name,
                'sort_order' => $nextOrder + $i,
            ])->all()
        );

        return response()->json($items, 201);
    }

    /**
     * 持ち物を更新(チェックの切り替え・名前の変更)
     */
    public function update(Request $request, ChecklistItem $checklistItem)
    {
        $this->authorizeFamily($request, $checklistItem->event);

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'is_done' => ['sometimes', 'boolean'],
        ]);

        $checklistItem->update($data);

        return $checklistItem;
    }

    /**
     * 持ち物を削除
     */
    public function destroy(Request $request, ChecklistItem $checklistItem)
    {
        $this->authorizeFamily($request, $checklistItem->event);
        $checklistItem->delete();

        return response()->noContent();
    }

    // ほかの家族の予定の持ち物は「見つからない」扱いにする
    private function authorizeFamily(Request $request, Event $event): void
    {
        abort_unless((int) $event->family_id === (int) $request->user()->family_id, 404);
    }
}
