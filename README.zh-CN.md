> [English](README.md) · 中文

# dsh-agent-team-roles

[多端协作与发布接入指南](docs/multi-project.md) · [产品清单示例](docs/product.example.json)

面向 DeepSeek Harness 官方 Agent Teams 运行时的**通用团队引擎 + 领域模板包**。

这是一个**伴生插件**：`@deepseek-ai/dsh-experimental-agent-team` 继续负责成员名册（roster）、成员间消息、共享任务板和成员生命周期；本插件补上官方运行时没有的部分——可复用的角色定义、按角色召唤、命令级命令策略（denyCommands），以及成员运行中持续更新的“已学规则”层。

**引擎与领域分离**：插件本体（`src/`）只包含对任何领域都成立的机制——召唤与复用、握手协议、工具守卫、并发调度纪律、规则学习；具体流程（谁检视谁、谁先谁后、禁止什么命令）全部是数据，来自内置的 `software-dev` 模板包或你自己编写的模板。不应用任何模板、`leadPlaybook` 为空时，插件退化为纯通用调度引擎，完全可用。

## 功能

- **Lead 断网恢复**：在插件设置 → 引擎设置 `leadRecoveryHours`（默认 12 小时，0 关闭，最多 72）。仅 Team Lead 因 `TRANSPORT`、`TIMEOUT` 或临时 `SERVER` 错误结束一轮后，按 1、3、5、10、15、30 分钟（此后每 30 分钟）等待再唤醒。等待从每次失败结束算起，总窗口从首次失败算起。新轮次会消耗额度，不直接重发工具或成员任务。重启后只恢复本插件记录且仍匹配原失败轮次的会话；提交不确定时请核对现场后手动继续。在 **Lead 状态** 查看次数和下次时间；停止全部（`/team-stop all`）或归档会取消恢复。供应商的 `retryPolicy` 独立配置，不受此开关影响。
- **设置里管理角色预设**：每个角色有 id、职责、常驻提示词（standing prompt）、可选模型路由与推理强度、工具策略、私有技能。
- **按角色召唤**：Lead 调用 `spawn_team_member({ role, prompt })`，而不是官方的临时召唤工具。角色提示词、模型路由、工具策略、技能与已学规则会在成员首轮请求前装进它的 Agent 作用域。
- **自更新角色提示词**：成员或 Lead 通过 `remember_role_rule` / `record_role_feedback` 记录长期要求。持久规则写入插件的 volatile Config；成员的提示词段在每次组装时重新读取，因此**下一步**就生效，同时持久化给后续实例。`session` 规则只存在内存中。
- **规则审阅**：设置页列出已学规则的状态、证据次数和来源，可修改状态与内容、停用或删除；方向（polarity）只能在新增规则时选择。
- **`general` 兜底角色**：默认自带且可编辑，处理没有专门角色匹配的任务；移除官方临时出口后仍保留派活能力。
- **移除临时出口**：官方 `spawn_teammate` 被工具守卫（tool guard）拦截，Lead 被明确要求使用带角色的 `spawn_team_member`。
- **Team Lead 预设**：插件自带一个 `team-lead` Agent 预设（调度型 Leader），并在左侧主导航提供 **Agent 团队角色** 入口。手动拉取成员只在 Team Lead 预设的会话中开放。
- **PM 的 UI demo**：PM 仍然只读，唯一例外是 `write_ui_demo` 与 `list_ui_demos`：只能写工作区 `design/demos/` 下的文本文件（html/htm/css/js/mjs/svg/json，单文件 ≤ 2MB），有扩展名白名单、路径穿越与工作台保留文件名（design.json、tweaks.json 等）校验。
- **复制会话后的成员注册表重绑**：`@local/session-copy` 复制会话树（含子会话）后，新根会话得到全新 id，而成员注册表（`members.json` 快照，按根会话 id 键控）仍留在源会话上。复制插件会在复制日志尾部追加一条可忽略的 `session-copy/origin` 来源标记事件；本插件在团队根会话首次激活且注册表为空时读取该标记，把源根的全部成员快照（冻结角色、路由、executor）克隆到新根——复制出的团队与原团队拥有同样的成员配置，源会话的记录保持不动。会话级规则（本就不持久）与全局角色规则不受复制影响。demo 根强制落在团队工作区内：以 Team 根会话 cwd 为准（不回退宿主目录，解析不到工作区就不安装写工具），写入前按真实路径校验 `design/demos` 确在真实工作区内，符号链接指向外部一律拒绝。目录结构即右侧「设计工作台」的设计目录格式（一屏一个 HTML、tokens.css、icons.svg、mock.json），写完可直接在工作台打开预览；截图与真实尺寸验收仍交 TSE/DEV。角色配置里即使误加了 `write`/`edit`，PM 调用也会被守卫拒绝。
- **团队状态核对** 默认启用 `teamStatusCheck`。仅在刷新名册成功后纠正等待状态。聊天疑问句自动补问 `chatQuestionNudge` 默认关闭。两项都可以在设置中修改。
- **自动化任务**：Team Lead 可以挂载并使用 DSH 的定时任务（`schedule_create`、`schedule_edit`、`schedule_list`、`schedule_view`）。被委派的成员不能自己管理计划任务（DSH 原生限制），需要定时/自动化时把目的、频率和指令报给 Lead，由 Lead 创建和维护。
- **Lead 状态面板**：Team Lead 会话右侧栏展示当前目标、本轮进展、下一步、所有等你决定的事项，以及团队正在等待的外部依赖（CI、供应商、其他团队等，只读、不需要你操作）。选项保留各自的优点与代价，整批核对后确认；Lead 每轮刷新状态。面板读取 Harness 原生定时提问，对话与面板共用同一条回答路径。

