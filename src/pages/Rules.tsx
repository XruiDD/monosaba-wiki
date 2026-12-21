import { useEffect, useState } from "react";
import { FACTIONS } from "../data/constants";
import type { StyleWithVariables } from "../types/wiki";

export default function RulesPage({ focus }: { focus: string | null }) {
  const [pulse, setPulse] = useState<string | null>(null);

  useEffect(() => {
    if (!focus) return;
    setPulse(focus);
    setTimeout(() => {
      const el = document.querySelector(`[data-faction-id="${focus}"]`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
    const t = setTimeout(() => setPulse(null), 2400);
    return () => clearTimeout(t);
  }, [focus]);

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
            data-faction-id={f.id}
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

      <div className="divider">核心循环</div>
      <div className="loop-flow">
        {[
          {k: "01", t: "任务与探索", d: "完成开场集合后，物资点开放，魔力开始自然恢复。选中快捷栏第九格，按丢弃键切换交互功能。调查武器时注意拾取所需的任务点数。"},
          {k: "02", t: "遗体与调查", d: "靠近遗体，右键打开遗物背包。首次确认死亡会启动调查流程，开场播报后约有 4 分钟搜集线索。调查保护期间不能直接攻击。"},
          {k: "03", t: "魔女审判", d: "存活玩家先进行约 90 秒的初议并票选嫌疑人，再进行约 90 秒的首次审问。若尚未触发处刑，进入最长约 15 分钟的自由辩论。"},
          {k: "04", t: "投票与处刑", d: "普通投票累计两次最高票会触发处刑。超时进入终审，最高票者直接进入处刑流程。被选中者可以坦白，其他人可投票跳过。"},
          {k: "05", t: "继续或结束", d: "普通投票全员弃票后继续审理。终审全员弃票会触发惩罚，若本轮庭审已记录玩家离线，则免除惩罚。闭庭后核对终局，未分胜负则继续任务。"},
        ].map((s) => (
          <div key={s.k} className="loop-step card">
            <div className="corner tl"/><div className="corner tr"/>
            <div className="corner bl"/><div className="corner br"/>
            <div className="ls-num mono">{s.k}</div>
            <div className="ls-title serif">{s.t}</div>
            <div className="ls-desc">{s.d}</div>
          </div>
        ))}
      </div>

      <div className="divider">终局判定</div>
      <div className="attrs-grid">
        {[
          {n: "预备魔女胜利", en: "HAPPY END", d: "越狱进度达到 100，或场上只剩至少一名预备魔女。"},
          {n: "魔女阵营胜利", en: "BAD END", d: "场上不再有预备魔女与杀意魔女，且仍有魔女或共犯存活。"},
          {n: "杀意魔女胜利", en: "TRUE END?", d: "场上只剩一名存活者，且该玩家是杀意魔女。"},
          {n: "无人生还", en: "HAPPY END?", d: "场上没有任何玩家存活时进入的独立终局。"},
        ].map((ending) => (
          <div key={ending.en} className="attr-card card">
            <div className="corner tl"/><div className="corner tr"/>
            <div className="corner bl"/><div className="corner br"/>
            <div className="attr-en mono accent">{ending.en}</div>
            <div className="attr-zh serif">{ending.n}</div>
            <div className="attr-desc muted">{ending.d}</div>
          </div>
        ))}
      </div>

      <div className="divider">关键属性</div>
      <div className="attrs-grid">
        {[
          {n: "魔女化进度", en: "PRESSURE", d: "范围为 0–100，部分旧提示称为压力值。伤害、任务、道具和饰品都可能改变进度。使用解锁道具时，若尚未达标，会显示相对于本分支解锁阈值的百分比。"},
          {n: "魔力 MP", en: "MANA", d: "默认上限 100。允许自然恢复且低于当前上限时，每 40 游戏刻（约 2 秒）恢复 1 MP。手持术式可查看魔力和冷却。开庭时暂存并清空魔力，闭庭后恢复。"},
          {n: "低意志事件", en: "BREAKDOWN", d: "审判外约每 30 秒检定一次。预备魔女进度为 50–60、61–70、71–80、81–90、91–100 时，事件触发率依次为 1.5%、2.5%、5.5%、7.3%、9.3%。触发后另行判定是否转化。"},
          {n: "越狱进度", en: "BREAKOUT", d: "每天早晨会短暂显示进度变化和总值。任务结算时达到 100 即可触发预备魔女胜利，无需等到次日。"},
        ].map((a) => <RuleCard key={a.en} {...a}/>)}
      </div>

      <div className="divider">对局计分</div>
      <div className="attrs-grid">
        {[
          {n: "个人任务", en: "TASKS", d: "探索任务完成后加 3 分，预备魔女再加 3 分。调查任务中，预备魔女完成加 12 分，其他身份加 3 分。"},
          {n: "集体任务", en: "TEAMWORK", d: "预备魔女在收集药物、清扫地板、运送食物三种任务中，每次有效提交或清扫分别加 5、3、6 分。"},
          {n: "庭审投票", en: "VOTE", d: "预备魔女投出有效人选先加 3 分。投给其他玩家时，选中魔女再加 10 分，共犯加 7 分，杀意魔女加 5 分，预备魔女扣 5 分。"},
          {n: "终局结算", en: "RESULT", d: "有阵营获胜时，系统先对累计分进行范围处理，再给胜方加 50 分、其余玩家扣 50 分，最后按开局人数除以 20 的比例折算。"},
        ].map((a) => <RuleCard key={a.en} {...a}/>)}
      </div>
    </div>
  );
}

function RuleCard({ n, en, d }: { n: string; en: string; d: string }) {
  return (
    <div className="attr-card card">
      <div className="corner tl"/><div className="corner tr"/>
      <div className="corner bl"/><div className="corner br"/>
      <div className="attr-en mono accent">{en}</div>
      <div className="attr-zh serif">{n}</div>
      <div className="attr-desc muted">{d}</div>
    </div>
  );
}
