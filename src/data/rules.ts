export interface RuleEntry {
  id: string;
  title: string;
  label: string;
  text: string;
  keywords: string;
}

export const ruleSections: { name: string; entries: RuleEntry[] }[] = [
  { name: "核心循环", entries: [
    { id: "explore", title: "任务与探索", label: "01", keywords: "交互 丢弃键 物资点",
      text: "完成开场集合后，物资点开放，魔力开始自然恢复。选中快捷栏第九格，按丢弃键切换交互功能。调查武器时注意拾取所需的任务点数。" },
    { id: "investigation", title: "遗体与调查", label: "02", keywords: "尸体 搜查 遗物 调查时间",
      text: "靠近遗体，右键打开遗物背包。首次确认死亡会启动调查流程，开场播报后约有 4 分钟搜集线索。调查保护期间不能直接攻击。" },
    { id: "trial", title: "魔女审判", label: "03", keywords: "开庭 审问 辩论时间",
      text: "存活玩家先进行约 90 秒的初议并票选嫌疑人，再进行约 90 秒的首次审问。若尚未触发处刑，进入最长约 15 分钟的自由辩论。" },
    { id: "execution", title: "投票与处刑", label: "04", keywords: "处刑 处决 最高票",
      text: "普通投票累计两次最高票会触发处刑。超时进入终审，最高票者直接进入处刑流程。被选中者可以坦白，其他人可投票跳过。" },
    { id: "abstain", title: "终审与弃票", label: "05", keywords: "终审 弃票 全员弃票 终审弃票 弃票惩罚 离线免罚",
      text: "普通投票全员弃票后继续审理。终审全员弃票会触发惩罚，若本轮庭审已记录玩家离线，则免除惩罚。闭庭后核对终局，未分胜负则继续任务。" },
  ] },
  { name: "终局判定", entries: [
    { id: "prep-win", title: "预备魔女胜利", label: "HAPPY END", keywords: "",
      text: "越狱进度达到 100，或场上只剩至少一名预备魔女。" },
    { id: "witch-win", title: "魔女阵营胜利", label: "BAD END", keywords: "",
      text: "场上不再有预备魔女与杀意魔女，且仍有魔女或共犯存活。" },
    { id: "killer-win", title: "杀意魔女胜利", label: "TRUE END?", keywords: "",
      text: "场上只剩一名存活者，且该玩家是杀意魔女。" },
    { id: "draw", title: "无人生还", label: "HAPPY END?", keywords: "",
      text: "场上没有任何玩家存活时进入的独立终局。" },
  ] },
  { name: "关键属性", entries: [
    { id: "pressure", title: "魔女化进度", label: "PRESSURE", keywords: "意志力 压力值 魔女化 解放术解锁",
      text: "范围为 0–100，部分旧提示称为压力值。伤害、任务、道具和饰品都可能改变进度。使用解锁道具时，若尚未达标，会显示相对于本分支解锁阈值的百分比。" },
    { id: "mana", title: "魔力 MP", label: "MANA", keywords: "回蓝 魔力恢复 魔力值",
      text: "默认上限 100。允许自然恢复且低于当前上限时，每 40 游戏刻（约 2 秒）恢复 1 MP。手持术式可查看魔力和冷却。开庭时暂存并清空魔力，闭庭后恢复。" },
    { id: "breakdown", title: "低意志事件", label: "BREAKDOWN", keywords: "低意志 转化概率",
      text: "审判外约每 30 秒检定一次。预备魔女进度为 50–60、61–70、71–80、81–90、91–100 时，事件触发率依次为 1.5%、2.5%、5.5%、7.3%、9.3%。触发后另行判定是否转化。" },
    { id: "breakout", title: "越狱进度", label: "BREAKOUT", keywords: "越狱 越狱条件",
      text: "每天早晨会短暂显示进度变化和总值。任务结算时达到 100 即可触发预备魔女胜利，无需等到次日。" },
  ] },
  { name: "对局计分", entries: [
    { id: "tasks", title: "个人任务", label: "TASKS", keywords: "任务得分",
      text: "探索任务完成后加 3 分，预备魔女再加 3 分。调查任务中，预备魔女完成加 12 分，其他身份加 3 分。" },
    { id: "teamwork", title: "集体任务", label: "TEAMWORK", keywords: "集体任务得分",
      text: "预备魔女在收集药物、清扫地板、运送食物三种任务中，每次有效提交或清扫分别加 5、3、6 分。" },
    { id: "vote", title: "庭审投票", label: "VOTE", keywords: "投票得分 庭审得分",
      text: "预备魔女投出有效人选先加 3 分。投给其他玩家时，选中魔女再加 10 分，共犯加 7 分，杀意魔女加 5 分，预备魔女扣 5 分。" },
    { id: "result", title: "终局结算", label: "RESULT", keywords: "结算 结算得分 计分 得分 评分 对局计分 对局得分 积分 胜负加分 结算规则 分数怎么算",
      text: "先按身份调整累计分，再给胜方加 50 分、其他玩家减 50 分。无人生还时跳过胜负加减。最后乘以开局人数，再除以 20，向下取整。" },
    { id: "limits", title: "累计分调整", label: "LIMITS", keywords: "分数上限 分数下限 分数范围",
      text: "低于 −100 分统一按 −100 分计算。−100 至 150 分保持原值。达到 151 分时，预备魔女改为 150 分，其他身份改为 250 分。调整发生在胜负加减之前。" },
    { id: "example", title: "10 人局算例", label: "EXAMPLE", keywords: "计分示例 结算举例",
      text: "预备魔女累计 160 分，先调至 150 分。获胜后加 50 分，按 10 人折算，最终得分为 (150 ＋ 50) × 10 ÷ 20 ＝ 100 分。同样条件下落败则得 50 分。" },
  ] },
];
