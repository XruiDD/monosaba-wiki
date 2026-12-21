/* =========================================================
   饰品数据 · 来自原作《囚庭演定》的 16 件饰品
   分队颜色：green / orange / pink / yellow
   ========================================================= */

export type TeamId = "green" | "orange" | "pink" | "yellow";

export interface AccessoryRecord {
  slug: string;
  name: string;
  team: TeamId;
  img: string;
  effect: string;
}

export interface ComboRecord {
  tier: "main" | "minor" | "easter";
  members: string[];
  name: string;
  effect: string;
}

export const TEAM: Record<TeamId, string> = {
  green:  "#50f77a",
  orange: "#ffd085",
  pink:   "#ffd0f6",
  yellow: "#ffff85",
};

// 按 plugins:function/give_plugins 的 item_model 对应头像。
// 效果取自 plugins/function/effect、asks 以及伤害、庭审和死亡判定。
export const ACC_DATA: AccessoryRecord[] = [
  { slug: "yuki", name: "月代雪", team: "green", img: "yuki.png",
    effect: "开局生命上限乘以 0.5，随死亡人数占比增加，倍率最高为 1.5。有人死亡时额外增加 15 点魔女化进度。" },
  { slug: "maago", name: "宝生玛格", team: "green", img: "maago.png",
    effect: "攻击实体时获得 1 秒生命恢复 III，魔女化进度降低 1 点。使用塔罗牌时不会抽到倒吊人。" },
  { slug: "arisa", name: "紫藤亚里沙", team: "green", img: "arisa.png",
    effect: "攻击时获得 6 秒抗火，并有 45% 概率发射火球。" },
  { slug: "sherii", name: "橘雪莉", team: "green", img: "sherii.png",
    effect: "攻击伤害先增加 2.5 点，再乘以 0.6。低基础伤害的武器更能受益。" },
  { slug: "hiro", name: "二阶堂希罗", team: "orange", img: "hiro.png",
    effect: "流血时攻击速度翻倍。魔女化进度上限为 50。作为预备魔女时，免除 5 格内有人死亡带来的 30 点额外压力。" },
  { slug: "meruru", name: "冰上梅露露", team: "orange", img: "meruru.png",
    effect: "受伤时有概率恢复生命，剩余生命比例越低越容易触发。每 2 秒让魔女化进度向 40 靠近 1 点。" },
  { slug: "miria", name: "佐伯米莉亚", team: "orange", img: "miria.png",
    effect: "每 16 秒使附近 4 格内的其他玩家降低 1 点魔女化进度，自己净增加 1 点。" },
  { slug: "kurobe", name: "看守", team: "orange", img: "kurobe.png",
    effect: "移速基础值增加 0.005。受击时获得 1 秒伤害吸收 I，右键可将饰品兑换为发带。" },
  { slug: "ema", name: "樱羽艾玛", team: "pink", img: "ema.png",
    effect: "每 3 秒为最近的另一名玩家降低 1 点魔女化进度。场上至少有 4 名存活玩家时，每 5 秒刷新伤害吸收 I。" },
  { slug: "warden", name: "典狱长", team: "pink", img: "warden.png",
    effect: "在审判庭可免除一次投票处刑。触发后消耗饰品，生命上限降至原来的 40%。" },
  { slug: "reia", name: "莲见蕾雅", team: "pink", img: "reia.png",
    effect: "潜行并瞄准约 20 格内的玩家，强制目标转向自己。视线受方块阻挡，冷却 3 秒。" },
  { slug: "anan", name: "夏目安安", team: "pink", img: "anan.png",
    effect: "体型缩至 80%。生命值不高于 10 且 5 格内有其他玩家时，使 6 格内的其他玩家硬直 6 秒。期间目标无法移动、跳跃或攻击，并获得抗性提升 I。冷却 30 秒。" },
  { slug: "hanna", name: "远野汉娜", team: "yellow", img: "hanna.png",
    effect: "潜行时失去重力，获得缓降，潜行速度变为原来的 3 倍。" },
  { slug: "noa", name: "城崎诺亚", team: "yellow", img: "noa.png",
    effect: "生命上限乘以 0.8。让书与笔在身边落地可召唤同队动物，署名可指定种类。召唤物离开约 9 格会被传送回来。生命未满时潜行可消耗最近的召唤物恢复生命。" },
  { slug: "koko", name: "泽渡可可", team: "yellow", img: "koko.png",
    effect: "显示约 20 格内准星正指向你且视线未被遮挡的玩家人数。其他玩家身上还会出现仅自己可见的粒子，可用于寻找隐身目标。" },
  { slug: "nanoka", name: "黑部奈叶香", team: "yellow", img: "nanoka.png",
    effect: "周围 6 格没有其他玩家时，每 3 秒恢复 1 点饱食度，并降低 1 点魔女化进度。可以避开看守的攻击。" },
];

