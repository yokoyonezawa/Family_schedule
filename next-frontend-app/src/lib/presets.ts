export type Preset = {
  label: string;
  items: string[];
};

export const PRESETS: Preset[] = [
  { label: "🌳 公園", items: ["水筒", "お弁当", "レジャーシート", "帽子", "タオル", "着替え"] },
  { label: "🏥 病院", items: ["保険証", "母子手帳", "診察券", "お薬手帳"] },
  { label: "🚗 お出かけ", items: ["水筒", "おやつ", "着替え", "タオル", "ティッシュ", "財布"] },
  { label: "🏫 保育園", items: ["水筒", "お弁当", "着替え", "タオル", "おむつ", "連絡帳"] },
  { label: "🏃 習い事", items: ["水筒", "着替え", "タオル", "上履き"] },
];
