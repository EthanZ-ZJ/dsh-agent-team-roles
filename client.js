window.__ModuleLoader__.load({
  id: 'dsh-agent-team-roles',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'agent-team-roles'
    const LEAD_TAB_ID = 'dsh-agent-team-roles/team-lead-status'
    const LEAD_TAB_KIND = 'team-lead-status'
    const QUESTION_ANSWER = 'userQuestions/answer'
    const EMPTY_DECISIONS = Object.freeze([])
    const TABS = [
      { id: 'roles', label: 'roles' },
      { id: 'rules', label: 'rules' },
      { id: 'engine', label: 'engine' },
      { id: 'log', label: 'logTab' },
    ]

    const zh = {
      nav: 'Agent 团队角色',
      leadRole: 'Lead（团队领导）',
      title: 'Agent 团队角色',
      subtitle: '为子 Agent 预设提示词、模型、工具与私有技能；成员在运行中学会的长期要求会出现在这里。',
      loading: '正在读取角色配置…',
      roles: '角色',
      rules: '规则',
      engine: '引擎',
      denyCommands: '命令拒绝策略',
      denyHint: '示例：\\bgit\\s+push\\b, \\bnpm\\s+publish\\b —— 该角色调用 bash/pwsh 且命令命中任一正则即被拒绝（≤20 条、单条 ≤200 字符）。',
      leadPlaybook: 'Lead 编排 playbook',
      leadWorkflowMode: 'Lead 回合协议',
      leadWorkflowHint: 'dispatch-first：每轮先派发任务；自查工具（read/grep/glob/read_image）派发前最多 N 次、每轮最多 M 次，超限会被拒绝并提示交给成员。off：不限制。',
      leadWorkflowDispatchFirst: '先派发再自查（推荐）',
      leadWorkflowOff: '不限制',
      leadSelfWorkBudget: '每轮自查上限',
      leadPreDispatchBudget: '派发前自查上限',
      routerMode: '路由决策模型',
      routerModeModel: '模型决策（推荐）',
      routerModeRules: '仅规则路由',
      routerModeOff: '关闭路由',
      routerProvider: '路由模型 Provider',
      routerModel: '路由模型 ID',
      routerModelUnset: '未配置（回退规则路由）',
      routerModelHint: '未配置时自动回退规则路由；下拉选项与角色模型配置同源 catalog。',
      routerReasoningEffort: '路由模型推理强度',
      routerEffortDefault: '适配器默认',
      routerTimeoutMs: '路由超时（毫秒）',
      routerMaxTokens: '路由最大 token 数',
      routerRequireDecision: '派发前必须先路由',
      routerHint: '模型决策：Lead 派发前先调用独立的路由模型选择角色；provider/model 留空，或调用失败、超时、解析失败时，自动回退规则路由。仅规则路由：不调用模型，按关键词直接选角色。关闭路由：route_task 直接报错。',
      leadToolMode: 'Lead 工具策略',
      leadToolModeHint: 'hide：从 Lead 的工具清单里移除实现类工具（write/edit/pwsh 等），模型看不到；deny：保留可见但调用时拒绝并提醒交给对应角色；off：不限制。改 hide/deny 需重载插件后完全生效。',
      leadToolModeHide: '隐藏实现工具（推荐）',
      leadToolModeDeny: '保留但拒绝并提醒',
      leadToolModeOff: '不限制',
      leadToolDeny: '额外禁止的工具',
      leadToolDenyHint: '逗号分隔的工具名，追加到内置清单（write、edit、apply_patch、pwsh、bash、run_code、subagent、subagent_fork）。',
      playbookPlaceholder: '示例：\n分工与流程：\n- 需求与体验取舍 → pm\n- 跨模块改动 → 先出契约并评审，Lead 拍板\n- diff 完成后 → 静态检视与动态测试并行派发，不互相等待\n- 缺陷处理：报告给 Lead → 派回实现者修复 → 修复后重新检视',
      activeTemplate: '当前模板 ID',
      templateHint: '用 /team-template list 查看可用模板；apply 后此处自动填入。',
      freshProvider: 'fresh 成员后端',
      forkProvider: 'fork 成员后端',
      backendHint: '可选值：spawn（全新子 Agent）/ fork（继承 Lead 已完成回合）。留空回退默认。',
      gates: '工序闸门',
      gatesHint: '闸门 = 拦截 + 钥匙：命中「拦截」的调用必须存在一把未过期的「钥匙」事件才放行。修改后点上方「保存」生效；模板可用 /team-template apply 应用。',
      gateEmpty: '尚未配置任何闸门。点「新增闸门」创建，或用 /team-template apply 从模板安装。',
      gateAdd: '新增闸门',
      gateEdit: '编辑',
      gateDelete: '删除',
      gateOn: '启用中',
      gateOff: '已停用',
      gateEnable: '点击启用',
      gateDisable: '点击停用',
      gateDeny: '拦截',
      gateKey: '钥匙',
      gateNeedKey: '需要钥匙',
      gateKeyBy: '由',
      gateKindEvent: '事件钥匙',
      gateKindCommand: '命令成功钥匙',
      gateFreshAlways: '永久有效（直到作废）',
      gateFreshFor: '{v} {u}内有效',
      unitHour: '小时',
      unitMinute: '分钟',
      unitSecond: '秒',
      gateInvalidateOn: '作废触发',
      gateFormId: '闸门 ID',
      gateFormDesc: '说明（可选）',
      gateFormDenyRole: '被拦角色',
      gateFormDenyTools: '被拦工具（逗号分隔）',
      gateFormPattern: '命令匹配（可选，仅 bash/pwsh）',
      gatePatternHint: '正则；只对 shell 命令参数匹配，留空 = 整工具拦截。',
      gateFormKeyKind: '钥匙类型',
      gateFormEvent: '事件名',
      gateFormByRoles: '可产生钥匙的角色（逗号分隔）',
      gateFormFreshFor: '新鲜期（秒）',
      gateFreshHint: '超过该时长后钥匙失效',
      gateFormInvRole: '作废触发角色（可选）',
      gateFormInvTools: '作废触发工具（逗号分隔，可空）',
      gateFormCsRole: '命令执行角色',
      gateFormCsTool: '监听的 shell 工具（逗号分隔）',
      gateFormCsPattern: '命令匹配正则',
      gateFormSave: '保存闸门',
      gateFormCancel: '取消',
      gateErrId: 'ID 必须是小写字母开头的 kebab-case（字母/数字/连字符，≤64 字符）',
      gateErrDup: '已存在同 ID 的闸门',
      gateErrTools: '被拦工具至少填一个',
      gateErrPattern: '正则无法编译',
      gateErrEvent: '事件名必须是小写 kebab-case',
      gateErrByRoles: '钥匙角色至少填一个',
      gateErrCsRole: '命令执行角色必填',
      gateErrCsTool: '监听工具至少填一个',
      gateErrInvalidate: '配置了作废触发角色时，触发工具至少填一个',
      gateErrLegacyGate: '闸门 {id} 配置无效，无法保存',
      gateErrLimit: '闸门数量已达上限 {max}',
      gateErrDenyRole: '被拦角色必填',
      gateErrPatternLong: '正则过长（最多 {max} 字符）',
      gateErrToolsMax: '工具列表最多 {max} 个',
      gateErrInvalid: '闸门配置无效（需要且只能需要一把钥匙）',
      gateErrDuplicate: '已存在同 ID 的闸门（{id}）',
      gateErrUnknownRole: '角色不在当前配置中（{role}）',
      gateAnyMemberRole: '任一成员（不含 Lead）',
      gateFreshHint: '超过该时长后钥匙失效（0 表示永久有效）',
      settingsUpdated: '配置已在别处更新',
      engineHint: '此处 playbook 非空即生效（追加到 Lead 提示词）；为空时回退 activeTemplate 模板自带的 playbook，模板 apply 时也会把模板文本复制到这里便于查看与修改。',
      addRole: '新建角色',
      deleteRole: '删除角色',
      save: '保存',
      saving: '保存中…',
      saved: '已保存',
      refresh: '刷新',
      empty: '还没有角色。',
      generalLocked: 'general 是内置兜底角色，不能删除。',
      roleId: '角色 ID（同时作为默认 teammate 名称）',
      roleName: '显示名称',
      description: '职责描述',
      persona: '角色提示词',
      provider: '提供方',
      model: '模型',
      effort: '推理强度',
      toolMode: '工具策略',
      toolModeAll: '所有工具',
      toolModeCustom: '自定义白名单',
      toolModeAllHint: '当前允许全部工具；如需限制，切换到自定义白名单。',
      tools: '允许的工具（逗号或换行分隔）',
      skills: '私有技能（逗号或换行分隔；留空表示角色技能目录全部可用）',
      color: '强调色',
      newRole: '新角色',
      ruleRole: '角色',
      allRoles: '全部角色',
      closeSettings: '关闭', unsaved: '有未保存的修改', saveAndLeave: '保存并继续', discardAndLeave: '放弃修改', keepEditing: '继续编辑',
      ruleText: '规则内容',
      ruleStatus: '状态',
      rulePolarity: '方向',
      addRule: '添加规则',
      deleteRule: '删除',
      noRules: '还没有学习到的规则。',
      evidence: '证据',
      source: '来源',
      candidate: '候选',
      active: '生效',
      superseded: '已取代',
      do: '要做',
      dont: '不要',
      preference: '偏好',
      invalidRole: '角色配置无效：',
      idTaken: '角色 ID 重复。',
      saveFailed: '保存失败：',
      loadFailed: '读取配置失败：',
      settingsUnavailable: '当前环境没有暴露 settings Remote，无法编辑。',
      roleSkillHint: '留空可用全部已安装的私有技能；填写名称后仅启用所列技能。',
      installedSkills: '私有技能（点击名称查看）',
      noInstalledSkills: '该角色的技能目录当前没有技能。',
      skillLoadFailed: '（内容加载失败）',
      skillReveal: '在文件管理器中定位',
      skillRevealFailed: '无法在文件管理器中定位此技能。',
      effortDefault: '默认（跟随会话）',
      effortUnsupported: '该模型不支持推理强度',
      membersModel: '成员模型',
      membersTitle: '成员模型（实时）',
      membersHint: '打开时刷新一次，可点「刷新」再取最新状态；「备用·自动」表示额度失败后由插件自动切换。',
      membersRefresh: '刷新',
      teamPanel: '团队',
      copySession: '复制会话到当前工作区（含子智能体）',
      copySessionSuffix: '（副本）',
      copySessionDone: '已复制会话，正在打开副本',
      copySessionFailed: '复制会话失败，请稍后重试',
      copyTreeMarkdown: '复制会话及全部子智能体为 Markdown',
      copySubagentMarkdown: '复制这个子智能体的对话',
      leadStatusTab: 'Lead 状态',
      leadStatusLauncherCount: 'Lead 状态：{count} 项待决定',
      leadStatusOpenFailed: '无法打开 Lead 状态。请重试。',
      leadStatusGoal: '当前目标',
      leadStatusNoGoal: 'Lead 尚未记录目标。',
      leadStatusFirst: '等待 Lead 首次更新。',
      leadStatusWorkingFirst: 'Lead 正在工作，尚未发布首条进展。',
      leadStatusCurrent: '本轮更新',
      leadStatusPrevious: '第 {turn} 轮更新',
      leadStatusStale: '落后 {count} 轮',
      leadStatusStaleWorking: 'Lead 正在本轮工作；本轮结束时刷新。',
      leadStatusStaleIdle: 'Lead 上一轮结束时没有刷新面板，下面是第 {turn} 轮的状态。',
      leadStatusWorking: '进行中',
      leadStatusUpdate: '最新进展',
      leadStatusNext: '下一步',
      leadDecisionTitle: '待决定事项',
      leadDecisionNone: '目前没有待决定事项。',
      leadNeedsTitle: '需要你',
      leadNeedsEmpty: '现在不需要你做什么。',
      leadWaitingTitle: '团队在等',
      leadWaitingHint: '外部依赖，不需要你操作',
      leadAgentsTitle: '团队内等待',
      leadAgentsHint: '实时核对',
      leadAgentRunning: '进行中',
      leadAgentStopped: '已空闲 · 等待可能失效',
      leadAgentMissing: '未找到成员',
      leadAgentUnknown: '状态未知',
      leadAgentIdle: '待命',
      leadTeamTitle: '团队成员',
      leadTeamWaiting: '等待中',
      leadTeamBlocked: '受阻',
      leadTeamDone: '已完成',
      leadTeamIdle: '待命',
      leadTeamWorking: '进行中',
      leadTeamNoReport: '还没有汇报',
      leadTeamListView: '列表',
      leadTeamGraphView: '图谱',
      leadTeamExpand: '展开',
      leadTeamEvidence: '证据',
      leadDecisionCount: '{count} 项待决定',
      leadDecisionMulti: '可选择多项。',
      leadDecisionPro: '优点：',
      leadDecisionCon: '代价：',
      leadDecisionCustom: '自行填写',
      leadDecisionCustomText: '你的回答',
      leadDecisionSkip: '跳过此问题',
      leadDecisionSkipped: '不作答（跳过）',
      leadDecisionSkippedState: '已标记跳过',
      leadDecisionCustomEditing: '填写中…',
      leadDecisionChosenPrefix: '已选择：',
      leadDecisionReview: '核对回答',
      leadDecisionIncomplete: '请回答或明确跳过每个问题。',
      leadDecisionConfirm: '确认发送',
      leadDecisionConfirmLate: '确认发送补充回答',
      leadDecisionEdit: '返回修改',
      leadDecisionReviewLate: 'Lead 已继续工作，会在可以接收补充回答时读取。',
      leadDecisionNeedsReveal: '请先在对话中显示此问题。',
      leadDecisionReveal: '在对话中显示',
      leadDecisionRevealBlocked: '此问题尚未可答。如果对话中有其他请求，请先处理。',
      leadDecisionRouteChanged: '此问题的回答方式已变更。可保留草稿，重新核对后发送。',
      leadDecisionPermission: '你没有发送补充回答的权限。',
      leadDecisionSending: '正在发送…',
      leadDecisionSent: '回答已发送，等待确认。',
      leadDecisionQueued: '回答已排队，尚未由 Lead 读取。',
      leadDecisionAnswered: '回答已记录。',
      leadDecisionClosed: '问题已关闭，未确认有回答。',
      leadDecisionStale: '此问题已无法接收此回答。请在对话中查看最新状态。',
      leadDecisionError: '未能确认回答是否发送。请检查连接，或在对话中查看后重试。',
      leadDecisionUnavailable: '补充回答通道尚未就绪，请稍后重试。',
      leadStatusOnlyLead: '此面板仅用于 Team Lead 会话。',
      leadStatusEmptyHint: 'Lead 会在每轮结束时更新这里。',
      leadDecisionEmptyHint: '需要你拍板时，问题会出现在这里。',
      leadDecisionLegacy: '这个会话的提问还是旧模式，问题不会出现在面板；请新开一个 Team Lead 会话后再让 Lead 提问。',
      leadStatusGuide: '目标、进展与需要你处理的事。',
      leadDecisionChoose: '选择一个选项',
      leadDecisionOpen: '此问题正在等待你在对话中作答。',
      leadDecisionLate: '此问题已超时，仍可补充回答。',
      leadDecisionAsyncHead: '可稍后回答',
      leadDecisionAsyncHint: 'Lead 已继续工作；你的答复会作为补充消息送达，不需要现在决定。',
      teamTitle: '本群团队', teamMembers: '成员', teamClose: '关闭',
      gatesModel: '闸门',
      gatesTitle: '闸门（本群）',
      gatesHint: '启停只影响当前会话，重启后恢复全局默认。',
      gatesEmpty: '本群没有配置闸门。',
      gatesEnable: '启用',
      gatesDisable: '停用',
      gatesLoadFailed: '加载失败：',
      gatesToggleFailed: '操作失败：',
      gateStateOn: 'on',
      gateStateOffSession: 'off·群',
      gateStateOffGlobal: 'off·全局',
      gateStateOnSession: 'on·群',
      gateStateNa: 'n/a',

      membersLead: 'Lead',
      membersEmpty: '本群还没有成员。',
      membersNoTeam: '当前会话尚未加入团队。',
      membersRefreshFailed: '刷新失败：',
      applySettings: '应用设置',
      appliedMembers: '已应用到',
      appliedMembersUnit: '个成员（含待命）',
      applyFailed: '应用失败：',
      logTab: '变更日志',
      logHint: '记录角色配置（含模型）的变更：时间、操作者、改了哪些字段（含前后值见接口）。设置页保存显示为 settings-ui。',
      logEmpty: '还没有变更记录。',
      logLoadFailed: '加载失败：',
      logRemoved: '已删除',
      logAdded: '已新增',
      membersNoModel: '（未指定，跟随环境）',
      modelSourceSession: '跟随会话',
      modelSourcePrimary: '主模型',
      modelSourceFallbackAuto: '备用·自动',
      modelSourceFallbackManual: '备用·手动',
      modelPending: '待激活',
      modelSourceManual: '手动',
      modelSwitch: '切换模型',
      modelCancel: '取消',
      modelApply: '应用',
      modelApplied: '已切换',
      modelApplyFailed: '切换失败：',
      modelPick: '选择模型（角色配置的模型）',
      modelRoutePrimary: '主模型',
      modelRouteFallback: '备用',
      modelNoRoutes: '该角色还没有配置模型或备用模型，请先在设置里配置。',
      modelClear: '恢复角色路由',
      modelCleared: '已恢复角色路由：',

      primaryModel: '主模型',
      modelEffortDefault: '模型默认',
      fallbackModel: '备用模型',
      fallbackNone: '选择模型',
      fallbacks: '备用模型链',
      addFallback: '添加备用模型',
      removeFallback: '移除',
      moveUp: '上移',
      moveDown: '下移',
      fallbackEmpty: '还没有备用模型；主模型不可用时可切到这里。',
      fallbackHint: '按顺序尝试：主模型失败后先试备用 1，再试备用 2；每轮最多自动切换 2 次，切换后模型面板会标注序号。',
      modelChainTemplates: '模型链模板',
      modelChainTemplateHint: '选择模板可只读浏览；点「编辑」或「新建模板」进入编辑，保存后回到只读。只改模型路由，不改提示词、工具、技能或 Codex 配置。',
      modelChainTemplateEmpty: '还没有模型链模板。点「新建模板」创建，保存后可勾选角色应用。',
      modelChainTemplateNew: '新建模板',
      modelChainTemplateEdit: '编辑',
      modelChainTemplateCancel: '取消',
      modelChainTemplateReadOnly: '只读',
      modelChainTemplateEditingHint: '编辑中：模板选择与「新建模板」已禁用，保存后回到只读；「取消」丢弃未保存修改。',
      modelChainTemplateName: '模板名称',
      modelChainTemplateNamePlaceholder: '例如：主力链',
      modelChainTemplateSelect: '选择模板',
      modelChainTemplateSave: '保存模板',
      modelChainTemplateDelete: '删除模板',
      modelChainTemplateDeleteConfirm: '删除模板「{name}」？只删除模板库，已应用的角色不受影响。',
      modelChainTemplateDeleteAction: '确认删除',
      modelChainTemplateTargets: '应用到的角色',
      matchingTemplates: '匹配模板',
      noMatchingTemplate: '无匹配模板',
      modelChainTemplateApply: '应用到勾选角色',
      modelChainTemplateCheckedCount: '已选 {count} 个角色',
      modelChainTemplateNone: '未选择模板',
      modelChainTemplateRoute: '主模型：{route}',
      modelChainTemplateInherit: '跟随会话',
      modelChainTemplateFallbacksOrdered: '备用：{list}',
      modelChainTemplateFallbackOrder: '备用顺序（按尝试顺序）',
      modelChainTemplateEmptyChain: '模板既没有主模型也没有备用链，无法保存。',
      modelChainTemplatePartialRoute: '提供方和主模型必须同时填写或同时留空。',
      modelChainTemplateNameRequired: '请先填写模板名称。',
      modelChainTemplateNameLong: '模板名称过长（最多 {max} 个字符）。',
      modelChainTemplateNameExists: '已存在同名模板「{name}」，请换一个名称。',
      modelChainTemplateLimit: '模板数量已达上限 {max}。',
      modelChainTemplatePick: '请先选择一个模板。',
      modelChainTemplateCheckedNone: '请至少勾选一个角色。',
      modelChainTemplateApplied: '已把模板应用到 {count} 个角色；点上方「保存」后写入配置。',
      ruleHint: 'permanent 会立即进入提示词；candidate 需要重复或在这里确认；session 只在当前会话生效，不会出现在这里。',
      history: '历史记忆',
      noHistory: '该角色还没有历史记忆。',
      historyHint: '包含生效、候选和已退役的规则。退役只停止进入提示词，记录会保留在这里。',
      pullMembers: '拉取成员',
      pullTitle: '从角色预设拉取成员',
      pullHint: '不经过模型；同角色已有成员会复用，不再重复创建。留空只做握手（回复 READY，不分析、不提问）。',
      pullTaskPlaceholder: '可选：初始任务；留空则只回复 READY',
      pullAction: '拉取',
      pulling: '拉取中…',
      pullFailed: '拉取失败：',
      pullSuccess: '已拉取',
      pullNoRoles: '没有可用角色。',
      pullLoadFailed: '读取角色失败：',
      close: '关闭',
    }

    const en = {
      nav: 'Agent team roles',
      leadRole: 'Lead (team lead)',
      title: 'Agent team roles',
      subtitle: 'Preset a sub-agent prompt, model, tools, and private skills. Lasting requirements learned during a run appear here.',
      loading: 'Reading role configuration…',
      roles: 'Roles',
      rules: 'Rules',
      engine: 'Engine',
      denyCommands: 'Denied commands',
      denyHint: 'Example: \\bgit\\s+push\\b, \\bnpm\\s+publish\\b — matching bash/pwsh commands are denied for this role (at most 20 patterns of 200 characters).',
      leadPlaybook: 'Lead orchestration playbook',
      leadWorkflowMode: 'Lead turn protocol',
      leadWorkflowHint: 'dispatch-first: assign the work first; self-check tools (read/grep/glob/read_image) are limited to N calls before a dispatch and M per turn, and exceeding either is refused with a routing reminder. off disables the limit.',
      leadWorkflowDispatchFirst: 'Dispatch first (recommended)',
      leadWorkflowOff: 'Unrestricted',
      leadSelfWorkBudget: 'Self-checks per turn',
      leadPreDispatchBudget: 'Self-checks before dispatch',
      routerMode: 'Router decision model',
      routerModeModel: 'Model decision (recommended)',
      routerModeRules: 'Rules only',
      routerModeOff: 'Routing off',
      routerProvider: 'Router provider',
      routerModel: 'Router model id',
      routerModelUnset: 'Not configured (falls back to rules routing)',
      routerModelHint: 'Unset falls back to rules routing automatically; the options come from the same model catalog as role model configuration.',
      routerReasoningEffort: 'Router reasoning effort',
      routerEffortDefault: 'Adapter default',
      routerTimeoutMs: 'Router timeout (ms)',
      routerMaxTokens: 'Router max tokens',
      routerRequireDecision: 'Require routing before dispatch',
      routerHint: 'Model decision: before dispatching, the Lead calls the separate router model to pick a role; an empty provider/model, a failed call, a timeout, or an unparseable reply falls back to rules routing. Rules only: pick a role by keyword without a model call. Off: route_task fails with an error.',
      leadToolMode: 'Lead tool policy',
      leadToolModeHint: 'hide removes implementation tools (write/edit/pwsh, ...) from the Lead\'s tool list; deny keeps them visible but refuses each call with a routing reminder; off disables the policy. Reload the plugin for hide/deny to take full effect.',
      leadToolModeHide: 'Hide implementation tools (recommended)',
      leadToolModeDeny: 'Keep but refuse with a reminder',
      leadToolModeOff: 'Unrestricted',
      leadToolDeny: 'Extra denied tools',
      leadToolDenyHint: 'Comma-separated tool names appended to the built-in list (write, edit, apply_patch, pwsh, bash, run_code, subagent, subagent_fork).',
      playbookPlaceholder: 'Example:\nWorkflow:\n- requirements and UX trade-offs -> pm\n- cross-module changes -> draft a contract and review before the Lead decides\n- after the diff -> static review and dynamic testing in parallel, never waiting on each other\n- defects -> report to the Lead -> back to the implementer -> re-review',
      activeTemplate: 'Active template id',
      templateHint: 'Run /team-template list to see available ids; apply fills this automatically.',
      freshProvider: 'Fresh member backend',
      forkProvider: 'Fork member backend',
      backendHint: 'Values: spawn (brand-new child agent) / fork (inherits the Lead\'s completed turns). Empty falls back to the default.',
      gates: 'Workflow gates',
      gatesHint: 'A gate = deny + key: a matching call is rejected unless a fresh key event exists. Click Save above to apply; install templates with /team-template apply.',
      gateEmpty: 'No gates configured. Click "Add gate" or install a template with /team-template apply.',
      gateAdd: 'Add gate',
      gateEdit: 'Edit',
      gateDelete: 'Delete',
      gateOn: 'Enabled',
      gateOff: 'Disabled',
      gateEnable: 'Click to enable',
      gateDisable: 'Click to disable',
      gateDeny: 'Deny',
      gateKey: 'Key',
      gateNeedKey: 'requires key',
      gateKeyBy: 'from',
      gateKindEvent: 'Reported event',
      gateKindCommand: 'Command success',
      gateFreshAlways: 'Valid until invalidated',
      gateFreshFor: 'valid {v} {u}',
      unitHour: 'h',
      unitMinute: 'min',
      unitSecond: 's',
      gateInvalidateOn: 'Invalidated by',
      gateFormId: 'Gate ID',
      gateFormDesc: 'Description (optional)',
      gateFormDenyRole: 'Denied role',
      gateFormDenyTools: 'Denied tools (comma separated)',
      gateFormPattern: 'Command pattern (optional, bash/pwsh only)',
      gatePatternHint: 'RegExp matched against shell command; empty = whole tool denied.',
      gateFormKeyKind: 'Key type',
      gateFormEvent: 'Event name',
      gateFormByRoles: 'Key producer roles (comma separated)',
      gateFormFreshFor: 'Fresh window (seconds)',
      gateFreshHint: 'the key expires after this window',
      gateFormInvRole: 'Invalidation trigger role (optional)',
      gateFormInvTools: 'Invalidation trigger tools (comma separated, optional)',
      gateFormCsRole: 'Command role',
      gateFormCsTool: 'Watched shell tools (comma separated)',
      gateFormCsPattern: 'Command pattern (RegExp)',
      gateFormSave: 'Save gate',
      gateFormCancel: 'Cancel',
      gateErrId: 'ID must be lowercase kebab-case (letters/digits/hyphens, at most 64 characters)',
      gateErrDup: 'A gate with this ID already exists',
      gateErrTools: 'List at least one denied tool',
      gateErrPattern: 'RegExp does not compile',
      gateErrEvent: 'Event name must be lowercase kebab-case',
      gateErrByRoles: 'List at least one key producer role',
      gateErrCsRole: 'Command role is required',
      gateErrCsTool: 'List at least one watched tool',
      gateErrInvalidate: 'List at least one trigger tool when a trigger role is set',
      gateErrDenyRole: 'Denied role is required',
      gateErrPatternLong: 'Pattern too long (max {max} characters)',
      gateErrToolsMax: 'At most {max} entries in one tool list',
      gateErrInvalid: 'Invalid gate: exactly one key source is required',
      gateErrLegacyGate: 'Gate {id} is invalid and blocks the save',
      gateErrLimit: 'Gate limit {max} reached',
      gateErrDuplicate: 'A gate with this id already exists ({id})',
      gateErrUnknownRole: 'Role is not in the current catalog ({role})',
      gateAnyMemberRole: 'any member (not the Lead)',
      gateFreshHint: 'The key expires after this window (0 = valid until invalidated).',
      settingsUpdated: 'Configuration was updated elsewhere',
      engineHint: 'A non-empty playbook here is appended to the Lead prompt; when empty, the active template\'s playbook is the fallback. Applying a template copies its text here for editing.',
      addRole: 'New role',
      deleteRole: 'Delete role',
      save: 'Save',
      saving: 'Saving…',
      saved: 'Saved',
      refresh: 'Refresh',
      empty: 'No roles yet.',
      generalLocked: 'general is the built-in fallback role and cannot be deleted.',
      roleId: 'Role id (also the default teammate name)',
      roleName: 'Display name',
      description: 'Responsibility',
      persona: 'Role prompt',
      provider: 'Provider',
      model: 'Model',
      effort: 'Reasoning effort',
      toolMode: 'Tool policy',
      toolModeAll: 'All tools',
      toolModeCustom: 'Custom allow-list',
      toolModeAllHint: 'All tools are allowed. Switch to a custom allow-list to restrict them.',
      tools: 'Allowed tools (comma or newline separated)',
      skills: 'Private skills (comma or newline separated; empty exposes the whole role skill folder)',
      color: 'Accent color',
      newRole: 'New role',
      ruleRole: 'Role',
      allRoles: 'All roles',
      closeSettings: 'Close', unsaved: 'Unsaved changes', saveAndLeave: 'Save and continue', discardAndLeave: 'Discard changes', keepEditing: 'Keep editing',
      ruleText: 'Rule text',
      ruleStatus: 'Status',
      rulePolarity: 'Direction',
      addRule: 'Add rule',
      deleteRule: 'Delete',
      noRules: 'No learned rules yet.',
      evidence: 'Evidence',
      source: 'Source',
      candidate: 'Candidate',
      active: 'Active',
      superseded: 'Superseded',
      do: 'Do',
      dont: "Don't",
      preference: 'Preference',
      invalidRole: 'Invalid role: ',
      idTaken: 'Role id is duplicated.',
      saveFailed: 'Save failed: ',
      loadFailed: 'Cannot read configuration: ',
      settingsUnavailable: 'This deployment does not expose the settings Remote.',
      roleSkillHint: 'Leave blank to enable all installed private skills, or list the names to enable.',
      installedSkills: 'Private skills (click a name to view)',
      noInstalledSkills: 'No skills installed for this role yet.',
      skillLoadFailed: '(failed to load content)',
      skillReveal: 'Show in file manager',
      skillRevealFailed: 'Could not reveal this skill in the file manager.',
      effortDefault: 'Default (follow the session)',
      effortUnsupported: 'This model does not support reasoning effort',
      membersModel: 'Member models',
      membersTitle: 'Member models (live)',
      membersHint: 'Fetches once when opened; click Refresh for the latest state. "fallback·auto" means the plugin switched after a quota failure.',
      membersRefresh: 'Refresh',
      teamPanel: 'Team',
      copySession: 'Copy session to this workspace (with subagents)',
      copySessionSuffix: ' (copy)',
      copySessionDone: 'Session copied; opening the copy',
      copySessionFailed: 'The session could not be copied; try again',
      copyTreeMarkdown: 'Copy session and all subagents as Markdown',
      copySubagentMarkdown: 'Copy this subagent transcript',
      leadStatusTab: 'Lead status',
      leadStatusLauncherCount: 'Lead status: {count} awaiting a decision',
      leadStatusOpenFailed: 'Could not open Lead status. Try again.',
      leadStatusGoal: 'Current goal',
      leadStatusNoGoal: 'The Lead hasn’t recorded a goal yet.',
      leadStatusFirst: 'Waiting for the Lead’s first update.',
      leadStatusWorkingFirst: 'The Lead is working and hasn’t posted an update yet.',
      leadStatusCurrent: 'Updated this turn',
      leadStatusPrevious: 'Updated in turn {turn}',
      leadStatusStale: 'behind {count}',
      leadStatusStaleWorking: 'The Lead is working on this turn; the panel refreshes when it ends.',
      leadStatusStaleIdle: 'The Lead ended the last turn without refreshing the panel; this is turn {turn} content.',
      leadStatusWorking: 'Working',
      leadStatusUpdate: 'Latest progress',
      leadStatusNext: 'Next step',
      leadDecisionTitle: 'Pending decisions',
      leadDecisionNone: 'No decisions are waiting.',
      leadNeedsTitle: 'Needs you',
      leadNeedsEmpty: 'Nothing needs you right now.',
      leadWaitingTitle: 'Waiting on',
      leadWaitingHint: 'External, no action from you',
      leadAgentsTitle: 'Waiting on teammates',
      leadAgentsHint: 'live check',
      leadAgentRunning: 'running',
      leadAgentStopped: 'idle · wait may be stale',
      leadAgentMissing: 'member not found',
      leadAgentUnknown: 'status unknown',
      leadAgentIdle: 'idle',
      leadTeamTitle: 'Team members',
      leadTeamWaiting: 'waiting',
      leadTeamBlocked: 'blocked',
      leadTeamDone: 'done',
      leadTeamIdle: 'idle',
      leadTeamWorking: 'working',
      leadTeamNoReport: 'no report yet',
      leadTeamListView: 'list',
      leadTeamGraphView: 'graph',
      leadTeamExpand: 'expand',
      leadTeamEvidence: 'evidence',
      leadDecisionCount: '{count} awaiting a decision',
      leadDecisionMulti: 'You can choose more than one.',
      leadDecisionPro: 'Pro:',
      leadDecisionCon: 'Con:',
      leadDecisionCustom: 'Write my own answer',
      leadDecisionCustomText: 'Your answer',
      leadDecisionSkip: 'Skip this question',
      leadDecisionSkipped: 'Skipped (no answer)',
      leadDecisionSkippedState: 'Marked as skipped',
      leadDecisionCustomEditing: 'Writing…',
      leadDecisionChosenPrefix: 'Selected: ',
      leadDecisionReview: 'Review answers',
      leadDecisionIncomplete: 'Answer or explicitly skip every question.',
      leadDecisionConfirm: 'Confirm and send',
      leadDecisionConfirmLate: 'Confirm and send follow-up',
      leadDecisionEdit: 'Back to editing',
      leadDecisionReviewLate: 'The Lead has continued and will read this follow-up when it can.',
      leadDecisionNeedsReveal: 'Show this question in the conversation before answering here.',
      leadDecisionReveal: 'Show in conversation',
      leadDecisionRevealBlocked: 'This question is not ready to answer. If there is another request in the conversation, handle it first.',
      leadDecisionRouteChanged: 'How this question receives answers changed. Your draft is still here; review it before sending.',
      leadDecisionPermission: 'You don’t have permission to send a follow-up answer.',
      leadDecisionSending: 'Sending answer…',
      leadDecisionSent: 'Answer sent. Waiting for confirmation.',
      leadDecisionQueued: 'Answer queued. The Lead hasn’t read it yet.',
      leadDecisionAnswered: 'Answer recorded.',
      leadDecisionClosed: 'Question closed without a confirmed answer.',
      leadDecisionStale: 'This question can no longer take this answer. Check the conversation for the latest state.',
      leadDecisionError: 'Could not confirm delivery. Check your connection or look in the conversation before trying again.',
      leadDecisionUnavailable: 'The follow-up answer channel is not ready yet. Try again in a moment.',
      leadStatusOnlyLead: 'This panel belongs to Team Lead sessions.',
      leadStatusEmptyHint: 'The Lead updates this at the end of each turn.',
      leadDecisionEmptyHint: 'Questions that need your call will appear here.',
      leadDecisionLegacy: 'This session still uses the older question mode, so decisions cannot appear in the panel. Open a new Team Lead session and ask again.',
      leadStatusGuide: 'Goal, progress, and what needs you.',
      leadDecisionChoose: 'Choose one option',
      leadDecisionOpen: 'This question is waiting for you in the conversation.',
      leadDecisionLate: 'This question timed out and still accepts a follow-up.',
      leadDecisionAsyncHead: 'Answer anytime',
      leadDecisionAsyncHint: 'The Lead has moved on; your answer arrives as a follow-up message, so there is no need to decide now.',
      teamTitle: 'This team', teamMembers: 'Members', teamClose: 'Close',
      gatesModel: 'Gates',
      gatesTitle: 'Gates (this Team)',
      gatesHint: 'Toggling affects this session only; global defaults return after restart.',
      gatesEmpty: 'No gates configured for this Team.',
      gatesEnable: 'Enable',
      gatesDisable: 'Disable',
      gatesLoadFailed: 'Load failed: ',
      gatesToggleFailed: 'Action failed: ',
      gateStateOn: 'on',
      gateStateOffSession: 'off·session',
      gateStateOffGlobal: 'off·global',
      gateStateOnSession: 'on·session',
      gateStateNa: 'n/a',

      membersLead: 'Lead',
      membersEmpty: 'No members in this Team yet.',
      membersNoTeam: 'This session is not in a Team yet.',
      membersRefreshFailed: 'Refresh failed: ',
      applySettings: 'Apply settings',
      appliedMembers: 'Applied to',
      appliedMembersUnit: 'members (busy + idle)',
      applyFailed: 'Apply failed: ',
      logTab: 'Change log',
      logHint: 'Records role configuration changes, including model routes: when, by whom, and which fields. Saves from this page show as settings-ui.',
      logEmpty: 'No changes recorded yet.',
      logLoadFailed: 'Load failed: ',
      logRemoved: 'removed',
      logAdded: 'added',
      membersNoModel: '(unset, follows environment)',
      modelSourceSession: 'session',
      modelSourcePrimary: 'primary',
      modelSourceFallbackAuto: 'fallback·auto',
      modelSourceFallbackManual: 'fallback·manual',
      modelPending: 'pending',
      modelSourceManual: 'manual',
      modelSwitch: 'Switch model',
      modelCancel: 'Cancel',
      modelApply: 'Apply',
      modelApplied: 'Switched',
      modelApplyFailed: 'Switch failed: ',
      modelPick: 'Choose a configured model',
      modelRoutePrimary: 'primary',
      modelRouteFallback: 'fallback',
      modelNoRoutes: 'This role has no model or fallback configured yet; set one in Settings first.',
      modelClear: 'Follow role again',
      modelCleared: 'Role route restored: ',

      primaryModel: 'Primary model',
      modelEffortDefault: 'Model default',
      fallbackModel: 'Fallback model',
      fallbackNone: 'Choose a model',
      fallbacks: 'Fallback chain',
      addFallback: 'Add fallback',
      removeFallback: 'Remove',
      moveUp: 'Move up',
      moveDown: 'Move down',
      fallbackEmpty: 'No fallback routes yet; a failing primary route cannot fall back.',
      fallbackHint: 'Tried in order: fallback 1, then fallback 2. The plugin switches at most twice per turn and the member panel shows the position.',
      modelChainTemplates: 'Model chain templates',
      modelChainTemplateHint: 'Select a template to browse it read-only, or click "Edit" / "New template" to change it; saving returns to the read-only view. Only the model route changes; prompts, tools, skills, and Codex settings stay untouched.',
      modelChainTemplateEmpty: 'No model chain templates yet. Click "New template", save it, then check roles to apply it.',
      modelChainTemplateNew: 'New template',
      modelChainTemplateEdit: 'Edit',
      modelChainTemplateCancel: 'Cancel',
      modelChainTemplateReadOnly: 'read-only',
      modelChainTemplateEditingHint: 'Editing: the template picker and "New template" are disabled; save to return to read-only, or cancel to discard unsaved changes.',
      modelChainTemplateName: 'Template name',
      modelChainTemplateNamePlaceholder: 'For example: primary chain',
      modelChainTemplateSelect: 'Select template',
      modelChainTemplateSave: 'Save template',
      modelChainTemplateDelete: 'Delete template',
      modelChainTemplateDeleteConfirm: 'Delete the template "{name}"? Only the template library is removed; roles that already used it are unchanged.',
      modelChainTemplateDeleteAction: 'Delete',
      modelChainTemplateTargets: 'Apply to roles',
      matchingTemplates: 'Matches',
      noMatchingTemplate: 'No matching template',
      modelChainTemplateApply: 'Apply to checked roles',
      modelChainTemplateCheckedCount: '{count} roles checked',
      modelChainTemplateNone: 'No template selected',
      modelChainTemplateRoute: 'Primary: {route}',
      modelChainTemplateInherit: 'inherit session',
      modelChainTemplateFallbacksOrdered: 'Fallbacks: {list}',
      modelChainTemplateFallbackOrder: 'Fallback order (tried in order)',
      modelChainTemplateEmptyChain: 'The template has neither a primary model nor a fallback chain; it cannot be saved.',
      modelChainTemplatePartialRoute: 'Configure the provider and model together, or leave both empty.',
      modelChainTemplateNameRequired: 'Enter a template name first.',
      modelChainTemplateNameLong: 'The template name is too long (at most {max} characters).',
      modelChainTemplateNameExists: 'A template named "{name}" already exists; choose another name.',
      modelChainTemplateLimit: 'The template limit of {max} has been reached.',
      modelChainTemplatePick: 'Select a template first.',
      modelChainTemplateCheckedNone: 'Check at least one role.',
      modelChainTemplateApplied: 'Applied the template to {count} roles; click Save above to write the configuration.',
      ruleHint: 'permanent reaches the prompt immediately; candidate waits for a repeat or confirmation here; session rules only live in the current Session and do not appear here.',
      history: 'Memory history',
      noHistory: 'No memory history for this role yet.',
      historyHint: 'Includes active, candidate, and retired rules. Retiring only removes a rule from the prompt; the record stays here.',
      pullMembers: 'Pull member',
      pullTitle: 'Pull a teammate from a role preset',
      pullHint: 'Creates directly without a model turn. An existing member of the same role is reused instead of duplicated. Leave the task empty for a handshake only (reply READY; no analysis or questions).',
      pullTaskPlaceholder: 'Optional initial task; empty replies READY only',
      pullAction: 'Pull',
      pulling: 'Pulling…',
      pullFailed: 'Pull failed: ',
      pullSuccess: 'Pulled',
      pullNoRoles: 'No roles available.',
      pullLoadFailed: 'Cannot read roles: ',
      close: 'Close',
    }

    const ROLE_ID = /^[a-z][a-z0-9-]{0,63}$/
    /** Gate cap; mirrors MAX_GATES in src/gates.js. */
    const MAX_GATES = 50
    /** Per-gate tool list cap; mirrors MAX_GATE_TOOLS in src/gates.js. */
    const MAX_GATE_TOOLS = 8
    /** RegExp source cap; mirrors MAX_GATE_PATTERN in src/gates.js. */
    const MAX_GATE_PATTERN = 200
    /** Gate id grammar; mirrors GATE_ID in src/gates.js. */
    const GATE_ID = /^[a-z][a-z0-9-]{0,63}$/
    /** Cap on named model-chain templates stored in one Config field. */
    const MAX_MODEL_CHAIN_TEMPLATES = 20
    /** Template names stay short enough to read in a single select row. */
    const MODEL_CHAIN_TEMPLATE_NAME_LIMIT = 64
    /** Ordered fallback cap; mirrors FALLBACK_LIMIT in src/config.js. */
    const MAX_MODEL_CHAIN_FALLBACKS = 8
    const input = {
      width: '100%',
      boxSizing: 'border-box',
      background: 'var(--dsw-alias-bg-base)',
      color: 'var(--dsw-alias-label-primary)',
      border: '1px solid var(--dsw-alias-border-l1)',
      borderRadius: 8,
      padding: '8px 10px',
      fontFamily: 'inherit',
      fontSize: 13,
      lineHeight: 1.4,
      outline: 'none',
    }
    const label = {
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      color: 'var(--dsw-alias-label-secondary)',
      fontSize: 12,
      minWidth: 0,
    }
    const panel = {
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      minWidth: 0,
    }
    const button = {
      border: '1px solid var(--dsw-alias-border-l1)',
      background: 'var(--dsw-alias-bg-layer-2)',
      color: 'var(--dsw-alias-label-primary)',
      borderRadius: 8,
      padding: '7px 12px',
      font: 'inherit',
      fontSize: 13,
      cursor: 'pointer',
    }
    const primaryButton = {
      ...button,
      background: 'var(--dsw-alias-brand-primary)',
      borderColor: 'var(--dsw-alias-brand-primary)',
      color: 'var(--dsw-alias-bg-base)',
      fontWeight: 600,
    }
    const tabStyle = (active) => ({
      ...button,
      background: active ? 'var(--dsw-alias-bg-layer-2)' : 'transparent',
      borderColor: active ? 'var(--dsw-alias-border-l2)' : 'transparent',
      color: active ? 'var(--dsw-alias-label-primary)' : 'var(--dsw-alias-label-secondary)',
      padding: '6px 10px',
    })
    const small = { color: 'var(--dsw-alias-label-secondary)', fontSize: 12 }
    const row = { display: 'flex', gap: 10, alignItems: 'center', minWidth: 0 }
    const card = {
      border: '1px solid var(--dsw-alias-border-l1)',
      background: 'var(--dsw-alias-bg-layer-1)',
      borderRadius: 10,
      padding: 14,
    }
    const banner = (tone) => ({
      border: `1px solid var(--dsw-alias-${tone}-primary)`,
      color: `var(--dsw-alias-${tone}-primary)`,
      background: 'var(--dsw-alias-bg-layer-1)',
      borderRadius: 8,
      padding: '8px 10px',
      fontSize: 13,
    })

    /** Split a comma/newline separated field into unique trimmed values. */
    function listOf(value) {
      return [...new Set(
        String(value ?? '')
          .split(/[\n,]/)
          .map((entry) => entry.trim())
          .filter(Boolean),
      )]
    }

    /** Format a list field for editing. */
    function textOf(value) {
      return Array.isArray(value) ? value.join(', ') : ''
    }

    /** Fill {placeholders} in one localized template; unknown names disappear. */
    function fill(template, params) {
      return String(template ?? '').replace(/\{(\w+)\}/g, (match, name) =>
        params !== undefined && name in params ? String(params[name]) : '')
    }

    /**
     * Reasoning-effort choices for one catalog route.
     *
     * The catalog's three-state contract must not be collapsed:
     * - `reasoningSupported === false`: the adapter explicitly says this model
     *   takes no reasoning effort. Offer only the empty value labeled
     *   "unsupported" and disable the control; never invent generic levels.
     * - `efforts` present: offer exactly the advertised levels plus the empty
     *   adapter-default entry.
     * - neither (unknown): keep the caller's generic fallback levels, which is
     *   the pre-existing behavior for a catalog without capability metadata.
     *
     * @returns {{ unsupported: boolean, disabled: boolean, levels: Array, options: Array }}
     */
    function reasoningEffortChoices(route, fallbackEfforts, t, defaultLabel) {
      if (route !== null && typeof route === 'object' && route.reasoningSupported === false) {
        return {
          unsupported: true,
          disabled: true,
          levels: [],
          options: [{ id: '', name: t('effortUnsupported') }],
        }
      }
      const known = Array.isArray(route?.efforts) && route.efforts.length > 0
      const levels = known
        ? route.efforts.map((level) => ({
            id: String(level.id ?? ''),
            name: String(level.name ?? level.id ?? ''),
          }))
        : fallbackEfforts.map((id) => ({ id, name: id }))
      const options = [{
        id: '',
        name: typeof route?.defaultEffort === 'string' && route.defaultEffort !== ''
          ? `${defaultLabel} (${route.defaultEffort})`
          : defaultLabel,
      }, ...levels]
      return { unsupported: false, disabled: false, levels, options }
    }

    /** Trim one model-chain string field, never throwing on a non-string. */
    function chainText(value) {
      return typeof value === 'string' ? value.trim() : ''
    }

    /**
     * Normalize one ordered fallback chain.
     *
     * Only complete routes survive; duplicates are dropped and the host's
     * eight-route cap is enforced. Every entry is copied, so a template and a
     * role never share a mutable route object.
     */
    function chainFallbacks(input) {
      const routes = []
      const seen = new Set()
      for (const candidate of Array.isArray(input) ? input : []) {
        if (candidate === null || typeof candidate !== 'object') continue
        const provider = chainText(candidate.provider)
        const model = chainText(candidate.model)
        if (provider === '' || model === '') continue
        const key = `${provider}::${model}`
        if (seen.has(key)) continue
        seen.add(key)
        routes.push({ provider, model, reasoningEffort: chainText(candidate.reasoningEffort) })
        if (routes.length >= MAX_MODEL_CHAIN_FALLBACKS) break
      }
      return routes
    }

    // Match configured routes, not application history: templates are copied, not bound.
    function effectiveChainFallbacks(chain) {
      const list = chainFallbacks(chain.fallbacks)
      return list.length ? list : chainFallbacks([{
        provider: chain.fallbackProvider, model: chain.fallbackModel, reasoningEffort: chain.fallbackReasoningEffort,
      }])
    }

    function chainKey(chain) {
      return JSON.stringify([chainText(chain.provider), chainText(chain.model), chainText(chain.reasoningEffort), effectiveChainFallbacks(chain)])
    }

    /** Normalize the persisted `modelChainTemplates` field into the editor shape. */
    function normalizeModelChainTemplates(input) {
      const templates = []
      const seen = new Set()
      for (const candidate of Array.isArray(input) ? input : []) {
        if (candidate === null || typeof candidate !== 'object') continue
        const name = chainText(candidate.name)
        if (name === '' || seen.has(name)) continue
        seen.add(name)
        // A half-filled primary route is not usable: treat it as "inherit the
        // session route" so applying it can never write an invalid role route.
        const provider = chainText(candidate.provider)
        const model = chainText(candidate.model)
        const paired = provider !== '' && model !== ''
        // Older templates may still carry the single fallbackProvider/Model pair
        // with no ordered list; keep that route instead of dropping it.
        const fallbacks = effectiveChainFallbacks(candidate)
        templates.push({
          name,
          provider: paired ? provider : '',
          model: paired ? model : '',
          reasoningEffort: paired ? chainText(candidate.reasoningEffort) : '',
          fallbacks,
        })
        if (templates.length >= MAX_MODEL_CHAIN_TEMPLATES) break
      }
      return templates
    }

    /** An empty editable draft for the template editor. */
    function emptyTemplateDraft() {
      return { name: '', provider: '', model: '', reasoningEffort: '', fallbacks: [] }
    }

    /** Copy one stored template into a fresh editable draft (independent of roles). */
    function templateDraftOf(template) {
      return {
        name: chainText(template?.name),
        provider: chainText(template?.provider),
        model: chainText(template?.model),
        reasoningEffort: chainText(template?.reasoningEffort),
        fallbacks: chainFallbacks(template?.fallbacks),
      }
    }

    /**
     * The complete route-only patch a template applies to a role.
     *
     * Applying a chain must never touch a role's prompt, tool policy, skills,
     * color, or Codex settings: this object lists exactly the routing fields.
     * The legacy single-fallback fields are retired because `fallbacks` becomes
     * authoritative, matching what the chain editor itself does.
     */
    function chainPatchOf(template) {
      return {
        provider: chainText(template?.provider),
        model: chainText(template?.model),
        reasoningEffort: chainText(template?.reasoningEffort),
        fallbacks: chainFallbacks(template?.fallbacks),
        fallbackProvider: '',
        fallbackModel: '',
        fallbackReasoningEffort: '',
      }
    }

    /**
     * One readable line for a model chain, used in template previews.
     *
     * An empty primary route means "inherit the session route"; in that case the
     * ordered fallback names are the only concrete routes, so they are listed
     * by position instead of being reduced to a count.
     */
    function chainSummary(template, t) {
      const route = template.provider === '' || template.model === ''
        ? t('modelChainTemplateInherit')
        : `${template.provider}/${template.model}${template.reasoningEffort === '' ? '' : ` · ${template.reasoningEffort}`}`
      const primary = fill(t('modelChainTemplateRoute'), { route })
      if (template.fallbacks.length === 0) return primary
      const ordered = template.fallbacks
        .map((fallback, index) => `#${index + 1} ${fallback.provider}/${fallback.model}${fallback.reasoningEffort === '' ? '' : ` · ${fallback.reasoningEffort}`}`)
        .join(' → ')
      return `${primary} · ${fill(t('modelChainTemplateFallbacksOrdered'), { list: ordered })}`
    }

    /** Project one stored gate into the editable form shape. */
    function formFromGate(gate) {
      const base = gate !== null && typeof gate === 'object' ? gate : {}
      const deny = base.deny ?? {}
      const require = base.require ?? {}
      const commandSuccess = require.commandSuccess
        && (require.commandSuccess.role || require.commandSuccess.pattern)
        ? require.commandSuccess
        : undefined
      return {
        id: base.id ?? '',
        description: base.description ?? '',
        denyRole: deny.role ?? '',
        denyTools: Array.isArray(deny.tool) ? deny.tool.join(', ') : '',
        commandPattern: deny.commandPattern ?? '',
        kind: commandSuccess !== undefined ? 'command' : 'event',
        event: require.event ?? '',
        byRoles: Array.isArray(require.byRoles) ? require.byRoles.join(', ') : '',
        freshFor: require.freshFor ?? 0,
        invalidateRole: require.invalidateOn?.role ?? '',
        invalidateTools: Array.isArray(require.invalidateOn?.tool) ? require.invalidateOn.tool.join(', ') : '',
        csRole: commandSuccess?.role ?? '',
        csTool: Array.isArray(commandSuccess?.tool) ? commandSuccess.tool.join(', ') : '',
        csPattern: commandSuccess?.pattern ?? '',
      }
    }

    /** Build the canonical gate object from the editable form. */
    function gateFromForm(form) {
      const id = String(form.id ?? '').trim().toLowerCase()
      const denyTools = listOf(form.denyTools)
      const commandPattern = String(form.commandPattern ?? '').trim()
      const byRoles = listOf(form.byRoles)
      const freshFor = Number(form.freshFor) > 0 ? Number(form.freshFor) : undefined
      const invalidateTools = listOf(form.invalidateTools)
      const invalidateRole = String(form.invalidateRole ?? '').trim()
      const invalidateOn = invalidateTools.length === 0 && invalidateRole === ''
        ? undefined
        : {
            ...(invalidateRole === '' ? {} : { role: invalidateRole.toLowerCase() }),
            tool: invalidateTools,
          }
      return {
        id,
        deny: {
          role: String(form.denyRole ?? '').trim().toLowerCase(),
          tool: denyTools,
          ...(commandPattern === '' ? {} : { commandPattern }),
        },
        require: form.kind === 'event'
          ? {
              event: String(form.event ?? '').trim().toLowerCase(),
              byRoles,
              ...(freshFor === undefined ? {} : { freshFor }),
              ...(invalidateOn === undefined ? {} : { invalidateOn }),
            }
          : {
              commandSuccess: {
                role: String(form.csRole ?? '').trim().toLowerCase(),
                tool: listOf(form.csTool),
                pattern: String(form.csPattern ?? '').trim(),
              },
              ...(freshFor === undefined ? {} : { freshFor }),
              ...(invalidateOn === undefined ? {} : { invalidateOn }),
            },
        description: String(form.description ?? '').trim(),
      }
    }

    /** Validate one editable form; returns `''` or `{key, params}`. */
    function validateGateInput(form, existingIds, originalId) {
      const id = String(form.id ?? '').trim().toLowerCase()
      if (!GATE_ID.test(id)) return { key: 'gateErrId' }
      const taken = (Array.isArray(existingIds) ? existingIds : [])
        .filter((entry) => entry !== (originalId ?? ''))
      if (taken.includes(id)) return { key: 'gateErrDup' }
      const denyTools = listOf(form.denyTools)
      if (denyTools.length === 0) return { key: 'gateErrTools' }
      if (denyTools.length > MAX_GATE_TOOLS) return { key: 'gateErrToolsMax', params: { max: MAX_GATE_TOOLS } }
      const commandPattern = String(form.commandPattern ?? '').trim()
      if (commandPattern !== '') {
        if (commandPattern.length > MAX_GATE_PATTERN) {
          return { key: 'gateErrPatternLong', params: { max: MAX_GATE_PATTERN } }
        }
        try { void new RegExp(commandPattern) } catch { return { key: 'gateErrPattern' } }
      }
      const invalidateTools = listOf(form.invalidateTools)
      if (invalidateTools.length > MAX_GATE_TOOLS) {
        return { key: 'gateErrToolsMax', params: { max: MAX_GATE_TOOLS } }
      }
      if (String(form.invalidateRole ?? '').trim() !== '' && invalidateTools.length === 0) {
        return { key: 'gateErrInvalidate' }
      }
      if (form.kind === 'event') {
        if (!GATE_ID.test(String(form.event ?? '').trim().toLowerCase())) return { key: 'gateErrEvent' }
        const byRoles = listOf(form.byRoles)
        if (byRoles.length === 0) return { key: 'gateErrByRoles' }
        if (byRoles.length > MAX_GATE_TOOLS) return { key: 'gateErrToolsMax', params: { max: MAX_GATE_TOOLS } }
      } else {
        if (String(form.csRole ?? '').trim() === '') return { key: 'gateErrCsRole' }
        const csTool = listOf(form.csTool)
        if (csTool.length === 0) return { key: 'gateErrCsTool' }
        if (csTool.length > MAX_GATE_TOOLS) return { key: 'gateErrToolsMax', params: { max: MAX_GATE_TOOLS } }
        const csPattern = String(form.csPattern ?? '').trim()
        if (csPattern.length > MAX_GATE_PATTERN) {
          return { key: 'gateErrPatternLong', params: { max: MAX_GATE_PATTERN } }
        }
        try { void new RegExp(csPattern) } catch { return { key: 'gateErrPattern' } }
      }
      return ''
    }

    /** Whether one gate truly carries a command-success key (schema fills `{}`). */
    function hasCommandSuccessKey(require) {
      const command = require?.commandSuccess
      return command !== null && typeof command === 'object' && String(command.role ?? '').trim() !== ''
    }

    /** Whether one gate truly carries an event key (the schema default is `''`). */
    function hasEventKey(require) {
      return typeof require?.event === 'string' && require.event.trim() !== ''
    }

    /** Validate one canonical gate before persisting it; returns `''` or `{key, params}`. */
    function validateGateObject(gate) {
      const base = gate !== null && typeof gate === 'object' ? gate : {}
      const deny = base.deny ?? {}
      const require = base.require ?? {}
      if (!GATE_ID.test(String(base.id ?? ''))) return { key: 'gateErrId' }
      if (String(deny.role ?? '').trim() === '') return { key: 'gateErrDenyRole' }
      const denyTools = Array.isArray(deny.tool)
        ? deny.tool.filter((entry) => typeof entry === 'string' && entry.trim() !== '')
        : []
      if (denyTools.length === 0) return { key: 'gateErrTools' }
      if (denyTools.length > MAX_GATE_TOOLS) return { key: 'gateErrToolsMax', params: { max: MAX_GATE_TOOLS } }
      const commandPattern = typeof deny.commandPattern === 'string' ? deny.commandPattern : ''
      if (commandPattern !== '') {
        if (commandPattern.length > MAX_GATE_PATTERN) {
          return { key: 'gateErrPatternLong', params: { max: MAX_GATE_PATTERN } }
        }
        try { void new RegExp(commandPattern) } catch { return { key: 'gateErrPattern' } }
      }
      const event = typeof require.event === 'string' ? require.event.trim() : ''
      const hasEvent = event !== ''
      // `GateSchema` fills `require.commandSuccess` with an empty object; only a
      // non-empty role makes it a real key, otherwise event gates look like
      // they carry two key sources.
      const hasCommand = hasCommandSuccessKey(require)
      if (hasEvent && hasCommand) return { key: 'gateErrInvalid' }
      if (!hasEvent && !hasCommand) return { key: 'gateErrInvalid' }
      if (hasEvent) {
        if (!GATE_ID.test(event.toLowerCase())) return { key: 'gateErrEvent' }
        const byRoles = Array.isArray(require.byRoles)
          ? require.byRoles.filter((entry) => typeof entry === 'string' && entry.trim() !== '')
          : []
        if (byRoles.length === 0) return { key: 'gateErrByRoles' }
        if (byRoles.length > MAX_GATE_TOOLS) return { key: 'gateErrToolsMax', params: { max: MAX_GATE_TOOLS } }
      } else {
        const commandSuccess = require.commandSuccess
        const tools = Array.isArray(commandSuccess.tool)
          ? commandSuccess.tool.filter((entry) => typeof entry === 'string' && entry.trim() !== '')
          : []
        if (tools.length === 0) return { key: 'gateErrCsTool' }
        if (tools.length > MAX_GATE_TOOLS) return { key: 'gateErrToolsMax', params: { max: MAX_GATE_TOOLS } }
        const pattern = typeof commandSuccess.pattern === 'string' ? commandSuccess.pattern : ''
        if (pattern.length > MAX_GATE_PATTERN) {
          return { key: 'gateErrPatternLong', params: { max: MAX_GATE_PATTERN } }
        }
        try { void new RegExp(pattern) } catch { return { key: 'gateErrPattern' } }
      }
      const invalidateOn = require.invalidateOn
      if (invalidateOn !== null && typeof invalidateOn === 'object') {
        const tools = Array.isArray(invalidateOn.tool)
          ? invalidateOn.tool.filter((entry) => typeof entry === 'string' && entry.trim() !== '')
          : []
        if (tools.length > MAX_GATE_TOOLS) return { key: 'gateErrToolsMax', params: { max: MAX_GATE_TOOLS } }
        if (tools.length === 0 && String(invalidateOn.role ?? '').trim() === '') {
          return ''
        }
        if (tools.length === 0) return { key: 'gateErrInvalidate' }
      }
      return ''
    }

    /** Every role reference one gate carries. */
    function gateRoleRefs(gate) {
      const deny = gate?.deny ?? {}
      const require = gate?.require ?? {}
      const refs = [String(deny.role ?? '')]
      if (Array.isArray(require.byRoles)) refs.push(...require.byRoles.map((entry) => String(entry ?? '')))
      if (require.commandSuccess !== null && typeof require.commandSuccess === 'object') {
        refs.push(String(require.commandSuccess.role ?? ''))
      }
      if (require.invalidateOn !== null && typeof require.invalidateOn === 'object') {
        refs.push(String(require.invalidateOn.role ?? ''))
      }
      return refs.filter((entry) => entry !== '')
    }

    /** Report the first role reference a gate carries that is not gated-eligible. */
    function gateRoleProblem(gate, roleIds) {
      for (const reference of gateRoleRefs(gate)) {
        if (reference === 'lead') return { key: 'gateErrUnknownRole', params: { role: reference } }
        if (!roleIds.has(reference)) return { key: 'gateErrUnknownRole', params: { role: reference } }
      }
      return ''
    }

    /** Compose one gate-specific validation message. */
    function gateProblemMessage(t, gate, problem) {
      const label = typeof gate?.id === 'string' && gate.id !== '' ? gate.id : '?'
      const reason = problem.params === undefined ? t(problem.key) : fill(t(problem.key), problem.params)
      return `${t('gates')} "${label}": ${reason}`
    }

    /** Validate one role before writing it. */
    function validate(role, roles, t) {
      if (!ROLE_ID.test(role.id)) return `${t('invalidRole')}${role.id}`
      if (role.id === 'lead') return `${t('invalidRole')}lead is reserved`
      if (roles.filter((candidate) => candidate.id === role.id).length > 1) return t('idTaken')
      const hasProvider = String(role.provider ?? '').trim() !== ''
      const hasModel = String(role.model ?? '').trim() !== ''
      if (hasProvider !== hasModel) return `${t('invalidRole')}${role.id}: provider and model must be set together`
      if (role.toolMode === 'custom' && (!Array.isArray(role.tools) || role.tools.length === 0)) {
        return `${t('invalidRole')}${role.id}: custom policy needs at least one tool`
      }
      return ''
    }

    /** Build one Error that carries the Remote's stable failure code. */
    function remoteError(response, fallback) {
      const error = new Error(response?.error?.message ?? fallback)
      if (typeof response?.error?.code === 'string') error.code = response.error.code
      return error
    }

    /** Read the plugin namespace plus the deployment's write capability. */
    async function readSettingsState(ctx) {
      if (ctx.remote?.settings === undefined) throw new Error('settings-remote-unavailable')
      const response = await ctx.remote.settings.describe()
      if (!response.ok) throw remoteError(response, 'settings-describe-failed')
      const view = response.value.namespaces.find((entry) => entry.ns === NS)
      if (view === undefined) throw new Error(`settings namespace "${NS}" is not active`)
      return { view, writable: response.value.writable !== false }
    }

    /** Read this plugin's namespace from the settings Remote. */
    async function readNamespace(ctx) {
      const state = await readSettingsState(ctx)
      return state.view
    }

    /** Write one volatile field under the current revision. */
    async function writeNamespace(ctx, revision, field, value) {
      return writeNamespaceFields(ctx, revision, [{ field, value }])
    }

    /** Write several volatile fields in one atomic mutate under one revision. */
    async function writeNamespaceFields(ctx, revision, fields) {
      if (ctx.remote?.settings === undefined) throw new Error('settings-remote-unavailable')
      const ops = fields.map(({ field, value }) => ({ op: 'set', path: [field], value }))
      const response = await ctx.remote.settings.mutate(NS, ops, revision)
      if (!response.ok) {
        // Keep the Remote's stable failure code reachable for conflict handling.
        const error = new Error(response?.error?.message ?? 'settings-mutate-failed')
        if (typeof response?.error?.code === 'string') error.code = response.error.code
        throw error
      }
      // This Settings write bypasses the plugin's own stores, so announce it:
      // the host change log attributes the next observed diff to the settings
      // page instead of guessing.
      try {
        void fetch('/agent-team-roles/settings-log-note', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ actor: 'settings-ui' }),
        }).catch(() => undefined)
      } catch {
        // A missing fetch (unit sandbox) must not fail a successful save.
      }
      return readNamespace(ctx)
    }

    /** Settings change log: what changed, when, and by whom. */
    function SettingsLogPanel({ t, version }) {
      const [entries, setEntries] = React.useState(null)
      const [error, setError] = React.useState('')
      React.useEffect(() => {
        let cancelled = false
        fetch('/agent-team-roles/settings-log?limit=100')
          .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`))))
          .then((data) => {
            if (cancelled) return
            setEntries(Array.isArray(data.entries) ? data.entries : [])
            setError('')
          })
          .catch((caught) => {
            if (!cancelled) setError(`${t('logLoadFailed')}${caught.message}`)
          })
        return () => {
          cancelled = true
        }
      }, [version])
      const fieldsOf = (change) => {
        if (change.removed === true) return t('logRemoved')
        if (change.added === true) return t('logAdded')
        return (change.fields ?? []).map((field) => field.field).join(', ')
      }
      const rows = (entries ?? []).map((entry, index) => h('div', {
        key: `${entry.at}-${index}`,
        style: {
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          padding: '8px 10px',
          border: '1px solid var(--dsw-alias-border-l1)',
          borderRadius: 8,
          background: 'var(--dsw-alias-bg-layer-1)',
        },
      }, [
        h('span', { key: 'meta', style: { ...small, fontFamily: 'monospace', fontSize: 11 } },
          `${new Date(entry.at).toLocaleString()} · ${entry.actor}`),
        ...(entry.changes ?? []).map((change, changeIndex) => h('span', {
          key: `change-${changeIndex}`,
          style: { fontSize: 12 },
        }, `${change.roleId}: ${fieldsOf(change)}`)),
      ]))
      return h(React.Fragment, null, [
        h('span', { key: 'hint', style: { ...small, margin: 0 } }, t('logHint')),
        error === '' ? null : h('div', { key: 'error', style: banner('state-error') }, error),
        h('div', { key: 'list', style: { display: 'flex', flexDirection: 'column', gap: 6 } },
          entries === null
            ? [h('span', { key: 'loading', style: small }, t('loading'))]
            : rows.length === 0
              ? [h('span', { key: 'empty', style: small }, t('logEmpty'))]
              : rows),
      ])
    }

    function createSection(ctx, t) {
      return function SettingsSection({ close } = {}) {
        const [leaving, setLeaving] = React.useState(null)
        const [tab, setTab] = React.useState('roles')
        const [loading, setLoading] = React.useState(true)
        const [busy, setBusy] = React.useState(false)
        const [error, setError] = React.useState('')
        const [notice, setNotice] = React.useState('')
        const [logVersion, setLogVersion] = React.useState(0)
        const [revision, setRevision] = React.useState(0)
        const [roles, setRoles] = React.useState([])
        const [rules, setRules] = React.useState([])
        const [templates, setTemplates] = React.useState([])
        const [selectedRole, setSelectedRole] = React.useState('general')
        const [dirty, setDirty] = React.useState(false)
        const gatesBaselineRef = React.useRef('[]')
        const [engine, setEngine] = React.useState({
          leadPlaybook: '',
          leadWorkflowMode: 'dispatch-first',
          leadSelfWorkBudget: 3,
          leadPreDispatchBudget: 1,
          routerMode: 'model',
          routerProvider: '',
          routerModel: '',
          routerReasoningEffort: '',
          routerTimeoutMs: 20000,
          routerMaxTokens: 800,
          routerRequireDecision: true,
          leadToolMode: 'hide',
          leadToolDeny: '',
          activeTemplate: '',
          freshProvider: 'spawn',
          forkProvider: 'fork',
          gates: [],
          gatesDisabled: [],
        })
        const dirtyRef = React.useRef(false)
        const busyRef = React.useRef(false)
        React.useEffect(() => { dirtyRef.current = dirty }, [dirty])
        React.useEffect(() => { busyRef.current = busy }, [busy])

        /** Adopt one settings view into every local slice. */
        const applyView = React.useCallback((view) => {
          const nextRoles = Array.isArray(view.value?.roles) ? view.value.roles : []
          setRoles(nextRoles)
          setRules(Array.isArray(view.value?.rules) ? view.value.rules : [])
          // Model chain templates are a separate Config field: keep the editor
          // shape complete even when the host value is missing or hand-edited.
          setTemplates(normalizeModelChainTemplates(view.value?.modelChainTemplates))
          setEngine({
            leadPlaybook: typeof view.value?.leadPlaybook === 'string' ? view.value.leadPlaybook : '',
            leadWorkflowMode: ['dispatch-first', 'off'].includes(view.value?.leadWorkflowMode) ? view.value.leadWorkflowMode : 'dispatch-first',
            leadSelfWorkBudget: Number.isSafeInteger(view.value?.leadSelfWorkBudget) ? view.value.leadSelfWorkBudget : 3,
            leadPreDispatchBudget: Number.isSafeInteger(view.value?.leadPreDispatchBudget) ? view.value.leadPreDispatchBudget : 1,
            routerMode: ['model', 'rules', 'off'].includes(view.value?.routerMode) ? view.value.routerMode : 'model',
            routerProvider: typeof view.value?.routerProvider === 'string' ? view.value.routerProvider : '',
            routerModel: typeof view.value?.routerModel === 'string' ? view.value.routerModel : '',
            routerReasoningEffort: typeof view.value?.routerReasoningEffort === 'string' ? view.value.routerReasoningEffort : '',
            routerTimeoutMs: Number.isSafeInteger(view.value?.routerTimeoutMs) && view.value.routerTimeoutMs > 0 ? view.value.routerTimeoutMs : 20000,
            routerMaxTokens: Number.isSafeInteger(view.value?.routerMaxTokens) && view.value.routerMaxTokens > 0 ? view.value.routerMaxTokens : 800,
            routerRequireDecision: typeof view.value?.routerRequireDecision === 'boolean' ? view.value.routerRequireDecision : true,
            leadToolMode: ['hide', 'deny', 'off'].includes(view.value?.leadToolMode) ? view.value.leadToolMode : 'hide',
            leadToolDeny: Array.isArray(view.value?.leadToolDeny) ? view.value.leadToolDeny.join(', ') : '',
            activeTemplate: typeof view.value?.activeTemplate === 'string' ? view.value.activeTemplate : '',
            freshProvider: typeof view.value?.freshProvider === 'string' && view.value.freshProvider !== '' ? view.value.freshProvider : 'spawn',
            forkProvider: typeof view.value?.forkProvider === 'string' && view.value.forkProvider !== '' ? view.value.forkProvider : 'fork',
            gates: Array.isArray(view.value?.gates) ? view.value.gates : [],
            gatesDisabled: Array.isArray(view.value?.gatesDisabled) ? view.value.gatesDisabled : [],
          })
          setSelectedRole((current) =>
            nextRoles.some(role => role.id === current && role.id !== 'general') ? current : (nextRoles.find(role => role.id !== 'general')?.id ?? ''))
          gatesBaselineRef.current = JSON.stringify(Array.isArray(view.value?.gates) ? view.value.gates : [])
          setRevision(view.revision)
          setDirty(false)
        }, [])

        const load = React.useCallback(async () => {
          setLoading(true)
          setError('')
          try {
            const stateView = await readSettingsState(ctx)
            applyView(stateView.view)
          } catch (caught) {
            setError(caught.message === 'settings-remote-unavailable'
              ? t('settingsUnavailable')
              : `${t('loadFailed')}${caught.message}`)
          } finally {
            setLoading(false)
          }
        }, [ctx, t, applyView])

        /** Re-read revision without touching local edits. */
        const refreshRevision = async () => {
          try {
            const stateView = await readSettingsState(ctx)
            setRevision(stateView.view.revision)
          } catch {
            // Keep the local view; the next event or explicit refresh retries.
          }
        }

        // Our own save also broadcasts settings/document-updated; a notice for
        // that would be self-noise on top of "已保存", so a recent write is
        // treated as ours and only refreshes the revision.
        const lastWriteAt = React.useRef(0)

        /** React to the configuration changing in another page or mount. */
        const onExternalUpdate = async () => {
          try {
            const stateView = await readSettingsState(ctx)
            setRevision(stateView.view.revision)
            const selfWrite = Date.now() - lastWriteAt.current < 2000
            if (!dirtyRef.current && !busyRef.current) {
              applyView(stateView.view)
            } else if (!selfWrite) {
              setNotice(t('settingsUpdated'))
            }
          } catch {
            // A transient read failure keeps the local view intact.
          }
        }

        React.useEffect(() => {
          void load()
          // Load once on mount; later reads are explicit refresh or post-save.
          // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [])

        React.useEffect(() => {
          const remote = ctx.remote
          if (typeof remote?.$on !== 'function') return undefined
          const off = remote.$on('settings/document-updated', (payload) => {
            // Some emitters pass the namespace string, others a document object.
            const namespace = typeof payload === 'string' ? payload : payload?.ns
            if (typeof namespace === 'string' && namespace !== NS) return
            queueMicrotask(() => { void onExternalUpdate() })
          })
          return () => {
            if (typeof off === 'function') off()
          }
          // The subscription reads refs, so it never needs to re-register.
          // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [])

        const selected = roles.find((role) => role.id === selectedRole)

        const editSelected = (patch) => {
          setDirty(true)
          setRoles((current) => current.map((role) =>
            role.id === selectedRole ? { ...role, ...patch } : role,
          ))
        }

        const renameSelected = (id) => {
          setDirty(true)
          const previous = selectedRole
          setRoles((current) => current.map((role) =>
            role.id === previous ? { ...role, id } : role,
          ))
          setSelectedRole(id)
        }

        const addRole = () => {
          setDirty(true)
          let index = 1
          while (roles.some((role) => role.id === `role-${index}`)) index += 1
          const role = {
            id: `role-${index}`,
            name: `Role ${index}`,
            description: '',
            persona: '',
            provider: '',
            model: '',
            reasoningEffort: '',
            toolMode: 'all',
            tools: [],
            skills: [],
            color: '',
          }
          setRoles((current) => [...current, role])
          setSelectedRole(role.id)
          setTab('roles')
        }

        const removeRole = () => {
          if (selectedRole === 'general') return
          setDirty(true)
          setRoles((current) => current.filter((role) => role.id !== selectedRole))
          setSelectedRole(roles.find(role => role.id !== 'general' && role.id !== selectedRole)?.id ?? '')
        }

        const saveRoles = async () => {
          setError('')
          setNotice('')
          for (const role of roles) {
            const invalid = validate(role, roles, t)
            if (invalid !== '') {
              setError(invalid)
              return
            }
          }
          setBusy(true)
          try {
            const view = await writeNamespace(ctx, revision, 'roles', roles)
            setRevision(view.revision)
            setRoles(Array.isArray(view.value?.roles) ? view.value.roles : roles)
            setDirty(false)
            lastWriteAt.current = Date.now()
            setNotice(t('saved'))
            return true
          } catch (caught) {
            setError(`${t('saveFailed')}${caught.message}`)
            await refreshRevision()
          } finally {
            setBusy(false)
          }
        }

        const saveRules = async () => {
          setError('')
          setNotice('')
          setBusy(true)
          try {
            const view = await writeNamespace(ctx, revision, 'rules', rules)
            setRevision(view.revision)
            setRules(Array.isArray(view.value?.rules) ? view.value.rules : rules)
            setDirty(false)
            lastWriteAt.current = Date.now()
            setNotice(t('saved'))
            return true
          } catch (caught) {
            setError(`${t('saveFailed')}${caught.message}`)
            await refreshRevision()
          } finally {
            setBusy(false)
          }
        }

        /**
         * Persist only the `modelChainTemplates` field.
         *
         * Template CRUD is independent of the role editor save: it must not
         * rewrite `roles` (that would publish an unsaved draft or clobber
         * another writer) and it must not touch any other Config field. The
         * local draft and panel selection are left alone on failure.
         */
        const persistTemplates = async (nextTemplates) => {
          const value = normalizeModelChainTemplates(nextTemplates)
          setError('')
          setNotice('')
          setBusy(true)
          try {
            const view = await writeNamespace(ctx, revision, 'modelChainTemplates', value)
            setRevision(view.revision)
            setTemplates(normalizeModelChainTemplates(view.value?.modelChainTemplates ?? value))
            lastWriteAt.current = Date.now()
            setNotice(t('saved'))
            return true
          } catch (caught) {
            setError(`${t('saveFailed')}${caught.message}`)
            await refreshRevision()
            return false
          } finally {
            setBusy(false)
          }
        }

        const saveEngine = async () => {
          setError('')
          setNotice('')
          const gateList = Array.isArray(engine.gates) ? engine.gates : []
          const gatesChanged = JSON.stringify(gateList) !== gatesBaselineRef.current
          // The field list is prepared before gate validation: validation only
          // decides whether the write runs, so the values never depend on it.
          const gateIds = new Set(gateList.map((gate) => gate.id))
          const keptDisabled = (Array.isArray(engine.gatesDisabled) ? engine.gatesDisabled : [])
            .filter((id) => gateIds.has(id))
          const fields = [
            { field: 'leadPlaybook', value: engine.leadPlaybook },
            { field: 'leadWorkflowMode', value: ['dispatch-first', 'off'].includes(engine.leadWorkflowMode) ? engine.leadWorkflowMode : 'dispatch-first' },
            { field: 'leadSelfWorkBudget', value: Number.isSafeInteger(Number(engine.leadSelfWorkBudget)) ? Math.max(0, Number(engine.leadSelfWorkBudget)) : 3 },
            { field: 'leadPreDispatchBudget', value: Number.isSafeInteger(Number(engine.leadPreDispatchBudget)) ? Math.max(0, Number(engine.leadPreDispatchBudget)) : 1 },
            { field: 'routerMode', value: ['model', 'rules', 'off'].includes(engine.routerMode) ? engine.routerMode : 'model' },
            { field: 'routerProvider', value: String(engine.routerProvider ?? '').trim() },
            { field: 'routerModel', value: String(engine.routerModel ?? '').trim() },
            { field: 'routerReasoningEffort', value: String(engine.routerReasoningEffort ?? '').trim() },
            { field: 'routerTimeoutMs', value: Number.isSafeInteger(Number(engine.routerTimeoutMs)) && Number(engine.routerTimeoutMs) > 0 ? Number(engine.routerTimeoutMs) : 20000 },
            { field: 'routerMaxTokens', value: Number.isSafeInteger(Number(engine.routerMaxTokens)) && Number(engine.routerMaxTokens) > 0 ? Number(engine.routerMaxTokens) : 800 },
            { field: 'routerRequireDecision', value: engine.routerRequireDecision === true },
            { field: 'leadToolMode', value: ['hide', 'deny', 'off'].includes(engine.leadToolMode) ? engine.leadToolMode : 'hide' },
            { field: 'leadToolDeny', value: String(engine.leadToolDeny ?? '').split(',').map((name) => name.trim()).filter((name) => name !== '') },
            { field: 'activeTemplate', value: engine.activeTemplate },
            { field: 'freshProvider', value: engine.freshProvider.trim() || 'spawn' },
            { field: 'forkProvider', value: engine.forkProvider.trim() || 'fork' },
            { field: 'gates', value: engine.gates },
            { field: 'gatesDisabled', value: keptDisabled },
          ]
          let legacyWarning = ''
          const describeProblem = (gate, problem) =>
            `${fill(t('gateErrLegacyGate'), { id: gate?.id || '?' })} ${problem.params === undefined ? t(problem.key) : fill(t(problem.key), problem.params)}`
          if (gatesChanged) {
            // The gate list is part of this save: every entry must be fully valid.
            if (gateList.length > MAX_GATES) {
              setError(fill(t('gateErrLimit'), { max: MAX_GATES }))
              return
            }
            const roleIds = new Set([...roles.map((role) => role.id), 'general'])
            const seenIds = new Set()
            for (const gate of gateList) {
              const problem = validateGateObject(gate)
              if (problem !== '') {
                setError(describeProblem(gate, problem))
                return
              }
              const roleProblem = gateRoleProblem(gate, roleIds)
              if (roleProblem !== '') {
                setError(describeProblem(gate, roleProblem))
                return
              }
              if (seenIds.has(gate.id)) {
                setError(describeProblem(gate, { key: 'gateErrDuplicate', params: { id: gate.id } }))
                return
              }
              seenIds.add(gate.id)
            }
          } else {
            // Only other engine fields changed: legacy gate defects are surfaced
            // as a warning instead of blocking a save that does not touch gates.
            const roleIds = new Set([...roles.map((role) => role.id), 'general'])
            for (const gate of gateList) {
              const problem = validateGateObject(gate) || gateRoleProblem(gate, roleIds)
              if (problem !== '') {
                legacyWarning = describeProblem(gate, problem)
                break
              }
            }
          }
          setBusy(true)
          try {
            const view = await writeNamespaceFields(ctx, revision, fields)
            setRevision(view.revision)
            // Adopt the Host's canonical shape (schema defaults filled) into the
            // local editor, then use that same value as the save baseline.
            const savedGates = Array.isArray(view.value?.gates) ? view.value.gates : []
            const savedDisabled = Array.isArray(view.value?.gatesDisabled) ? view.value.gatesDisabled : []
            setEngine((current) => ({ ...current, gates: savedGates, gatesDisabled: savedDisabled }))
            setDirty(false)
            gatesBaselineRef.current = JSON.stringify(savedGates)
            lastWriteAt.current = Date.now()
            setNotice(legacyWarning === '' ? t('saved') : `${t('saved')} · ${legacyWarning}`)
            return true
          } catch (caught) {
            setError(`${t('saveFailed')}${caught.message}`)
            // Keep the local engine edits; only refresh the
            // revision so the user can retry the save.
            await refreshRevision()
          } finally {
            setBusy(false)
          }
        }

        const markDirty = () => setDirty(true)

        const editEngine = (patch) => {
          markDirty()
          // The engine editor API takes a patch object; anything else is ignored.
          if (patch !== null && typeof patch === 'object') {
            setEngine((current) => ({ ...current, ...patch }))
          }
        }

        const save = tab === 'roles' ? saveRoles : tab === 'rules' ? saveRules : saveEngine
        const navigate = action => {
          if (busy) return
          if (dirty) setLeaving(() => action)
          else action()
        }
        React.useEffect(() => {
          if (!dirty || typeof window === 'undefined' || !window.addEventListener) return
          const warn = event => { event.preventDefault(); event.returnValue = '' }
          const escape = event => {
            if (event.key !== 'Escape' || !close) return
            event.preventDefault()
            event.stopImmediatePropagation()
            if (!busy) setLeaving(() => close)
          }
          window.addEventListener('beforeunload', warn)
          window.addEventListener('keydown', escape, true)
          return () => {
            window.removeEventListener('beforeunload', warn)
            window.removeEventListener('keydown', escape, true)
          }
        }, [dirty, close, busy])
        if (loading) {
          return h('div', { style: { padding: 24, color: 'var(--dsw-alias-label-secondary)' } }, t('loading'))
        }

        return h('div', {
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            padding: '14px 16px 28px',
            maxWidth: 1200,
            width: '100%',
            boxSizing: 'border-box',
            margin: '0 auto',
            color: 'var(--dsw-alias-label-primary)',
          },
        }, [
          h('header', { key: 'head', style: { display: 'flex', flexDirection: 'column', gap: 6 } }, [
            h('h2', { key: 'title', style: { margin: 0, fontSize: 20, fontWeight: 600 } }, t('title')),
            h('p', { key: 'sub', style: { ...small, margin: 0, maxWidth: 720, lineHeight: 1.5 } }, t('subtitle')),
          ]),
          h('div', { key: 'tabs', style: { ...row, position: 'sticky', top: 0, zIndex: 2, background: 'var(--dsw-alias-bg-base)', padding: '8px 0', flexWrap: 'wrap' } }, [
            ...TABS.map(entry => h('button', { key: entry.id, type: 'button', style: tabStyle(tab === entry.id), onClick: () => { if (entry.id !== tab) navigate(() => setTab(entry.id)) } }, t(entry.label))),
            h('span', { key: 'spacer', style: { flex: 1 } }),
            h('button', { key: 'refresh', type: 'button', style: button, disabled: busy, onClick: () => navigate(() => { setLogVersion(current => current + 1); load() }) }, t('refresh')),
            tab === 'log' ? null : h('button', { key: 'save', type: 'button', style: primaryButton, disabled: busy, onClick: save }, busy ? t('saving') : t('save')),
            close && h('button', { key: 'close', type: 'button', style: button, disabled: busy, onClick: () => navigate(close) }, t('closeSettings')),
          ]),
          leaving && h('div', { key: 'unsaved', role: 'alertdialog', 'aria-label': t('unsaved'), style: { ...card, ...row, flexWrap: 'wrap' } }, [
            h('strong', { key: 'message' }, t('unsaved')),
            h('button', { key: 'save', type: 'button', style: primaryButton, disabled: busy, onClick: async () => { if (await save()) { setLeaving(null); leaving() } } }, t('saveAndLeave')),
            h('button', { key: 'discard', type: 'button', style: button, disabled: busy, onClick: async () => { await load(); setLeaving(null); leaving() } }, t('discardAndLeave')),
            h('button', { key: 'cancel', type: 'button', style: button, onClick: () => setLeaving(null) }, t('keepEditing')),
          ]),
          error !== '' ? h('div', { key: 'error', style: banner('state-error') }, error) : null,
          notice !== '' ? h('div', { key: 'notice', style: banner('state-success') }, notice) : null,
          tab === 'roles'
            ? h(RolesPanel, {
                key: 'roles',
                t,
                roles,
                rules,
                selectedRole,
                selected,
                templates,
                busy,
                onSelect: (id) => { setSelectedRole(id); setNotice('') },
                onAdd: addRole,
                onRemove: removeRole,
                onEdit: editSelected,
                onRename: renameSelected,
                onSave: saveRoles,
                onRefresh: load,
                onTemplatesChange: persistTemplates,
                onRolesChange: (updater) => { setDirty(true); setRoles(updater) },
              })
            : tab === 'engine'
              ? h(EnginePanel, {
                  key: 'engine',
                  t,
                  engine,
                  setEngine: editEngine,
                  busy,
                  onSave: saveEngine,
                  onRefresh: load,
                })
              : tab === 'log'
                ? h(SettingsLogPanel, { key: 'log', t, version: logVersion })
                : h(RulesPanel, {
                  key: 'rules',
                  t,
                  // 'lead' is a rule bucket, not a spawnable role: the Rules tab
                  // lists it last so a new rule still defaults to a real role.
                  roles: [...roles, { id: 'lead', name: t('leadRole') }],
                  rules,
                  busy,
                  setRules: (updater) => { setDirty(true); setRules(updater) },
                  onSave: saveRules,
                  onRefresh: load,
                }),
        ])
      }
    }

    function EnginePanel({
      t, engine, setEngine, busy, onSave, onRefresh,
    }) {
      const edit = (patch) => setEngine(patch)
      // The router model uses the same catalog as the role model dropdown: one
      // deployment-wide list of provider/model routes and their efforts.
      const [catalog, setCatalog] = React.useState(null)
      React.useEffect(() => {
        let cancelled = false
        fetch('/agent-team-roles/model-catalog')
          .then((response) => (response.ok ? response.json() : Promise.reject(new Error('catalog unavailable'))))
          .then((data) => {
            if (!cancelled) setCatalog({ routes: Array.isArray(data.routes) ? data.routes : [], efforts: Array.isArray(data.efforts) ? data.efforts : null })
          })
          .catch(() => {
            if (!cancelled) setCatalog({ routes: [], efforts: null })
          })
        return () => {
          cancelled = true
        }
      }, [])
      const catalogRoutes = catalog?.routes ?? []
      const routerProvider = typeof engine.routerProvider === 'string' ? engine.routerProvider : ''
      const routerModel = typeof engine.routerModel === 'string' ? engine.routerModel : ''
      const routerValue = routerProvider !== '' && routerModel !== '' ? routerProvider + '\u0000' + routerModel : ''
      const selectedRoute = catalogRoutes.find((route) => route.provider === routerProvider && route.id === routerModel)
      // A saved route the catalog no longer advertises stays selectable, so the
      // form never silently drops a working configuration.
      const routeChoices = routerValue !== '' && selectedRoute === undefined
        ? [...catalogRoutes, { provider: routerProvider, id: routerModel, name: '' }]
        : catalogRoutes
      const routeGroups = () => {
        const groups = new Map()
        for (const route of routeChoices) {
          const provider = String(route.provider ?? '')
          if (!groups.has(provider)) groups.set(provider, [])
          groups.get(provider).push(route)
        }
        return [...groups.entries()].map(([provider, routes]) => h('optgroup', {
          key: provider,
          label: provider,
        }, routes.map((route) => h('option', {
          key: String(route.provider ?? '') + '\u0000' + String(route.id ?? ''),
          value: String(route.provider ?? '') + '\u0000' + String(route.id ?? ''),
        }, String(route.id ?? '') + (route.name && route.name !== route.id ? ' · ' + route.name : '')))))
      }
      const fallbackEfforts = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']
      const effortView = reasoningEffortChoices(selectedRoute, fallbackEfforts, t, t('routerEffortDefault'))
      // A route that explicitly does not support reasoning has no meaningful
      // stored effort: show the adapter default while the control is disabled.
      const routerEffort = effortView.unsupported ? '' : engine.routerReasoningEffort
      const effortChoices = [...effortView.options]
      if (!effortView.unsupported && routerEffort !== '' && !effortView.levels.some((level) => level.id === routerEffort)) {
        effortChoices.push({ id: routerEffort, name: routerEffort })
      }
      // Choosing a model preselects its advertised default effort; an
      // unsupported model always resolves to the empty adapter default.
      const levelsForRoute = (route) => (route !== null && typeof route === 'object' && route.reasoningSupported === false
        ? []
        : (Array.isArray(route?.efforts) && route.efforts.length > 0
            ? route.efforts.map((level) => String(level.id ?? ''))
            : fallbackEfforts))
      return h('div', { style: { ...panel, ...card } }, [
        h('div', { key: 'head', style: { ...row, justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 } }, [
          h('strong', { key: 'title', style: { fontSize: 13 } }, t('engine')),
          h('div', { key: 'actions', style: row }, [
          ]),
        ]),
        h('span', { key: 'hint', style: small }, t('engineHint')),
        h('label', { key: 'playbook', style: label }, [
          h('span', { key: 'l' }, t('leadPlaybook')),
          h('textarea', {
            key: 'i',
            placeholder: t('playbookPlaceholder'),
            style: { ...input, minHeight: 140, resize: 'vertical', lineHeight: 1.5, fontFamily: 'monospace' },
            value: engine.leadPlaybook,
            onChange: (event) => edit({ leadPlaybook: event.target.value }),
          }),
        ]),
        h('div', { key: 'row', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
          h('label', { key: 'template', style: label }, [
            h('span', { key: 'l' }, t('activeTemplate')),
            h('input', {
              key: 'i',
              style: input,
              value: engine.activeTemplate,
              placeholder: 'software-dev',
              onChange: (event) => edit({ activeTemplate: event.target.value }),
            }),
            h('span', { key: 'hint', style: small }, t('templateHint')),
          ]),
        ]),
        h('div', { key: 'lead-workflow', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
          h('label', { key: 'mode', style: label }, [
            h('span', { key: 'l' }, t('leadWorkflowMode')),
            h('select', {
              key: 'i',
              style: input,
              value: engine.leadWorkflowMode,
              'aria-label': t('leadWorkflowMode'),
              onChange: (event) => edit({ leadWorkflowMode: event.target.value }),
            }, [
              h('option', { key: 'dispatch', value: 'dispatch-first' }, t('leadWorkflowDispatchFirst')),
              h('option', { key: 'off', value: 'off' }, t('leadWorkflowOff')),
            ]),
          ]),
          h('label', { key: 'self', style: label }, [
            h('span', { key: 'l' }, t('leadSelfWorkBudget')),
            h('input', {
              key: 'i',
              type: 'number',
              min: 0,
              style: input,
              value: engine.leadSelfWorkBudget,
              'aria-label': t('leadSelfWorkBudget'),
              onChange: (event) => edit({ leadSelfWorkBudget: event.target.value }),
            }),
          ]),
          h('label', { key: 'pre', style: label }, [
            h('span', { key: 'l' }, t('leadPreDispatchBudget')),
            h('input', {
              key: 'i',
              type: 'number',
              min: 0,
              style: input,
              value: engine.leadPreDispatchBudget,
              'aria-label': t('leadPreDispatchBudget'),
              onChange: (event) => edit({ leadPreDispatchBudget: event.target.value }),
            }),
          ]),
          h('span', { key: 'hint', style: { ...small, gridColumn: '1 / -1' } }, t('leadWorkflowHint')),
        ]),
        h('div', { key: 'router', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
          h('label', { key: 'mode', style: label }, [
            h('span', { key: 'l' }, t('routerMode')),
            h('select', {
              key: 'i',
              style: input,
              value: engine.routerMode,
              'aria-label': t('routerMode'),
              onChange: (event) => edit({ routerMode: event.target.value }),
            }, [
              h('option', { key: 'model', value: 'model' }, t('routerModeModel')),
              h('option', { key: 'rules', value: 'rules' }, t('routerModeRules')),
              h('option', { key: 'off', value: 'off' }, t('routerModeOff')),
            ]),
          ]),
          h('label', { key: 'model', style: label }, [
            h('span', { key: 'l' }, t('routerModel')),
            h('select', {
              key: 'i',
              style: input,
              value: routerValue,
              'aria-label': t('routerModel'),
              onChange: (event) => {
                const [nextProvider = '', nextModel = ''] = event.target.value.split('\u0000')
                if (nextProvider === '' || nextModel === '') {
                  edit({ routerProvider: '', routerModel: '', routerReasoningEffort: '' })
                  return
                }
                const nextRoute = routeChoices.find((route) => route.provider === nextProvider && route.id === nextModel)
                const nextLevels = levelsForRoute(nextRoute)
                // The effort follows the chosen model: keep the current level
                // when the new model still supports it, otherwise preselect the
                // model's advertised default, and only then fall back to the
                // adapter default.
                const defaultEffort = typeof nextRoute?.defaultEffort === 'string' && nextRoute.defaultEffort !== ''
                  ? nextRoute.defaultEffort
                  : ''
                edit({
                  routerProvider: nextProvider,
                  routerModel: nextModel,
                  routerReasoningEffort: engine.routerReasoningEffort !== '' && nextLevels.includes(engine.routerReasoningEffort)
                    ? engine.routerReasoningEffort
                    : (defaultEffort !== '' && nextLevels.includes(defaultEffort) ? defaultEffort : ''),
                })
              },
            }, [
              h('option', { key: 'unset', value: '' }, t('routerModelUnset')),
              ...routeGroups(),
            ]),
            h('span', { key: 'hint', style: small }, t('routerModelHint')),
          ]),
          h('label', { key: 'effort', style: label }, [
            h('span', { key: 'l' }, t('routerReasoningEffort')),
            h('select', {
              key: 'i',
              style: input,
              value: routerEffort,
              disabled: routerValue === '' || effortView.disabled,
              'aria-label': t('routerReasoningEffort'),
              onChange: (event) => edit({ routerReasoningEffort: event.target.value }),
            }, effortChoices.map((level) => h('option', { key: level.id === '' ? 'default' : level.id, value: level.id }, level.name))),
          ]),
          h('label', { key: 'timeout', style: label }, [
            h('span', { key: 'l' }, t('routerTimeoutMs')),
            h('input', {
              key: 'i',
              type: 'number',
              min: 1,
              style: input,
              value: engine.routerTimeoutMs,
              'aria-label': t('routerTimeoutMs'),
              onChange: (event) => edit({ routerTimeoutMs: event.target.value }),
            }),
          ]),
          h('label', { key: 'tokens', style: label }, [
            h('span', { key: 'l' }, t('routerMaxTokens')),
            h('input', {
              key: 'i',
              type: 'number',
              min: 1,
              style: input,
              value: engine.routerMaxTokens,
              'aria-label': t('routerMaxTokens'),
              onChange: (event) => edit({ routerMaxTokens: event.target.value }),
            }),
          ]),
          h('label', {
            key: 'require-decision',
            style: { ...label, flexDirection: 'row', alignItems: 'center', gap: 8, gridColumn: '1 / -1' },
          }, [
            h('input', {
              key: 'i',
              type: 'checkbox',
              checked: engine.routerRequireDecision === true,
              'aria-label': t('routerRequireDecision'),
              onChange: (event) => edit({ routerRequireDecision: event.target.checked === true }),
            }),
            h('span', { key: 'l' }, t('routerRequireDecision')),
          ]),
          h('span', { key: 'hint', style: { ...small, gridColumn: '1 / -1' } }, t('routerHint')),
        ]),
        h('div', { key: 'lead-tools', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
          h('label', { key: 'mode', style: label }, [
            h('span', { key: 'l' }, t('leadToolMode')),
            h('select', {
              key: 'i',
              style: input,
              value: engine.leadToolMode,
              'aria-label': t('leadToolMode'),
              onChange: (event) => edit({ leadToolMode: event.target.value }),
            }, [
              h('option', { key: 'hide', value: 'hide' }, t('leadToolModeHide')),
              h('option', { key: 'deny', value: 'deny' }, t('leadToolModeDeny')),
              h('option', { key: 'off', value: 'off' }, t('leadToolModeOff')),
            ]),
          ]),
          h('label', { key: 'deny', style: label }, [
            h('span', { key: 'l' }, t('leadToolDeny')),
            h('input', {
              key: 'i',
              style: input,
              value: engine.leadToolDeny,
              'aria-label': t('leadToolDeny'),
              placeholder: 'desktop_click, schedule_create',
              onChange: (event) => edit({ leadToolDeny: event.target.value }),
            }),
          ]),
          h('span', { key: 'hint', style: { ...small, alignSelf: 'end', gridColumn: '1 / -1' } }, t('leadToolModeHint')),
          h('span', { key: 'deny-hint', style: { ...small, gridColumn: '1 / -1' } }, t('leadToolDenyHint')),
        ]),
        h('div', { key: 'backends', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
          h('label', { key: 'fresh', style: label }, [
            h('span', { key: 'l' }, t('freshProvider')),
            h('input', {
              key: 'i',
              style: input,
              value: engine.freshProvider,
              placeholder: 'spawn',
              onChange: (event) => edit({ freshProvider: event.target.value }),
            }),
          ]),
          h('label', { key: 'fork', style: label }, [
            h('span', { key: 'l' }, t('forkProvider')),
            h('input', {
              key: 'i',
              style: input,
              value: engine.forkProvider,
              placeholder: 'fork',
              onChange: (event) => edit({ forkProvider: event.target.value }),
            }),
          ]),
          h('span', { key: 'backend-hint', style: { ...small, alignSelf: 'end' } }, t('backendHint')),
        ]),
        h(GatesPanel, {
          key: 'gates',
          t,
          gates: engine.gates,
          disabled: engine.gatesDisabled,
          onChange: (patch) => edit(patch),
        }),
      ])
    }

    /** Chip-style badge used inside gate cards. */
    function gateChip(text, tone) {
      const tones = {
        neutral: { background: 'var(--dsw-alias-bg-layer-2)', color: 'var(--dsw-alias-label-primary)' },
        deny: { background: 'rgba(229,72,77,0.12)', color: '#e5484d' },
        key: { background: 'rgba(70,167,88,0.12)', color: '#46a758' },
        muted: { background: 'transparent', color: 'var(--dsw-alias-label-secondary)' },
      }
      return h('span', {
        style: {
          ...tones[tone] ?? tones.neutral,
          fontSize: 11,
          padding: '2px 8px',
          borderRadius: 10,
          whiteSpace: 'nowrap',
        },
      }, text)
    }

    /** Human summary of one freshness window. */
    function freshLabel(freshFor, t) {
      if (!Number.isFinite(freshFor) || freshFor <= 0) return t('gateFreshAlways')
      if (freshFor % 3600 === 0) return t('gateFreshFor').replace('{v}', String(freshFor / 3600)).replace('{u}', t('unitHour'))
      if (freshFor % 60 === 0) return t('gateFreshFor').replace('{v}', String(freshFor / 60)).replace('{u}', t('unitMinute'))
      return t('gateFreshFor').replace('{v}', String(freshFor)).replace('{u}', t('unitSecond'))
    }

    /** List of gate cards and the manual add/edit form. */
    function GatesPanel({
      t, gates, disabled, onChange,
    }) {
      const [editing, setEditing] = React.useState(null)
      const [localError, setLocalError] = React.useState('')
      const gateList = Array.isArray(gates) ? gates : []
      const disabledList = Array.isArray(disabled) ? disabled : []
      const existingIds = gateList.map((gate) => gate.id)
      const toggle = (id) => {
        const next = disabledList.includes(id)
          ? disabledList.filter((entry) => entry !== id)
          : [...disabledList, id]
        onChange({ gatesDisabled: next })
      }
      const remove = (id) => {
        onChange({
          gates: gateList.filter((gate) => gate.id !== id),
          gatesDisabled: disabledList.filter((entry) => entry !== id),
        })
      }
      /** Add or replace one gate; create never overwrites an existing id. */
      const upsert = (gate, mode, originalId) => {
        if (mode === 'create') {
          if (gateList.some((entry) => entry.id === gate.id)) return false
          onChange({ gates: [...gateList, gate] })
        } else {
          const previous = originalId ?? gate.id
          onChange({ gates: gateList.map((entry) => (entry.id === previous ? gate : entry)) })
        }
        setEditing(null)
        return true
      }

      if (editing !== null) {
        const isCreate = editing === 'new'
        return h(GateForm, {
          key: 'form',
          t,
          mode: isCreate ? 'create' : 'edit',
          initial: isCreate ? null : editing,
          originalId: isCreate ? undefined : editing.id,
          existingIds,
          onSubmit: (gate) => {
            const ok = upsert(gate, isCreate ? 'create' : 'edit', isCreate ? undefined : editing.id)
            if (!ok) setLocalError(gateProblemMessage(t, gate, { key: 'gateErrDup' }))
          },
          onCancel: () => setEditing(null),
        })
      }

      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } }, [
        h('div', { key: 'head', style: { ...row, justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 } }, [
          h('span', { key: 'l', style: { fontSize: 12, fontWeight: 600 } }, t('gates')),
          h('div', { key: 'actions', style: row }, [
            h('button', {
              key: 'add',
              type: 'button',
              style: button,
              onClick: () => setEditing('new'),
            }, t('gateAdd')),
          ]),
        ]),
        h('span', { key: 'hint', style: small }, t('gatesHint')),
        localError !== '' ? h('div', { key: 'err', style: banner('state-error') }, localError) : null,
        gateList.length === 0
          ? h('div', { key: 'empty', style: { ...small, padding: '8px 0' } }, t('gateEmpty'))
          : h('div', { key: 'list', style: { display: 'flex', flexDirection: 'column', gap: 10 } },
              gateList.map((gate) => h(GateCard, {
                key: gate.id,
                t,
                gate,
                off: disabledList.includes(gate.id),
                onToggle: () => toggle(gate.id),
                onEdit: () => setEditing(gate),
                onDelete: () => remove(gate.id),
              }))),
      ])
    }

    /** One gate rendered as a deny -> key flow card. */
    function GateCard({ t, gate, off, onToggle, onEdit, onDelete }) {
      const deny = gate.deny ?? {}
      const require = gate.require ?? {}
      // Schema defaults leave empty objects behind; only a filled commandSuccess counts.
      const commandSuccess = require.commandSuccess && (require.commandSuccess.role || require.commandSuccess.pattern)
        ? require.commandSuccess
        : undefined
      const invalidateOn = require.invalidateOn && ((require.invalidateOn.tool ?? []).length > 0 || require.invalidateOn.role)
        ? require.invalidateOn
        : undefined
      const chipBox = {
        display: 'flex',
        flexWrap: 'wrap',
        gap: 4,
        alignItems: 'center',
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: 8,
        padding: '8px 10px',
        flex: '1 1 220px',
        minWidth: 0,
        opacity: off ? 0.55 : 1,
      }
      return h('div', {
        style: {
          border: '1px solid var(--dsw-alias-border-l1)',
          borderRadius: 10,
          padding: '10px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          background: 'var(--dsw-alias-bg-layer-1)',
        },
      }, [
        h('div', { key: 'head', style: { ...row, justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 } }, [
          h('div', { key: 'name', style: { ...row, gap: 8, minWidth: 0 } }, [
            h('button', {
              key: 'toggle',
              type: 'button',
              title: `${off ? t('gateEnable') : t('gateDisable')}: ${gate.id}`,
              'aria-label': `${off ? t('gateEnable') : t('gateDisable')}: ${gate.id}`,
              onClick: onToggle,
              style: {
                width: 34, height: 18, borderRadius: 9, border: 'none', cursor: 'pointer',
                background: off ? 'var(--dsw-alias-bg-layer-2)' : '#46a758',
                position: 'relative', flex: '0 0 auto',
              },
            }, h('span', {
              style: {
                position: 'absolute', top: 2, left: off ? 2 : 18, width: 14, height: 14,
                borderRadius: 7, background: '#fff', transition: 'left 0.15s',
              },
            })),
            h('code', { key: 'id', style: { fontWeight: 600, fontSize: 12 } }, gate.id),
            off
              ? gateChip(t('gateOff'), 'muted')
              : gateChip(t('gateOn'), 'key'),
          ]),
          h('div', { key: 'actions', style: row }, [
            h('button', { key: 'edit', type: 'button', style: button, title: `${t('gateEdit')}: ${gate.id}`, 'aria-label': `${t('gateEdit')}: ${gate.id}`, onClick: onEdit }, t('gateEdit')),
            h('button', { key: 'delete', type: 'button', style: button, title: `${t('gateDelete')}: ${gate.id}`, 'aria-label': `${t('gateDelete')}: ${gate.id}`, onClick: onDelete }, t('gateDelete')),
          ]),
        ]),
        gate.description ? h('div', { key: 'desc', style: small }, gate.description) : null,
        h('div', {
          key: 'flow',
          style: { display: 'flex', alignItems: 'stretch', gap: 8, flexWrap: 'wrap' },
        }, [
          h('div', { key: 'deny', style: chipBox }, [
            gateChip(t('gateDeny'), 'deny'),
            gateChip(`@ ${deny.role ?? '?'}`, 'neutral'),
            ...(Array.isArray(deny.tool) ? deny.tool.map((tool) => gateChip(tool, 'neutral')) : []),
            deny.commandPattern ? gateChip(`/ ${deny.commandPattern} /`, 'muted') : null,
          ]),
          h('div', { key: 'arrow', style: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' } }, [
            h('span', { style: { fontSize: 16, lineHeight: '16px' } }, '→'),
            h('span', { style: small }, t('gateNeedKey')),
          ]),
          h('div', { key: 'key', style: chipBox }, [
            gateChip(t('gateKey'), 'key'),
            commandSuccess
              ? gateChip(t('gateKindCommand'), 'neutral')
              : gateChip(`"${require.event || '?'}"`, 'neutral'),
            commandSuccess
              ? gateChip(`@ ${commandSuccess.role}`, 'neutral')
              : gateChip(`${t('gateKeyBy')} ${(require.byRoles ?? []).join('/')}`, 'neutral'),
            commandSuccess ? gateChip(`/ ${commandSuccess.pattern} /`, 'muted') : null,
            gateChip(freshLabel(require.freshFor, t), 'muted'),
            invalidateOn
              ? gateChip(`${t('gateInvalidateOn')} ${invalidateOn.role ?? t('gateAnyMemberRole')} ${(invalidateOn.tool ?? []).join('/')}`, 'deny')
              : null,
          ]),
        ]),
      ])
    }

    /** Structured add/edit form for one gate. */
    function GateForm({ t, mode, initial, originalId, existingIds, onSubmit, onCancel }) {
      const editingExisting = mode === 'edit'
      const [form, setForm] = React.useState(() => formFromGate(editingExisting ? initial : null))
      const [error, setError] = React.useState('')
      const set = (patch) => setForm((current) => ({ ...current, ...patch }))

      const submit = () => {
        const problem = validateGateInput(form, existingIds, editingExisting ? (originalId ?? initial?.id) : undefined)
        if (problem !== '') {
          setError(problem.params === undefined ? t(problem.key) : fill(t(problem.key), problem.params))
          return
        }
        onSubmit(gateFromForm(form))
      }

      const field = (key, text, placeholder, value, onChange, extra) => h('label', { key, style: label }, [
        h('span', { key: 'l' }, text),
        h('input', { key: 'i', style: input, placeholder, value, onChange: (event) => onChange(event.target.value) }),
        extra ?? null,
      ])

      return h('div', {
        style: {
          border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 10, padding: '12px 14px',
          display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--dsw-alias-bg-layer-1)',
        },
      }, [
        h('div', { key: 'head', style: { ...row, justifyContent: 'space-between' } }, [
          h('strong', { key: 't', style: { fontSize: 13 } }, editingExisting ? `${t('gateEdit')}: ${initial?.id ?? ''}` : t('gateAdd')),
          h('button', { key: 'cancel', type: 'button', style: button, onClick: onCancel }, t('gateFormCancel')),
        ]),
        h('div', { key: 'grid1', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,2fr)', gap: 12 } }, [
          field('id', t('gateFormId'), 'review-before-commit', form.id, (v) => set({ id: v })),
          field('desc', t('gateFormDesc'), '', form.description, (v) => set({ description: v })),
        ]),
        h('div', { key: 'deny-title', style: row }, gateChip(t('gateDeny'), 'deny')),
        h('div', { key: 'grid2', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1.4fr)', gap: 12 } }, [
          field('denyRole', t('gateFormDenyRole'), 'dev', form.denyRole, (v) => set({ denyRole: v })),
          field('denyTools', t('gateFormDenyTools'), 'bash, pwsh', form.denyTools, (v) => set({ denyTools: v })),
          field('pattern', t('gateFormPattern'), '\\bgit\\s+commit\\b', form.commandPattern, (v) => set({ commandPattern: v }), h('span', { key: 'h', style: small }, t('gatePatternHint'))),
        ]),
        h('div', { key: 'key-title', style: row }, [
          gateChip(t('gateKey'), 'key'),
          h('span', { key: 'kind', style: small }, `${t('gateFormKeyKind')}:`),
          h('button', { key: 'ke', type: 'button', style: tabStyle(form.kind === 'event'), onClick: () => set({ kind: 'event' }) }, t('gateKindEvent')),
          h('button', { key: 'kc', type: 'button', style: tabStyle(form.kind === 'command'), onClick: () => set({ kind: 'command' }) }, t('gateKindCommand')),
        ]),
        form.kind === 'event'
          ? h('div', { key: 'event-fields', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
              field('event', t('gateFormEvent'), 'review-approved', form.event, (v) => set({ event: v })),
              field('byRoles', t('gateFormByRoles'), 'cr', form.byRoles, (v) => set({ byRoles: v })),
            ])
          : h('div', { key: 'cs-fields', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1.4fr)', gap: 12 } }, [
              field('csRole', t('gateFormCsRole'), 'tse', form.csRole, (v) => set({ csRole: v })),
              field('csTool', t('gateFormCsTool'), 'pwsh', form.csTool, (v) => set({ csTool: v })),
              field('csPattern', t('gateFormCsPattern'), '\\b(pnpm|npm)\\s+test\\b', form.csPattern, (v) => set({ csPattern: v })),
            ]),
        h('div', { key: 'grid3', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
          field('freshFor', t('gateFormFreshFor'), '14400', String(form.freshFor), (v) => set({ freshFor: v }), h('span', { key: 'h', style: small }, t('gateFreshHint'))),
        ]),
        h('div', { key: 'inv-title', style: row }, gateChip(t('gateInvalidateOn'), 'deny')),
        h('div', { key: 'grid4', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
          field('invRole', t('gateFormInvRole'), 'dev', form.invalidateRole, (v) => set({ invalidateRole: v })),
          field('invTools', t('gateFormInvTools'), 'write, edit', form.invalidateTools, (v) => set({ invalidateTools: v })),
        ]),
        error !== '' ? h('div', { key: 'err', style: banner('state-error') }, error) : null,
        h('div', { key: 'foot', style: { ...row, justifyContent: 'flex-end' } }, [
          h('button', { key: 'save', type: 'button', style: primaryButton, onClick: submit }, t('gateFormSave')),
        ]),
      ])
    }

    function SkillReveal({ t, role, skill }) {
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const reveal = async () => {
        setBusy(true)
        setError('')
        try {
          const response = await fetch('/agent-team-roles/skill-reveal', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ role, skill }),
          })
          const data = await response.json().catch(() => ({}))
          if (!response.ok) setError(data.error || t('skillRevealFailed'))
        } catch {
          setError(t('skillRevealFailed'))
        } finally {
          setBusy(false)
        }
      }
      return h('div', { style: { ...row, flexWrap: 'wrap' } }, [
        h('button', { key: 'reveal', type: 'button', style: button, disabled: busy, onClick: reveal }, t('skillReveal')),
        error ? h('span', { key: 'error', role: 'alert', style: small }, error) : null,
      ])
    }

    /**
     * Named model-chain templates with an explicit read/edit state.
     *
     * A saved template is browsed read-only by default. The chain changes only
     * through an explicit Edit / New template action, and the picker plus New
     * are disabled while editing so a draft can never be replaced silently.
     * Template CRUD persists through `onChange`, which writes only the
     * `modelChainTemplates` Config field; applying a template is a local,
     * route-only edit of the checked roles whose page Save writes the roles.
     */
    function ModelChainTemplatesPanel({ t, roles, templates, catalogPairs, effortLevels, busy, onChange, onRolesChange }) {
      const [mode, setMode] = React.useState('view')
      const [selectedName, setSelectedName] = React.useState('')
      const [draft, setDraft] = React.useState(emptyTemplateDraft)
      const [editingName, setEditingName] = React.useState('')
      const [checkedRoles, setCheckedRoles] = React.useState([])
      const [localError, setLocalError] = React.useState('')
      const [localNotice, setLocalNotice] = React.useState('')
      const [deleteConfirm, setDeleteConfirm] = React.useState(false)

      const checkableRoles = Array.isArray(roles) ? roles : []
      const checkedSet = new Set(checkedRoles.filter(id => checkableRoles.some(role => role.id === id)))
      const matchingNames = new Map()
      for (const template of templates) {
        const key = chainKey(template)
        if (!matchingNames.has(key)) matchingNames.set(key, [])
        matchingNames.get(key).push(template.name)
      }
      const matchLabel = role => {
        const names = matchingNames.get(chainKey(role))
        return names ? `${t('matchingTemplates')}: ${names.join(' / ')}` : t('noMatchingTemplate')
      }
      const pairs = Array.isArray(catalogPairs) ? catalogPairs : []
      const levels = Array.isArray(effortLevels) && effortLevels.length > 0
        ? effortLevels
        : ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']
      const selected = templates.find(item => item.name === selectedName) ?? null
      const editing = mode === 'edit'
      // While creating a new template the picker is locked and shows no name;
      // editing an existing template keeps its identity visible but locked.
      const pickerValue = editingName === '' ? (editing ? '' : (selected?.name ?? '')) : (selected?.name ?? '')

      // Browse defaults to the first available saved template. While editing the
      // draft is never touched by library changes, so a picker refresh cannot
      // overwrite in-progress work.
      React.useEffect(() => {
        if (mode !== 'view') return
        if (templates.some(item => item.name === selectedName)) return
        setSelectedName(templates[0]?.name ?? '')
      }, [mode, selectedName, templates])

      const fail = (message) => { setLocalNotice(''); setLocalError(message) }
      const done = (message) => { setLocalError(''); setLocalNotice(message) }
      const clearMessages = () => { setLocalError(''); setLocalNotice('') }
      const patchDraft = (patch) => setDraft(current => ({ ...current, ...patch }))

      /** Human-readable route used by the picker options and the read-only view. */
      const routeLabelOf = (chain) => {
        if (chain.provider === '' || chain.model === '') return t('modelChainTemplateInherit')
        return `${chain.provider}/${chain.model}${chain.reasoningEffort === '' ? '' : ` · ${chain.reasoningEffort}`}`
      }

      /** Normalize the draft the same way the persisted field is normalized. */
      const normalizeDraft = () => {
        const provider = chainText(draft.provider)
        const model = chainText(draft.model)
        const paired = provider !== '' && model !== ''
        return {
          name: chainText(draft.name),
          provider: paired ? provider : '',
          model: paired ? model : '',
          reasoningEffort: paired ? chainText(draft.reasoningEffort) : '',
          fallbacks: chainFallbacks(draft.fallbacks),
        }
      }

      const startNew = () => {
        setDraft(emptyTemplateDraft())
        setEditingName('')
        setDeleteConfirm(false)
        setMode('edit')
        clearMessages()
      }

      const startEdit = () => {
        if (selected === null) return
        setDraft(templateDraftOf(selected))
        setEditingName(selected.name)
        setDeleteConfirm(false)
        setMode('edit')
        clearMessages()
      }

      const cancelEdit = () => {
        setDraft(emptyTemplateDraft())
        setEditingName('')
        setDeleteConfirm(false)
        setMode('view')
        clearMessages()
      }

      /**
       * Create or update one template from the editor.
       *
       * A blank primary route is legal: it means "inherit the session route" and
       * is only rejected when the template also has no fallback chain. Renaming
       * an open template changes its identity; the new name must still be free.
       * A successful save always returns to the read-only view.
       */
      const saveTemplate = async () => {
        const template = normalizeDraft()
        if (template.name === '') return fail(t('modelChainTemplateNameRequired'))
        if (template.name.length > MODEL_CHAIN_TEMPLATE_NAME_LIMIT) {
          return fail(fill(t('modelChainTemplateNameLong'), { max: MODEL_CHAIN_TEMPLATE_NAME_LIMIT }))
        }
        const rawProvider = chainText(draft.provider)
        const rawModel = chainText(draft.model)
        if ((rawProvider === '') !== (rawModel === '')) return fail(t('modelChainTemplatePartialRoute'))
        const openName = editingName
        const open = openName === '' ? undefined : templates.find(item => item.name === openName)
        if (openName !== '' && open === undefined) return fail(t('modelChainTemplatePick'))
        if (template.provider === '' && template.fallbacks.length === 0) {
          return fail(t('modelChainTemplateEmptyChain'))
        }
        if (templates.some(item => item.name === template.name && item.name !== openName)) {
          return fail(fill(t('modelChainTemplateNameExists'), { name: template.name }))
        }
        if (openName === '' && templates.length >= MAX_MODEL_CHAIN_TEMPLATES) {
          return fail(fill(t('modelChainTemplateLimit'), { max: MAX_MODEL_CHAIN_TEMPLATES }))
        }
        const next = openName === ''
          ? [...templates, template]
          : templates.map(item => (item.name === openName ? template : item))
        if (await onChange(next) === false) return
        setDraft(emptyTemplateDraft())
        setEditingName('')
        setSelectedName(template.name)
        setDeleteConfirm(false)
        setMode('view')
        // The page-level "saved" banner reports the successful write.
        done('')
      }

      const askDelete = () => {
        if (selected === null) return fail(t('modelChainTemplatePick'))
        setDeleteConfirm(true)
        clearMessages()
      }

      const cancelDelete = () => setDeleteConfirm(false)

      /**
       * Delete the browsed template only after the named confirmation.
       *
       * A failed write keeps both the template and the browse selection. A
       * successful write selects the next template, then the previous one, and
       * leaves the empty state when the library becomes empty.
       */
      const deleteTemplate = async () => {
        if (selected === null) return fail(t('modelChainTemplatePick'))
        const index = templates.findIndex(item => item.name === selected.name)
        const next = templates.filter(item => item.name !== selected.name)
        if (await onChange(next) === false) {
          setDeleteConfirm(false)
          return
        }
        const neighbor = next[Math.min(index, next.length - 1)] ?? null
        setDeleteConfirm(false)
        setSelectedName(neighbor?.name ?? '')
        setMode('view')
        done('')
      }

      const toggleRole = (id) => {
        setCheckedRoles(current => (current.includes(id)
          ? current.filter(entry => entry !== id)
          : [...current, id]))
      }

      const addFallback = () => {
        setDraft(current => (current.fallbacks.length >= MAX_MODEL_CHAIN_FALLBACKS
          ? current
          : { ...current, fallbacks: [...current.fallbacks, { provider: '', model: '', reasoningEffort: '' }] }))
      }

      const updateFallback = (index, patch) => {
        setDraft(current => ({
          ...current,
          fallbacks: current.fallbacks.map((entry, at) => (at === index ? { ...entry, ...patch } : entry)),
        }))
      }

      const removeFallback = (index) => {
        setDraft(current => ({ ...current, fallbacks: current.fallbacks.filter((entry, at) => at !== index) }))
      }

      const moveFallback = (index, delta) => {
        setDraft(current => {
          const target = index + delta
          if (target < 0 || target >= current.fallbacks.length) return current
          const next = [...current.fallbacks]
          const [moved] = next.splice(index, 1)
          next.splice(target, 0, moved)
          return { ...current, fallbacks: next }
        })
      }

      /**
       * Apply the browsed (already saved) template to the checked roles.
       *
       * Browsing only shows persisted data, so there is no unsaved draft to
       * apply. The edit state hides/disabled this action; saving is required
       * before an edited chain can be applied.
       */
      const applyTemplate = () => {
        if (editing || selected === null) return fail(t('modelChainTemplatePick'))
        const targets = [...checkedSet]
        if (targets.length === 0) return fail(t('modelChainTemplateCheckedNone'))
        const patch = chainPatchOf(selected)
        onRolesChange(current => current.map(role => (
          targets.includes(role.id) ? { ...role, ...patch } : role
        )))
        done(fill(t('modelChainTemplateApplied'), { count: targets.length }))
      }

      /** Group model options by provider so long catalogs stay readable. */
      const groupedPairs = (list) => {
        const groups = new Map()
        for (const pair of list) {
          const provider = String(pair.provider ?? '')
          if (!groups.has(provider)) groups.set(provider, [])
          groups.get(provider).push(pair)
        }
        return [...groups.entries()].map(([provider, routes]) => h('optgroup', {
          key: provider,
          label: provider,
        }, routes.map(pair => h('option', {
          key: pair.provider + '::' + pair.id,
          value: pair.provider + '::' + pair.id,
        }, pair.provider + '/' + pair.id + (pair.name ? ' — ' + pair.name : '')))))
      }

      /** One row of the ordered fallback editor. */
      const fallbackRow = (entry, index) => {
        const currentValue = entry.provider && entry.model ? `${entry.provider}::${entry.model}` : ''
        const known = pairs.find(pair => pair.provider === entry.provider && pair.id === entry.model)
        const rowPairs = currentValue && !known
          ? [{ provider: entry.provider, id: entry.model }, ...pairs]
          : pairs
        const effortView = reasoningEffortChoices(known, levels, t, t('modelEffortDefault'))
        const options = [...effortView.options]
        const effortValue = effortView.unsupported ? '' : (entry.reasoningEffort ?? '')
        if (!effortView.unsupported && effortValue !== '' && !effortView.levels.some(level => level.id === effortValue)) {
          options.push({ id: effortValue, name: effortValue })
        }
        return h('div', {
          key: index,
          style: { display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr) auto', gap: 6, alignItems: 'end' },
        }, [
          h('label', { key: 'model', style: label }, [
            h('span', { key: 'label' }, `${t('fallbackModel')} #${index + 1}`),
            h('select', {
              key: 'select',
              style: input,
              value: currentValue,
              'aria-label': `${t('fallbackModel')} #${index + 1}`,
              onChange: event => {
                const [nextProvider = '', nextModel = ''] = event.target.value.split('::')
                updateFallback(index, { provider: nextProvider, model: nextModel, reasoningEffort: '' })
              },
            }, [
              h('option', { key: 'none', value: '' }, t('fallbackNone')),
              ...groupedPairs(rowPairs),
            ]),
          ]),
          h('label', { key: 'effort', style: label }, [
            h('span', { key: 'label' }, t('effort')),
            h('select', {
              key: 'select',
              style: input,
              value: effortValue,
              disabled: effortView.disabled || !entry.provider || !entry.model,
              'aria-label': `${t('effort')} #${index + 1}`,
              onChange: event => updateFallback(index, { reasoningEffort: event.target.value }),
            }, options.map(option => h('option', { key: option.id, value: option.id }, option.name))),
          ]),
          h('div', { key: 'actions', style: row }, [
            h('button', {
              key: 'up', type: 'button', style: button, disabled: index === 0,
              title: t('moveUp'), 'aria-label': t('moveUp'), onClick: () => moveFallback(index, -1),
            }, '↑'),
            h('button', {
              key: 'down', type: 'button', style: button, disabled: index === draft.fallbacks.length - 1,
              title: t('moveDown'), 'aria-label': t('moveDown'), onClick: () => moveFallback(index, 1),
            }, '↓'),
            h('button', {
              key: 'remove', type: 'button', style: button,
              title: t('removeFallback'), 'aria-label': t('removeFallback'), onClick: () => removeFallback(index),
            }, '×'),
          ]),
        ])
      }

      // Primary route options: the empty value is the legal "inherit session"
      // choice, and an unknown stored route stays selectable for compatibility.
      const primaryValue = draft.provider && draft.model ? `${draft.provider}::${draft.model}` : ''
      const primaryKnown = pairs.find(pair => pair.provider === draft.provider && pair.id === draft.model)
      const primaryPairs = primaryValue && !primaryKnown
        ? [{ provider: draft.provider, id: draft.model }, ...pairs]
        : pairs
      const primaryEfforts = reasoningEffortChoices(primaryKnown, levels, t, t('effortDefault'))
      const primaryOptions = [...primaryEfforts.options]
      const primaryEffortValue = primaryEfforts.unsupported ? '' : (draft.reasoningEffort ?? '')
      if (!primaryEfforts.unsupported && primaryEffortValue !== '' && !primaryEfforts.levels.some(level => level.id === primaryEffortValue)) {
        primaryOptions.push({ id: primaryEffortValue, name: primaryEffortValue })
      }

      const applyDisabled = busy || editing || selected === null || checkedSet.size === 0

      return h('div', { style: { ...panel, ...card } }, [
        h('div', { key: 'head', style: { ...row, flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' } }, [
          h('strong', { key: 'title', style: { fontSize: 13 } }, t('modelChainTemplates')),
          h('button', {
            key: 'new', type: 'button', style: button,
            disabled: busy || editing,
            onClick: startNew,
          }, t('modelChainTemplateNew')),
        ]),
        h('span', { key: 'hint', style: small }, t('modelChainTemplateHint')),
        templates.length === 0 ? h('span', { key: 'empty', style: small }, t('modelChainTemplateEmpty')) : null,
        h('div', { key: 'pick-row', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 8, alignItems: 'end' } }, [
          h('label', { key: 'pick', style: label }, [
            h('span', { key: 'l' }, t('modelChainTemplateSelect')),
            h('select', {
              key: 's',
              style: input,
              value: pickerValue,
              disabled: busy || editing || templates.length === 0,
              'aria-label': t('modelChainTemplateSelect'),
              onChange: event => {
                if (editing) return
                setSelectedName(event.target.value)
                setDeleteConfirm(false)
                clearMessages()
              },
            }, [
              h('option', { key: 'none', value: '' }, t('modelChainTemplateNone')),
              ...templates.map(item => h('option', {
                key: item.name,
                value: item.name,
              }, `${item.name} — ${routeLabelOf(item)}`)),
            ]),
          ]),
          h('button', {
            key: 'edit', type: 'button', style: primaryButton,
            disabled: busy || editing || selected === null,
            onClick: startEdit,
          }, t('modelChainTemplateEdit')),
        ]),
        editing
          ? h('div', { key: 'editor', style: { ...panel, gap: 10, paddingTop: 6, borderTop: '1px solid var(--dsw-alias-border-l1)' } }, [
              h('span', { key: 'editing-hint', style: small }, t('modelChainTemplateEditingHint')),
              h('div', { key: 'name-row', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto auto', gap: 8, alignItems: 'end' } }, [
                h('label', { key: 'name', style: label }, [
                  h('span', { key: 'l' }, t('modelChainTemplateName')),
                  h('input', {
                    key: 'i',
                    style: input,
                    value: draft.name,
                    placeholder: t('modelChainTemplateNamePlaceholder'),
                    'aria-label': t('modelChainTemplateName'),
                    onChange: event => patchDraft({ name: event.target.value }),
                  }),
                ]),
                h('button', {
                  key: 'save', type: 'button', style: primaryButton, disabled: busy,
                  onClick: saveTemplate,
                }, t('modelChainTemplateSave')),
                h('button', {
                  key: 'cancel', type: 'button', style: button, disabled: busy,
                  onClick: cancelEdit,
                }, t('modelChainTemplateCancel')),
              ]),
              h('div', { key: 'primary', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', gap: 10 } }, [
                h('label', { key: 'model', style: label }, [
                  h('span', { key: 'label' }, t('primaryModel')),
                  h('select', {
                    key: 'select',
                    style: input,
                    value: primaryValue,
                    'aria-label': t('primaryModel'),
                    onChange: event => {
                      const [nextProvider = '', nextModel = ''] = event.target.value.split('::')
                      patchDraft({ provider: nextProvider, model: nextModel, reasoningEffort: '' })
                    },
                  }, [
                    h('option', { key: 'inherit', value: '' }, t('modelChainTemplateInherit')),
                    ...groupedPairs(primaryPairs),
                  ]),
                ]),
                h('label', { key: 'effort', style: label }, [
                  h('span', { key: 'label' }, t('effort')),
                  h('select', {
                    key: 'select',
                    style: input,
                    value: primaryEffortValue,
                    disabled: primaryValue === '' || primaryEfforts.disabled,
                    'aria-label': t('effort'),
                    onChange: event => patchDraft({ reasoningEffort: event.target.value }),
                  }, primaryOptions.map(option => h('option', { key: option.id, value: option.id }, option.name))),
                ]),
              ]),
              h('div', { key: 'fallbacks', style: { ...panel, gap: 8 } }, [
                h('div', { key: 'head', style: { ...row, justifyContent: 'space-between' } }, [
                  h('span', { key: 'title', style: { ...small, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } }, t('fallbacks')),
                  h('button', {
                    key: 'add', type: 'button', style: button,
                    disabled: draft.fallbacks.length >= MAX_MODEL_CHAIN_FALLBACKS,
                    onClick: addFallback,
                  }, '＋ ' + t('addFallback')),
                ]),
                draft.fallbacks.length === 0
                  ? h('span', { key: 'empty', style: small }, t('fallbackEmpty'))
                  : draft.fallbacks.map((entry, index) => fallbackRow(entry, index)),
              ]),
              h('span', { key: 'preview', style: small }, chainSummary(normalizeDraft(), t)),
            ])
          : selected === null
            ? null
            : h('div', { key: 'view', style: { ...panel, gap: 6, paddingTop: 6, borderTop: '1px solid var(--dsw-alias-border-l1)' } }, [
                h('div', { key: 'title-row', style: { ...row, flexWrap: 'wrap', gap: 8 } }, [
                  h('strong', { key: 'name', style: { fontSize: 13 } }, selected.name),
                  h('span', {
                    key: 'readonly',
                    style: { ...small, fontSize: 10, padding: '1px 7px', borderRadius: 999, background: 'var(--dsw-alias-bg-layer-2)' },
                  }, t('modelChainTemplateReadOnly')),
                ]),
                h('span', { key: 'route', style: small }, fill(t('modelChainTemplateRoute'), { route: routeLabelOf(selected) })),
                h('span', { key: 'order-title', style: { ...small, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } }, t('modelChainTemplateFallbackOrder')),
                selected.fallbacks.length === 0
                  ? h('span', { key: 'no-fallbacks', style: small }, t('fallbackEmpty'))
                  : h('div', { key: 'order', style: { display: 'grid', gap: 2 } }, selected.fallbacks.map((route, index) => h('span', {
                      key: index,
                      style: small,
                    }, `${index + 1}. ${route.provider}/${route.model}${route.reasoningEffort === '' ? '' : ` · ${route.reasoningEffort}`}`))),
              ]),
        h('div', {
          key: 'targets',
          style: { ...panel, gap: 6, paddingTop: 6, borderTop: '1px solid var(--dsw-alias-border-l1)' },
        }, [
          h('span', { key: 'title', style: { ...small, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } }, t('modelChainTemplateTargets')),
          h('div', {
            key: 'list',
            style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 6 },
          }, checkableRoles.map(role => h('label', {
            key: role.id,
            style: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, minWidth: 0 },
          }, [
            h('input', {
              key: 'check',
              type: 'checkbox',
              value: role.id,
              checked: checkedSet.has(role.id),
              'aria-label': role.id,
              onChange: () => toggleRole(role.id),
            }),
            h('span', { key: 'details', style: { display: 'grid', minWidth: 0, overflowWrap: 'anywhere' } }, [
              h('span', { key: 'text' }, `${role.name || role.id} (${role.id})`),
              h('small', { key: 'match', style: small }, matchLabel(role)),
            ]),
          ]))),
          h('div', { key: 'actions', style: { ...row, flexWrap: 'wrap', gap: 8 } }, [
            h('button', {
              key: 'apply', type: 'button', style: primaryButton, disabled: applyDisabled,
              onClick: applyTemplate,
            }, t('modelChainTemplateApply')),
            h('span', { key: 'count', style: small }, fill(t('modelChainTemplateCheckedCount'), { count: checkedSet.size })),
          ]),
        ]),
        // Deletion is deliberately secondary: a quiet action at the bottom that
        // always asks for the named template before writing the library.
        !editing && selected !== null
          ? h('div', { key: 'delete-zone', style: { ...row, justifyContent: 'flex-end', flexWrap: 'wrap', gap: 8, paddingTop: 6 } },
              deleteConfirm
                ? [
                    h('span', {
                      key: 'text',
                      style: { ...small, color: 'var(--dsw-alias-state-error-primary)', maxWidth: 520 },
                    }, fill(t('modelChainTemplateDeleteConfirm'), { name: selected.name })),
                    h('button', {
                      key: 'confirm', type: 'button',
                      style: { ...button, color: 'var(--dsw-alias-state-error-primary)', borderColor: 'var(--dsw-alias-state-error-primary)' },
                      disabled: busy,
                      onClick: deleteTemplate,
                    }, t('modelChainTemplateDeleteAction')),
                    h('button', {
                      key: 'cancel', type: 'button', style: button, disabled: busy,
                      onClick: cancelDelete,
                    }, t('modelChainTemplateCancel')),
                  ]
                : [
                    h('button', {
                      key: 'ask', type: 'button',
                      style: { ...button, background: 'transparent', borderColor: 'transparent', color: 'var(--dsw-alias-label-secondary)', fontSize: 12, padding: '4px 6px' },
                      disabled: busy,
                      onClick: askDelete,
                    }, t('modelChainTemplateDelete')),
                  ])
          : null,
        localError !== '' ? h('div', { key: 'error', style: banner('state-error') }, localError) : null,
        // Keep the page-level success banner as the only `banner('state-success')`
        // in this section; this line is panel-local feedback, not a save notice.
        localNotice !== '' ? h('span', {
          key: 'notice',
          role: 'status',
          style: { ...small, color: 'var(--dsw-alias-state-success-primary)' },
        }, localNotice) : null,
      ])
    }

    function RolesPanel({ t, roles, rules, selectedRole, selected, templates, busy, onSelect, onAdd, onRemove, onEdit, onRename, onSave, onRefresh, onTemplatesChange, onRolesChange }) {
      const roleRules = roles === undefined || rules === undefined
        ? []
        : rules
            .filter((rule) => rule.roleId === selectedRole)
            .sort((left, right) => (right.updatedAt ?? right.createdAt ?? 0) - (left.updatedAt ?? left.createdAt ?? 0))
      const [catalog, setCatalog] = React.useState(null)
      React.useEffect(() => {
        let cancelled = false
        fetch('/agent-team-roles/model-catalog')
          .then((response) => (response.ok ? response.json() : Promise.reject(new Error('catalog unavailable'))))
          .then((data) => {
            if (!cancelled) setCatalog({ routes: Array.isArray(data.routes) ? data.routes : [], efforts: Array.isArray(data.efforts) ? data.efforts : null })
          })
          .catch(() => {
            if (!cancelled) setCatalog({ routes: [], efforts: null })
          })
        return () => {
          cancelled = true
        }
      }, [])
      const catalogPairs = catalog === null
        ? roles
            .filter((role) => role.provider !== '' && role.model !== '')
            .map((role) => ({ provider: role.provider, id: role.model, name: role.name }))
        : catalog.routes
      const effortLevels = catalog?.efforts ?? ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']
      const [installedSkills, setInstalledSkills] = React.useState(null)
      const [skillName, setSkillName] = React.useState('')
      const [skillView, setSkillView] = React.useState(null)
      const skillBase = '/agent-team-roles/role-skills/' + encodeURIComponent(selectedRole ?? '')
      React.useEffect(() => {
        setInstalledSkills(null)
        setSkillName('')
        setSkillView(null)
        if (!selectedRole) return
        let active = true
        fetch(skillBase).then(response => {
          if (!response.ok) throw new Error('skill list unavailable')
          return response.json()
        }).then(data => {
          if (active) setInstalledSkills(Array.isArray(data.skills) ? data.skills : [])
        }).catch(() => {
          if (active) setInstalledSkills(false)
        })
        return () => { active = false }
      }, [selectedRole])
      React.useEffect(() => {
        if (!skillName) return
        let active = true
        setSkillView(null)
        const url = skillBase + '/' + encodeURIComponent(skillName)
        fetch(url).then(response => {
          if (!response.ok) throw new Error('skill unavailable')
          return response.json()
        }).then(data => {
          if (active) setSkillView({ url, content: data.content ?? '', filePath: data.filePath })
        }).catch(() => {
          if (active) setSkillView({ url, error: true })
        })
        return () => { active = false }
      }, [skillBase, skillName])
      const skillUrl = skillBase + '/' + encodeURIComponent(skillName)
      const skillViewer = !skillName ? null : h('div', {
        key: 'skill-content', role: 'region', 'aria-label': skillName,
        style: { ...card, ...panel },
      }, skillView?.url !== skillUrl ? t('loading') : skillView.error ? t('skillLoadFailed') : [
        h(SkillReveal, { key: skillUrl, t, role: selectedRole, skill: skillName }),
        h('pre', {
          key: 'text', tabIndex: 0,
          style: { margin: 0, maxHeight: 360, overflow: 'auto', font: 'inherit', lineHeight: 1.6, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' },
        }, skillView.content),
      ])
      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } }, [
        h('div', {
          key: 'picker',
          style: {
            ...panel,
            ...card,
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            flex: '0 0 auto',
            height: 'auto',
            gap: 8,
            alignItems: 'center',
            justifyContent: 'flex-start',
            padding: '8px 10px',
          },
        }, [
          h('label', {
            key: 'role',
            style: {
              ...label,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              flex: '1 1 260px',
              minWidth: 0,
            },
          }, [
            h('span', { key: 'l', style: { flex: '0 0 auto' } }, t('roles')),
            h('select', {
              key: 'i',
              style: { ...input, flex: '1 1 auto', minWidth: 0 },
              value: selectedRole,
              onChange: (event) => onSelect(event.target.value),
            }, roles.filter(role => role.id !== 'general').map((role) => h('option', { key: role.id, value: role.id }, `${role.name || role.id} (${role.id})`))),
          ]),
          h('button', { key: 'add', type: 'button', style: button, onClick: onAdd }, t('addRole')),
        ]),
        h(ModelChainTemplatesPanel, {
          key: 'chain-templates',
          t,
          roles,
          templates: Array.isArray(templates) ? templates : [],
          catalogPairs,
          effortLevels,
          busy,
          onChange: onTemplatesChange,
          onRolesChange,
        }),
        h('div', { key: 'editor', style: { ...panel, ...card } }, selected === undefined
          ? [h('span', { key: 'empty', style: small }, t('empty'))]
          : [
              h('div', { key: 'row1', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
                h('label', { key: 'id', style: label }, [
                  h('span', { key: 'l' }, t('roleId')),
                  h('input', {
                    key: 'i',
                    style: input,
                    value: selected.id,
                    disabled: selected.id === 'general',
                    title: selected.id === 'general' ? t('generalLocked') : undefined,
                    onChange: (event) => onRename(event.target.value.toLowerCase()),
                  }),
                ]),
                h('label', { key: 'name', style: label }, [
                  h('span', { key: 'l' }, t('roleName')),
                  h('input', {
                    key: 'i',
                    style: input,
                    value: selected.name ?? '',
                    onChange: (event) => onEdit({ name: event.target.value }),
                  }),
                ]),
              ]),
              h('label', { key: 'desc', style: label }, [
                h('span', { key: 'l' }, t('description')),
                h('input', {
                  key: 'i',
                  style: input,
                  value: selected.description ?? '',
                  onChange: (event) => onEdit({ description: event.target.value }),
                }),
              ]),
              h('label', { key: 'persona', style: label }, [
                h('span', { key: 'l' }, t('persona')),
                h('textarea', {
                  key: 'i',
                  style: { ...input, minHeight: 120, resize: 'vertical', lineHeight: 1.5 },
                  value: selected.persona ?? '',
                  onChange: (event) => onEdit({ persona: event.target.value }),
                }),
              ]),
              h('div', { key: 'route', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 12 } }, [(() => {
                const provider = selected.provider ?? '', model = selected.model ?? ''
                const current = provider && model ? provider + '::' + model : ''
                const route = catalogPairs.find(pair => pair.provider === provider && pair.id === model)
                const pairs = current && !route ? [{ provider, id: model }, ...catalogPairs] : catalogPairs
                const effort = selected.reasoningEffort ?? ''
                const effortView = reasoningEffortChoices(route, effortLevels, t, t('effortDefault'))
                const options = [...effortView.options]
                const effortValue = effortView.unsupported ? '' : effort
                if (!effortView.unsupported && effortValue !== '' && !effortView.levels.some(level => level.id === effortValue)) {
                  options.push({ id: effortValue, name: effortValue })
                }
                return h('div', { key: 'primary', style: { ...panel, ...card, gap: 8 } }, [
                  h('label', { key: 'model', style: label }, [
                    h('span', { key: 'label' }, t('primaryModel')),
                    h('select', { key: 'select', style: input, value: current, onChange: event => {
                      const [nextProvider = '', nextModel = ''] = event.target.value.split('::')
                      onEdit({ provider: nextProvider, model: nextModel, reasoningEffort: '' })
                    } }, [
                      h('option', { key: 'empty', value: '' }, t('effortDefault')),
                      ...pairs.map(pair => h('option', { key: pair.provider + '::' + pair.id, value: pair.provider + '::' + pair.id }, pair.provider + '/' + pair.id + (pair.name ? ' — ' + pair.name : ''))),
                    ]),
                  ]),
                  h('label', { key: 'effort', style: label }, [
                    h('span', { key: 'label' }, t('effort')),
                    h('select', {
                      key: 'select', style: input, value: effortValue,
                      disabled: effortView.disabled || options.length === 1,
                      'aria-label': t('effort'),
                      onChange: event => onEdit({ reasoningEffort: event.target.value }),
                    }, options.map(option => h('option', { key: option.id, value: option.id }, option.name))),
                  ]),
                ])
              })(), (() => {
                const legacy = selected.fallbacks === undefined || selected.fallbacks.length === 0
                  ? (selected.fallbackProvider && selected.fallbackModel
                    ? [{ provider: selected.fallbackProvider, model: selected.fallbackModel, reasoningEffort: selected.fallbackReasoningEffort ?? '' }]
                    : [])
                  : selected.fallbacks
                const write = (next) => onEdit({
                  fallbacks: next,
                  fallbackProvider: '',
                  fallbackModel: '',
                  fallbackReasoningEffort: '',
                })
                const routeOptions = (entry) => {
                  const current = entry.provider && entry.model ? entry.provider + '::' + entry.model : ''
                  const found = catalogPairs.find(pair => pair.provider === entry.provider && pair.id === entry.model)
                  const pairs = current && !found ? [{ provider: entry.provider, id: entry.model }, ...catalogPairs] : catalogPairs
                  return [{ value: '', label: t('fallbackNone') }, ...pairs.map(pair => ({ value: pair.provider + '::' + pair.id, label: pair.provider + '/' + pair.id + (pair.name ? ' — ' + pair.name : '') }))]
                }
                return h('div', { key: 'fallbacks', style: { ...panel, ...card, gap: 8 } }, [
                  h('div', { key: 'head', style: { ...row, justifyContent: 'space-between' } }, [
                    h('span', { key: 'title', style: { ...small, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } }, t('fallbacks')),
                    h('button', {
                      key: 'add', type: 'button', style: button, disabled: legacy.length >= 8,
                      onClick: () => write([...legacy, { provider: '', model: '', reasoningEffort: '' }]),
                    }, '＋ ' + t('addFallback')),
                  ]),
                  legacy.length === 0
                    ? h('span', { key: 'empty', style: small }, t('fallbackEmpty'))
                    : legacy.map((entry, index) => {
                        const route = catalogPairs.find(pair => pair.provider === entry.provider && pair.id === entry.model)
                        const effortView = reasoningEffortChoices(route, effortLevels, t, t('modelEffortDefault'))
                        const options = [...effortView.options]
                        const effortValue = effortView.unsupported ? '' : (entry.reasoningEffort ?? '')
                        if (!effortView.unsupported && effortValue !== '' && !effortView.levels.some(level => level.id === effortValue)) {
                          options.push({ id: effortValue, name: effortValue })
                        }
                        const update = (patch) => write(legacy.map((item, at) => (at === index ? { ...item, ...patch } : item)))
                        const move = (delta) => {
                          const next = [...legacy]
                          const [moved] = next.splice(index, 1)
                          next.splice(index + delta, 0, moved)
                          write(next)
                        }
                        return h('div', { key: index, style: { display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr) auto', gap: 6, alignItems: 'end' } }, [
                          h('label', { key: 'model', style: label }, [
                            h('span', { key: 'label' }, t('fallbackModel') + ' #' + (index + 1)),
                            h('select', {
                              key: 'select', style: input, value: entry.provider && entry.model ? entry.provider + '::' + entry.model : '',
                              onChange: event => {
                                const [nextProvider = '', nextModel = ''] = event.target.value.split('::')
                                update({ provider: nextProvider, model: nextModel, reasoningEffort: '' })
                              },
                            }, routeOptions(entry).map(option => h('option', { key: option.value, value: option.value }, option.label))),
                          ]),
                          h('label', { key: 'effort', style: label }, [
                            h('span', { key: 'label' }, t('effort')),
                            h('select', {
                              key: 'select', style: input, value: effortValue,
                              disabled: effortView.disabled || !entry.provider || !entry.model,
                              'aria-label': t('effort') + ' #' + (index + 1),
                              onChange: event => update({ reasoningEffort: event.target.value }),
                            }, options.map(option => h('option', { key: option.id, value: option.id }, option.name))),
                          ]),
                          h('div', { key: 'actions', style: row }, [
                            h('button', { key: 'up', type: 'button', style: button, disabled: index === 0, title: t('moveUp'), 'aria-label': t('moveUp'), onClick: () => move(-1) }, '↑'),
                            h('button', { key: 'down', type: 'button', style: button, disabled: index === legacy.length - 1, title: t('moveDown'), 'aria-label': t('moveDown'), onClick: () => move(1) }, '↓'),
                            h('button', { key: 'remove', type: 'button', style: button, title: t('removeFallback'), 'aria-label': t('removeFallback'), onClick: () => write(legacy.filter((item, at) => at !== index)) }, '×'),
                          ]),
                        ])
                      }),
                  h('span', { key: 'hint', style: small }, t('fallbackHint')),
                ])
              })()]),
              h('div', { key: 'tools', style: { ...panel, gap: 10 } }, [
                h('label', { key: 'mode', style: label }, [
                  h('span', { key: 'l' }, t('toolMode')),
                  h('select', {
                    key: 'i',
                    style: input,
                    value: selected.toolMode === 'custom' ? 'custom' : 'all',
                    onChange: (event) => onEdit({ toolMode: event.target.value }),
                  }, [
                    h('option', { key: 'all', value: 'all' }, t('toolModeAll')),
                    h('option', { key: 'custom', value: 'custom' }, t('toolModeCustom')),
                  ]),
                ]),
                selected.toolMode === 'custom'
                  ? h('label', { key: 'allow', style: label }, [
                      h('span', { key: 'l' }, t('tools')),
                      h('textarea', {
                        key: 'i',
                        style: { ...input, minHeight: 72, resize: 'vertical', lineHeight: 1.5 },
                        placeholder: 'read, glob, grep, write, edit, pwsh',
                        value: textOf(selected.tools),
                        onChange: (event) => onEdit({ tools: listOf(event.target.value) }),
                      }),
                    ])
                  : h('span', { key: 'all-hint', style: small }, t('toolModeAllHint')),
              ]),
              h('label', { key: 'deny', style: label }, [
                h('span', { key: 'l' }, t('denyCommands')),
                h('textarea', {
                  key: 'i',
                  style: { ...input, minHeight: 60, resize: 'vertical', lineHeight: 1.5, fontFamily: 'monospace' },
                  placeholder: '\\bgit\\s+push\\b, \\bnpm\\s+publish\\b',
                  value: textOf(selected.denyCommands),
                  onChange: (event) => onEdit({ denyCommands: listOf(event.target.value) }),
                }),
                h('span', { key: 'hint', style: small }, t('denyHint')),
              ]),
              h('label', { key: 'skills', style: label }, [
                h('span', { key: 'l' }, t('skills')),
                h('input', {
                  key: 'i',
                  style: input,
                  placeholder: 'change-review, api-docs',
                  value: textOf(selected.skills),
                  onChange: (event) => onEdit({ skills: listOf(event.target.value) }),
                }),
                h('span', { key: 'hint', style: small }, t('roleSkillHint')),
              ]),
              h('div', { key: 'installed-skills', style: { ...label, gap: 6 } }, [
                h('span', { key: 'l', style: { ...small, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } }, t('installedSkills')),
                !Array.isArray(installedSkills) || installedSkills.length === 0
                  ? h('span', { key: 'none', style: small }, t(installedSkills === null ? 'loading' : installedSkills === false ? 'skillLoadFailed' : 'noInstalledSkills'))
                  : h('div', {
                      key: 'chips',
                      style: { display: 'flex', flexWrap: 'wrap', gap: 6 },
                    }, installedSkills.map((name) => h('button', {
                      key: name,
                      type: 'button',
                      style: skillName === name ? primaryButton : button,
                      'aria-expanded': skillName === name,
                      onClick: () => setSkillName(current => current === name ? '' : name),
                    }, name))),
                skillViewer,
              ]),
              h('label', { key: 'color', style: { ...label, maxWidth: 180 } }, [
                h('span', { key: 'l' }, t('color')),
                h('input', {
                  key: 'i',
                  style: input,
                  value: selected.color ?? '',
                  placeholder: '#7c9cff',
                  onChange: (event) => onEdit({ color: event.target.value }),
                }),
              ]),
              h('div', { key: 'footer', style: { ...row, justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, paddingTop: 4 } }, [
                h('div', { key: 'left', style: row }, [
                  h('button', {
                    key: 'delete',
                    type: 'button',
                    style: { ...button, color: 'var(--dsw-alias-state-error-primary)' },
                    disabled: selected.id === 'general',
                    title: selected.id === 'general' ? t('generalLocked') : t('deleteRole'),
                    onClick: onRemove,
                  }, t('deleteRole')),
                ]),
              ]),
              h('div', {
                key: 'history',
                style: {
                  ...panel,
                  gap: 8,
                  borderTop: '1px solid var(--dsw-alias-border-l1)',
                  paddingTop: 12,
                  marginTop: 4,
                },
              }, [
                h('div', { key: 'history-head', style: { ...row, flexWrap: 'wrap', gap: 8 } }, [
                  h('strong', { key: 'title', style: { fontSize: 13 } }, t('history')),
                  h('span', { key: 'hint', style: small }, t('historyHint')),
                ]),
                ...(roleRules.length === 0
                  ? [h('span', { key: 'empty', style: small }, t('noHistory'))]
                  : roleRules.map((rule) => h('div', {
                      key: rule.id,
                      style: {
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                        padding: '7px 0',
                        borderTop: '1px dashed var(--dsw-alias-border-l1)',
                      },
                    }, [
                      h('div', { key: 'meta', style: { ...row, flexWrap: 'wrap', gap: 8, alignItems: 'center' } }, [
                        h('span', {
                          key: 'status',
                          style: {
                            ...small,
                            fontSize: 10,
                            padding: '1px 7px',
                            borderRadius: 999,
                            background: 'var(--dsw-alias-bg-layer-2)',
                          },
                        }, t(rule.status) ?? rule.status),
                        h('span', { key: 'time', style: small }, new Date(rule.updatedAt ?? rule.createdAt ?? Date.now()).toLocaleString()),
                        h('span', { key: 'meta', style: small }, `${t('evidence')} ${rule.evidence} · ${t('source')} ${rule.source}`),
                      ]),
                      h('span', { key: 'text', style: { fontSize: 13, lineHeight: 1.55 } }, rule.text),
                    ]))),
              ]),
            ]),
      ])
    }

    function RulesPanel({ t, roles, rules, busy, setRules, onSave, onRefresh }) {
      const [roleFilter, setRoleFilter] = React.useState('')
      const [draft, setDraft] = React.useState({ roleId: roles[0]?.id ?? 'general', text: '', polarity: 'preference', status: 'active' })
      const visible = roleFilter === '' ? rules : rules.filter((rule) => rule.roleId === roleFilter)

      const editRule = (id, patch) => {
        setRules((current) => current.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule)))
      }
      const removeRule = (id) => setRules((current) => current.filter((rule) => rule.id !== id))
      const addRule = () => {
        if (draft.text.trim() === '') return
        const now = Date.now()
        setRules((current) => [...current, {
          id: `manual-${now}-${current.length}`,
          roleId: draft.roleId,
          text: draft.text.trim(),
          polarity: draft.polarity,
          status: draft.status,
          evidence: 1,
          source: 'user',
          createdAt: now,
          updatedAt: now,
        }])
        setDraft((current) => ({ ...current, text: '' }))
      }

      return h('div', { style: { ...panel, ...card } }, [
        h('div', { key: 'head', style: { ...row, justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 } }, [
          h('div', { key: 'left', style: row }, [
            h('label', { key: 'filter', style: { ...label, width: 200 } }, [
              h('span', { key: 'l' }, t('ruleRole')),
              h('select', {
                key: 'i',
                style: input,
                value: roleFilter,
                onChange: (event) => setRoleFilter(event.target.value),
              }, [
                h('option', { key: 'all', value: '' }, t('allRoles')),
                ...roles.map((role) => h('option', { key: role.id, value: role.id }, role.name || role.id)),
              ]),
            ]),
          ]),
          h('div', { key: 'right', style: row }, [
          ]),
        ]),
        h('span', { key: 'hint', style: small }, t('ruleHint')),
        ...(visible.length === 0
          ? [h('span', { key: 'empty', style: small }, t('noRules'))]
          : visible.map((rule) => h('div', {
              key: rule.id,
              style: {
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                borderTop: '1px solid var(--dsw-alias-border-l1)',
                paddingTop: 10,
              },
            }, [
              h('div', { key: 'meta-row', style: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } }, [
                h('span', { key: 'role', style: { ...small, fontSize: 12, fontWeight: 500 } }, rule.roleId),
                h('select', {
                  key: 'status',
                  style: { ...input, width: 110 },
                  value: rule.status,
                  onChange: (event) => editRule(rule.id, { status: event.target.value }),
                }, [
                  h('option', { key: 'active', value: 'active' }, t('active')),
                  h('option', { key: 'candidate', value: 'candidate' }, t('candidate')),
                  h('option', { key: 'superseded', value: 'superseded' }, t('superseded')),
                ]),
                h('span', { key: 'meta', style: small }, `${t('evidence')} ${rule.evidence} · ${t('source')} ${rule.source}`),
                h('span', { key: 'spacer', style: { flex: '1 1 auto' } }),
                h('button', {
                  key: 'delete',
                  type: 'button',
                  title: t('deleteRule'),
                  style: { ...button, padding: '3px 9px', color: 'var(--dsw-alias-state-error-primary)' },
                  onClick: () => removeRule(rule.id),
                }, '×'),
              ]),
              h('input', {
                key: 'text',
                style: input,
                value: rule.text,
                onChange: (event) => editRule(rule.id, { text: event.target.value }),
              }),
            ]))),
        h('div', { key: 'add', style: { display: 'flex', flexDirection: 'column', gap: 8, borderTop: '1px solid var(--dsw-alias-border-l1)', paddingTop: 12 } }, [
          h('input', {
            key: 'text',
            style: input,
            placeholder: t('ruleText'),
            value: draft.text,
            onChange: (event) => setDraft((current) => ({ ...current, text: event.target.value })),
          }),
          h('div', { key: 'controls', style: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 120px 120px auto', gap: 8 } }, [
            h('select', {
              key: 'role',
              style: input,
              value: draft.roleId,
              onChange: (event) => setDraft((current) => ({ ...current, roleId: event.target.value })),
            }, roles.map((role) => h('option', { key: role.id, value: role.id }, role.name || role.id))),
            h('select', {
              key: 'polarity',
              style: input,
              value: draft.polarity,
              onChange: (event) => setDraft((current) => ({ ...current, polarity: event.target.value })),
            }, [
              h('option', { key: 'preference', value: 'preference' }, t('preference')),
              h('option', { key: 'do', value: 'do' }, t('do')),
              h('option', { key: 'dont', value: 'dont' }, t('dont')),
            ]),
            h('select', {
              key: 'status',
              style: input,
              value: draft.status,
              onChange: (event) => setDraft((current) => ({ ...current, status: event.target.value })),
            }, [
              h('option', { key: 'active', value: 'active' }, t('active')),
              h('option', { key: 'candidate', value: 'candidate' }, t('candidate')),
            ]),
            h('button', { key: 'add', type: 'button', style: button, onClick: addRule }, t('addRule')),
          ]),
        ]),
      ])
    }

    let createPortal = null
    try {
      createPortal = require('react-dom').createPortal
    } catch {
      createPortal = null
    }

    function createTeamPanel(ctx, t) {
      function PullPage({ sessionId, onPulled }) {
        const [roles, setRoles] = React.useState([])
        const [task, setTask] = React.useState('')
        const [loading, setLoading] = React.useState(false)
        const [busy, setBusy] = React.useState('')
        const [error, setError] = React.useState('')
        const [notice, setNotice] = React.useState('')
        React.useEffect(() => {
          let mounted = true
          setLoading(true)
          readNamespace(ctx).then(view => { if (mounted) setRoles(view.value?.roles ?? []) })
            .catch(err => { if (mounted) setError(t('pullLoadFailed') + err.message) })
            .finally(() => { if (mounted) setLoading(false) })
          return () => { mounted = false }
        }, [])
        const pull = async (role) => {
          if (busy !== '' || sessionId === undefined) return
          setBusy(role.id)
          setError('')
          try {
            const line = `/team-spawn ${role.id}${task.trim() === '' ? '' : ` ${task.trim()}`}`
            const response = await ctx.remote.commands.execute(sessionId, line, [])
            if (!response.ok) throw new Error(response.error.message)
            if (response.value === undefined) throw new Error('team-spawn command is unavailable')
            if (response.value.result.kind === 'error') throw new Error(response.value.result.text)
            try {
              await ctx.sessions?.refreshProjections(sessionId)
            } catch {
              // The Team projection also refreshes from its own event push.
            }
            setNotice(t('pullSuccess') + ' ' + role.name)
            setTask('')
            onPulled()
          } catch (caught) {
            setError(`${t('pullFailed')}${caught.message}`)
          } finally {
            setBusy('')
          }
        }
        return h(React.Fragment, null, [
          h('input', {
            key: 'task',
            style: input,
            placeholder: t('pullTaskPlaceholder'),
            value: task,
            onChange: (event) => setTask(event.target.value),
          }),
          error !== '' ? h('div', { key: 'error', style: banner('state-error') }, error) : null,
          notice !== '' ? h('div', { key: 'notice', style: banner('state-success') }, notice) : null,
          h('div', {
            key: 'list',
            style: { display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto', minHeight: 0 },
          }, loading
            ? [h('span', { key: 'loading', style: small }, t('loading'))]
            : roles.length === 0
              ? [h('span', { key: 'empty', style: small }, t('pullNoRoles'))]
              : roles.map((role) => h('div', {
                  key: role.id,
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 10px',
                    border: '1px solid var(--dsw-alias-border-l1)',
                    borderRadius: 8,
                    background: 'var(--dsw-alias-bg-layer-1)',
                  },
                }, [
                  h('span', {
                    key: 'dot',
                    style: {
                      width: 8,
                      height: 8,
                      borderRadius: 999,
                      flex: '0 0 auto',
                      background: role.color || 'var(--dsw-alias-brand-primary)',
                    },
                  }),
                  h('span', { key: 'copy', style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: '1 1 auto' } }, [
                    h('span', { key: 'name', style: { fontSize: 13, fontWeight: 500 } }, role.name || role.id),
                    h('span', {
                      key: 'id',
                      style: {
                        ...small,
                        fontSize: 11,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      },
                    }, `${role.id}${role.description ? ` · ${role.description}` : ''}`),
                  ]),
                  h('button', {
                    key: 'pull',
                    type: 'button',
                    'aria-label': `${t('pullAction')} ${role.name || role.id}`,
                    style: { ...primaryButton, flex: '0 0 auto', inlineSize: '5.5em', blockSize: 32, boxSizing: 'border-box', padding: '0 8px', whiteSpace: 'nowrap' },
                    disabled: busy !== '',
                    onClick: () => pull(role),
                  }, busy === role.id ? t('pulling') : t('pullAction')),
                ]))),
        ])
      }
      function MembersPage({ sessionId, reloadKey }) {
        const [team, setTeam] = React.useState(null)
        const [error, setError] = React.useState('')
        const [editing, setEditing] = React.useState('')
        const [draft, setDraft] = React.useState('')
        const [saving, setSaving] = React.useState(false)
        const [note, setNote] = React.useState('')
        const [localKey, setLocalKey] = React.useState(0)
        React.useEffect(() => {
          if (sessionId === undefined) return undefined
          let cancelled = false
          const load = async () => {
            try {
              const response = await fetch('/agent-team-roles/member-models')
              if (!response.ok) throw new Error(`HTTP ${response.status}`)
              const data = await response.json()
              if (cancelled) return
              const root = Array.isArray(data.roots)
                ? data.roots.find((entry) => entry.rootId === sessionId)
                : undefined
              setTeam(root ?? null)
              setError(root === undefined ? t('membersNoTeam') : '')
            } catch (caught) {
              if (!cancelled) setError(`${t('membersRefreshFailed')}${caught.message}`)
            }
          }
          void load()
          return () => {
            cancelled = true
          }
        }, [sessionId, reloadKey, localKey])
        /** Apply one manual model selection to a member of this Team only. */
        const applyModel = async (member) => {
          if (saving || sessionId === undefined) return
          const index = draft === '' ? -1 : Number(draft)
          const chosen = index >= 0 && Array.isArray(member.routes) ? member.routes[index] : undefined
          if (chosen === undefined) {
            setNote(t('modelPick'))
            return
          }
          setSaving(true)
          setNote('')
          try {
            const response = await fetch('/agent-team-roles/member-model', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({
                rootId: sessionId,
                member: member.name,
                provider: chosen.provider,
                model: chosen.model,
                reasoningEffort: chosen.reasoningEffort ?? '',
              }),
            })
            const data = await response.json().catch(() => ({}))
            if (!response.ok) throw new Error(data.error ?? `HTTP ${response.status}`)
            setEditing('')
            setNote(`${t('modelApplied')} ${member.name} → ${data.provider}/${data.model}`)
            setLocalKey(current => current + 1)
          } catch (caught) {
            setNote(`${t('modelApplyFailed')}${caught.message}`)
          } finally {
            setSaving(false)
          }
        }
        /** Drop the manual switch so the member follows its role route again. */
        const clearModel = async (member) => {
          if (saving || sessionId === undefined) return
          setSaving(true)
          setNote('')
          try {
            const response = await fetch('/agent-team-roles/member-model', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ rootId: sessionId, member: member.name, clear: true }),
            })
            const data = await response.json().catch(() => ({}))
            if (!response.ok) throw new Error(data.error ?? `HTTP ${response.status}`)
            setEditing('')
            setNote(`${t('modelCleared')} ${member.name}`)
            setLocalKey(current => current + 1)
          } catch (caught) {
            setNote(`${t('modelApplyFailed')}${caught.message}`)
          } finally {
            setSaving(false)
          }
        }
        const labelOf = (member) => {
          if (member.provider === '' && member.model === '') return t('membersNoModel')
          return `${member.provider}/${member.model}${member.reasoningEffort === '' ? '' : ` · ${member.reasoningEffort}`}`
        }
        const sourceLabel = (source) => {
          if (source === 'primary') return t('modelSourcePrimary')
          if (source === 'manual') return t('modelSourceManual')
          if (source === 'fallback-auto') return t('modelSourceFallbackAuto')
          if (source === 'fallback-manual') return t('modelSourceFallbackManual')
          return t('modelSourceSession')
        }
        const dotColor = (status) => status === 'failed'
          ? 'var(--dsw-alias-state-error-primary)'
          : status === 'running' || status === 'active'
            ? 'var(--dsw-alias-state-success-primary)'
            : 'var(--dsw-alias-label-tertiary)'
        const rows = team === null
          ? []
          : [
              { key: 'lead', name: t('membersLead'), roleName: '', status: 'running', provider: team.lead.provider, model: team.lead.model, reasoningEffort: team.lead.reasoningEffort, source: 'session', pending: false },
              ...(team.members ?? []).map((member) => ({ key: member.name, ...member })),
            ]
        return h(React.Fragment, null, [
          error === '' ? null : h('div', { key: 'error', style: banner('state-error') }, error),
          note === '' ? null : h('div', { key: 'note', style: banner('state-success') }, note),
          h('div', {
            key: 'list',
            style: { display: 'flex', flexDirection: 'column', gap: 4, overflowY: 'auto', minHeight: 0 },
          }, rows.length === 0
            ? [h('span', { key: 'empty', style: small }, error === '' ? t('loading') : '')]
            : rows.map((member) => h('div', {
                key: member.key,
                style: { display: 'flex', flexDirection: 'column', gap: 4 },
              }, [
                h('div', {
                  key: 'row',
                  style: {
                    display: 'grid',
                    gridTemplateColumns: '10px minmax(0, 1.1fr) minmax(0, 1.6fr) auto',
                    gap: 8,
                    alignItems: 'center',
                    padding: '6px 8px',
                    border: '1px solid var(--dsw-alias-border-l1)',
                    borderRadius: 8,
                    background: 'var(--dsw-alias-bg-layer-1)',
                  },
                }, [
                  h('span', { key: 'dot', style: { width: 8, height: 8, borderRadius: 999, background: dotColor(member.status) } }),
                  h('span', { key: 'name', style: { fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } },
                    member.roleName === '' ? member.name : `${member.name} · ${member.roleName}`),
                  h('span', { key: 'model', title: labelOf(member), style: { fontSize: 12, fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, labelOf(member)),
                  h('span', { key: 'tags', style: { display: 'flex', gap: 4, alignItems: 'center' } }, [
                    h('span', {
                      key: 'source',
                      style: {
                        ...small,
                        fontSize: 10,
                        padding: '1px 6px',
                        borderRadius: 999,
                        background: 'var(--dsw-alias-bg-layer-2)',
                        whiteSpace: 'nowrap',
                      },
                    }, sourceLabel(member.source) + (member.fallbackIndex === undefined ? '' : ' #' + (member.fallbackIndex + 1))),
                    member.pending === true
                      ? h('span', {
                          key: 'pending',
                          style: { ...small, fontSize: 10, padding: '1px 6px', borderRadius: 999, background: 'var(--dsw-alias-bg-layer-2)', whiteSpace: 'nowrap' },
                        }, t('modelPending'))
                      : null,
                    member.key === 'lead'
                      ? null
                      : h('button', {
                          key: 'switch',
                          type: 'button',
                          style: { ...button, fontSize: 11, padding: '2px 8px' },
                          onClick: () => {
                            setNote('')
                            if (editing === member.name) {
                              setEditing('')
                              return
                            }
                            setEditing(member.name)
                            const routes = Array.isArray(member.routes) ? member.routes : []
                            const current = routes.findIndex((route) => route.provider === member.provider && route.model === member.model)
                            setDraft(routes.length === 0 ? '' : String(current >= 0 ? current : 0))
                          },
                        }, editing === member.name ? t('modelCancel') : t('modelSwitch')),
                  ]),
                ]),
                editing !== member.name ? null : h('div', {
                  key: 'editor',
                  style: { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', padding: '6px 8px', border: '1px dashed var(--dsw-alias-border-l2)', borderRadius: 8 },
                }, [
                  (Array.isArray(member.routes) ? member.routes : []).length === 0
                    ? h('span', { key: 'no-routes', style: small }, t('modelNoRoutes'))
                    : h('select', {
                        key: 'model',
                        'aria-label': t('modelPick'),
                        style: { ...input, flex: '1 1 240px' },
                        value: draft,
                        onChange: (event) => setDraft(event.target.value),
                      }, [
                        ...member.routes.map((route, index) => h('option', { key: String(index), value: String(index) },
                          `${route.kind === 'primary' ? t('modelRoutePrimary') : `${t('modelRouteFallback')} ${route.index + 1}`} · ${route.provider}/${route.model}${route.reasoningEffort === '' ? '' : ` · ${route.reasoningEffort}`}`)),
                      ]),
                  h('button', {
                    key: 'apply',
                    type: 'button',
                    style: primaryButton,
                    disabled: saving || (Array.isArray(member.routes) ? member.routes : []).length === 0,
                    onClick: () => { void applyModel(member) },
                  }, saving ? t('saving') : t('modelApply')),
                  h('button', {
                    key: 'clear',
                    type: 'button',
                    style: { ...button, fontSize: 11 },
                    disabled: saving,
                    onClick: () => { void clearModel(member) },
                  }, t('modelClear')),
                ]),
              ]))),
        ])
      }
      function GatesPage({ sessionId, refresh }) {
        const [view, setView] = React.useState(null)
        const [error, setError] = React.useState('')
        const [busy, setBusy] = React.useState('')
        const [reloadKey, setReloadKey] = React.useState(0)
        React.useEffect(() => {
          if (sessionId === undefined) return undefined
          let cancelled = false
          fetch(`/agent-team-roles/gates/${encodeURIComponent(sessionId)}`)
            .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`))))
            .then((data) => {
              if (cancelled) return
              setView({ gates: Array.isArray(data.gates) ? data.gates : [], reason: data.reason ?? '' })
              setError('')
            })
            .catch((caught) => {
              if (!cancelled) setError(`${t('gatesLoadFailed')}${caught.message}`)
            })
          return () => {
            cancelled = true
          }
        }, [sessionId, refresh, reloadKey])
        const stateLabel = (gate) => {
          if (!gate.applicable) return t('gateStateNa')
          if (gate.state === 'off-session') return t('gateStateOffSession')
          if (gate.state === 'off-global') return t('gateStateOffGlobal')
          if (gate.state === 'on-session') return t('gateStateOnSession')
          return t('gateStateOn')
        }
        const disabledNow = (gate) => gate.state === 'off-session' || gate.state === 'off-global'
        const toggle = async (gate) => {
          if (busy !== '' || sessionId === undefined) return
          setBusy(gate.id)
          setError('')
          try {
            const line = `/team-gates ${disabledNow(gate) ? 'enable' : 'disable'} ${gate.id}`
            const response = await ctx.remote.commands.execute(sessionId, line, [])
            if (!response.ok) throw new Error(response.error.message)
            if (response.value === undefined) throw new Error('team-gates command is unavailable')
            if (response.value.result.kind === 'error') {
              throw new Error(response.value.result.text)
            }
            setReloadKey((current) => current + 1)
          } catch (caught) {
            setError(`${t('gatesToggleFailed')}${caught.message}`)
          } finally {
            setBusy('')
          }
        }
        const rows = view === null ? [] : view.gates
        return h(React.Fragment, null, [
          h('small', { key: 'scope', style: small }, t('gatesHint')),
          error === '' ? null : h('div', { key: 'error', style: banner('state-error') }, error),
          h('div', {
            key: 'list',
            style: { display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto', minHeight: 0 },
          }, view === null
            ? [h('span', { key: 'loading', style: small }, t('loading'))]
            : rows.length === 0
              ? [h('span', { key: 'empty', style: small }, view.reason !== '' ? view.reason : t('gatesEmpty'))]
              : rows.map((gate) => h('div', {
                  key: gate.id,
                  style: {
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1fr) auto',
                    gap: 8,
                    alignItems: 'center',
                    padding: '8px 10px',
                    border: '1px solid var(--dsw-alias-border-l1)',
                    borderRadius: 8,
                    background: 'var(--dsw-alias-bg-layer-1)',
                  },
                }, [
                  h('div', { key: 'copy', style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 } }, [
                    h('div', { key: 'line', style: { display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' } }, [
                      h('span', { key: 'id', style: { fontSize: 13, fontWeight: 600 } }, gate.id),
                      h('span', {
                        key: 'state',
                        style: {
                          ...small,
                          fontSize: 10,
                          padding: '1px 6px',
                          borderRadius: 999,
                          background: 'var(--dsw-alias-bg-layer-2)',
                          whiteSpace: 'nowrap',
                        },
                      }, stateLabel(gate)),
                    ]),
                    h('span', { key: 'deny', style: { ...small, fontSize: 11, fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } },
                      `deny ${gate.deny} ← ${gate.require}`),
                    gate.description === '' ? null : h('span', { key: 'desc', style: { ...small, fontSize: 11 } }, gate.description),
                  ]),
                  h('button', {
                    key: 'toggle',
                    type: 'button',
                    style: primaryButton,
                    disabled: busy !== '' || !gate.applicable,
                    onClick: () => toggle(gate),
                  }, busy === gate.id ? t('saving') : disabledNow(gate) ? t('gatesEnable') : t('gatesDisable')),
                ]))),
        ])
      }

      function TeamButton({ sessionId }) {
        const [page, setPage] = React.useState(null)
        const [refresh, setRefresh] = React.useState(0)
        const [applying, setApplying] = React.useState(false)
        const [notice, setNotice] = React.useState('')
        const [position, setPosition] = React.useState({})
        const trigger = React.useRef(null)
        const popup = React.useRef(null)
        const open = page !== null
        const place = () => {
          const rect = trigger.current.getBoundingClientRect()
          const width = Math.min(480, window.innerWidth - 16)
          setPosition({ width, left: Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)), bottom: window.innerHeight - rect.top + 6, maxHeight: Math.max(40, rect.top - 14) })
        }
        const close = () => { setPage(null); trigger.current?.focus() }
        // One click = apply the current Settings to live members, then reload the
        // view. Personas and tool policy already read the live role; this covers
        // the captured model route and private skills.
        const applySettings = async () => {
          if (applying) return
          setApplying(true)
          setNotice('')
          try {
            const response = await fetch('/agent-team-roles/apply-settings', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ rootId: sessionId }),
            })
            if (!response.ok) {
              const body = await response.json().catch(() => ({}))
              throw new Error(body.error ?? `HTTP ${response.status}`)
            }
            const data = await response.json()
            const count = Array.isArray(data.members) ? data.members.length : 0
            setNotice(`${t('appliedMembers')} ${count} ${t('appliedMembersUnit')}`)
            setRefresh(current => current + 1)
          } catch (caught) {
            setNotice(`${t('applyFailed')}${caught.message}`)
          } finally {
            setApplying(false)
          }
        }
        React.useEffect(() => {
          if (!open) return
          popup.current?.focus()
          const outside = event => {
            if (!popup.current?.contains(event.target) && !trigger.current?.contains(event.target)) setPage(null)
          }
          const key = event => { if (event.key === 'Escape') { event.preventDefault(); close() } }
          document.addEventListener('pointerdown', outside, true)
          document.addEventListener('keydown', key)
          window.addEventListener('resize', place)
          window.addEventListener('scroll', place, true)
          return () => {
            document.removeEventListener('pointerdown', outside, true)
            document.removeEventListener('keydown', key)
            window.removeEventListener('resize', place)
            window.removeEventListener('scroll', place, true)
          }
        }, [open])
        const action = (key, label, text, fn, extra = {}) => h('button', {
          key, type: 'button', title: label, 'aria-label': label, onClick: fn, style: button, ...extra,
        }, text)
        const panel = !open ? null : h('section', {
          key: 'panel', ref: popup, tabIndex: -1, role: 'dialog', 'aria-label': t('teamTitle'),
          style: { position: 'fixed', ...position, boxSizing: 'border-box', zIndex: 1001, display: 'flex', flexDirection: 'column', gap: 10, overflow: 'auto', padding: 12, borderRadius: 12, border: '1px solid var(--dsw-alias-border-l2)', background: 'var(--dsw-alias-bg-overlay)', color: 'var(--dsw-alias-label-primary)', boxShadow: '0 8px 32px #0003' },
        }, [
          h('div', { key: 'header', style: { ...row, gap: 6 } }, [
            h('strong', { key: 'title', style: { flex: 1 } }, t('teamTitle')),
            page !== 'pull' && action('refresh', t('applySettings'), '↻', () => { void applySettings() }, { disabled: applying }),
            action('close', t('teamClose'), '×', close),
          ]),
          notice === '' ? null : h('div', { key: 'notice', style: small }, notice),
          h('div', { key: 'pages', style: row }, ['members', 'gates'].map(id => {
            const selected = page === id || (page === 'pull' && id === 'members')
            const label = t(id === 'members' ? 'teamMembers' : 'gatesModel')
            return action(id, label, label, () => setPage(id), { 'aria-pressed': selected, style: selected ? primaryButton : button })
          })),
          page === 'pull' ? h(PullPage, { key: 'pull', sessionId, onPulled: () => setRefresh(n => n + 1) }) : page === 'gates' ? h(GatesPage, { key: 'gates', sessionId, refresh }) : h(MembersPage, { key: 'members', sessionId, reloadKey: refresh }),
          page === 'members' && action('add', t('pullMembers'), `＋ ${t('pullMembers')}`, () => setPage('pull'), { style: { ...button, alignSelf: 'flex-start' } }),
        ])
        return h(React.Fragment, null, [action('team', t('teamPanel'), [h(TeamRolesIcon, { key: 'icon', size: 15 }), t('teamPanel')], () => {
          if (open) close(); else { place(); setPage('members') }
        }, { ref: trigger, 'aria-haspopup': 'dialog', 'aria-expanded': open, style: { ...button, display: 'inline-flex', gap: 5, alignItems: 'center', padding: '4px 8px' } }), panel && (createPortal ? createPortal(panel, document.body) : panel)])
      }
      return function TeamControl({ sessionId, useSessions }) {
        const preset = useSessions?.(state => state.byId?.[sessionId]?.projectionValues?.agentPreset)
        if (preset !== 'team-lead') return null
        const LeadStatusLauncher = createLeadStatusLauncher(ctx, t)
        return h(React.Fragment, null, [
          h(TeamButton, { key: 'team', sessionId }),
          h(LeadStatusLauncher, { key: 'lead-status', sessionId }),
        ])
      }
    }
    /** Read one client service without assuming a particular context shape. */
    function clientService(ctx, name) {
      try {
        const direct = ctx?.[name]
        if (direct !== undefined && direct !== null) return direct
        return typeof ctx?.get === 'function' ? ctx.get(name) : undefined
      } catch {
        return undefined
      }
    }

    /** Panel styling lives in one scoped block so hover, focus and reduced motion stay out of inline styles. */
    const LEAD_MEMBER_CSS = [
      '.atr-tm-list{display:flex;flex-direction:column;gap:1px}',
      '.atr-tm-item{border-bottom:1px solid var(--dsw-alias-border-l1)}',
      '.atr-tm-item:last-child{border-bottom:none}',
      '.atr-tm-row{display:flex;align-items:center;gap:8px;width:100%;padding:6px 2px;background:none;',
      'border:0;cursor:pointer;text-align:left;color:inherit;font:inherit;border-radius:6px}',
      '.atr-tm-row:hover{background:var(--dsw-alias-bg-l2)}',
      '.atr-tm-dot{width:8px;height:8px;border-radius:999px;flex:none;background:var(--dsw-alias-border-l2)}',
      '.atr-tm-dot--running{background:#2f7d4f;animation:atr-pulse 1.4s ease-in-out infinite}',
      '.atr-tm-dot--idle{background:var(--dsw-alias-border-l2)}',
      '.atr-tm-dot--unknown{background:transparent;border:1px solid var(--dsw-alias-border-l2)}',
      '@keyframes atr-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.78)}}',
      '.atr-tm-name{font-size:12px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.atr-tm-wait{font-size:10px;opacity:.6;margin-left:auto;margin-right:6px}',
      '.atr-tm-pill{font-size:10px;padding:1px 6px;border-radius:999px;flex:none;margin-left:auto;',
      'border:1px solid var(--dsw-alias-border-l1);opacity:.85}',
      '.atr-tm-pill--blocked{border-color:#c0564a;color:#c0564a;opacity:1}',
      '.atr-tm-pill--done{border-color:#2f7d4f;color:#2f7d4f;opacity:1}',
      '.atr-tm-detail{padding:2px 2px 8px 16px;display:flex;flex-direction:column;gap:3px}',
      '.atr-tm-detail__text{font-size:12px;line-height:1.5;opacity:.9;word-break:break-word;margin:0}',
      '.atr-tm-detail__empty{font-size:12px;opacity:.45;font-style:italic;margin:0}',
      '.atr-tm-detail__blocked{font-size:12px;color:#c0564a;margin:0}',
      '.atr-tm-detail__meta{font-size:11px;opacity:.65;margin:0;word-break:break-all}',
      '.atr-tm-switch{margin-left:6px;display:inline-flex;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;overflow:hidden}',
      '.atr-tm-switch__btn{font-size:10px;padding:1px 7px;border:0;background:none;color:inherit;opacity:.55;cursor:pointer;font:inherit}',
      '.atr-tm-switch__btn.is-on{background:var(--dsw-alias-bg-l2);opacity:1;font-weight:600}',
      '.atr-tm-graph{padding:4px 0 8px}',
      '.atr-tm-svg{width:100%;height:auto;display:block;overflow:visible}',
      '.atr-tm-svg-lead{font-size:5px;opacity:.6;fill:currentColor}',
      '.atr-tm-svg-label{font-size:4px;fill:currentColor;opacity:.85}',
      '.atr-tm-edge{stroke:var(--dsw-alias-border-l1);stroke-width:1;fill:none}',
      '.atr-tm-circle{fill:var(--dsw-alias-bg-l1);stroke:var(--dsw-alias-border-l2);stroke-width:1.2;vector-effect:non-scaling-stroke}',
      '.atr-tm-node--running .atr-tm-circle{stroke:#2f7d4f;stroke-width:2}',
      '.atr-tm-node--blocked .atr-tm-circle{stroke:#c0564a;stroke-width:2}',
      '.atr-tm-node--done .atr-tm-circle{stroke:#2f7d4f}',
      '.atr-tm-node:hover .atr-tm-circle{fill:var(--dsw-alias-bg-l2)}',
    ].join('\\n')

    const LEAD_PANEL_CSS = `
.atr-lp { display:flex; flex-direction:column; gap:18px; padding:16px 16px 24px; font-family:inherit; color:var(--dsw-alias-label-primary); box-sizing:border-box; height:100%; max-height:100%; min-height:0; min-width:0; overflow-y:auto; overscroll-behavior:contain; scrollbar-width:thin; }
.atr-lp__status { display:flex; flex-direction:column; gap:11px; }
.atr-lp__meta { display:flex; align-items:center; gap:7px; min-width:0; font-size:11.5px; line-height:1.4; color:var(--dsw-alias-label-tertiary); font-variant-numeric:tabular-nums; }
.atr-lp__dot { width:7px; height:7px; border-radius:50%; flex:none; background:var(--dsw-alias-state-idle-primary); }
.atr-lp__dot--live { background:var(--dsw-alias-state-business-primary); }
.atr-lp__dot--done { background:var(--dsw-alias-state-success-primary); }
.atr-lp__dot--stale { background:var(--dsw-alias-state-warn-primary); }
.atr-lp__goal { margin:0; padding-left:12px; border-left:2px solid var(--dsw-alias-brand-primary); font-size:15.5px; line-height:1.5; font-weight:600; letter-spacing:-0.005em; overflow-wrap:anywhere; }
.atr-lp__goal--empty { border-left-color:var(--dsw-alias-border-l2); font-weight:500; color:var(--dsw-alias-label-secondary); }
.atr-lp__hint { margin:0; font-size:12px; line-height:1.55; color:var(--dsw-alias-label-tertiary); }
.atr-lp__hint--stale { color:var(--dsw-alias-state-warn-primary); }
.atr-lp__block { display:flex; flex-direction:column; gap:4px; }
.atr-lp__eyebrow { font-size:11.5px; line-height:1.4; color:var(--dsw-alias-label-tertiary); }
.atr-lp__body { margin:0; font-size:13px; line-height:1.62; white-space:pre-wrap; overflow-wrap:anywhere; }
.atr-lp__rule { height:1px; margin:0; border:0; background:var(--dsw-alias-border-l1); }
.atr-lp__section { display:flex; flex-direction:column; gap:11px; }
.atr-lp__sectionhead { display:flex; align-items:baseline; gap:8px; }
.atr-lp__count { font-size:11.5px; line-height:1.4; color:var(--dsw-alias-label-secondary); font-variant-numeric:tabular-nums; }
.atr-lp__empty { margin:0; font-size:12px; line-height:1.6; color:var(--dsw-alias-label-tertiary); }
.atr-lp__deps { display:flex; flex-direction:column; gap:6px; }
.atr-lp-dep { display:flex; gap:8px; margin:0; font-size:12px; line-height:1.5; color:var(--dsw-alias-label-secondary); overflow-wrap:anywhere; }
.atr-lp-dep::before { content:""; width:4px; height:4px; margin-top:8px; border-radius:50%; flex:none; background:var(--dsw-alias-state-idle-primary); }
.atr-lp-agent { display:flex; gap:8px; align-items:baseline; margin:0; font-size:12px; line-height:1.5; color:var(--dsw-alias-label-secondary); overflow-wrap:anywhere; }
.atr-lp-card { display:flex; flex-direction:column; gap:13px; padding:13px; border:1px solid var(--dsw-alias-border-l1); border-radius:12px; background:var(--dsw-alias-bg-layer-1); }
.atr-lp-card__head { display:flex; align-items:center; gap:7px; font-size:11.5px; line-height:1.4; color:var(--dsw-alias-label-tertiary); }
.atr-lp-q { display:flex; flex-direction:column; gap:7px; }
.atr-lp-q__text { margin:0; font-size:13px; line-height:1.6; font-weight:500; }
.atr-lp-q__hint { font-size:11.5px; line-height:1.45; color:var(--dsw-alias-label-tertiary); }
.atr-lp-q__state { margin:0; font-size:11.5px; line-height:1.45; color:var(--dsw-alias-state-success-primary); overflow-wrap:anywhere; }
.atr-lp-opts { display:flex; flex-direction:column; gap:2px; }
.atr-lp-opt { display:flex; gap:9px; align-items:flex-start; width:100%; box-sizing:border-box; text-align:left; font:inherit; color:inherit; cursor:pointer; border:1px solid transparent; background:transparent; border-radius:9px; padding:8px 9px; transition:background-color 120ms ease, border-color 120ms ease; }
.atr-lp-opt:hover { background:var(--dsw-alias-interactive-bg-hover); }
.atr-lp-opt:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:1px; }
.atr-lp-opt[aria-checked="true"] { border-color:var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); }
.atr-lp-opt__mark { flex:none; width:15px; height:15px; margin-top:2px; border-radius:50%; border:1.5px solid var(--dsw-alias-border-l2); position:relative; box-sizing:border-box; }
.atr-lp-opt--multi .atr-lp-opt__mark { border-radius:4px; }
.atr-lp-opt[aria-checked="true"] .atr-lp-opt__mark { border-color:var(--dsw-alias-brand-primary); }
.atr-lp-opt[aria-checked="true"] .atr-lp-opt__mark::after { content:""; position:absolute; inset:3px; border-radius:50%; background:var(--dsw-alias-brand-primary); }
.atr-lp-opt--multi[aria-checked="true"] .atr-lp-opt__mark::after { border-radius:2px; }
.atr-lp-opt__body { display:flex; flex-direction:column; gap:3px; min-width:0; }
.atr-lp-opt__label { font-size:13px; line-height:1.5; }
.atr-lp-trade { display:flex; gap:6px; font-size:11.5px; line-height:1.5; color:var(--dsw-alias-label-secondary); }
.atr-lp-trade__key { flex:none; font-weight:600; }
.atr-lp-trade__key--pro { color:var(--dsw-alias-state-success-primary); }
.atr-lp-trade__key--con { color:var(--dsw-alias-state-warn-primary); }
.atr-lp-note { font-size:11.5px; line-height:1.5; color:var(--dsw-alias-label-tertiary); }
.atr-lp-field { width:100%; box-sizing:border-box; font:inherit; font-size:13px; line-height:1.5; color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-base); border:1px solid var(--dsw-alias-border-l1); border-radius:9px; padding:8px 10px; resize:vertical; min-height:38px; }
.atr-lp-field:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:0; }
.atr-lp-actions { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
.atr-lp-actions__end { margin-left:auto; }
.atr-lp-btn { border:1px solid var(--dsw-alias-border-l1); background:transparent; color:var(--dsw-alias-label-secondary); border-radius:9px; padding:6px 11px; font:inherit; font-size:12px; line-height:1.4; cursor:pointer; transition:background-color 120ms ease, border-color 120ms ease, color 120ms ease; }
.atr-lp-btn:hover { background:var(--dsw-alias-interactive-bg-hover); color:var(--dsw-alias-label-primary); }
.atr-lp-btn:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:1px; }
.atr-lp-btn:disabled { opacity:.5; cursor:not-allowed; }
.atr-lp-btn--on { border-color:var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
.atr-lp-btn--primary { border-color:var(--dsw-alias-brand-primary); background:var(--dsw-alias-brand-primary); color:var(--dsw-alias-bg-base); font-weight:600; }
.atr-lp-feedback { margin:0; font-size:11.5px; line-height:1.5; color:var(--dsw-alias-label-secondary); }
.atr-lp-feedback--error { color:var(--dsw-alias-state-error-primary); }
.atr-lp-review { display:flex; flex-direction:column; gap:9px; }
.atr-lp-review__row { display:flex; flex-direction:column; gap:2px; }
.atr-lp-review__q { font-size:11.5px; line-height:1.45; color:var(--dsw-alias-label-tertiary); }
.atr-lp-review__a { font-size:13px; line-height:1.5; }
@media (prefers-reduced-motion: reduce) { .atr-lp-opt, .atr-lp-btn { transition:none; } }
`

    /** Split one option's one-sentence tradeoff into its labelled parts. */
    function splitTradeoff(description) {
      const text = typeof description === 'string' ? description.trim() : ''
      if (text === '') return { pro: '', con: '', rest: '' }
      let pro = ''
      let con = ''
      const rest = []
      for (const line of text.split(/\r?\n/)) {
        const trimmed = line.trim()
        if (trimmed === '') continue
        const proMatch = /^(?:优点|好处|pros?)\s*[:：]\s*(.*)$/i.exec(trimmed)
        const conMatch = /^(?:代价|缺点|cons?)\s*[:：]\s*(.*)$/i.exec(trimmed)
        if (proMatch !== null && pro === '') pro = proMatch[1].trim()
        else if (conMatch !== null && con === '') con = conMatch[1].trim()
        else rest.push(trimmed)
      }
      return { pro, con, rest: rest.join(' ') }
    }

    function emptyQuestionDraft(questions) {
      const answers = {}
      for (const question of questions) {
        answers[question.id] = { selected: [], custom: '', mode: '', customOpen: false }
      }
      return { answers, reviewing: false }
    }

    /** One model question answered or explicitly skipped; undefined when incomplete. */
    function answerItem(question, entry) {
      const value = entry ?? { selected: [], custom: '', mode: '' }
      if (value.mode === 'skip') return { id: question.id, selected: [] }
      if (value.mode === 'custom') {
        const custom = String(value.custom ?? '').trim()
        return custom === '' ? undefined : { id: question.id, selected: [], custom }
      }
      if (!Array.isArray(value.selected) || value.selected.length === 0) return undefined
      return { id: question.id, selected: [...value.selected] }
    }

    /** Every question answered or skipped, in request order. */
    function completeBatch(questions, draft) {
      const answers = []
      for (const question of questions) {
        const item = answerItem(question, draft.answers[question.id])
        if (item === undefined) return undefined
        answers.push(item)
      }
      return answers
    }

    /** Answer labels queued as a late follow-up for one call. */
    function queuedReply(inbox, callId) {
      const lists = [inbox?.['next-step'], inbox?.['next-turn']]
      for (const list of lists) {
        if (!Array.isArray(list)) continue
        for (const message of list) {
          if (message?.source?.kind === 'user-question-reply' && message.source.callId === callId) return true
        }
      }
      return false
    }

    /** One right-sidebar tab body: Lead status plus every answerable decision. */
    // Root session id -> last roster rows. The sidebar unmounts a tab when it is
    // switched away, so component state alone made every switch start blank for
    // as long as the roster request took. Seeding from here paints instantly and
    // the regular poll still refreshes it.
    const leadRosterCache = new Map()

    function createLeadStatusBody(ctx, t, lateAnswer) {
      return function LeadStatusBody(props) {
        const sessionId = props.sessionId
        const projection = typeof props.useProjection === 'function' ? props.useProjection : () => undefined
        const useSessions = props.useSessions
        const useSessionStatus = props.useSessionStatus
        const useAccess = props.useAccess
        const status = projection('agentTeamLeadStatus', (value) => value)
        const preset = projection('agentPreset', (value) => value)
        const questions = projection('userQuestions', (value) => value)
        const panelQuestions = projection('agentTeamPanelQuestions', (value) => value)
        const inbox = projection('inbox', (value) => value)
        const sessionGoal = projection('goal', (value) => value)
        // Derived roster from the session log; undefined when the host never
        // registered it, which is the only case that still needs the poll below.
        const rosterProjectionValue = projection('agentTeamRoster', (value) => value)
        const running = typeof useSessions === 'function'
          ? useSessions((state) => state?.byId?.[sessionId]?.running)
          : undefined
        const pending = typeof useSessionStatus === 'function'
          ? useSessionStatus((map) => map?.get?.(sessionId)?.pendingInteraction)
          : undefined
        const canAnswerLate = typeof useAccess === 'function' ? useAccess(QUESTION_ANSWER) : undefined
        const [drafts, setDrafts] = React.useState(() => ({}))
        const [busy, setBusy] = React.useState('')
        const [feedback, setFeedback] = React.useState({})
        const [roster, setRoster] = React.useState(() => leadRosterCache.get(sessionId) ?? null)
        const [teamView, setTeamView] = React.useState('list')
        const [openMember, setOpenMember] = React.useState('')
        // Projection rows only know staffing, not residency; the running flag is
        // merged in from the live row of the same name.
        const projectionRows = (() => {
          const value = rosterProjectionValue
          if (value === null || typeof value !== 'object' || !Array.isArray(value.roles)) return null
          const statusByName = new Map()
          for (const row of Array.isArray(roster) ? roster : []) {
            if (row !== null && typeof row === 'object' && typeof row.name === 'string') statusByName.set(row.name, row)
          }
          return value.roles.map((role) => {
            const id = typeof role?.id === 'string' ? role.id : ''
            const name = typeof role?.name === 'string' && role.name !== '' ? role.name : id
            return {
              name,
              roleId: id,
              description: typeof role?.description === 'string' ? role.description : '',
              color: typeof role?.color === 'string' ? role.color : '',
              status: statusByName.get(id)?.status ?? statusByName.get(name)?.status ?? 'unknown',
            }
          })
        })()
        const waitingAgents = Array.isArray(status?.waitingOnAgents)
          ? status.waitingOnAgents.filter((name) => typeof name === 'string' && name !== '')
          : []
        const waitingAgentsKey = waitingAgents.join('|')
        React.useEffect(() => {
          if (typeof window === 'undefined' || typeof fetch !== 'function') return undefined
          let alive = true
          const load = () => {
            void fetch(`/agent-team-roles/roster?rootId=${encodeURIComponent(sessionId)}`)
              .then(async (response) => {
                if (response === undefined || response === null || response.ok === false) return
                const data = await response.json()
                if (alive && Array.isArray(data?.members)) {
                  leadRosterCache.set(sessionId, data.members)
                  setRoster(data.members)
                }
              })
              .catch(() => {
                // A failed roster read leaves the rows marked unknown.
              })
          }
          load()
          // Residency is a runtime fact the session log cannot carry, so the poll
          // stays: the projection supplies roles and reports, this supplies which
          // of them are running right now. The host route is cached, so a poll is
          // a few milliseconds rather than a catalog walk.
          if (typeof window.setInterval !== 'function') return () => { alive = false }
          const timer = window.setInterval(load, 3_000)
          return () => {
            alive = false
            window.clearInterval?.(timer)
          }
        }, [sessionId, waitingAgentsKey])
        const agentStatusOf = (name) => {
          if (!Array.isArray(roster)) return 'unknown'
          const member = roster.find((row) => row?.name === name)
          if (member === undefined) return roster.length === 0 ? 'missing' : 'missing'
          return typeof member.status === 'string' ? member.status : 'unknown'
        }

        const nativeActive = Array.isArray(questions?.active) ? questions.active : EMPTY_DECISIONS
        const compatActive = Array.isArray(panelQuestions?.active) ? panelQuestions.active : EMPTY_DECISIONS
        const active = [
          ...nativeActive,
          ...compatActive
            .filter((row) => !nativeActive.some((native) => native.callId === row.callId))
            .map((row) => ({ ...row, panelCompat: true })),
        ]
        const activeKey = active.map((row) => row.callId).join('|')
        React.useEffect(() => {
          if (activeKey === '') return
          const live = new Set(activeKey.split('|'))
          setDrafts((current) => {
            const stale = Object.keys(current).filter((callId) => !live.has(callId))
            if (stale.length === 0) return current
            const next = { ...current }
            for (const callId of stale) delete next[callId]
            return next
          })
          setFeedback((current) => {
            const stale = Object.keys(current).filter((callId) => !live.has(callId))
            if (stale.length === 0) return current
            const next = { ...current }
            for (const callId of stale) delete next[callId]
            return next
          })
        }, [activeKey])

        const notice = (callId, kind, text) => setFeedback((current) => ({ ...current, [callId]: { kind, text } }))
        const draftOf = (row) => drafts[row.callId] ?? emptyQuestionDraft(row.questions)
        const patchDraft = (callId, questionsOfRow, mutate) => setDrafts((current) => {
          const base = current[callId] ?? emptyQuestionDraft(questionsOfRow)
          return { ...current, [callId]: mutate({ ...base, answers: { ...base.answers } }) }
        })

        const chooseOption = (row, question, label) => patchDraft(row.callId, row.questions, (draft) => {
          const entry = draft.answers[question.id] ?? { selected: [], custom: '', mode: '' }
          if (question.multiSelect === true) {
            const selected = entry.mode === 'skip' ? [] : [...entry.selected]
            const index = selected.indexOf(label)
            if (index >= 0) selected.splice(index, 1)
            else selected.push(label)
            draft.answers[question.id] = { ...entry, selected, mode: '' }
          } else {
            draft.answers[question.id] = { ...entry, selected: [label], mode: '', customOpen: false }
          }
          draft.reviewing = false
          return draft
        })

        const markSkip = (row, question) => patchDraft(row.callId, row.questions, (draft) => {
          const entry = draft.answers[question.id] ?? { selected: [], custom: '', mode: '' }
          draft.answers[question.id] = { ...entry, selected: [], mode: entry.mode === 'skip' ? '' : 'skip', customOpen: false }
          draft.reviewing = false
          return draft
        })

        const review = (row) => patchDraft(row.callId, row.questions, (draft) => {
          draft.reviewing = true
          return draft
        })
        const edit = (row) => patchDraft(row.callId, row.questions, (draft) => {
          draft.reviewing = false
          return draft
        })

        const reveal = (row) => {
          const panels = clientService(ctx, 'userQuestionPanels')
          if (typeof panels?.reveal !== 'function') return false
          try {
            return panels.reveal(sessionId, row.callId) === true
          } catch {
            return false
          }
        }

        const submit = async (row) => {
          if (busy !== '') return
          const draft = draftOf(row)
          const answers = completeBatch(row.questions, draft)
          if (answers === undefined) {
            notice(row.callId, 'error', t('leadDecisionIncomplete'))
            return
          }
          setBusy(row.callId)
          try {
            if (row.state === 'open') {
              const carrier = pending
              const matches = carrier !== undefined && carrier !== null
                && carrier.kind === 'question'
                && carrier.callId === row.callId
                && carrier.sessionId === sessionId
              const snapshot = matches ? carrier.snapshot() : undefined
              if (matches !== true || snapshot === undefined || snapshot.closed === true || snapshot.channel !== 'waterfall') {
                if (reveal(row)) notice(row.callId, 'notice', t('leadDecisionNeedsReveal'))
                else notice(row.callId, 'error', t('leadDecisionRevealBlocked'))
                return
              }
              await carrier.answer({ answers })
              notice(row.callId, 'notice', t('leadDecisionSent'))
            } else {
              if (canAnswerLate === false) {
                notice(row.callId, 'error', t('leadDecisionPermission'))
                return
              }
              if (row.panelCompat === true) {
                if (typeof fetch !== 'function') {
                  notice(row.callId, 'error', t('leadDecisionUnavailable'))
                  return
                }
                const response = await fetch('/agent-team-roles/answer-panel-question', {
                  method: 'POST',
                  headers: { 'content-type': 'application/json' },
                  body: JSON.stringify({ rootId: sessionId, callId: row.callId, answers }),
                })
                const data = await response.json().catch(() => undefined)
                if (response.ok !== true || data?.ok !== true) {
                  throw new Error(data?.error ?? t('leadDecisionStale'))
                }
                notice(row.callId, 'notice', t('leadDecisionQueued'))
              } else {
                if (typeof lateAnswer?.answer !== 'function') {
                  notice(row.callId, 'error', t('leadDecisionUnavailable'))
                  return
                }
                const response = await lateAnswer.answer(sessionId, row.callId, { answers })
                if (response?.ok !== true) throw new Error(response?.error?.message ?? t('leadDecisionError'))
                if (response.value === false) {
                  notice(row.callId, 'error', t('leadDecisionStale'))
                  return
                }
                notice(row.callId, 'notice', queuedReply(inbox, row.callId) ? t('leadDecisionQueued') : t('leadDecisionSent'))
              }
            }
            setDrafts((current) => ({ ...current, [row.callId]: emptyQuestionDraft(row.questions) }))
          } catch (error) {
            notice(row.callId, 'error', `${t('leadDecisionError')} ${error instanceof Error ? error.message : String(error)}`)
          } finally {
            setBusy('')
          }
        }

        if (preset !== undefined && preset !== 'team-lead') {
          return h('div', { className: 'atr-lp' }, [h('p', { key: 'only', className: 'atr-lp__empty' }, t('leadStatusOnlyLead')), h('style', { key: 'style' }, LEAD_PANEL_CSS)])
        }

        const metaTime = status === null || status === undefined || typeof status.updatedAt !== 'number'
          ? ''
          : new Date(status.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        const isCurrent = status !== null && status !== undefined && status.currentTurn > 0 && status.updatedTurn === status.currentTurn
        const userTurnGap = status !== null && status !== undefined
          && Number.isSafeInteger(status.currentUserTurn) && Number.isSafeInteger(status.updatedUserTurn)
        const staleTurns = status === null || status === undefined
          ? 0
          : userTurnGap
            ? Math.max(0, status.currentUserTurn - status.updatedUserTurn)
            : Math.max(0, (status.currentTurn ?? 0) - (status.updatedTurn ?? 0))
        const runningNow = running === true || status?.running === true
        const statusLabel = status === null || status === undefined
          ? (runningNow ? t('leadStatusWorkingFirst') : t('leadStatusFirst'))
          : isCurrent
            ? t('leadStatusCurrent')
            : `${t('leadStatusPrevious').replace('{turn}', String(status.updatedTurn))}${staleTurns > 0 ? ` · ${t('leadStatusStale').replace('{count}', String(staleTurns))}` : ''}`
        const goalText = status?.goal ?? sessionGoal?.objective ?? ''
        const waitingFirst = status === null || status === undefined
        const tone = runningNow
          ? (isCurrent ? 'live' : 'stale')
          : isCurrent ? 'done' : staleTurns > 0 ? 'stale' : 'idle'
        const staleNote = staleTurns === 0
          ? null
          : h('p', { key: 'stale', className: 'atr-lp__hint atr-lp__hint--stale' }, runningNow
            ? t('leadStatusStaleWorking')
            : t('leadStatusStaleIdle').replace('{turn}', String(status.updatedTurn)))
        const statusCard = h('section', { key: 'status', className: 'atr-lp__status' }, [
          h('div', { key: 'meta', className: 'atr-lp__meta' }, [
            h('span', { key: 'dot', className: `atr-lp__dot atr-lp__dot--${tone}`, 'aria-hidden': true }),
            h('span', { key: 'label' }, statusLabel),
            metaTime === '' ? null : h('span', { key: 'time' }, `· ${metaTime}`),
          ]),
          h('h2', {
            key: 'goal',
            className: goalText === '' ? 'atr-lp__goal atr-lp__goal--empty' : 'atr-lp__goal',
          }, goalText === '' ? t('leadStatusNoGoal') : goalText),
          waitingFirst && goalText === '' ? h('p', { key: 'hint', className: 'atr-lp__hint' }, t('leadStatusEmptyHint')) : null,
          staleNote,
          status?.summary ? h('div', { key: 'summary', className: 'atr-lp__block' }, [
            h('span', { key: 'eyebrow', className: 'atr-lp__eyebrow' }, t('leadStatusUpdate')),
            h('p', { key: 'text', className: 'atr-lp__body' }, status.summary),
          ]) : null,
          status?.next ? h('div', { key: 'next', className: 'atr-lp__block' }, [
            h('span', { key: 'eyebrow', className: 'atr-lp__eyebrow' }, t('leadStatusNext')),
            h('p', { key: 'text', className: 'atr-lp__body' }, status.next),
          ]) : null,
        ])

        const decisionCards = active.map((row) => {
          const draft = draftOf(row)
          const feedbackForRow = feedback[row.callId]
          const late = row.state === 'continued'
          const rows = row.questions.map((question) => {
            const entry = draft.answers[question.id] ?? { selected: [], custom: '', mode: '', customOpen: false }
            const options = Array.isArray(question.options) ? question.options : []
            const chosen = entry.mode === 'skip'
              ? t('leadDecisionSkipped')
              : entry.mode === 'custom'
                ? (entry.custom === '' ? t('leadDecisionCustom') : entry.custom)
                : entry.selected.join('、')
            const stateText = entry.mode === 'skip'
              ? t('leadDecisionSkippedState')
              : entry.mode === 'custom'
                ? (entry.custom.trim() === '' ? t('leadDecisionCustomEditing') : `${t('leadDecisionChosenPrefix')}${entry.custom.trim()}`)
                : entry.selected.length === 0 ? '' : `${t('leadDecisionChosenPrefix')}${entry.selected.join('、')}`
            if (draft.reviewing) {
              return h('div', { key: question.id, className: 'atr-lp-review__row' }, [
                h('span', { key: 'q', className: 'atr-lp-review__q' }, question.question),
                h('span', { key: 'a', className: 'atr-lp-review__a' }, chosen === '' ? t('leadDecisionChoose') : chosen),
              ])
            }
            return h('div', { key: question.id, className: 'atr-lp-q' }, [
              h('p', { key: 'text', className: 'atr-lp-q__text' }, question.question),
              question.multiSelect === true
                ? h('span', { key: 'multi', className: 'atr-lp-q__hint' }, t('leadDecisionMulti'))
                : null,
              stateText === ''
                ? null
                : h('p', { key: 'state', className: 'atr-lp-q__state' }, stateText),
              options.length === 0 ? null : h('div', { key: 'opts', className: 'atr-lp-opts' }, options.map((option) => {
                const selected = entry.mode !== 'custom' && entry.selected.includes(option.label)
                const tradeoff = splitTradeoff(option.description)
                return h('button', {
                  key: option.label,
                  type: 'button',
                  role: question.multiSelect === true ? 'checkbox' : 'radio',
                  'aria-checked': selected,
                  onClick: () => chooseOption(row, question, option.label),
                  className: `atr-lp-opt${question.multiSelect === true ? ' atr-lp-opt--multi' : ''}`,
                }, [
                  h('span', { key: 'mark', className: 'atr-lp-opt__mark', 'aria-hidden': true }),
                  h('span', { key: 'body', className: 'atr-lp-opt__body' }, [
                    h('span', { key: 'label', className: 'atr-lp-opt__label' }, option.label),
                    tradeoff.pro === '' ? null : h('span', { key: 'pro', className: 'atr-lp-trade' }, [
                      h('span', { key: 'k', className: 'atr-lp-trade__key atr-lp-trade__key--pro' }, t('leadDecisionPro')),
                      h('span', { key: 'v' }, tradeoff.pro),
                    ]),
                    tradeoff.con === '' ? null : h('span', { key: 'con', className: 'atr-lp-trade' }, [
                      h('span', { key: 'k', className: 'atr-lp-trade__key atr-lp-trade__key--con' }, t('leadDecisionCon')),
                      h('span', { key: 'v' }, tradeoff.con),
                    ]),
                    tradeoff.rest === '' ? null : h('span', { key: 'rest', className: 'atr-lp-note' }, tradeoff.rest),
                  ]),
                ])
              })),
              entry.mode === 'custom'
                ? h('textarea', {
                  key: 'custom-text',
                  value: entry.custom,
                  placeholder: t('leadDecisionCustomText'),
                  'aria-label': t('leadDecisionCustomText'),
                  autoFocus: true,
                  onChange: (event) => patchDraft(row.callId, row.questions, (next) => {
                    const current = next.answers[question.id] ?? entry
                    next.answers[question.id] = { ...current, custom: event.target.value }
                    return next
                  }),
                  className: 'atr-lp-field',
                  rows: 2,
                })
                : null,
              h('div', { key: 'custom', className: 'atr-lp-actions' }, [
                h('button', {
                  key: 'custom-toggle',
                  type: 'button',
                  onClick: () => patchDraft(row.callId, row.questions, (next) => {
                    const current = next.answers[question.id] ?? entry
                    next.answers[question.id] = {
                      ...current,
                      mode: current.mode === 'custom' ? '' : 'custom',
                      customOpen: current.mode !== 'custom',
                      selected: current.mode === 'custom' ? current.selected : [],
                    }
                    next.reviewing = false
                    return next
                  }),
                  className: `atr-lp-btn${entry.mode === 'custom' ? ' atr-lp-btn--on' : ''}`,
                  'aria-pressed': entry.mode === 'custom',
                }, t('leadDecisionCustom')),
                h('button', {
                  key: 'skip',
                  type: 'button',
                  onClick: () => markSkip(row, question),
                  className: `atr-lp-btn${entry.mode === 'skip' ? ' atr-lp-btn--on' : ''}`,
                  'aria-pressed': entry.mode === 'skip',
                }, entry.mode === 'skip' ? t('leadDecisionSkippedState') : t('leadDecisionSkip')),
              ]),
            ])
          })
          const ready = completeBatch(row.questions, draft) !== undefined
          return h('article', { key: row.callId, className: 'atr-lp-card' }, [
            h('div', { key: 'head', className: 'atr-lp-card__head' }, [
              h('span', { key: 'dot', className: `atr-lp__dot atr-lp__dot--${late ? 'idle' : 'live'}`, 'aria-hidden': true }),
              h('span', { key: 'state' }, late ? t('leadDecisionAsyncHead') : t('leadDecisionOpen')),
            ]),
            late && !draft.reviewing ? h('p', { key: 'async', className: 'atr-lp-note' }, t('leadDecisionAsyncHint')) : null,
            draft.reviewing
              ? h('div', { key: 'review', className: 'atr-lp-review' }, rows)
              : rows,
            feedbackForRow === undefined ? null : h('p', {
              key: 'feedback',
              className: `atr-lp-feedback${feedbackForRow.kind === 'error' ? ' atr-lp-feedback--error' : ''}`,
            }, feedbackForRow.text),
            h('div', { key: 'actions', className: 'atr-lp-actions' }, draft.reviewing
              ? [
                h('button', {
                  key: 'edit',
                  type: 'button',
                  onClick: () => edit(row),
                  className: 'atr-lp-btn',
                }, t('leadDecisionEdit')),
                h('button', {
                  key: 'confirm',
                  type: 'button',
                  disabled: busy !== '' || !ready,
                  onClick: () => { void submit(row) },
                  className: 'atr-lp-btn atr-lp-btn--primary atr-lp-actions__end',
                }, busy === row.callId ? t('leadDecisionSending') : (late ? t('leadDecisionConfirmLate') : t('leadDecisionConfirm'))),
              ]
              : h('button', {
                key: 'review',
                type: 'button',
                disabled: !ready,
                onClick: () => review(row),
                className: 'atr-lp-btn atr-lp-actions__end',
              }, t('leadDecisionReview'))),
          ])
        })

        const waitingOn = Array.isArray(status?.waitingOn)
          ? status.waitingOn.filter((line) => typeof line === 'string' && line.trim() !== '')
          : []
        const agentTone = (state) => (state === 'running' ? 'live' : state === 'unknown' ? 'idle' : 'stale')
        const agentText = (state) => (state === 'running'
          ? t('leadAgentRunning')
          : state === 'unknown'
            ? t('leadAgentUnknown')
            : state === 'missing' ? t('leadAgentMissing') : t('leadAgentStopped'))

        const reportsByRole = new Map()
        for (const report of Array.isArray(rosterProjectionValue?.reports) ? rosterProjectionValue.reports : []) {
          if (report === null || typeof report !== 'object' || typeof report.roleId !== 'string') continue
          const prior = reportsByRole.get(report.roleId)
          if (prior === undefined || (report.at ?? 0) >= (prior.at ?? 0)) reportsByRole.set(report.roleId, report)
        }
        const latestReportOf = (roleId) => reportsByRole.get(roleId)

        // The projection only wins when it actually carries roles; an empty one
        // (registered but no roster record written yet) must not blank the panel.
        const liveRosterRows = Array.isArray(roster)
          ? roster.filter((row) => row !== null && typeof row === 'object' && typeof row.name === 'string' && row.name !== '')
          : []
        const rosterRows = projectionRows !== null && projectionRows.length > 0
          ? projectionRows
          : liveRosterRows
        const rosterRunning = rosterRows.filter((row) => row.status === 'running').length
        const teamRowText = (state) => (state === 'running'
          ? t('leadAgentRunning')
          : state === 'unknown' ? t('leadAgentUnknown') : t('leadAgentIdle'))
        const teamStateOf = (row) => (row.status === 'running'
          ? 'running'
          : typeof row.status === 'string' ? 'idle' : 'unknown')
        const teamPillOf = (row) => {
          const latest = latestReportOf(typeof row.roleId === 'string' && row.roleId !== '' ? row.roleId : row.name)
          if (latest === undefined) return { text: teamRowText(teamStateOf(row)), tone: 'plain' }
          if (latest.status === 'blocked') return { text: t('leadTeamBlocked'), tone: 'blocked' }
          if (latest.status === 'done') return { text: t('leadTeamDone'), tone: 'done' }
          if (latest.status === 'in_progress') return { text: t('leadTeamWorking'), tone: 'plain' }
          return { text: t('leadTeamIdle'), tone: 'plain' }
        }
        const isAwaited = (row) => waitingAgents.includes(row.name)
          || waitingAgents.includes(typeof row.roleId === 'string' && row.roleId !== '' ? row.roleId : row.name)

        // One line per member: dot, name, state pill, and the report count when
        // there is one. Detail opens under the line instead of occupying the panel.
        const teamListRows = rosterRows.map((row) => {
          const roleId = typeof row.roleId === 'string' && row.roleId !== '' ? row.roleId : row.name
          const state = teamStateOf(row)
          const pill = teamPillOf(row)
          const latest = latestReportOf(roleId)
          const open = openMember === row.name
          const accent = typeof row.color === 'string' && row.color !== '' ? row.color : ''
          return h('div', { key: row.name, className: 'atr-tm-item', 'data-state': state, 'data-open': open ? '1' : '0' }, [
            h('button', {
              key: 'row',
              type: 'button',
              className: 'atr-tm-row',
              'aria-expanded': open ? 'true' : 'false',
              onClick: () => setOpenMember(open ? '' : row.name),
            }, [
              h('span', {
                key: 'dot',
                className: `atr-tm-dot atr-tm-dot--${state}`,
                'aria-hidden': true,
                ...(accent === '' ? {} : { style: { background: accent } }),
              }),
              h('span', { key: 'name', className: 'atr-tm-name' }, row.name),
              isAwaited(row) ? h('span', { key: 'wait', className: 'atr-tm-wait' }, t('leadTeamWaiting')) : null,
              h('span', { key: 'pill', className: `atr-tm-pill atr-tm-pill--${pill.tone}` }, pill.text),
            ]),
            open ? h('div', { key: 'detail', className: 'atr-tm-detail' }, [
              h('p', {
                key: 'summary',
                className: latest === undefined || latest.summary === ''
                  ? 'atr-tm-detail__empty' : 'atr-tm-detail__text',
              }, latest === undefined || latest.summary === '' ? t('leadTeamNoReport') : latest.summary),
              latest?.blockers ? h('p', { key: 'blockers', className: 'atr-tm-detail__blocked' }, `⛔ ${latest.blockers}`) : null,
              latest?.evidence ? h('p', { key: 'evidence', className: 'atr-tm-detail__meta' }, `${t('leadTeamEvidence')}：${latest.evidence}`) : null,
              latest?.next ? h('p', { key: 'next', className: 'atr-tm-detail__meta' }, `→ ${latest.next}`) : null,
            ]) : null,
          ])
        })

        // Reporting-line graph: lead on top, then one row per depth. Edges come
        // from reportsTo, so the drawing follows the organisation, not the order.
        const graphNodes = (() => {
          const byId = new Map()
          for (const row of rosterRows) {
            const id = typeof row.roleId === 'string' && row.roleId !== '' ? row.roleId : row.name
            byId.set(id, row)
          }
          const parentOf = (id) => {
            const role = Array.isArray(rosterProjectionValue?.roles)
              ? rosterProjectionValue.roles.find((entry) => entry?.id === id)
              : undefined
            const parent = typeof role?.reportsTo === 'string' && role.reportsTo !== '' ? role.reportsTo : 'lead'
            return parent === id || !byId.has(parent) ? 'lead' : parent
          }
          const depthOf = (id) => {
            let depth = 0
            let cursor = id
            const seen = new Set([id])
            while (depth < 6) {
              const parent = parentOf(cursor)
              if (parent === 'lead') break
              if (seen.has(parent)) break
              seen.add(parent)
              cursor = parent
              depth += 1
            }
            return depth
          }
          const rows = []
          for (const [id, row] of byId) rows.push({ id, row, depth: depthOf(id) })
          rows.sort((left, right) => left.depth - right.depth || left.id.localeCompare(right.id))
          const widths = []
          for (const entry of rows) widths[entry.depth] = (widths[entry.depth] ?? 0) + 1
          const placed = []
          const cursorOf = new Map()
          for (const entry of rows) {
            const total = widths[entry.depth] ?? 1
            const index = cursorOf.get(entry.depth) ?? 0
            cursorOf.set(entry.depth, index + 1)
            const x = ((index + 1) / (total + 1)) * 100
            const y = 18 + entry.depth * 52
            placed.push({ ...entry, x, y })
          }
          const maxDepth = placed.reduce((max, entry) => Math.max(max, entry.depth), 0)
          return { placed, height: 40 + maxDepth * 52 }
        })()

        const teamGraph = rosterRows.length === 0 ? null : h('div', { key: 'graph', className: 'atr-tm-graph' }, [
          h('svg', {
            key: 'svg',
            viewBox: `0 0 100 ${graphNodes.height}`,
            preserveAspectRatio: 'none',
            className: 'atr-tm-svg',
            role: 'img',
            'aria-label': t('leadTeamGraphView'),
          }, [
            h('text', { key: 'lead', x: 50, y: 10, className: 'atr-tm-svg-lead', 'text-anchor': 'middle' }, 'Lead'),
            ...graphNodes.placed.map((entry) => {
              const parent = graphNodes.placed.find((candidate) => candidate.id === (() => {
                const role = Array.isArray(rosterProjectionValue?.roles)
                  ? rosterProjectionValue.roles.find((row) => row?.id === entry.id)
                  : undefined
                const reportsTo = typeof role?.reportsTo === 'string' && role.reportsTo !== '' ? role.reportsTo : 'lead'
                return reportsTo === entry.id ? 'lead' : reportsTo
              })())
              const x1 = parent === undefined ? 50 : parent.x
              const y1 = parent === undefined ? 14 : parent.y + 6
              return h('line', {
                key: `edge:${entry.id}`,
                x1, y1, x2: entry.x, y2: entry.y - 6,
                className: 'atr-tm-edge',
                'vector-effect': 'non-scaling-stroke',
              })
            }),
            ...graphNodes.placed.map((entry) => {
              const state = teamStateOf(entry.row)
              const pill = teamPillOf(entry.row)
              return h('g', {
                key: `node:${entry.id}`,
                className: `atr-tm-node atr-tm-node--${state} atr-tm-node--${pill.tone}`,
                onClick: () => setOpenMember(openMember === entry.row.name ? '' : entry.row.name),
                style: { cursor: 'pointer' },
              }, [
                h('circle', { key: 'c', cx: entry.x, cy: entry.y, r: 6, className: 'atr-tm-circle' }),
                h('text', { key: 't', x: entry.x, y: entry.y + 15, className: 'atr-tm-svg-label', 'text-anchor': 'middle' }, entry.row.name),
              ])
            }),
          ]),
        ])

        const teamSection = rosterRows.length === 0 ? null : h('section', { key: 'team', className: 'atr-lp__section' }, [
          h('div', { key: 'title', className: 'atr-lp__sectionhead' }, [
            h('span', { key: 'label', className: 'atr-lp__eyebrow' }, t('leadTeamTitle')),
            h('span', { key: 'count', className: 'atr-lp__count' }, `${rosterRunning}/${rosterRows.length}`),
            h('span', { key: 'switch', className: 'atr-tm-switch' }, [
              h('button', {
                key: 'list',
                type: 'button',
                className: teamView === 'list' ? 'atr-tm-switch__btn is-on' : 'atr-tm-switch__btn',
                'aria-pressed': teamView === 'list' ? 'true' : 'false',
                onClick: () => setTeamView('list'),
              }, t('leadTeamListView')),
              h('button', {
                key: 'graph',
                type: 'button',
                className: teamView === 'graph' ? 'atr-tm-switch__btn is-on' : 'atr-tm-switch__btn',
                'aria-pressed': teamView === 'graph' ? 'true' : 'false',
                onClick: () => setTeamView('graph'),
              }, t('leadTeamGraphView')),
            ]),
          ]),
          teamView === 'graph' ? teamGraph : h('div', { key: 'rows', className: 'atr-tm-list' }, teamListRows),
        ])

        return h('div', { className: 'atr-lp' }, [
          h('style', { key: 'style' }, LEAD_PANEL_CSS),
          h('style', { key: 'memberStyle' }, LEAD_MEMBER_CSS),
          statusCard,
          teamSection,
          h('hr', { key: 'rule', className: 'atr-lp__rule' }),
          h('section', { key: 'needs', className: 'atr-lp__section' }, [
            h('div', { key: 'title', className: 'atr-lp__sectionhead' }, [
              h('span', { key: 'label', className: 'atr-lp__eyebrow' }, t('leadNeedsTitle')),
              active.length === 0 ? null : h('span', { key: 'count', className: 'atr-lp__count' }, String(active.length)),
            ]),
            active.length === 0
              ? h('p', { key: 'empty', className: 'atr-lp__empty' }, t('leadNeedsEmpty'))
              : decisionCards,
            questions?.timed === false && compatActive.length === 0
              ? h('p', { key: 'legacy', className: 'atr-lp-note' }, t('leadDecisionLegacy'))
              : null,
          ]),
          waitingAgents.length === 0 ? null : h('section', { key: 'agents', className: 'atr-lp__section' }, [
            h('div', { key: 'title', className: 'atr-lp__sectionhead' }, [
              h('span', { key: 'label', className: 'atr-lp__eyebrow' }, t('leadAgentsTitle')),
              h('span', { key: 'hint', className: 'atr-lp__count' }, t('leadAgentsHint')),
            ]),
            h('div', { key: 'rows', className: 'atr-lp__deps' }, waitingAgents.map((name) => {
              const state = agentStatusOf(name)
              return h('p', { key: name, className: 'atr-lp-agent' }, [
                h('span', { key: 'dot', className: `atr-lp__dot atr-lp__dot--${agentTone(state)}`, 'aria-hidden': true }),
                h('span', { key: 'text' }, `${name} · ${agentText(state)}`),
              ])
            })),
          ]),
          waitingOn.length === 0 ? null : h('section', { key: 'waiting', className: 'atr-lp__section' }, [
            h('div', { key: 'title', className: 'atr-lp__sectionhead' }, [
              h('span', { key: 'label', className: 'atr-lp__eyebrow' }, t('leadWaitingTitle')),
              h('span', { key: 'hint', className: 'atr-lp__count' }, t('leadWaitingHint')),
            ]),
            h('div', { key: 'deps', className: 'atr-lp__deps' }, waitingOn.map((line, index) =>
              h('p', { key: `${index}:${line}`, className: 'atr-lp-dep' }, line))),
          ]),
        ])
      }
    }

    /** Lead-only launcher beside the Team control; the tab lives in the right sidebar. */
    function createLeadStatusLauncher(ctx, t) {
      return function LeadStatusLauncher({ sessionId }) {
        const sidebar = clientService(ctx, 'sidebarRight')
        if (typeof sidebar?.openTab !== 'function') return null
        const open = () => {
          const mounted = typeof sidebar.mounted?.getSnapshot === 'function' ? sidebar.mounted.getSnapshot() : undefined
          if (mounted !== undefined && mounted !== null && mounted !== sessionId) return
          try {
            sidebar.openTab(LEAD_TAB_KIND)
          } catch {
            // A collapsing column refuses the open; the next click retries.
          }
        }
        return h('button', {
          type: 'button',
          title: t('leadStatusTab'),
          'aria-label': t('leadStatusTab'),
          onClick: open,
          style: {
            display: 'inline-flex', gap: 5, alignItems: 'center',
            border: '1px solid var(--dsw-alias-border-l1)',
            background: 'transparent',
            color: 'var(--dsw-alias-label-secondary)',
            borderRadius: 8, padding: '4px 8px', font: 'inherit', fontSize: 12, cursor: 'pointer',
          },
        }, [h(LeadStatusIcon, { key: 'icon', size: 15 }), t('leadStatusTab')])
      }
    }

    function LeadStatusIcon({ size = 16, color = 'currentColor' }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: color,
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      }, [
        h('rect', { key: 'a', x: 5, y: 4, width: 14, height: 17, rx: 2.2 }),
        h('path', { key: 'b', d: 'M9 4V3.4A1.4 1.4 0 0 1 10.4 2h3.2A1.4 1.4 0 0 1 15 3.4V4' }),
        h('path', { key: 'c', d: 'M8.6 11.2l1.7 1.7 3.1-3.4' }),
        h('path', { key: 'd', d: 'M8.6 16.4h6.8' }),
      ])
    }

    /** Guide cards draw a colored glyph; the launcher keeps the inherited text tone. */
    function LeadStatusGuideIcon(props) {
      return h(LeadStatusIcon, { ...props, color: '#8b5cf6' })
    }

    /** Register the tab type and body; profiles without the right sidebar keep the rest working. */
    function installLeadStatus(ctx, t) {
      // Late answers live on a Remote that the plugin does not inject globally:
      // requiring it at activation would fail profiles without the question UI,
      // so bridge it lazily and let the panel report "not ready" meanwhile.
      const lateAnswer = { answer: undefined }
      if (typeof ctx.inject === 'function') {
        ctx.effect(() => {
          let fiber
          try {
            fiber = ctx.inject(['remote.userQuestions'], (remoteScope) => {
              lateAnswer.answer = (sessionId, callId, payload) => remoteScope.remote.userQuestions.answer(sessionId, callId, payload)
            })
          } catch {
            lateAnswer.answer = undefined
          }
          return () => {
            lateAnswer.answer = undefined
            try {
              void fiber?.dispose?.()
            } catch {
              // The plugin scope is unwinding.
            }
          }
        }, 'agent-team-roles:lead-late-answers')
      }
      const setup = (slots, tabs) => {
        try {
          if (tabs === undefined || typeof tabs.register !== 'function') {
            return undefined
          }
          const disposeTab = tabs.register({
            id: LEAD_TAB_ID,
            kind: LEAD_TAB_KIND,
            title: () => t('leadStatusTab'),
            guide: [{
              id: 'lead-status',
              order: 20,
              title: () => t('leadStatusTab'),
              description: () => t('leadStatusGuide'),
              icon: LeadStatusGuideIcon,
            }],
          })
          let disposeBody
          try {
            disposeBody = slots.inject('sidebar.right.pane.tab', () => slots.register({
              name: 'sidebar.right.pane.tab',
              key: LEAD_TAB_ID,
              locale: NS,
            }, createLeadStatusBody(ctx, t, lateAnswer)))
          } catch (error) {
          }
          return () => {
            try {
              disposeBody?.()
            } catch {
              // The sidebar seat may already be gone.
            }
            try {
              disposeTab()
            } catch {
              // The tab type may already be gone.
            }
          }
        } catch (error) {
          return undefined
        }
      }
      const directSlots = clientService(ctx, 'slots')
      const directTabs = clientService(ctx, 'sidebarRightTabs')
      if (directSlots !== undefined && directTabs !== undefined) {
        const dispose = setup(directSlots, directTabs)
        if (dispose !== undefined) {
          ctx.effect(() => dispose, 'agent-team-roles:lead-status-tab')
          return
        }
      }
      if (typeof ctx.inject !== 'function') {
        return
      }
      ctx.effect(() => {
        let dispose
        const fiber = ctx.inject(['slots', 'sidebarRightTabs'], (scope) => {
          dispose = setup(scope.slots, scope.sidebarRightTabs)
        })
        return () => {
          try {
            dispose?.()
          } catch {
            // The tab type may already be gone.
          }
          try {
            void fiber?.dispose?.()
          } catch {
            // The plugin scope is unwinding.
          }
        }
      }, 'agent-team-roles:lead-status-tab')
    }

    function TeamRolesIcon({ size = 18 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      }, [
        h('circle', { key: 'a', cx: 9, cy: 8, r: 3 }),
        h('path', { key: 'b', d: 'M3.5 19c0-2.8 2.5-4.5 5.5-4.5s5.5 1.7 5.5 4.5' }),
        h('circle', { key: 'c', cx: 17, cy: 9, r: 2.2 }),
        h('path', { key: 'd', d: 'M14.6 14.8c2.8-.5 5.9 1 5.9 4.2' }),
      ])
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.settings', 'remote.commands', 'sessions', 'contextMenus'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        const SettingsPage = createSection(ctx, t)
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'agent-team-roles:locale')
        // Session copy + Markdown export, merged from the two local bundles that
        // used to sit beside this plugin.
        ctx.effect(() => {
          if (typeof ctx.contextMenus?.register !== 'function') return undefined
          const duplicateSession = async (sessionId) => {
            const response = await fetch('api/session.duplicate', {
              method: 'POST',
              credentials: 'same-origin',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ sessionId, titleSuffix: t('copySessionSuffix') }),
            })
            if (!response.ok) throw new Error(`session copy failed: HTTP ${response.status}`)
            const value = await response.json()
            const copiedId = value?.sessionId
            if (typeof copiedId !== 'string' || copiedId === '') throw new Error('session copy returned no id')
            ctx.contextMenus.notify(t('copySessionDone'), true)
            try {
              await ctx.get('sessions')?.refresh?.()
            } catch {
              // The copy exists even when the list cannot refresh.
            }
            try {
              ctx.get('uiWorkspace')?.openSession(copiedId)
            } catch {
              // Navigation is best-effort.
            }
          }
          const copyTreeMarkdown = async (sessionId) => {
            const listResponse = await fetch(`api/session.subagent-list?sessionId=${encodeURIComponent(sessionId)}`, { credentials: 'same-origin' })
            if (!listResponse.ok) throw new Error(`subagent listing failed: HTTP ${listResponse.status}`)
            const list = await listResponse.json()
            const entries = Array.isArray(list?.entries) ? list.entries : []
            const ids = [sessionId, ...entries.map((entry) => entry.id).filter((id) => typeof id === 'string')]
            const parts = []
            for (const id of ids) {
              const markdown = await fetch(`api/session.markdown?sessionId=${encodeURIComponent(id)}`, { credentials: 'same-origin' })
              if (!markdown.ok) continue
              const body = await markdown.text()
              if (typeof body === 'string' && body.trim() !== '') parts.push(body)
            }
            if (parts.length === 0) throw new Error('no transcript was produced')
            const blob = parts.join('\n\n---\n\n')
            try {
              await navigator.clipboard.writeText(blob)
              ctx.contextMenus.notify(t('copyTreeMarkdown'), true)
            } catch {
              // Clipboard denial leaves the assembled text unused.
              throw new Error('clipboard is unavailable')
            }
          }
          return ctx.contextMenus.register({
            id: 'agent-team-roles.session-copy',
            target: 'session',
            order: 350,
            observe: () => [ctx.locale],
            resolve: ({ sessionId }) => [
              {
                id: 'duplicate',
                label: t('copySession'),
                failureLabel: t('copySessionFailed'),
                run: () => duplicateSession(sessionId),
              },
              {
                id: 'markdown',
                label: t('copyTreeMarkdown'),
                failureLabel: t('copySessionFailed'),
                run: () => copyTreeMarkdown(sessionId),
              },
            ],
          })
        }, 'agent-team-roles:session-copy-menu')
        ctx.effect(() => ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: NS,
          order: 26,
          label: () => t('nav'),
          locale: NS,
        }, SettingsPage)), 'agent-team-roles:settings-page')
        ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: NS,
        }, () => h('div', { style: { height: '100%', overflowY: 'auto' } }, [
          h(SettingsPage, {}),
        ]))), 'agent-team-roles:main-panel')
        ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: NS,
          order: 25,
          label: () => t('nav'),
        }, TeamRolesIcon)), 'agent-team-roles:sidebar-entry')
        ctx.effect(() => ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: 'agent-team-roles-team',
          order: 15,
          label: () => t('teamPanel'),
          locale: NS,
        }, createTeamPanel(ctx, t))), 'agent-team-roles:team-control')
        installLeadStatus(ctx, t)
      },
    }
  },
})
