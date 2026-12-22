<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class EventController extends Controller
{
    /**
     * 予定の一覧(自分の家族の予定だけ)
     * ?from=2026-12-01&to=2026-12-31 で期間を絞り込める
     */
    public function index(Request $request)
    {
        $query = Event::where('family_id', $request->user()->family_id)
            ->with('members')
            // 持ち物の数と、準備できた数(カレンダーに「🎒 2/5」と出すため)
            ->withCount([
                'checklistItems',
                'checklistItems as checklist_done_count' => fn ($q) => $q->where('is_done', true),
            ])
            ->orderBy('starts_at');

        if ($request->filled('from')) {
            $query->where('starts_at', '>=', $request->date('from')->startOfDay());
        }
        if ($request->filled('to')) {
            $query->where('starts_at', '<=', $request->date('to')->endOfDay());
        }

        return $query->get();
    }

    /**
     * 予定を登録
     */
    public function store(Request $request)
    {
        $data = $this->validateEvent($request);

        $event = $request->user()->family->events()->create($data);
        $event->members()->sync($data['member_ids'] ?? []);

        // 登録と同時に持ち物リストも作る(空の行は無視)
        $names = collect($data['checklist'] ?? [])
            ->map(fn ($name) => trim((string) $name))
            ->filter()
            ->values();
        $event->checklistItems()->createMany(
            $names->map(fn ($name, $i) => ['name' => $name, 'sort_order' => $i])->all()
        );

        return response()->json($event->load(['members', 'checklistItems']), 201);
    }

    /**
     * 予定を1件取得
     */
    public function show(Request $request, Event $event)
    {
        $this->authorizeFamily($request, $event);

        return $event->load(['members', 'checklistItems']);
    }

    /**
     * 予定を更新
     */
    public function update(Request $request, Event $event)
    {
        $this->authorizeFamily($request, $event);
        $data = $this->validateEvent($request, updating: true);

        $event->update($data);
        if (array_key_exists('member_ids', $data)) {
            $event->members()->sync($data['member_ids']);
        }

        return $event->load(['members', 'checklistItems']);
    }

    /**
     * 予定を削除
     */
    public function destroy(Request $request, Event $event)
    {
        $this->authorizeFamily($request, $event);
        $event->delete();

        return response()->noContent();
    }

    // ほかの家族の予定は「見つからない」扱いにする
    private function authorizeFamily(Request $request, Event $event): void
    {
        abort_unless((int) $event->family_id === (int) $request->user()->family_id, 404);
    }

    private function validateEvent(Request $request, bool $updating = false): array
    {
        $required = $updating ? ['sometimes', 'required'] : ['required'];

        return $request->validate([
            'title' => [...$required, 'string', 'max:255'],
            'starts_at' => [...$required, 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'memo' => ['nullable', 'string'],
            'reminder' => ['sometimes', Rule::in(Event::REMINDERS)],
            'checklist' => ['sometimes', 'array', 'max:50'],
            'checklist.*' => ['nullable', 'string', 'max:100'],
            'member_ids' => [$updating ? 'sometimes' : 'nullable', 'array'],
            // 自分の家族のメンバーだけ指定できる
            'member_ids.*' => [
                'integer',
                Rule::exists('members', 'id')->where('family_id', $request->user()->family_id),
            ],
        ], [
            'title.required' => '予定名を入力してください',
            'starts_at.required' => '開始日時を入力してください',
            'ends_at.after_or_equal' => '終了時刻は開始時刻より後にしてください',
            'member_ids.*.exists' => '選んだメンバーが見つかりません',
        ]);
    }
}