## 环境要求

- DeepSeek Harness `>=0.2.2-rc.1 <0.3.0`。
- 已启用 Agent Teams 的 profile。两种 Team 运行时都支持：已停用的 `@deepseek-ai/dsh-experimental-agent-team-profile` 组合，以及当前 DSH 使用的、基于 subagent 的 `@deepseek-ai/dsh-agent-team`。当旧版 `ctx.agentTeams.tryMembership` API 不存在时，插件会把成员关系、创建成员与消息转发映射到 `ctx.subagents`（`rootOf`、`namesOf`、`startActivation`、`resolveName`、`sendMessage`）。
- 具备 Settings 与所需 Client 服务的 Web 或 Desktop profile。

本插件不 fork、不修改官方包，也不依赖 `dsh-agent-team-presets`。

## 安装

从本仓库安装：

```sh
dsh plugin --profile desktop add /absolute/path/to/dsh-agent-team-roles
```

或在 GUI 中 **插件 → 添加插件**，填入本目录绝对路径后安装。bundle patch 会注册一行 `agent-team-roles`。

安装后打开 **设置 → Agent 团队角色**，默认已有 `general` 角色。

设置页修改全局配置。宽屏可以在左侧切换角色，角色超过 5 个时支持按名称或 ID 搜索。窄屏使用下拉选择。切换角色保留本页修改，点击「保存」会保存本页全部角色。内置 `general` 可以编辑，但不能改 ID 或删除。

模型链模板默认折叠，保存模板只更新模板库。添加规则和编辑闸门时，先完成对应表单，再点顶部「保存」。刷新、切换设置页签或关闭团队弹窗中的设置前，系统会提示处理未保存的内容。

## Lead 状态面板

在 **Team Lead** 根会话中，点击 **Lead 状态**，在右侧栏和聊天并排查看当前目标、最近进展、下一步及待你审核的问题。每个会话独立更新；当 Lead 尚未汇报本轮进展时，面板保留上次更新并标记为上一轮。

需要你拍板时，Lead 使用 Harness 的原生提问，并在选项中注明优点和代价。可在面板里比较、选择并确认。面板与聊天中的提问共用同一份答复，不需要重复提交。选择已送达但还没被 Lead 接收时，面板会保留对应状态；超时或明确跳过都不代表同意。

面板需要支持右侧栏和定时提问的 Harness 客户端。升级前已经打开的 Team Lead 会话可能仍保留旧预设；若新问题没有进入面板，请新建 Team Lead 会话。

## 配置角色

| 字段 | 含义 |
|---|---|
| 角色 ID | 稳定身份，也是默认 teammate 目标；小写 kebab-case，`lead` 保留。 |
| 显示名称 | 给 Lead 与设置页看的名字。 |
| 职责描述 | 一行职责，供 Lead 选人；最长 200 字符。 |
| 角色提示词 | 成员的常驻人设（persona）；最长 12000 字符。 |
| 提供方 / 模型 / 推理强度 | 可选成员路由；提供方和模型必须同时填写或同时留空，都留空则继承当前会话路由。 |
| 工具策略 | `all` 或自定义白名单。自定义策略也会拒绝未列出的作用域 Team 工具。 |
| 私有技能 | 该角色可用的随包技能和本地技能名；留空表示全部可用。 |
| 强调色 | 成员名册（roster）中的角色颜色。 |

Lead 的提示词里会看到当前角色目录，并应使用：

```text
spawn_team_member({ role: "reviewer", prompt: "审查这次改动并报告问题。" })
```

如果该角色已有**未失败**（`status` 不是 `failed`）的成员，命令会复用该成员，不会重复创建。只有该角色没有未失败成员时才新建；名字已被占用时会加数字后缀（`reviewer-2`），后缀会映射回同一个角色。

### 高级配置

`freshProvider` / `forkProvider` 决定 fresh / fork 成员使用的子 Agent 后端（默认分别为 `spawn` / `fork`）。这两项不在设置页中，只能在插件配置（profile 配置）里修改。

### 内置角色目录

bundle patch 预置以下角色（均可编辑或删除）：

| 角色 | id | 工具策略 | 职责 |
|---|---|---|---|
| General | `general` | 全部工具 | 未匹配专门角色的通用任务。 |
| 产品经理 | `pm` | 只读 + 汇报 | 需求分析、用户场景、体验取舍；产出需求文档文本，不定义技术方案。 |
| SE | `se` | 只读 + 文档写入 | 架构/契约负责人：维护 `docs/architecture.md`、接口契约与 ADR；可写 docs/ 与接口/类型定义文件，无 shell。 |
| DEV | `dev` | 读写 + 终端 | 按 SE 契约实现；动手前先读契约，完成后报告改动与检查结果。git push 由 DEV 执行，但受工序闸门约束（检查不通过则被拒）。 |
| TSE | `tse` | 读写 + pwsh | 设计测试，完善或修复后在本地验证受影响流程；只写 `tests/` 目录。 |
| CI/CD | `cicd` | 终端 + 指定桌面工具 + 汇报 | 兼生产发布负责人；批准后按项目手册负责发布、部署、上线验证和回退。执行依赖项目已有的授权入口；插件不附带生产权限。 |
| CR | `cr` | 只读 + 汇报 | 代码检视人：对照契约逐项核对 diff，产出缺陷报告；fresh 召唤、不改任何文件。 |

检视流程：diff 完成后由 Lead **并行派发 CR（静态检视）与 TSE（动态测试）**，两者独立执行、互不等待；缺陷由 Lead 派回 DEV 修复，修复后重新走 CR + TSE。

