import type { DeathProtection, ItemRecord } from "../types/wiki";

const names: Record<string, string> = {
  invisibility: "隐身", regeneration: "生命恢复", absorption: "伤害吸收",
  weakness: "虚弱", speed: "速度", resistance: "抗性提升",
};

function protectionText(protection: DeathProtection) {
  const effects = protection.effects.map(({ id, level, durationTicks }) => {
    const name = names[id.split(":").pop()!] ?? id;
    const rank = ["", "I", "II", "III", "IV", "V", "VI"][level] ?? level;
    return name + " " + rank + "（" + durationTicks / 20 + " 秒）";
  });
  return [protection.clearsEffects && "清除已有状态效果", effects.length && "获得" + effects.join("、")]
    .filter(Boolean).join("，随后") + "。";
}

export function protectionNotes(item: ItemRecord): string[] {
  const { deathProtection, craftedDeathProtection } = item;
  if (!deathProtection) return [];
  const base = protectionText(deathProtection);
  return craftedDeathProtection
    ? ["合成获得时，" + protectionText(craftedDeathProtection), "命令发放时，" + base]
    : [base];
}
