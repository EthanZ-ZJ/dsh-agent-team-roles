# 同时开发 SaaS、小程序和 App

## 启用

把 [示例](product.example.json) 复制到**业务工作区**的 `.dsh/product.json`。按真实目录、必检项、客户端支持版本修改。示例中的订单规则和版本号仅用于演示。使用该工作区新建 Team Lead 会话。缺少清单时沿用普通模式，不具备这里的生产校验。清单存在但无效时修复配置后新建会话。

示例布局允许四个子目录分别是独立的 Git 仓库。不要把生产凭证放入任一工作区。

```text
工作区/
  .dsh/product.json
  contracts/api.yaml
  docs/architecture.md
  backend/
  saas-web/
  mini-program/
  mobile-app/
```

- 项目目录必须已存在、互不嵌套、位于同一个根目录中。禁止链接跳转。路径相对团队根目录，成员仍使用宿主会话的工作目录。
- `contracts` 至少包含一个共享文件。也可在单个项目下增加 `contracts`。全产品去重后最多 32 个文件，单文件 1 MiB，总计 2 MiB。使用稳定的文本格式和换行符。文件只读，修改契约应由 SE 提案、独立评审后从受控流程合并。
- `invariants` 写精简的必守规则，每轮重注入。复杂细节放到契约里。校验摘要覆盖解析后的清单和所有契约内容。任一变化都会暂停旧任务写入。大项目可先使用版本化索引，索引内包含引用文件的实际摘要，由 CI 检查漂移。
- `dependsOn` 记录项目依赖。改客户端时需验证上游，改后端时需验证下游。只有 `targets` 指定开发范围，`verify` 用于测试。别名识别只给建议，涉及排除条件时显式传 `projects`。
- 多端模式只使用原生执行后端。插件限制普通 write/edit，DEV 限当前项目，TSE 限该项目 tests/。禁用 bash、pwsh、run_code、apply_patch、外部 Codex 和桌面操作。现有 PM 的独立 demo 工具仍适用。工具限制无法替代静态权限隔离。使用无生产凭证的独立工作区，宿主也需限制第三方执行工具。

## 从一次多端改动开始

可以直接告诉 Lead “F42，同时调整 SaaS、小程序、App 的退款页面，接口按现有契约，先验证，不发布”。手动添加可在「团队 → 添加成员」选择角色和项目，或运行 `/team-spawn dev@web`。不填任务时只握手，手动附任务会生成独立任务 ID 并归入 manual。正式交付建议让 Lead 使用明确的需求编号。

Lead 工具调用示例

```js
route_task({task: "同时开发 SaaS、小程序、App 的退款页面", projects: ["web","mini","app"]})
spawn_team_member({role:"dev", project:"web", feature:"F42", taskId:"F42-web", prompt:"实现退款页面并保留退款状态提示"})
spawn_team_member({role:"dev", project:"mini", feature:"F42", taskId:"F42-mini", prompt:"实现小程序退款页面"})
spawn_team_member({role:"dev", project:"app", feature:"F42", taskId:"F42-app", prompt:"实现 App 退款页面"})
project_tasks({feature:"F42"})
```

成员在每次模型请求时可看到当前任务及契约路径。先调用 `report_project_task({taskId:"F42-web",state:"running",summary:"接单"})`，再读契约并执行。可用 `run_project_check({check:"build"})` 请求 CI 检查。最后报告 done、blocked 或 failed 和证据，并通知 Lead。done 仅表示成员报告完成，不代表通过验收。受阻可再进入 running。

同一团队、项目、角色只允许一项未关闭任务。不同端能并行。Lead 在开发报告完成后并行派发 cr、tse，各自使用新任务 ID 和 `dependsOn:["F42-web"]`。契约过期或执行失联时，先核对实际成员，使用 `project_tasks({taskId:"F42-web",reason:"契约版本更新"})` 取消旧任务，再换新 ID 派发。普通 send_message 只用于沟通。按端查询旧式开发闸门可用 `/team-gates status web`。

任务文件在 `$DSH_HOME/agent-team-roles/boards/`（默认用户目录下的 .dsh），按团队、工作区和产品分开。适用于单宿主进程，重载同一会话可恢复。复制会话不会继承任务或生产批准。不同会话不应同时写同一工作区，多个并行需求可各自使用独立检出。

## 接入受保护的流水线

`teamDelivery` 是本插件约定的可选宿主服务，需和业务 CI/CD 对接。插件不附带生产权限，也不会自己运行部署脚本。缺少该服务时，仍可完成任务拆分、开发和静态审查，实际构建、设备验收与发布会被阻止。适配器仅接收结构化请求，禁止把模型文本拼成执行命令。

| 方法 | 输入和职责 |
|---|---|
| check | 接收 product、project、taskId、revision、check。验证受控作业白名单，定位隔离检出，返回作业 ID、状态及报告。 |
| inspect | 接收 product、releaseId、environment、revision。从受保护的制品库、测试平台、审批系统返回 candidate、evidence、approval。字段见 [判定器](../src/release.js) 和 [完整测试数据](../tests/product.test.js)。 |
| promote | 额外接收 digest 和 idempotencyKey。服务端必须再次校验权限、审批、策略和制品，按环境互斥并按摘要幂等，返回 runId 和 digest。 |
| status | 接收发布标识和 digest，返回 releaseId、digest、runId、state、runningDigest、healthy。仅当 state 为 deployed、运行摘要一致且健康时 verified 才为 true。 |

候选记录需要 product、releaseId、environment（固定 production）、features、revision、policyVersion、rollbackId 及 components。每个组件记录 project、完整 Git commit、version、artifactSha256。用 `releaseDigest(candidate)` 计算摘要，排序与字段按代码中的固定 schema 归一化。证据和批准都绑定该摘要。时间为 Unix 毫秒。正式接入时，CI 必须独立核验变更范围、实际检出版本、受保护策略和最低支持版本，禁止直接信任业务分支上的清单。

每项证据必须存在且唯一，带有 jobId、result 为 passed、executed 大于零、skipped 等于零、completedAt 在审批前且距现在不超过四小时。全局要求 integration、rollback、business-invariants、architecture。每个受影响项目要求项目 ID 加冒号，再加 cr、tse、contract 以及配置中的 checks。每个仍受支持的旧版本额外要求如 `app:compat:android-2.4.0`。审批记录需包含 approver、digest、approvedAt、expiresAt。普通聊天确认、会话闸门开关、角色上报均不能替代受保护审批。

发布批次中的各个需求和组件都需要有当前版本的 DEV 完成记录。该需求仍有进行中的任务、最近一次任务失败或契约过期时，禁止提交发布。其他需求可独立推进。

Lead 先调用 `project_release({releaseId:"R42",action:"inspect"})`。核对缺项、批准和版本后使用 promote 并传入同一 digest。submitted 仅表示提交了请求。使用 status 核对实际运行结果，响应丢失时先查状态。灰度策略、观察窗口、恢复和回退由发布服务管理。没有实际接入前，不要向模型开放生产凭据或其他直通生产的入口。