## 从输入区管理团队

只有 Team Lead 预设会话显示 **团队**。打开后默认展示当前会话成员。成员相关页面每 3 秒刷新一次，关闭后停止。↻ 只重新读取数据。在 **更多操作** 中可以查看角色变更日志、打开插件设置或确认将设置应用到当前团队。

1. 点击成员查看完整模型、来源和推理强度。切换模型仅影响该会话的这一名成员。
2. 配置了 [多端项目](docs/multi-project.md) 后，可按项目筛选，或在「项目」页查看依赖和成员。添加 DEV、CR、TSE 时需选择清单中的项目。
3. 点「添加成员」选择角色和项目，核对预计创建或复用的成员，再确认。可选填任务。留空时新成员只握手，复用成员不收新消息。底层执行 `/team-spawn <role>[@project] [task]`，成功后可继续添加或返回成员列表。
4. 在「工序闸门」页查看拦截范围、通过条件和本会话最近 20 次开关记录。弹窗内停用需二次确认。会话覆盖与记录在宿主重启后清除。多端发布服务独立校验制品与审批。

Lead 的系统提示里还有一段动态的 **Active team members**：每个已拉取成员的名字、角色、一句职能和状态，每一步重新生成。因此 Lead 不用被唤醒、也不用额外调用 `list_agents` 就能知道谁已存在、能做什么，并被明确要求把任务交给他们而不是重复创建。

同一个命令也可以从 `/` 菜单或直接输入：

```text
/team-spawn se 分析当前仓库的插件边界，给出实现方案
```

如果 Team 已达到成员上限或命令失败，错误会直接显示在拉取面板里。

## Team Lead 预设

插件 bundle 自带一个 `team-lead` Agent 预设，安装后出现在新建会话的预设列表中：

- **定位**：调度型 Leader——拆分任务、派发给成员、传递结果；不亲自实现、不亲自验证，也不亲自执行 git 提交/推送（这些操作由 DEV 执行并受工序闸门约束）。
- **调度规则**：先并发派发所有独立任务，派完即结束回合，不阻塞等待；只有在下一步确实依赖某个成员结果时才 `wait_agent`，且超时不超过 30 秒。
- **兜底工具**：预设包含文件读写（`tool-fs`）、搜索（`tool-fs-search`）与终端（Windows 为 `tool-pwsh`）。默认仍以派发为主；只有成员明确报告权限不足阻塞任务、或用户要求 Leader 直接处理时，才用这些工具做最小必要的排查或落盘。
- **注入边界**：本 bundle 的 Lead 提示词、Lead 规则工具和 `/team-*` 命令只对 `team-lead` 预设的 Lead 开放。只有官方团队的根会话运行 `team-lead` 时，成员才会获得本 bundle 的角色设定、私有技能和工具策略。空会话在首轮前可以切换预设：切到 `team-lead` 时加载这些功能，切走时移除，但不会删除已记录的 Lead 规则。其他预设仍保留官方 Team 工具和策略，以及项目记忆。

左侧主导航中的 **Agent 团队角色** 入口打开同一个角色管理页（角色编辑 + 历史记忆），无需进入设置。

## 团队模板包

模板 = 角色目录 + Lead 编排 playbook + 私有技能，作为纯数据分发，可携带任意领域流程。

### 目录结构

```text
$DSH_HOME/agent-team-roles/templates/<模板 id>/
  template.json          # 模板描述（必需）
  skills/<角色 id>/       # 可选：该模板角色的私有技能
    <技能名>/SKILL.md
```

### template.json schema

```json
{
  "id": "software-dev",              // 必需；小写字母开头的 kebab-case，≤64 字符
  "name": "Software Development Team", // 必填
  "description": "……",               // 可选
  "leadPlaybook": "……",              // 可选；应用后追加到 Lead 提示词
  "roles": [ /* 同设置页角色结构，可含 denyCommands */ ],
  "gates": [ /* 同设置页闸门结构；应用时合并，同 id 覆盖，总条数 ≤50 */ ]
}
```

`roles` 复用角色的 `normalizeRole`/`validateRole` 校验：任一角色非法即整个模板无效，发现的坏模板会被跳过（不报错、不影响其它模板）。

### 内置模板

新安装的 bundle 附带四条开发流程闸门。激活时只播种缺失模板，保留本地改动。已有项目需要核对本地模板和已生效的 gates。多端模式的生产校验独立于这些闸门。

### 应用模板

Team Lead 会话中使用命令：

```text
/team-template list          # 列出发现的模板
/team-template apply software-dev
```

`apply` 做四件事：把模板 roles **upsert** 进角色目录（已有的更新、缺失的创建，并保留非空技能选择列表）；设置 `activeTemplate`，并把模板 playbook 复制进可编辑的 `leadPlaybook` 配置（设置页可见可改；配置非空时生效，配置为空时回退模板 playbook）；把模板 `gates` 合并进现有闸门列表（同 id 覆盖并回报 `replaced`；只校验模板自身 gates，合并后超过 50 条或模板 gate 非法则整次拒绝、不写入；现有列表里的非法 gate 原样保留、计入上限并在成功文本里以 `warnings:` 回报）；把模板 `skills/<角色 id>/` 合并复制到 `stateDir/skills/<角色 id>/`（只补充新条目，不覆盖已有技能包或单文件技能）。gates 校验在任何写操作之前完成。

## denyCommands：命令级策略

角色可选字段 `denyCommands` 是一个 RegExp source 数组（≤20 条，单条 ≤200 字符，必须能编译为正则）。成员以该角色运行时，调用 `bash` / `pwsh` 且 `command` 参数命中任一模式即被拒绝，错误信息包含角色 id 与命中的规则。

