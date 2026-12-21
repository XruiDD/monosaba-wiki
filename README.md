# 囚庭演定 Wiki

《魔法少女的悖演重构》Minecraft 地图中「囚庭演定」玩法的资料站。

## 当前资料版本

按地图数据包内层更新日志标记为 **Beta 2.5.0 pre 3.0**。收录 269 件道具及状态、19 份配方、18 种武器附魔、15 个常规魔法分支以及 2 个特殊分支。开局天赋分配已暂停，21 项旧定义保留在档案页。

- 随机池以开局分配函数为准。补充分配的调试拟构体和活动专属的南瓜幽灵单独标记。
- 数值以执行中的属性表、命令与组件为准。饰品和规则页为人工核对的说明，版本更新时还需核对开局、任务、魔女化、投票和结算函数。
- 合成版雨伞按配方模型显示。其余缺少专用贴图的道具和术式采用带说明的 Lucide 示意图标，资源包补图后优先展示原图。具体记录见 public/data/domain/catalog.json 的 diagnostics.unresolvedAssets。

## 数据架构

Wiki 以同级目录中的最新版数据包和资源包为权威来源，不再维护手写的最终道具表。同步分三层：

1. `public/data/raw/`：无损原始层，保存 SNBT 组件原文、完整 JSON、相关源文件内容及 SHA-256。
2. `public/data/domain/`：领域层，生成可直接用于页面的道具、配方、附魔、魔法、任务、天赋、伤害、状态效果与教程对象。
3. `wiki/overrides.json`：人工覆盖层，仅处理数据包无法表达的展示标签、排序、剧透和资源别名。

详细字段及不变量见 [`wiki/SCHEMA.md`](wiki/SCHEMA.md)。

## 从地图包同步

默认目录结构：

```text
manosaba/
├─ datapacks/manosaba/
├─ resource/
└─ monosaba-wiki/
```

执行写入同步：

```bash
npm run sync-data
```

只检查漂移和数据完整性：

```bash
npm run check-data
```

同步器会验证 ID、来源链、配方与附魔引用、常规随机池的三种术式、魔法解锁条件和图标生成结果。校验时会重新渲染图标，首次运行需下载并校验 Minecraft 1.21.10 客户端资源。

提交前运行：

```bash
npm run check-data
python -m unittest tools.test_wiki
npm run check-render-profile
npm run lint
npm run build
```

可选的浏览器回归检查需要本机 Chrome 和 Python 的 Playwright 包。在构建完成后运行 python tools/check_player_flows.py，检查桌面与手机宽度的搜索定位、历史导航、物品数值和配方关联。

## 前端开发

前端源码使用 TypeScript/TSX，并启用严格类型检查。

```bash
npm ci
npm run dev
```

Vite 开发服务器会从 `public/data/domain/` 按需加载领域数据。页面不直接读取 raw 层，也不从旧 Wiki 文件回填已经被数据包删除的条目。
