import { useEffect, useRef, useState } from "react";
import { MinecraftItemIcon } from "../components/MinecraftItemIcon";
import type { MagicRecord } from "../types/wiki";

interface MagicsPageProps {
  magics: MagicRecord[];
  focus: string | null;
}

export default function MagicsPage({ magics, focus }: MagicsPageProps) {
  const [pulse, setPulse] = useState<number | null>(null);
  const pulseRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!focus) return;
    const id = Number.parseInt(focus, 10);
    if (Number.isNaN(id)) return;
    setPulse(id);
    // Wait for the selected tab and fonts before positioning tall mobile cards.
    let cancelled = false;
    void document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (!cancelled) document.querySelector(`[data-magic-id="${id}"]`)?.scrollIntoView({ behavior: "instant", block: "start" });
    }));
    if (pulseRef.current) clearTimeout(pulseRef.current);
    pulseRef.current = setTimeout(() => setPulse(null), 2400);
    return () => {
      cancelled = true;
      if (pulseRef.current) clearTimeout(pulseRef.current);
    };
  }, [focus]);

  return (
    <div>
      <div className="page-head">
        <div className="page-kicker">卷 · 贰 · GRIMOIRE</div>
        <h1 className="page-title">魔法总表</h1>
        <p className="page-dek">
          常规随机池有 {magics.filter((m) => m.profile.inRandomPool).length} 个分支，另列补充分配和活动专属魔法。
          第六至八格依次放置通常术、联携术和解放术。前两种开局可用，解锁道具冷却 60 秒，进度不足时会显示领悟百分比。资源包未提供专用贴图的术式使用 Wiki 线条示意图。
        </p>
        <div className="warden-quote">「魔力可以自动恢复，但你心里坏掉的那一块不会。」— 典狱长</div>
      </div>
      <div className="magics-grid">
        {magics.map((magic) => <MagicCard key={magic.id} magic={magic} pulse={pulse === magic.id} focus={focus}/>)}
      </div>
    </div>
  );
}

function MagicCard({ magic, pulse, focus }: { magic: MagicRecord; pulse: boolean; focus: string | null }) {
  const [variantIndex, setVariantIndex] = useState(0);
  useEffect(() => {
    const target = magic.variants.findIndex((entry) => [magic.id, entry.id].join("/") === focus);
    if (target >= 0) setVariantIndex(target);
  }, [magic, focus]);
  const safeIndex = Math.min(variantIndex, Math.max(0, magic.variants.length - 1));
  const variant = magic.variants[safeIndex];
  if (!variant) return null;
  const description = variant.lore.filter((line) => (
    line !== variant.kind && !(line.includes("⌚") && line.includes("🔮") && /\d/.test(line))
  ));

  return (
    <article data-magic-id={magic.id} className={`card magic-card ${pulse ? "focus-pulse" : ""}`}>
      <div className="corner tl"/><div className="corner tr"/><div className="corner bl"/><div className="corner br"/>
      <div className="magic-head">
        <div className="icon-frame">
          <MinecraftItemIcon image={variant.image} className="pixel" alt={variant.name}/>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="page-kicker" style={{ marginBottom: 2 }}>MAGIC · {String(magic.id).padStart(2, "0")}</div>
          <div className="magic-name serif">{magic.name}</div>
          <div className="muted">{[magic.profile.characterName, magic.availability, magic.profile.difficulty].filter(Boolean).join(" · ")}</div>
        </div>
      </div>

      {magic.profile.specialty && <div className="magic-specialty">{magic.profile.specialty}</div>}
      <div className="magic-tabs">
        {magic.variants.map((entry, index) => (
          <button key={entry.id} className={`mtab ${safeIndex === index ? "active" : ""}`} onClick={() => setVariantIndex(index)}>
            {entry.kind}
          </button>
        ))}
      </div>

      <div className="magic-name-row">
        <span className="variant-name serif">{variant.kind} · {variant.name}</span>
      </div>

      {variant.stats.unlockCondition && magic.id !== 10001 && (
        <div className="magic-unlock">
          <span>预备魔女解锁条件</span>
          <strong>{variant.stats.unlockCondition}</strong>
        </div>
      )}

      <div className="magic-stats">
        {variant.stats.range != null && <div className="stat"><span className="k">距离</span><span className="v">{variant.stats.range} 格</span></div>}
        {variant.stats.chantSeconds != null && <div className="stat"><span className="k">吟唱</span><span className="v">{variant.stats.chantSeconds}s</span></div>}
        {variant.stats.mpCost != null && <div className="stat"><span className="k">MP</span><span className="v">{variant.stats.mpCost}{variant.stats.maxMpCost != null && <>–{variant.stats.maxMpCost}</>}</span></div>}
        {variant.stats.cooldownSeconds != null && <div className="stat"><span className="k">CD</span><span className="v">{variant.stats.cooldownSeconds}s</span></div>}
        {variant.stats.duration && <div className="stat"><span className="k">持续</span><span className="v">{variant.stats.duration}</span></div>}
      </div>

      <div className="magic-desc">
        {magic.id === 1 && variant.id === "a" && <p>0.3 秒是连续放置的间隔。冰花另有充能计时，每次从 20 开始倒数，归零后的下一次检查补充 1 枚。</p>}
        {magic.id === 5 && variant.id === "a" && <p>启动消耗 1 MP，空中每秒再消耗 4 MP。关闭后开始冷却。</p>}
        {description.length > 0
          ? description.map((line, index) => <p key={index}>{line}</p>)
          : <p className="faint">（无描述）</p>}
      </div>
    </article>
  );
}