- **独立于工具白名单**：`toolMode: all` 与 `custom` 都生效。典型用法——给角色附加无条件的命令封禁；需要“先满足前置条件才放行”的场景用 gates（见下节）。
- 只匹配 shell 命令参数；其它工具不受影响。
- 非 Team 成员不受该策略影响；策略数据属于角色定义，可在设置页对应的角色 JSON 中维护。

## 工序闸门（gates）

denyCommands 是**无条件**拒绝；gates 是**有状态的条件拒绝**：角色 R 执行操作 X 前，必须存在一份由角色集合 Y 最近产生、未过期且未被作废的“钥匙”事件 E，否则调用被拒。

### 三要素模型

```json
{
  "id": "review-before-commit",
  "description": "可选的人类可读说明，/team-gates 展示用",
  "deny": {
    "role": "dev",
    "tool": ["bash", "pwsh"],
    "commandPattern": "\\bgit(\\.exe)?\\s+commit\\b"
  },
  "require": {
    "event": "review-approved",
    "byRoles": ["cr"],
    "freshFor": 14400,
    "invalidateOn": { "role": "dev", "tool": ["write", "edit"] }
  }
}
```

- `deny.role` / `deny.tool`：拦谁、拦哪个工具（1–8 个）。带 `commandPattern` 时只拦匹配的 shell 命令；不带时整工具拦截（write/edit 类）。
- `require.event` + `byRoles`：钥匙事件名与可产生钥匙的角色（1–8 个）。
- `freshFor`：秒；缺省表示永久有效，直到被作废。
- `invalidateOn`：当匹配角色使用匹配工具成功后，清空该团队已记录的事件（改码即让旧批准失效）。可选 `pathPattern`（RegExp 源）把作废限定在匹配的文件路径上——例如只对代码扩展名生效，改文档/README 不作废检视批准。缺省 = 任何路径都作废。
- 或者用 `require.commandSuccess = { role, tool, pattern }`：以“某角色成功执行了匹配命令”为钥匙，与 `event` 二选一。

### 两个事件源

1. **上报工具** `report_gate_event({ event, note? })`：任何受管成员都可调用（隐式工具，不受白名单影响）。安全性由评估器保证：事件只有在产生者角色 ∈ 该 gate 的 `byRoles` 时才算数，无关角色发的事件是废纸。
2. **命令成功**：`require.commandSuccess` 配置后，post-execute 监听器在匹配命令成功返回时自动记账。

### /team-gates 命令

Team Lead（且 Team Lead 预设会话）可用：

```text
/team-gates list                 # 每条 gate 一行：状态、deny 摘要、require 摘要
/team-gates status               # 实时钥匙状态：最新事件由谁在何时产生、是否过期/不存在
/team-gates enable <id>
/team-gates disable <id>
```

### 与 denyCommands 的关系

| 机制 | 条件 | 数据位置 |
|---|---|---|
| denyCommands | 无条件：命令匹配即拒 | 角色字段 |
| gates | 有状态：缺少合格事件才拒 | Config.gates（设置页保存或模板 apply 写入） |

### 已知限制

- **内存态**：事件不持久化，宿主重启即清空，所有闸门回到“未满足”——刻意的安全默认。
- **fail-open**：评估器内部异常时放行并记 warn 日志；只有配置合法且状态明确不满足才拒绝。
- **单事件条件**：v1 不做 AND/OR 组合、分支或编排 DSL；多条 gate 各自独立（对同一调用可能依次拒绝，理由分别说明）。
- **事件源有限**：任务板事件、消息、文件变更暂不作为事件源；只有上报工具与命令成功两种。
- **仅受管成员**：没有 Team 成员身份或角色解析失败时直接放行。
- **自动豁免（roster 感知）**：钥匙产出角色在当前团队 roster 中没有任何存活成员时，该 gate 视为"不适用"而整体放行（含 deny）——没拉 CR 的会话不会被检视闸门卡死；拉入 CR 后立即恢复强制。`/team-gates status` 会显示 `inapplicable`。
- **作废粒度**：事件不携带工具信息，`invalidateOn` 命中即清空整个团队的事件桶。
- **空配置零行为**：`gates` 为空时 pre/post-execute 监听器立即返回，不引入可感知开销。
- **读侧自检**：配置里存在评估器会静默跳过的 gate（非法字段、重复 id）时，宿主在 pre/post-execute 读取侧每 id 每进程 warn 一次，但不阻断调用（fail-open）。

## 面向 Agent 的工具

| 工具 | 可调用者 | 用途 |
|---|---|---|
| `spawn_team_member` | Lead | 按角色召唤成员。 |
| `list_team_roles` | Lead 与所有受管成员 | 读取角色目录。 |
| `create_team_role` | Lead 与所有受管成员 | 创建新的可复用角色。 |
| `update_team_role` | Lead | 更新角色；id 不可改。 |
| `delete_team_role` | Lead | 删除角色；`general` 受保护。 |
| `record_role_feedback` | Lead | 记录某角色的长期要求。 |
| `list_role_rules` / `forget_role_rule` | Lead | 查看已学规则；forget 将规则退役（superseded），保留在历史中，不再进入提示词。 |
| `remember_role_rule` / `list_my_rules` | 受管成员 | 学习并读取自己角色的规则。 |

受管成员即使处于自定义工具策略下也能保留一组隐式能力：`remember_role_rule`、`list_my_rules`、`list_team_roles`、`create_team_role` 与 `skill`。成员不能更新或删除角色。新建角色在下一次 `spawn_team_member` 时可用。

