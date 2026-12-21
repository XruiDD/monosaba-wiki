import { useEffect, useState } from "react";
import { ruleSections } from "../data/rules";
import { FACTIONS } from "../data/constants";
import type { StyleWithVariables } from "../types/wiki";

export default function RulesPage({ route }: { route: { focus: string | null } }) {
  const [pulse, setPulse] = useState<string | null>(null);

  useEffect(() => {
    const { focus } = route;
    if (!focus) return;
    const target = document.getElementById("rule-" + focus);
    if (!target) return;
    setPulse(focus);
    const frame = requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "instant", block: "center" });
      target.focus({ preventScroll: true });
    });
    const timer = setTimeout(() => setPulse(null), 2400);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [route]);

  return (
    <div>
      <div className="page-head">
        <div className="page-kicker">卷 · 伍 · THE ORDER</div>
        <h1 className="page-title">规则与阵营</h1>
        <p className="page-dek">
          以下规则适用于常规对局。预备魔女可以靠任务越狱，也可以在审判中找出对手。魔女、共犯和杀意魔女各有自己的胜利条件。
        </p>
        <div className="warden-quote">「规则这种东西——你打破过，就会开始怕它。」— 典狱长</div>
      </div>

      <div className="divider">三方阵营</div>
      <div className="factions-grid">
        {FACTIONS.map((f) => (
          <div
            key={f.id}
            id={"rule-" + f.id} tabIndex={-1} data-faction-id={f.id}
            className={`faction-card card ${pulse === f.id ? "focus-pulse" : ""}`}
            style={{"--f-color": f.color} as StyleWithVariables}
          >
            <div className="corner tl"/><div className="corner tr"/>
            <div className="corner bl"/><div className="corner br"/>
            <div className="faction-head">
              <div className="faction-ko mono">{f.en}</div>
              <div className="faction-zh serif">{f.zh}</div>
            </div>
            <div className="faction-gist serif">{f.gist}</div>
            <div className="divider" style={{margin: "14px 0 10px"}}>条款</div>
            <ul className="faction-list">
              {f.detail.map((d, i) => <li key={i}>{d}</li>)}
            </ul>
          </div>
        ))}
      </div>

      {ruleSections.map(({ name, entries }) => {
        const loop = name === "核心循环";
        return (
          <section key={name} aria-label={name}>
            <div className="divider">{name}</div>
            <div className={loop ? "loop-flow" : "attrs-grid"}>
              {entries.map(({ id, label, title, text }) => (
                <article
                  key={id} id={"rule-" + id} tabIndex={-1}
                  className={(loop ? "loop-step" : "attr-card") + " card" + (pulse === id ? " focus-pulse" : "")}
                >
                  <div className="corner tl"/><div className="corner tr"/>
                  <div className="corner bl"/><div className="corner br"/>
                  <div className={loop ? "ls-num mono" : "attr-en mono accent"}>{label}</div>
                  <h2 className={loop ? "ls-title serif" : "attr-zh serif"}>{title}</h2>
                  <div className={loop ? "ls-desc" : "attr-desc muted"}>{text}</div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
