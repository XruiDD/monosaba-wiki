/* ============================================
   囚庭演定 Wiki · 常量 & 解析工具
   ============================================ */

export const GROUP_COLORS = {
  green:  "#50f77a",
  orange: "#ffd085",
  pink:   "#ffd0f6",
  yellow: "#ffff85",
};

export const FACTIONS = [
  {
    id: "witch", zh: "魔女阵营", en: "WITCH",
    color: "#c93c38",
    gist: "魔女和共犯共同获胜。让所有预备魔女和杀意魔女出局，本阵营至少存活一人。",
    detail: [
      "魔女开局有 4 点基础护甲，共犯有 10 点。双方能看到同阵营名单，解放术直接解锁。",
      "第一天第二轮任务结束后，只有魔女获得仪礼剑。激活后持续约 10 秒，基础伤害为 21。",
      "仪礼剑冷却随开局人数缩短。6 人以内为 400 秒，7–9 人为 350 秒，10–12 人为 300 秒，13–15 人为 250 秒，16–18 人为 200 秒，19–20 人为 180 秒。",
    ],
  },
  {
    id: "witch_prep", zh: "预备魔女", en: "PREP.",
    color: "#c2a55a",
    gist: "越狱进度达到 100，或场上只剩预备魔女时获胜。",
    detail: [
      "初始可用通常术和联携术。魔女化进度达到各自的阈值后，使用第八格的解锁道具开启解放术。",
      "开局使用完整的基础攻击伤害。完成调查任务能推进越狱，其他阵营完成同类任务则会拖慢进度。",
      "魔女化进度达到 50 后，可能遭遇异常状态或触发低意志事件。",
    ],
  },
  {
    id: "witch_kill", zh: "杀意魔女", en: "KILLER",
    color: "#8a1f1b",
    gist: "预备魔女在低意志事件中有机会转化为杀意魔女。成为唯一的幸存者即可获胜。",
    detail: [
      "转化后的身份只通知本人。杀意魔女独立行动，魔女和共犯也是对手。",
      "常规对局中，转化时基础护甲设为 4，并持续刷新生命恢复 II。",
      "魔女化进度仍会影响负面状态。利用任务取得武器点数，留意调查和开庭时机。",
    ],
  },
];

export interface Tweaks {
  variant: "gothic" | "monitor" | "paper";
  showWardenQuotes: boolean;
  density: "comfortable" | "compact";
}

export const TWEAK_DEFAULTS: Tweaks = {
  variant: "monitor",
  showWardenQuotes: true,
  density: "comfortable",
};

export function typeLabel(t: string) {
  const labels: Record<string, string> = {
    weapon: "武器", equipment: "装备", prop: "道具", medical: "医药", food: "食物",
    material: "材料", tool: "工具", arcane: "魔法", accessory: "饰品",
    system: "系统",
    clue: "线索", archive: "档案", other: "杂项",
  };
  return labels[t] || t;
}

export function pageLabel(p: string) {
  const labels: Record<string, string> = { home:"首页", items:"道具大全", recipes:"合成配方", magics:"魔法总表", talents:"天赋档案", chars:"饰品图鉴", tasks:"任务档案", systems:"伤害机制", rules:"规则与阵营", tutorial:"典狱长旁白" };
  return labels[p] || "";
}