记忆插件提供 `memory_recall`、`wiki_search` 和 `wiki_read` 时，成员无需逐角色配置即可通过本插件的角色守卫。写入类记忆工具不会被隐式放行。宿主提供 `web_search` 和 `web_fetch` 时，角色守卫也默认放行，但原有网络策略仍然生效。使用 Codex 后端时，这些权限仅限 DSH 中继层，不会把工具直接注入外部 Codex CLI。

原生 `tse` 成员可以使用已安装的 `agent-desktop` MCP 在获准的测试 URL 上做浏览器交互验收。即使当前 TSE 白名单保存于旧版本，角色守卫也会放行所需工具。桌面宿主策略仍然有效；受阻时向 Lead 报告，不能用抓取网页替代交互证据。

## 给其他插件：`agentTeamRoles`

Host 暴露一个受信任的进程内服务：

```js
const roles = ctx.get('agentTeamRoles')
await roles.create({ id: 'reviewer', name: 'Reviewer', persona: '审查改动。' })
await roles.update('reviewer', { persona: '严格审查改动。' })
roles.list()          // 含内置 general 的合并目录
roles.get('reviewer')
await roles.remove('reviewer')
```

该服务刻意按“受信任插件 API”设计，不校验调用方 Agent 身份。Agent 侧写入应走上面的工具，由作用域区分 Lead 与成员。写入通过实时配置编辑器持久化，并会出现在设置页。

## 让 Lead 不亲自干活

Team Lead 只做编排，不应自己改文件、跑命令或执行代码。插件在 Lead 的工具层强制这一点：

- **hide（默认）**——从 Lead 的可见工具清单里移除 `write`、`edit`、`apply_patch`、`pwsh`、`bash`、`run_code`、`subagent`、`subagent_fork`，模型根本看不到这些工具。
- **deny**——工具仍可见，但每次调用都被拒绝，并在拒绝理由里点名可接手的成员和路由工具（`spawn_team_member` / `send_message`）。
- **off**——不限制。

`run_code` 和 scoped 工具无法隐藏，两种模式下都由 guard 兜住。guard 实时读取策略：在设置里切到 `deny` 或 `off` 下一次工具调用就生效，而隐藏清单本身需要重载插件。`read`、`grep`、`glob` 等只读工具保留，用于核对报告或 diff。可在 设置 → 引擎 → Lead 工具策略 里追加额外工具名；非 Team 会话不受影响。

## 路由决策模型

Lead 派发前先调用 `route_task`：把任务（以及最少的必要上下文）交给路由，拿返回的 `roleId` 去派发，不靠自己猜角色。

路由模型是**独立的一次性调用**，不携带 Lead 的对话历史——它只看到任务文本、可选上下文、角色目录和当前成员名。所以 Lead 的上下文再长、被压缩或只剩摘要，也不会影响选角色。

在 设置 → 引擎 → 路由决策模型 里配置：

- `routerMode`：`model`（默认）/ `rules` / `off`（`route_task` 直接报错）。
- `routerProvider` / `routerModel` 通过下拉选择，下拉与角色模型配置同源 catalog（空值表示未配置，自动回退规则路由）；`routerReasoningEffort` 是第二个下拉，选项随所选模型的 efforts——选中模型后自动预选该模型公布的默认强度（如 `high`），新模型不支持当前强度时也会换到新模型的默认值，空值选项显示「适配器默认 (<实际默认>)」。模型明确不支持推理强度时，强度下拉只显示禁用的「该模型不支持推理强度」，不会列出 off…max 通用档位；只有 catalog 暂时查不到能力信息时才保留通用兜底。另有这次调用专用的 `routerTimeoutMs`（默认 20000）与 `routerMaxTokens`（默认 800）。
- `routerRequireDecision`（默认开启）：开启时，本轮没有一次成功的 `route_task`，`spawn_team_member` 会被拒绝。

规则兜底里，设计/视觉评审类任务（视觉风格、设计规范、截图评审、审美等）优先派给 `pm`，纯实现或修复仍走 `dev`。

provider 或 model 留空、模式为 `rules`，或模型调用失败、超时、回复无法解析时，`route_task` 会自动回退到确定性的关键词/词元规则路由（`source: "rules"`），**不会阻塞派发**。模型决策返回 `source: "model"` 与应答的 `provider/model`；两种情况都会给出 `confidence`、`reason` 和 `suggestedTaskPrompt`，任务确实需要多个角色时还有 `needsSplit`。

## 回合协议：先派发

Lead 剩下的跑偏方式是亲自排查代码。插件在 Lead 上强制「先派发」的回合协议：

- 每个工作单元先 `team_task_create`，再 `spawn_team_member`（对应角色）或 `send_message`（已有成员）。
- 自查工具（`read`、`grep`、`glob`、`read_image`）有预算：派发前默认最多 **1** 次、每轮默认最多 **3** 次；超限会被拒绝，并在理由里点名路由工具。计数每轮重置。
- Lead 的回复是派发报告（派给谁、状态、需要用户做什么），不是方案或根因分析——那由对应角色产出。

三项都可在 设置 → 引擎 → Lead 回合协议 里改（`dispatch-first` / `off`、每轮自查上限、派发前自查上限），guard 实时读取。它和上面的工具策略互补：工具策略拿掉实现工具，回合协议限制“自己查”。

## 学到的规则