export const COMBO_DATA: ComboRecord[] = [
  { tier: "main", members: ["ema", "yuki", "hiro"], name: "艾玛 · 雪 · 希罗", effect: "每秒额外回复 1 点魔力。" },
  { tier: "main", members: ["yuki", "meruru", "warden"], name: "雪 · 梅露露 · 典狱长", effect: "梅露露受击恢复触发时，生命恢复由 III 提高到 IV，持续 1 秒。" },
  { tier: "main", members: ["ema", "yuki", "meruru"], name: "艾玛 · 雪 · 梅露露", effect: "攻击未被格挡、伤害至少为 3 且目标生命上限大于 10 时，使其生命上限降低 1 点。" },
  { tier: "main", members: ["ema", "sherii", "hanna"], name: "艾玛 · 雪莉 · 汉娜", effect: "幸运值翻倍，增加任务奖励中稀有物品的获取机会。" },
  { tier: "minor", members: ["yuki", "hiro"], name: "雪 · 希罗", effect: "基础生命上限增加 2 点。雪在玩家死亡时增加的魔女化进度变为 30 点。" },
  { tier: "minor", members: ["hiro", "ema"], name: "希罗 · 艾玛", effect: "获得抗性提升 I。" },
  { tier: "minor", members: ["hanna", "sherii"], name: "汉娜 · 雪莉", effect: "选择一名玩家绑定为伴侣，自己的生命上限和攻击伤害乘以 1.5。伴侣死亡时自己也会死亡。" },
  { tier: "minor", members: ["anan", "noa"], name: "安安 · 诺亚", effect: "诺亚的生命上限倍率变为 0.5，可召唤怪物。新召唤物的攻击伤害为 1，消耗召唤物时的生命恢复增强。" },
  { tier: "minor", members: ["nanoka", "kurobe"], name: "奈叶香 · 看守", effect: "濒死时免死并与远处玩家交换位置，同时消耗看守饰品换取发带。" },
  { tier: "minor", members: ["hiro", "noa"], name: "希罗 · 诺亚", effect: "诺亚召唤的生物获得随机增益。" },
  { tier: "minor", members: ["hiro", "reia"], name: "希罗 · 蕾雅", effect: "在庭审中投给玩家的一票按两票计算。" },
  { tier: "minor", members: ["ema", "arisa"], name: "艾玛 · 亚里沙", effect: "亚里沙攻击时发射火球的概率提高至 100%。" },
  { tier: "minor", members: ["maago", "meruru"], name: "玛格 · 梅露露", effect: "玛格攻击时降低的魔女化进度变为 2 点。" },
  { tier: "minor", members: ["anan", "miria"], name: "安安 · 米莉亚", effect: "两件饰品的冷却减半。安安的硬直每 15 秒可触发一次，米莉亚每 8 秒生效一次。" },
  { tier: "minor", members: ["kurobe", "warden"], name: "看守 · 典狱长", effect: "与实体交互的距离增加 10%。" },
  { tier: "easter", members: ["ema", "sherii", "hanna", "meruru"], name: "艾玛 · 雪莉 · 汉娜 · 梅露露", effect: "额外提供 4 点护甲值和 4 点盔甲韧性。" },
];
