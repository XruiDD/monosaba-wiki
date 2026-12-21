# Wiki 数据模型（Schema v3）

同步流水线严格分为三层，前端只读取领域层：

1. `public/data/raw/`：对当前数据包定义的无损导出。SNBT 组件保留原字符串，JSON 配方保留完整对象；`source-files.json` 还保存每个被引用源文件的完整内容和 SHA-256。
2. `public/data/domain/`：供 Wiki 使用的规范化领域对象。它补充稳定 ID、关联、统计字段和来源链，但不会替代或删除 raw 层。
3. `wiki/overrides.json`：唯一允许手工维护的覆盖层，只用于数据包无法表达的中文标签、排序、剧透开关和特殊状态。覆盖会按 `model/name/id` 的顺序合并，不能改写 raw 层。

道具覆盖中的 `manualTags` 仅用于补充需要直接展示给玩家的人工标签，不会替换数据包提取出的 `tags`。

## 公共约束

- 所有生成文件都有 `schemaVersion`；当前版本为 `3`。
- 每个领域对象都有稳定 `id`，并通过 `source` 或 `sources` 回指 raw 层。
- `npm run check-data` 会验证 ID 唯一性、来源完整性、配方可解析性，以及存在新版魔法定义时必须选择新版。
- 生成结果不读取旧 Wiki 数据，也不会保留数据包中已经消失的条目。

## 道具 Item

核心字段：

- `id / name / category / subcategory / categoryTag / tags`
- `category` 仅采用数据包中的明确约定：`item_name=weapon`，以及 lore 任意行的分类标签及其拼写变体；其余统一为 `other`。
- 同模型、同名称存在多份定义时，中文分类行优先于英文标签；多个不同的中文具体分类会使同步失败，避免静默误判。
- `subcategory` 保留命中的明确分类标签，并将英文内部标签归一成玩家可读的中文名称；没有标签时为 `null`。
- `categoryTag` 只用于玩家界面的筛选归并。可近战的远程武器归入远程。武器固定归并为 `近战 / 远程 / 弹药 / 魔法`；卡片标签、详情分类及 `tags` 仍使用数据包原始的 `subcategory`，其他大类沿用 `subcategory`。
- `singleUse` 在 lore 存在独占整行的“一次性”时为 `true`；玩家页面显示“一次性”标签且不显示组件操作间隔。
- `lore`：数据包中的完整文本；`description` 会移除用于分类或内部标记的标签行，供玩家页面展示。
- `descriptionRich` 仅补充含非文本组件的展示行，按原顺序保留 `atlas/sprite`；`description` 继续提供纯文本，供搜索与兼容逻辑使用。
- `minecraft.components`：全部组件，SNBT 来源保持原字符串，JSON 来源保持原对象。
- `minecraft.food / consumable / cooldown / attributes / effects`：常用组件的结构化视图。
- `stats`：从组件和明确格式的 lore 得出的可比较数值，不从旧 Wiki 回填；独占整行的 `90.0s ⌚` 作为玩家冷却时间，并优先于组件中的操作间隔。
- 独占整行的 `10.0 🍖 | 10.0 🍖` 分别解析为玩家侧的饥饿与饱和值，并从展示描述中移除。
- 独占整行的 `21.0 🗡 | 1.0 ⌚ | 3.0 📏` 解析为近战伤害、冷却与攻击距离；`13.0 🏹 | 5.0s ⌚` 解析为远程伤害与冷却。两种属性行都会从描述和普通标签中移除，并优先于组件推导值。
- `recipeIds / sources / image`：配方、原始定义和资源包的来源链。`image.compatibilityFallback` 记录正式物品定义、贴图缺失时启用的无歧义资源包兼容项；资源包补齐正式资源后自动停用。缺少专用贴图或贴图与资源包占位图逐字节相同的条目以 `image.displayPlaceholder` 标记，并在页面上显示带有说明的 Wiki 示意图标。未配置示意图标的新条目才显示名称缩写。
- 覆盖层可设置 `hidden: true`，用于排除点亮状态、内部占位物等不应作为独立道具展示的特殊定义；raw 层仍完整保留其来源。

## 武器附魔 Enchantments

- 从各附魔命名空间的进度图鉴匹配同名附魔定义，同时识别盈电使用的 discription 文件名。图鉴提供展示文本，定义提供等级上限。两者均保留来源。
- 道具的 enchantments 列出初始附魔 ID 和等级。基础伤害保留负值，玩家面板还受附魔和其他属性修正影响。近战三栏中间值记录为 attackSpeed（面板攻速）。近战主动冷却优先使用 use_cooldown.seconds，再使用独立的秒数行。即时触发或持续使用的道具隐藏零值和约定的极长消耗时长，原值仍在 minecraft.consumable 中。
- deathProtection 保存死亡保护触发的清除状态标记、实际效果等级和游戏刻数。合成结果与发放版本不同时，craftedDeathProtection 另存合成版数值。
- recipeIds 由配方最终产出 ID 反向建立，使用该道具作为原料的配方单独从 ingredients 查询。
- 解析物品组件时以等号分隔键值，保留命名空间中的冒号。仪礼剑未激活形态的冷却范围取自发放函数的各人数档位。塔罗牌耐久宏归入初始物品，原始命令保留在 raw 层。
- 当前龙息的独立测试定义引用了包内不存在的 fumo:corrosion，没有发现发放该武器的调用。该定义与内部占位物一起保留在 raw 层。

## 魔法 Magic

- 当前以 magic/function/give 下的数字目录和 magic_a、magic_b、magic_c 文件识别分支。旧格式仍可解析。常规分配区间从 sort_random.mcfunction 读取，缺失任意一种术式即报错。
- 当前 1–15 号进入常规池，10000 号用于补充分配，10001 号用于万圣活动。16 号为池外未启用模板，保留原文，暂不展示。
- 通常术和联携术开局可用。解放术比较 witchProg 是否大于等于 unlock_value，使用第八格解锁道具。魔女与共犯直接解锁。
- 冷却按秒与十分之一秒合并。技能自管计时的情况另读结束函数。面板中保留吟唱、距离及浮动消耗上限。raw 中保留物品说明原文。

## 配方 Recipe

- 保留 `type / pattern / ingredients / result` 的规范化视图。
- `rawDocument` 保存原配方 JSON；`result.itemId` 关联领域道具。
- 同名但组件状态不同的配方可通过覆盖层的 `stageLabel` 补充玩家可读的步骤说明；道具名称、描述、材料、产物及链接仍完全取自数据包。

## 任务、天赋、伤害、状态效果与教程

- 任务保留宏调用的全部字段和 `rawPayload`。
- 天赋保留名称、颜色、效果、叙事说明、实现函数和进度图标。
- 伤害机制保留全部源函数，并列出阶段、记分板目标、消息和命令类型。
- 状态效果聚合实现函数中的 `effect give` 与道具组件中的效果，并保留每次应用的原始指令。
- 教程同时保留 Markdown 文档与所有流程函数原文；页面旁白以 `cam*_warden_said.mcfunction` 中实际执行的 `tellraw` 为准。