Team Lead 有自己的规则桶，id 为 `lead`。对 Lead 说「以后都 X」时，它会用 `record_role_feedback`（`role: "lead"`）记录；规则在下一步就渲染进 Lead 自己的提示词，并可在设置页「规则」标签中查看、确认或退役——`lead` 排在可召唤角色之后，新建规则默认仍选真实角色。Lead 规则工具、记忆指南与提示词段只在 `team-lead` 预设会话生效；其他预设看不到它们，但已记录的 Lead 规则仍会保存，并在下次 `team-lead` 会话中重新渲染。它与角色规则分开：Lead 规则约束 Lead 自己的工作方式，不会作用于任何成员。

「记住 X」会先判断归属再写入：长期的工作方式要求（「从今以后/以后都/每次/不要/永远」等）写成规则——Lead 自己用 `role: "lead"`，某个成员用它的角色 id；工作区事实（路径、版本、命令、发现的 API）用 `memory_capture` 存项目记忆。规则存在 profile、对所有项目生效；记忆库只作用于当前工作区。判断不清时 Lead 会先问一句存哪，而不是猜。已经误存进项目记忆的条目，可以读出来记成规则，再把那条记忆退役。

两个工具负责写入：

- `remember_role_rule`：成员记录与自己角色相关的长期要求。
- `record_role_feedback`：Lead 代用户记录某角色的长期要求。

两者都接受范围（scope）：

| 范围 | 适用 | 行为 |
|---|---|---|
| `permanent` | “以后”“总是”“永远” | 立即生效并持久化。 |
| `candidate` | 要求可能长期，但尚未确认 | 先保存；重复一次、以 `permanent` 再记录一次，或在设置页确认后转为生效（active）。 |
| `session` | “这次”“先这样” | 仅内存生效，不持久化。 |

重复记录同一要求会增加证据次数（evidence）。方向相反的新要求会把旧规则标为已取代（superseded），而不是让两条矛盾指令同时留在提示词里。每个角色最多 40 条未取代的持久规则、单条 600 字符。`forget_role_rule` 与设置页中的退役都只是把规则标记为 `superseded` 保留在历史里；只有设置页“规则”标签中的手动删除才会物理删除。

已学规则**不能**改变角色的工具策略或模型路由；成员也不能修改其他角色的规则。

**角色规则只存角色的长期行为**（工作方式、边界、上报流程）。项目相关事实——品牌名、域名、数据模型、环境、版本、文件路径——不要写进角色规则或角色提示词；它们属于项目记忆库（`memory_capture`），否则会污染该角色在所有项目中的提示词。

## 私有技能

安装后，`team-lead` 下的原生成员可直接发现以下随包技能，无需重新应用模板：

- `product-sense`（PM）：产品经理工作方法——问题框定、调研综合、优先级排序、PRD 撰写与用户故事；写需求文档、做取舍排序或整理调研结论前加载。
- `design-taste-frontend`（PM）：完整内置 [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) v2.5.1（MIT），保留脚本及参考素材。PM 在只读工具权限内使用其设计与评审指导。
- `software-architect`（SE）：SE 唯一的架构与契约工作手册——L0–L3 定级、ASR 质量属性场景、C4 现状测绘、拆分与边界、trade-off 矩阵、ADR、接口/事件/Schema 契约与兼容性及版本演进、迁移与演进、评审与交接。架构设计与契约职责已合并到这一个技能，内容全部离线（7 个 `references/` 清单，无脚本）；SE 的角色 `skills` 列表为空且目录中只有它，所以设置页只显示一个技能 chip。
- `clean-code-guard`（DEV、CR）：对生成或改动后的生产代码做 Clean Code / SOLID / DRY / KISS / YAGNI 与 LLM 典型失效模式检查，在展示、提交或合并前使用；来自 [amElnagdy/guard-skills](https://github.com/amElnagdy/guard-skills)（MIT，含许可证）。
- `frontend-design`（DEV、CR）：来自 [anthropics/skills](https://github.com/anthropics/skills)（Apache-2.0，含许可证）；界面设计方向、字体、配色与布局指导，避免读起来像模板默认值。
- `web-interface-guidelines`（DEV、CR）：来自 [vercel-labs/web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines)（MIT，含许可证）；本地内置 Vercel Web Interface Guidelines 全文，DEV 实现 UI 后自查，CR 用同一套规则以 `file:line` 检视前端改动。

General、TSE 和 CI/CD 不随包提供私有技能。如需新增技能或覆盖随包版本，使用本地角色目录：

```text
$DSH_HOME/agent-team-roles/skills/<角色 ID>/
  <技能名>/SKILL.md
  或
  <技能名>.md
```

`SKILL.md` 使用常规 frontmatter：

```markdown
---
name: change-review
description: 在报告前检查 diff 是否有回归。
whenToUse: 改动准备进入审查时。
---
审查这个 diff……
```

同一角色下，有效的本地技能按 frontmatter 的 `name` 覆盖随包技能，并使用本地资源目录。`description` 必填；只省略 `name` 时，使用目录名或文件名。角色 `skills` 列表为空表示该角色的技能全部可用，非空则仍按白名单过滤。旧版 `design-taste` 仍可供已有 PM 白名单使用。如需启用完整上游技能，请在设置中新增 `design-taste-frontend`；插件不会迁移现有文件和选择。

私有技能仅注册到 `team-lead` 根会话下的原生成员 Agent 作用域；Lead、其他角色、其他预设和 Codex 后端成员不会获得这些技能。全局技能仍由部署自身的 provider 提供；本插件不会向外部 Codex CLI 注册技能。

## 审美能力与设计评审

前端/UI 需求先过设计阶段，再进实现。PM 通过私有技能 `design-taste-frontend` 负责这一段，团队流程是：

1. **PM：先给参考图 + 设计规格。** DEV 动手前，PM 产出 1 句视觉定位、2–3 张具体参考图（注明每张借什么）和设计规格（配色 token、字体与字号阶梯、间距尺度、圆角、动效规则、禁止项）。“再好看点”不算需求；每条评审意见必须指出位置并给出具体改法。
2. **DEV：按规格实现。** 有 UI 改动时严格按 PM 规格、只用设计 token，不允许临时硬编码颜色、字号、间距或圆角；没有规格先向 Lead 要，不自行发挥。
3. **TSE：三档截图。** 前端改动必须在桌面 1440、平板 768/820、手机 390 三档截图，报告里附上每张截图路径。
4. **PM：视觉评审 + `design-approved`。** PM 用 `read_image` 看截图、按技能中的设计标准评审，给出 3 条可执行修改意见；评审通过时用 `report_gate_event` 报 `design-approved`。

工序闸门 `design-approved-before-release`：没有 PM 新鲜的 `design-approved` 事件（8 小时窗口）时，CI/CD 的 `git push`、`npm publish`、`deploy` 命令会被拒绝。纯后端发布不必伪造评审，可在团队面板的闸门视图（或 `/team-gates`）里把该门禁临时停用（只对当前会话生效）。

随包分发 Taste 资源不等于执行。DSH 加载技能正文，并提供目录用于解析相对路径；不会安装或调用上游 Claude/Codex 钩子。单独执行上游检查器需要 Node.js 22+ 和 Chrome、Edge 或 Chromium，且仍受执行角色的工具权限、沙箱和用户授权限制。PM 不运行脚本或写码，由 Lead 协调 DEV/TSE 实现与执行浏览器检查。

## 复用模型调用链

在设置 → Agent 团队角色的「模型链模板」编辑器中直接新建模板，无需先配置或选择子 Agent。填写名称，选择主模型和推理强度，再按尝试顺序添加备用模型。选择已有模板只会查看其调用顺序，不会进入编辑。要改动时点「编辑」，保存后回到只读预览；取消则保留原模板。删除前会再次显示模板名称，确认后才移除。比如可以先建立「日常开发」，需要使用时才勾选 SE、DEV、TSE，应用并保存。未勾选的角色不变；工具权限、提示词和私有技能也不受影响。

模板的主模型也可以留空，表示跟随会话，再指定自己的备用链。选择模板后可预览备用模型的顺序。新增、更新、删除模板会立即保存模板库，不会顺带保存角色草稿；「应用到勾选角色」则要再点页面上方「保存」才会写入角色配置。

模板应用是一次复制，不是长期绑定。更新或删除模板不会回写之前用过它的角色。如果还要同步已有团队，请在该团队面板点 **更多操作 → 应用设置 → 确认应用**；手动覆盖的成员需先恢复角色路由。

## 在团队面板手动切换子 Agent 模型

团队面板的「成员」页列出每个成员实际使用的模型。进入成员详情后点「切换模型」会展开选择器：下拉里只列该角色已配置的主模型与备用模型（推理强度随路由一起显示，没有独立的下拉），打开时预选该成员当前使用的路由，当前模型不在角色路由里时预选主模型；点「应用」提交到 `/agent-team-roles/member-model`，请求带上团队根会话与该成员名。

切换只作用于这个团队（这个会话）：在线成员原地重新选择模型、不丢上下文；未运行的成员把选择存为待生效覆盖，下次激活时应用。角色定义不受影响，其他团队与之后新建的成员仍按配置路由；该行在成员回到角色路由或备用之前标记为「手动」。Codex 后端成员不允许在这里切换，其模型属于外部 Codex CLI 配置。

## 设置变更日志与即时生效

角色配置有三个入口：设置页、Lead 工具，以及其他插件使用的角色服务。下面两点让这些改动可追溯、而且马上生效。

**变更日志。** `$DSH_HOME/agent-team-roles/settings.log` 是 JSONL 文件，每次观察到角色目录变化写一行：时间、操作者，以及每个角色的字段差异（`provider`、`model`、`reasoningEffort`、`fallbacks`、`tools`、`toolMode`、`denyCommands`、`skills`、`persona` 等）。操作者按来源标注：设置页保存是 `settings-ui`，Agent 与插件写入是 `role-service:update|create|remove`，模板应用是 `team-template apply: <id>`，面板刷新是 `apply settings`；无法归属的改动（例如手工编辑 profile）记为 `settings`。文件只保留最近 400 条。设置页的「变更日志」标签展示最近的记录，`GET /agent-team-roles/settings-log?limit=<n>` 返回同样的 JSON。模型路由若在没有明显原因时被改，能查到时间与来源。

**即时生效。** 角色提示词、工具策略与 `denyCommands` 在每一步、每次工具调用时读取当前角色定义，改完立即作用于已存在的成员。模型路由与私有技能由团队面板的 **更多操作 → 应用设置 → 确认应用** 刷新：它 POST 到 `/agent-team-roles/apply-settings`，**运行中**的成员原地重选模型并重装私有技能，**空闲待命**的成员则把已保存的快照重定位到当前角色——下次激活读的就是这份快照。有显式手动/备用切换的成员保留其路由。面板会报告刷新了多少个成员。

## 已知限制

- **角色人设（persona）实时生效**。成员的提示词段在每次组装时读取当前角色定义；编辑角色后，已存在的成员在下一步即生效，无需重新召唤。创建时的快照仅在角色被删除后作为回退。
- 自定义工具策略采用**双层执行**：装面时通过 `tools.restrict` 把成员作用域的全局工具**遮蔽到角色白名单**（成员只"拿到"属于它的工具——dsh-ops 的 `ops_*` 全家、设计工作台工具等不再出现在成员工具清单里，动态发现新加的全局工具同样被遮住）；白名单外的调用再由**工具守卫（guard）逐次拒绝**兜底（`Tool "x" is not allowed by role "<id>"`）。插件自有的 scoped 工具（角色记忆、闸门上报、PM 的 ui-demo 工具）按契约保持可见，不在遮蔽名单内。`toolMode: all` 的角色不遮蔽。白名单改动的可见性在成员下次唤醒（重新装面）时生效；守卫即时生效。restrict 对未知/局部名会拒绝，失败时自动回退到当前已知全局名的交集，仍失败则只保留守卫。
- 设置页的角色编辑区提供**历史记忆**：按角色列出全部规则（生效/候选/已退役）及其时间、证据与来源；退役不删记录。
- 成员快照保存在 `$DSH_HOME/agent-team-roles/members.json`；成员结束后仍保留，供冷恢复重建配置。
- 设置页当前不校验职责描述与角色提示词的长度上限；超长内容可能保存成功，但召唤成员时会因校验失败而报错。
- 设置页的技能目录提示固定显示 `~/.dsh/agent-team-roles/...`；若自定义了 `DSH_HOME`，请以本文档中的 `$DSH_HOME` 路径为准。
- 官方 Agent Teams 仍是实验功能；本插件跟随 `0.2.2-rc` 线，并适配该线引入的、基于 subagent 的 Team 运行时。
- **`cordis.patch.yml` 的 `config.roles` 只在全新安装时生效**。已安装 profile 的角色目录存在 volatile Config 里，patch 不会覆盖它；更新内置目录需要通过设置页修改，或卸载后重装 bundle。
- 成员、Lead 与插件共享工作目录；规则和角色配置不提供文件系统隔离。

## 开发

```sh
node --test
```

测试共 31 个测试文件。主要覆盖：`tests/config.test.js`（角色归一化与校验）、`tests/rules.test.js`（规则证据/提升/冲突/上限/退役）、`tests/prompts.test.js`（提示词渲染）、`tests/spawn.test.js`（复用/后缀/失败回滚/握手投递/standard 预设）、`tests/plugin.test.js`（握手识别/角色解析/预设门控）、`tests/store.test.js`（RoleStore 持久化）、`tests/tools.test.js`（工具 schema 与参数校验）、`tests/preset.test.js`（Team Lead 预设组装）、`tests/role-skills.test.js`（角色私有技能的扫描与注册，含合并后的 SE 技能）、`tests/templates.test.js`（模板解析/播种/技能复制）、`tests/template-authority.test.js`（唯一权威与检查契约）、`tests/skill-routes.test.js`（角色技能 HTTP 路由）。`RuleStore` 的 session/回退路径目前仍没有直接单测。插件本体已在真实 Agent Teams profile 中做过手工验证（召唤注入、规则热更新、私有技能）。

## 许可证

MIT。

## 模型主备与额度耗尽

每个角色可配置一个主模型和最多 8 个**备用模型**（按顺序组成备用链）。主模型与每个备用模型都可单独设置推理强度；模型明确不支持推理强度时，强度下拉显示为禁用的「该模型不支持推理强度」，不再列出通用档位；只有 catalog 查不到能力信息时才保留通用兜底。旧的单个 `fallbackProvider`/`fallbackModel`/`fallbackReasoningEffort` 仍被兼容，等同“备用 1”。额度耗尽或主路由失效时的正确处置：

1. 对 Lead 说：“把 dev 切到备用模型继续”（或 Lead 自行判断）；Lead 调用 `switch_member_model(member:"dev", route:"fallback", index:0)` 指定链上的第几个备用。
2. 自动切换同样按链推进：每轮最多切换 2 次，避免一次故障耗尽所有备用模型的额度；暂时性错误（超时、限流）仍交给宿主重试。
2. 工具在**原成员**上重新选择模型（会话与上下文保持不变），并自动发送一条“继续”消息——不新建成员、不丢上下文。
3. 额度恢复后：`switch_member_model(member:"dev", route:"primary")` 切回主模型，上下文照旧。

边界：若成员已经处于不可恢复的终态、无法接收消息，工具会明确报错，此时应修正角色路由（`update_team_role`）后重新拉取成员；成员模型切换只影响当前对话，不改角色配置。

## 查看成员模型

Team 面板的「成员」页同时显示成员名册与模型信息：

- 顶部一行是 Lead 自己的模型（= 团队根会话路由）
- 每行：状态点（运行中 / 空闲 / 失败）、成员名 · 角色、`provider/model · 思考强度`、来源标签（跟随会话 / 主模型 / 备用·自动 / 备用·手动），备用切换待生效时标「待激活」
- 数据来自 host 只读路由 `GET /agent-team-roles/member-models`：存活成员读 `agent.model.current()`（精确），休眠成员按“切换覆盖 → 角色快照”推算（即下次激活会生效的路由）

## 闸门启停的作用域（会话级）

闸门的**定义**与**全局默认停用**（设置页）全局共享；**启停**是**会话级**决策：

- `/team-gates enable|disable <id>` 只影响当前会话，重启后恢复全局默认
- `/team-gates list|status` 标记来源：`[on]`、`[on·群]`、`[off·群]`（会话停用）、`[off·全局]`（配置默认停用）、`[n/a]`（本群无钥匙角色）
- 优先级：会话覆盖 > 全局默认
- 在 Team 面板内切换至「闸门」页，可查看状态并启停本会话的闸门；Lead 的提示词也包含 `Current workflow gates: …` 状态摘要
- 事件钥匙仍按群隔离：A 群的批准不会放行 B 群
