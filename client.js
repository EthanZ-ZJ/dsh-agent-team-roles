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
      subtitle: '配置团队角色、长期规则和 Lead 的工作方式。',
      settingsScope: '全局设置', settingsDraft: '未保存', settingsRoles: '角色列表', settingsReadOnly: '当前环境只允许查看设置。',
      settingsSearch: '搜索名称或 ID', settingsNoMatch: '没有匹配的角色',
      settingsRouting: '模型与推理', settingsTools: '工具与技能', settingsWorkflow: '任务分派与执行',
      settingsRouter: '任务路由', settingsAccess: '工具与执行环境',
      settingsTemplateDraft: '模板仍在编辑。请在「模型链模板」中保存或取消。',
      settingsGateDraft: '闸门仍在编辑。请先保存或取消这条闸门，再保存引擎设置。',
      settingsRuleDraft: '规则尚未添加。请先点击「添加规则」，再保存本页。',
      settingsDiscard: '放弃本页全部修改', settingsDelete: '确认删除角色', settingsDeleteHint: '保存本页后删除角色，关联的规则和闸门需要单独检查。',
      settingsTemplateSaved: '模型链模板已保存', settingsRetry: '重新加载',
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
      generalLocked: 'general 是内置角色，不能修改 ID 或删除。',
      roleId: '角色 ID',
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
      leadNeedsEmpty: '暂无需要你处理的事项',
      leadWaitingTitle: '团队在等',
      leadWaitingHint: '外部依赖，不需要你操作',
      teamStatusCheck: '自动核对等待中的成员',
      leadRecoveryHours: 'Lead 断网恢复时限（小时）',
      recoveryRange: '请输入 0 到 72 的整数。',
      recoveryHint: '0–72 小时，0 仅关闭 Lead 自动恢复，不影响供应商重试。网络、超时或服务端错误重试耗尽后自动开启新一轮，重启后仍有效，会消耗模型额度。',
      recoveryCount: 'Lead 网络恢复 · {code} · 已尝试 {count} 次',
      recoveryWaiting: '下次尝试：{time}。停止全部会停止全队并取消恢复。',
      recoveryPending: '已到重试时间，等待会话空闲且无其他待处理请求。',
      recoveryUncertain: '无法确认恢复请求是否已送达，不再重复提交。请核对进度后手动继续。',
      recoverySent: '已提交恢复请求，等待本轮结果。',
      recoveryExpired: '恢复时限内不再重试。检查任务后可手动发送“继续”。',
      stopAll: '停止全部', stopOne: '停止', stopping: '正在停止…', stopScope: '当前团队 · 含 Leader',
      stopHint: '停止当前团队的 Leader 和所有成员，暂停自动唤醒', stopOneHint: '停止此成员并通知 Leader',
      stopRequested: '已发送停止请求', stopFailed: '未能确认停止', stopPaused: '已暂停自动唤醒。给 Leader 发送新指令可继续。', stopHeld: '手动停止',
      chatQuestionNudge: '把聊天中的疑问句重新发成提问卡片',
      projectTasks: '项目任务',
      projectBoardError: '无法读取项目清单或任务记录',
      task_assigned: '待接单', task_running: '已接单', task_done: '已报告完成',
      task_blocked: '受阻', task_failed: '失败', task_cancelled: '已取消', task_stale: '契约已变化',
      leadAgentsTitle: '团队内等待',
      leadAgentsHint: '实时核对',
      leadAgentRunning: '进行中',
      leadAgentStopped: '已空闲 · 等待可能失效',
      leadAgentMissing: '未找到成员',
      leadAgentUnknown: '状态未知',
      leadAgentIdle: '待命',
      leadRosterUnavailable: '团队状态暂时无法刷新，正在重试。',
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
      teamTitle: '团队管理', teamMembers: '成员', teamClose: '关闭',
      teamProjects: '项目', teamAll: '全部', teamMore: '更多操作', teamBack: '返回成员',
      teamSettings: '插件设置', teamApplyHint: '将最新角色配置应用到本会话的成员，包括待命成员。可能更新模型和私有技能，保留手动模型选择。',
      teamApplyConfirm: '确认应用', teamNoChanges: '未更新', teamUnavailable: '成员信息暂不可用，刷新后重试。',
      teamDetails: '成员详情', teamID: '成员标识', teamReports: '汇报对象', teamScope: '所属项目',
      teamShared: '团队共享', teamDependencies: '依赖', teamProvider: '模型来源', teamRoutes: '备用模型数',
      teamNext: '下次激活生效', teamChoose: '请选择项目', teamTask: '初始任务（选填）',
      teamReuse: '复用成员', teamCreate: '创建成员', teamConfirm: '确认添加', teamSend: '确认派发',
      teamGateWarning: '停用后，本会话将不再拦截以下操作。请先核对影响范围。',
      teamGateConfirm: '确认停用', teamGateHistory: '本会话近期变更', teamGatePolicy: '多端模式下，生产制品校验与审批由发布服务独立执行。',
      gatesModel: '工序闸门',
      gatesTitle: '闸门（本群）',
      teamGatesHint: '启停只影响当前会话，重启后恢复全局默认。',
      teamGateDetails: '拦截范围与通过条件',
      gatesEmpty: '本群没有配置闸门。',
      gatesEnable: '启用',
      gatesDisable: '停用',
      gatesLoadFailed: '加载失败：',
      gatesToggleFailed: '操作失败：',
      gateStateOn: '已启用',
      gateStateOffSession: '本会话已停用',
      gateStateOffGlobal: '全局已停用',
      gateStateOnSession: '本会话已启用',
      gateStateNa: '当前不适用',

      membersLead: 'Lead',
      membersEmpty: '暂无成员。',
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
      ruleHint: '保存后，生效的规则会加入对应角色的提示词。候选规则需要进一步确认。这里不显示临时会话规则。',
      history: '历史记忆',
      noHistory: '该角色还没有历史记忆。',
      historyHint: '包含生效、候选和已退役的规则。退役只停止进入提示词，记录会保留在这里。',
      pullMembers: '添加成员',
      pullHint: '同项目同角色的成员会优先复用。任务留空时仅建立连接，已有成员不会收到新任务。',
      pullTaskPlaceholder: '留空时不派发任务',
      pulling: '处理中…',
      pullFailed: '添加失败：',
      pullSuccess: '成员已就绪',
      pullNoRoles: '没有可用角色。',
      close: '关闭',
    }

    const en = {
      nav: 'Agent team roles',
      leadRole: 'Lead (team lead)',
      title: 'Agent team roles',
      subtitle: 'Configure team roles, long-term rules and how the Lead coordinates work.',
      settingsScope: 'Global settings', settingsDraft: 'Unsaved', settingsRoles: 'Role list', settingsReadOnly: 'Settings are read-only in this environment.',
      settingsSearch: 'Search name or ID', settingsNoMatch: 'No matching roles',
      settingsRouting: 'Models and reasoning', settingsTools: 'Tools and skills', settingsWorkflow: 'Task dispatch and execution',
      settingsRouter: 'Task routing', settingsAccess: 'Tools and execution environment',
      settingsTemplateDraft: 'Save or cancel your draft in Model chain templates first.',
      settingsGateDraft: 'Save or cancel the open gate before saving engine settings.',
      settingsRuleDraft: 'Add the new rule before saving this page.',
      settingsDiscard: 'Discard all page edits', settingsDelete: 'Confirm role deletion', settingsDeleteHint: 'Saving this page removes the role. Check related rules and gates separately.',
      settingsTemplateSaved: 'Model chain templates saved', settingsRetry: 'Retry',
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
      teamStatusCheck: 'Verify waiting teammates automatically',
      leadRecoveryHours: 'Lead network recovery window (hours)',
      recoveryRange: 'Enter a whole number from 0 to 72.',
      recoveryHint: '0–72 hours. 0 disables Lead recovery, not provider retries. After network, timeout or server retries run out, new turns use model quota, even after restart.',
      recoveryCount: 'Lead network recovery · {code} · Attempts: {count}',
      recoveryWaiting: 'Next attempt: {time}. Stop all stops the entire team and cancels recovery.',
      recoveryPending: 'Retry due. Waiting for an idle session with no other requests queued.',
      recoveryUncertain: 'Delivery uncertain. No automatic resend. Check progress before continuing manually.',
      recoverySent: 'Recovery requested. Waiting for the turn result.',
      recoveryExpired: 'No more retries in this window. Check progress and send “continue” to resume.',
      stopAll: 'Stop all', stopOne: 'Stop', stopping: 'Stopping…', stopScope: 'Current team · including Lead',
      stopHint: 'Stop the Lead and all teammates and pause automatic wake-ups', stopOneHint: 'Stop this member and notify the Lead',
      stopRequested: 'Stop requested', stopFailed: 'Could not confirm stop', stopPaused: 'Automatic wake-ups paused. Send the Lead a new instruction to continue.', stopHeld: 'Manually stopped',
      chatQuestionNudge: 'Re-ask apparent chat questions through the panel',
      projectTasks: 'Project tasks',
      projectBoardError: 'Cannot read product manifest or tasks',
      task_assigned: 'Awaiting acknowledgement', task_running: 'Accepted', task_done: 'Reported done',
      task_blocked: 'Blocked', task_failed: 'Failed', task_cancelled: 'Cancelled', task_stale: 'Contract changed',
      leadAgentsTitle: 'Waiting on teammates',
      leadAgentsHint: 'live check',
      leadAgentRunning: 'running',
      leadAgentStopped: 'idle · wait may be stale',
      leadAgentMissing: 'member not found',
      leadAgentUnknown: 'status unknown',
      leadAgentIdle: 'idle',
      leadRosterUnavailable: 'Team status unavailable. Retrying…',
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
      teamTitle: 'Team management', teamMembers: 'Members', teamClose: 'Close',
      teamProjects: 'Projects', teamAll: 'All', teamMore: 'More actions', teamBack: 'Back to members',
      teamSettings: 'Plugin settings', teamApplyHint: 'Apply current role settings to active and idle members in this session. This can update models and private skills. Manual model choices are preserved.',
      teamApplyConfirm: 'Confirm changes', teamNoChanges: 'Unchanged', teamUnavailable: 'Member data unavailable. Refresh to retry.',
      teamDetails: 'Member details', teamID: 'Member ID', teamReports: 'Reports to', teamScope: 'Project',
      teamShared: 'Shared', teamDependencies: 'Depends on', teamProvider: 'Model source', teamRoutes: 'Fallback models',
      teamNext: 'Applies on next activation', teamChoose: 'Choose a project', teamTask: 'Initial task (optional)',
      teamReuse: 'Reuse member', teamCreate: 'Create member', teamConfirm: 'Confirm addition', teamSend: 'Assign task',
      teamGateWarning: 'Disabling this gate removes the following check in this session. Review its scope first.',
      teamGateConfirm: 'Confirm disable', teamGateHistory: 'Recent changes in this session', teamGatePolicy: 'In multi-project mode, production checks and approval are independent of these gates.',
      gatesModel: 'Gates',
      gatesTitle: 'Gates (this Team)',
      teamGatesHint: 'Toggling affects this session only. Global defaults return after restart.',
      teamGateDetails: 'Blocked actions and requirements',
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
      pullMembers: 'Add member',
      pullHint: 'Reuse a matching role in the same project. Leave the task blank to connect without assigning work.',
      pullTaskPlaceholder: 'Leave blank to connect without a task',
      pulling: 'Working…',
      pullFailed: 'Could not add member: ',
      pullSuccess: 'Member ready',
      pullNoRoles: 'No roles available.',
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

    const SETTINGS_CSS = `
.atr-cfg {
  --cfg-base:var(--dsw-alias-bg-base,Canvas);
  --cfg-paper:var(--dsw-alias-bg-layer-1,var(--cfg-base));
  --cfg-soft:var(--dsw-alias-bg-layer-2,#8693a318);
  --cfg-border:var(--dsw-alias-border-l1,#8997ac38);
  --cfg-muted:var(--dsw-alias-label-secondary,#66758a);
  --cfg-focus:var(--dsw-alias-brand-primary,#356bd6);
  --cfg-selected:color-mix(in srgb,var(--cfg-focus) 8%,var(--cfg-paper));
  --cfg-danger:var(--dsw-alias-state-error-primary,#c34646);
  container:settings-pane / inline-size; color:var(--dsw-alias-label-primary,inherit);
  margin:auto; padding:18px 20px 32px; box-sizing:border-box; max-width:1200px; min-width:0;
  width:100%; font:inherit; font-size:13px; line-height:1.55; overflow-wrap:anywhere;
}
.atr-cfg * { box-sizing:border-box; }
.atr-cfg fieldset { margin:0; padding:0; border:0; min-width:0; }
.atr-cfg :where(input,textarea,select,button,label,div,section) { min-width:0; max-width:100%; }
.atr-cfg :where(button,summary) { cursor:pointer; }
.atr-cfg button:not(:disabled):hover { filter:brightness(.96); box-shadow:0 0 0 1px var(--cfg-border); }
.atr-cfg :is(select,textarea,input:not([type=checkbox])) { font:inherit; font-size:13px; line-height:1.5; }
.atr-cfg :is(button,input,select,textarea,summary):focus-visible { outline:2px solid var(--cfg-focus) !important; outline-offset:1px; }
.atr-cfg :is(button,input,select,textarea):disabled { opacity:.58; cursor:default; }
.atr-cfg :is(button,summary,input,select,textarea) { scroll-margin-top:110px; }
.atr-cfg :is(h2,h3,p) { margin:0; }
.atr-cfg .atr-cfg-head, .atr-cfg .atr-cfg-actions, .atr-cfg .atr-cfg-title, .atr-cfg .atr-cfg-tabs,
.atr-cfg .atr-cfg-nav, .atr-cfg .atr-cfg-role, .atr-cfg .atr-cfg-line { display:flex; gap:8px; align-items:center; }
.atr-cfg-head { justify-content:space-between; margin-bottom:12px; }
.atr-cfg-title { flex-wrap:wrap; }
.atr-cfg-title h2 { font-size:19px; font-weight:650; line-height:1.4; }
.atr-cfg-head p, .atr-cfg-muted { color:var(--cfg-muted); font-size:12px; }
.atr-cfg-head p { margin-top:4px; }
.atr-cfg-badge { display:inline-flex; align-items:center; gap:5px; border-radius:6px; padding:2px 7px; color:var(--cfg-muted); background:var(--cfg-soft); font-size:11px; }
.atr-cfg .atr-cfg-sticky { position:sticky; top:0; z-index:5; background:var(--cfg-base); margin-bottom:15px; }
.atr-cfg-nav { justify-content:space-between; flex-wrap:wrap; padding:8px 0 12px; border-bottom:1px solid var(--cfg-border); }
.atr-cfg-tabs { border-radius:10px; padding:3px; background:var(--cfg-soft); }
.atr-cfg .atr-cfg-tabs { gap:3px; }
.atr-cfg .atr-cfg-btn, .atr-cfg .atr-cfg-role {
  display:flex; justify-content:center; align-items:center; gap:6px; font:inherit; line-height:18px; font-size:13px;
  padding:7px 11px; border:1px solid var(--cfg-border); border-radius:8px; color:inherit; background:var(--cfg-paper);
}
.atr-cfg .atr-cfg-btn svg { flex:none; }
.atr-cfg .atr-cfg-icon { padding:7px; color:var(--cfg-muted); }
.atr-cfg .atr-cfg-primary { background:var(--cfg-focus); border-color:transparent; color:var(--dsw-alias-bg-base,white); font-weight:600; }
.atr-cfg-tabs .atr-cfg-btn { border:none; color:var(--cfg-muted); padding:6px 12px; background:transparent; }
.atr-cfg-tabs .atr-cfg-btn[aria-pressed=true] { color:inherit; font-weight:600; background:var(--cfg-paper); box-shadow:0 1px 3px #0001,0 0 0 1px var(--cfg-border); }
.atr-cfg-actions { margin-left:auto; flex-wrap:wrap; }
.atr-cfg-draft { font-size:12px; color:var(--dsw-alias-state-warn-primary,#ae681a); }
.atr-cfg-feedback { padding:8px 2px; font-size:12px; max-height:22vh; overflow:auto; }
.atr-cfg-error { color:var(--cfg-danger); }
.atr-cfg-success { color:var(--dsw-alias-state-success-primary,#148862); }
.atr-cfg-alert { margin-top:6px; padding:10px 12px; border-radius:10px; background:var(--cfg-soft); }
.atr-cfg .atr-cfg-line { flex-wrap:wrap; }
.atr-cfg-roles { display:grid; gap:16px; grid-template-columns:clamp(202px,23%,262px) minmax(0,1fr); align-items:start; }
.atr-cfg-side { position:sticky; top:70px; padding:10px; display:grid; gap:10px; grid-template-columns:minmax(0,1fr);
  border-radius:12px; border:1px solid var(--cfg-border); background:var(--cfg-paper); }
.atr-cfg-side .atr-cfg-line { justify-content:space-between; padding:1px 4px; }
.atr-cfg-list { display:grid; gap:3px; grid-template-columns:minmax(0,1fr); overflow:auto; scrollbar-width:thin; max-height:clamp(130px, calc(100vh - 320px), 600px); }
.atr-cfg .atr-cfg-role { width:100%; text-align:left; justify-content:flex-start; gap:9px; padding:8px; border-color:transparent; background:transparent; }
.atr-cfg .atr-cfg-role:hover { background:var(--cfg-soft); }
.atr-cfg .atr-cfg-role[aria-pressed=true] { background:var(--cfg-selected); border-color:color-mix(in srgb,var(--cfg-focus) 24%,transparent); }
.atr-cfg .atr-tm-icon { flex:none; display:grid; place-items:center; width:30px; height:30px; border-radius:8px; background:color-mix(in srgb,var(--role-color) 11%,transparent); color:color-mix(in srgb,var(--role-color) 80%,currentColor); }
.atr-cfg-role-copy { min-width:0; flex:1; display:grid; gap:1px; }
.atr-cfg-role-copy > * { text-overflow:ellipsis; white-space:nowrap; overflow:hidden; }
.atr-cfg-role-copy strong { font-weight:550; }
.atr-cfg .atr-cfg-side .atr-cfg-compact { display:none; }
.atr-cfg-content { display:grid; gap:12px; grid-template-columns:minmax(0,1fr); }
.atr-cfg-template { border:1px solid var(--cfg-border); border-radius:10px; background:var(--cfg-paper); }
.atr-cfg-template summary { padding:10px 13px; font-size:13px; font-weight:550; }
.atr-cfg-template summary span { margin-left:6px; }
.atr-cfg-group { font-size:14px; font-weight:600; padding-top:14px; border-top:1px solid var(--cfg-border); margin-top:4px; }
.atr-cfg .atr-cfg-group:first-child { padding-top:0; border:0; }
.atr-cfg .atr-cfg-toggle { display:flex; align-items:center; gap:7px; font-size:12px; }
.atr-cfg .atr-cfg-toggle input { flex:none; accent-color:var(--cfg-focus); }
.atr-cfg-compact { flex:1; min-width:0; }
@container settings-pane (max-width:800px) {
  .atr-cfg-roles { grid-template-columns:minmax(0,1fr); gap:10px; }
  .atr-cfg-side { display:flex; position:static; align-items:center; padding:0; border:none; gap:8px; }
  .atr-cfg-side .atr-cfg-wide { display:none; }
  .atr-cfg .atr-cfg-side .atr-cfg-compact { display:block; }
  .atr-cfg .atr-cfg-tabs .atr-cfg-btn { padding-inline:8px; }
}
@container settings-pane (max-width:640px) {
  .atr-cfg-tabs { width:100%; }
  .atr-cfg .atr-cfg-tabs .atr-cfg-btn { flex:1 0 auto; font-size:12px; padding-inline:4px; }
  .atr-cfg-actions { width:100%; justify-content:flex-end; }
  .atr-cfg-actions .atr-cfg-draft { margin-right:auto; }
  .atr-cfg-nav { padding:5px 0 8px; }
  .atr-cfg .atr-cfg-grid { grid-template-columns:minmax(0,1fr) !important; }
  .atr-cfg .atr-cfg-grid > * { grid-column:1 / -1 !important; }
  .atr-cfg .atr-cfg-sticky { margin-bottom:10px; }
}
@container settings-pane (max-width:430px) {
  .atr-cfg-tabs svg { display:none; }
  .atr-cfg-title h2 { font-size:17px; }
  .atr-cfg .atr-cfg-actions { gap:5px; }
}
`

    const settingsGroup = (key, title) => h('h3', { key, className: 'atr-cfg-group' }, title)
    const settingsIcons = {
      roles: 'M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M17 4a3 3 0 0 1 0 6m1 4q4 1 3 6',
      rules: 'M9 5h12M9 12h12M9 19h12M2 5l1 1 3-3M2 12l1 1 3-3M2 19l1 1 3-3',
      engine: 'M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9M6 4h4v4H6zM14 10h4v4h-4zM8 16h4v4H8z',
      log: 'M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2',
      refresh: 'M20 11a8 8 0 1 0-2 6M20 4v7h-7',
      save: 'M4 4h13l3 3v13H4zM8 4v6h8V4M8 20v-6h8v6',
      close: 'M6 6l12 12M18 6 6 18',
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
        const [selectedRole, setSelectedRole] = React.useState(null)
        const [dirty, setDirty] = React.useState(false)
        const [draftHint, setDraftHint] = React.useState('')
        const [ready, setReady] = React.useState(false)
        const [writable, setWritable] = React.useState(false)
        const changed = dirty || !!draftHint
        const gatesBaselineRef = React.useRef('[]')
        const [engine, setEngine] = React.useState({
          leadPlaybook: '',
          leadWorkflowMode: 'dispatch-first',
          leadSelfWorkBudget: 3,
          leadPreDispatchBudget: 1,
          teamStatusCheck: true,
          leadRecoveryHours: 12,
          chatQuestionNudge: false,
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
        React.useEffect(() => { dirtyRef.current = changed }, [changed])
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
            teamStatusCheck: view.value?.teamStatusCheck !== false,
            leadRecoveryHours: view.value?.leadRecoveryHours ?? 12,
            chatQuestionNudge: view.value?.chatQuestionNudge === true,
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
            nextRoles.some(role => role.id === current) ? current : (nextRoles.find(role => role.id !== 'general')?.id ?? nextRoles[0]?.id ?? ''))
          gatesBaselineRef.current = JSON.stringify(Array.isArray(view.value?.gates) ? view.value.gates : [])
          setRevision(view.revision)
          setDirty(false)
          setDraftHint('')
          setReady(true)
        }, [])

        const load = React.useCallback(async () => {
          setLoading(true)
          setError('')
          setNotice('')
          try {
            const stateView = await readSettingsState(ctx)
            setWritable(stateView.writable)
            applyView(stateView.view)
            return true
          } catch (caught) {
            setError(caught.message === 'settings-remote-unavailable'
              ? t('settingsUnavailable')
              : `${t('loadFailed')}${caught.message}`)
            return false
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
            setWritable(stateView.writable)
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
          markDirty()
          setRoles((current) => current.map((role) =>
            role.id === selectedRole ? { ...role, ...patch } : role,
          ))
        }

        const renameSelected = (id) => {
          if (id !== selectedRole && roles.some(role => role.id === id)) {
            setError(t('idTaken'))
            return
          }
          setError('')
          markDirty()
          const previous = selectedRole
          setRoles((current) => current.map((role) =>
            role.id === previous ? { ...role, id } : role,
          ))
          setSelectedRole(id)
        }

        const addRole = () => {
          markDirty()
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
          markDirty()
          setRoles((current) => current.filter((role) => role.id !== selectedRole))
          setSelectedRole(roles.find(role => role.id !== 'general' && role.id !== selectedRole)?.id ?? roles.find(role => role.id === 'general')?.id ?? '')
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
            setNotice(t('settingsTemplateSaved'))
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
          if (!/^\d+$/.test(engine.leadRecoveryHours) || Number(engine.leadRecoveryHours) > 72) return setError(t('recoveryRange'))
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
            { field: 'teamStatusCheck', value: engine.teamStatusCheck !== false },
            { field: 'leadRecoveryHours', value: Number(engine.leadRecoveryHours) },
            { field: 'chatQuestionNudge', value: engine.chatQuestionNudge === true },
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

        const markDirty = () => {
          setDirty(true)
          setNotice(current => current === t('settingsUpdated') ? current : '')
        }

        const editEngine = (patch) => {
          markDirty()
          // The engine editor API takes a patch object; anything else is ignored.
          if (patch !== null && typeof patch === 'object') {
            setEngine((current) => ({ ...current, ...patch }))
          }
        }

        const save = tab === 'roles' ? saveRoles : tab === 'rules' ? saveRules : saveEngine
        const locked = busy || loading
        const reload = async () => {
          if (!await load()) return false
          setLogVersion(current => current + 1)
          return true
        }
        const navigate = action => {
          if (locked || leaving) return
          if (changed) setLeaving({ action, refresh: action === reload })
          else action()
        }
        const continueAfter = async discard => {
          if (locked || !leaving) return
          const result = discard ? await reload() : await save()
          if (!result) return
          setLeaving(null)
          if (!discard || !leaving.refresh) await leaving.action()
        }
        React.useEffect(() => {
          if (typeof window === 'undefined' || !window.addEventListener) return
          const warn = event => { event.preventDefault(); event.returnValue = '' }
          const escape = event => {
            if (event.key !== 'Escape' || (!close && !leaving)) return
            event.preventDefault()
            event.stopImmediatePropagation()
            if (locked) return
            if (leaving) setLeaving(null)
            else navigate(close)
          }
          if (changed) window.addEventListener('beforeunload', warn)
          window.addEventListener('keydown', escape, true)
          return () => {
            if (changed) window.removeEventListener('beforeunload', warn)
            window.removeEventListener('keydown', escape, true)
          }
        }, [changed, close, locked, leaving])
        const actionButton = (id, text, onClick, primary = false, disabled = false) => h('button', {
          key: id, type: 'button', className: 'atr-cfg-btn' + (primary ? ' atr-cfg-primary' : ''),
          disabled: locked || disabled, onClick,
        }, settingsIcons[id] ? [leadIcon(settingsIcons[id], 15), t(text)] : t(text))
        return h('div', { className: 'atr-cfg', 'aria-busy': locked }, [
          h('style', { key: 'style' }, SETTINGS_CSS),
          h('header', { key: 'head', className: 'atr-cfg-head' }, [
            h('div', { key: 'identity' }, [
              h('div', { key: 'title', className: 'atr-cfg-title' }, [
                h('h2', { key: 'name' }, t('title')),
                h('span', { key: 'scope', className: 'atr-cfg-badge' }, t('settingsScope')),
              ]),
              h('p', { key: 'sub' }, t('subtitle')),
            ]),
          ]),
          h('div', { key: 'sticky', className: 'atr-cfg-sticky' }, [
            h('div', { key: 'nav', className: 'atr-cfg-nav' }, [
              h('div', { key: 'tabs', className: 'atr-cfg-tabs', role: 'group', 'aria-label': t('title') },
                TABS.map(entry => h('button', {
                  key: entry.id, type: 'button', className: 'atr-cfg-btn', disabled: locked || !ready || !!leaving,
                  'aria-pressed': tab === entry.id,
                  onClick: () => {
                    if (entry.id !== tab) navigate(() => { setTab(entry.id); setError(''); setNotice('') })
                  },
                }, [leadIcon(settingsIcons[entry.id], 15), t(entry.label)]))),
              h('div', { key: 'actions', className: 'atr-cfg-actions' }, [
                changed && h('span', { key: 'draft', className: 'atr-cfg-draft', role: 'status' }, t('settingsDraft')),
                actionButton('refresh', ready ? 'refresh' : 'settingsRetry', () => navigate(reload), false, !!leaving),
                ready && writable && tab !== 'log' && actionButton('save', busy ? 'saving' : 'save', save, true, !dirty || !!draftHint || !!leaving),
                close && h('button', {
                  key: 'close', type: 'button', className: 'atr-cfg-btn atr-cfg-icon',
                  'aria-label': t('closeSettings'), title: t('closeSettings'), disabled: locked || !!leaving, onClick: () => navigate(close),
                }, leadIcon(settingsIcons.close, 17)),
              ]),
            ]),
            leaving && h('div', { key: 'unsaved', role: 'alertdialog', 'aria-label': t('unsaved'), className: 'atr-cfg-alert atr-cfg-line' }, [
              h('strong', { key: 'message' }, t('unsaved')),
              writable && !draftHint && actionButton('continue', 'saveAndLeave', () => continueAfter(false), true),
              actionButton('discard', draftHint ? 'settingsDiscard' : 'discardAndLeave', () => continueAfter(true)),
              actionButton('cancel', 'keepEditing', () => setLeaving(null), !!draftHint),
            ]),
            draftHint && h('div', { key: 'hint', className: 'atr-cfg-feedback atr-cfg-muted' }, t(draftHint)),
            ready && !writable && h('div', { key: 'readonly', className: 'atr-cfg-feedback atr-cfg-muted' }, t('settingsReadOnly')),
            error && h('div', { key: 'error', role: 'alert', className: 'atr-cfg-feedback atr-cfg-error' }, error),
            notice && h('div', { key: 'notice', role: 'status', className: 'atr-cfg-feedback ' + (notice === t('settingsUpdated') ? 'atr-cfg-draft' : 'atr-cfg-success') }, notice),
          ]),
          loading && h('div', { key: 'loading', role: 'status', className: 'atr-cfg-muted' }, t('loading')),
          ready && h('fieldset', { key: 'page-' + logVersion, disabled: locked || !!leaving || (!writable && tab !== 'roles'), style: { display: 'grid', gap: 10 } },
          tab === 'roles'
            ? h(RolesPanel, {
                key: 'roles',
                t,
                roles,
                rules,
                selectedRole,
                selected,
                writable,
                onDraft: setDraftHint,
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
                onRolesChange: (updater) => { markDirty(); setRoles(updater) },
              })
            : tab === 'engine'
              ? h(EnginePanel, {
                  key: 'engine',
                  t,
                  engine,
                  setEngine: editEngine,
                  onDraft: setDraftHint,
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
                  setRules: (updater) => { markDirty(); setRules(updater) },
                  onDraft: setDraftHint,
                  onSave: saveRules,
                  onRefresh: load,
                })),
        ])
      }
    }

    function EnginePanel({
      t, engine, setEngine, busy, onSave, onRefresh, onDraft,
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
        h('div', { key: 'row', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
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
        settingsGroup('workflow-group', t('settingsWorkflow')),
        h('div', { key: 'lead-workflow', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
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
          h('label', { key: 'recovery', style: label }, [
            h('span', { key: 'l' }, t('leadRecoveryHours')),
            h('input', { key: 'i', type: 'number', min: 0, max: 72, step: 1, style: input,
              value: engine.leadRecoveryHours, 'aria-label': t('leadRecoveryHours'),
              onChange: event => edit({ leadRecoveryHours: event.target.value }) }),
          ]),
          h('span', { key: 'recovery-help', style: { ...small, gridColumn: '1 / -1' } }, t('recoveryHint')),
          ...['teamStatusCheck', 'chatQuestionNudge'].map(field => h('label', { key: field, className: 'atr-cfg-toggle' }, [
            h('input', {
              key: 'check', type: 'checkbox', checked: engine[field], 'aria-label': t(field),
              onChange: event => edit({ [field]: event.target.checked }),
            }),
            t(field),
          ])),
          h('span', { key: 'hint', style: { ...small, gridColumn: '1 / -1' } }, t('leadWorkflowHint')),
        ]),
        settingsGroup('router-group', t('settingsRouter')),
        h('div', { key: 'router', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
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
        settingsGroup('access-group', t('settingsAccess')),
        h('div', { key: 'lead-tools', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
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
        h('div', { key: 'backends', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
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
          onDraft,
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
      t, gates, disabled, onChange, onDraft,
    }) {
      const [editing, setEditing] = React.useState(null)
      const editGate = gate => {
        setEditing(gate)
        onDraft?.(gate ? 'settingsGateDraft' : '')
      }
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
        editGate(null)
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
          onCancel: () => editGate(null),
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
              onClick: () => editGate('new'),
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
                onEdit: () => editGate(gate),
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
        h('div', { key: 'grid1', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,2fr)', gap: 12 } }, [
          field('id', t('gateFormId'), 'review-before-commit', form.id, (v) => set({ id: v })),
          field('desc', t('gateFormDesc'), '', form.description, (v) => set({ description: v })),
        ]),
        h('div', { key: 'deny-title', style: row }, gateChip(t('gateDeny'), 'deny')),
        h('div', { key: 'grid2', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1.4fr)', gap: 12 } }, [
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
          ? h('div', { key: 'event-fields', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
              field('event', t('gateFormEvent'), 'review-approved', form.event, (v) => set({ event: v })),
              field('byRoles', t('gateFormByRoles'), 'cr', form.byRoles, (v) => set({ byRoles: v })),
            ])
          : h('div', { key: 'cs-fields', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1.4fr)', gap: 12 } }, [
              field('csRole', t('gateFormCsRole'), 'tse', form.csRole, (v) => set({ csRole: v })),
              field('csTool', t('gateFormCsTool'), 'pwsh', form.csTool, (v) => set({ csTool: v })),
              field('csPattern', t('gateFormCsPattern'), '\\b(pnpm|npm)\\s+test\\b', form.csPattern, (v) => set({ csPattern: v })),
            ]),
        h('div', { key: 'grid3', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
          field('freshFor', t('gateFormFreshFor'), '14400', String(form.freshFor), (v) => set({ freshFor: v }), h('span', { key: 'h', style: small }, t('gateFreshHint'))),
        ]),
        h('div', { key: 'inv-title', style: row }, gateChip(t('gateInvalidateOn'), 'deny')),
        h('div', { key: 'grid4', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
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
    function ModelChainTemplatesPanel({ t, roles, templates, catalogPairs, effortLevels, busy, onChange, onRolesChange, onDraft }) {
      const [mode, setMode] = React.useState('view')
      const changeMode = next => {
        setMode(next)
        onDraft?.(next === 'edit' ? 'settingsTemplateDraft' : '')
      }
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
        changeMode('edit')
        clearMessages()
      }

      const startEdit = () => {
        if (selected === null) return
        setDraft(templateDraftOf(selected))
        setEditingName(selected.name)
        setDeleteConfirm(false)
        changeMode('edit')
        clearMessages()
      }

      const cancelEdit = () => {
        setDraft(emptyTemplateDraft())
        setEditingName('')
        setDeleteConfirm(false)
        changeMode('view')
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
        changeMode('view')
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
        changeMode('view')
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
          className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr) auto', gap: 6, alignItems: 'end' },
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
        h('div', { key: 'pick-row', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 8, alignItems: 'end' } }, [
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
              h('div', { key: 'name-row', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto auto', gap: 8, alignItems: 'end' } }, [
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
              h('div', { key: 'primary', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', gap: 10 } }, [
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
            className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 6 },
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

    function RolesPanel({ t, roles, rules, selectedRole, selected, templates, busy, onSelect, onAdd, onRemove, onEdit, onRename, onSave, onRefresh, onTemplatesChange, onRolesChange, onDraft, writable }) {
      const [query, setQuery] = React.useState('')
      const [deleting, setDeleting] = React.useState(null)
      const matches = roles.filter(role => [role.id, role.name].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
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
      const choose = id => { setDeleting(null); onSelect(id) }
      const add = () => { setDeleting(null); setQuery(''); onAdd() }
      return h('div', { className: 'atr-cfg-roles' }, [
        h('aside', { key: 'picker', className: 'atr-cfg-side', 'aria-label': t('settingsRoles') }, [
          h('div', { key: 'head', className: 'atr-cfg-line atr-cfg-wide' }, [
            h('strong', { key: 'label' }, t('settingsRoles')),
            h('span', { key: 'count', className: 'atr-cfg-badge' }, String(roles.length)),
          ]),
          roles.length > 5 && h('input', {
            key: 'search', type: 'search', style: input, className: 'atr-cfg-wide',
            value: query, placeholder: t('settingsSearch'), 'aria-label': t('settingsSearch'),
            onChange: e => setQuery(e.target.value),
          }),
          h('div', { key: 'list', className: 'atr-cfg-list atr-cfg-wide' }, matches.length === 0
            ? h('span', { className: 'atr-cfg-muted' }, t(roles.length ? 'settingsNoMatch' : 'empty'))
            : matches.map((role, index) => {
              const model = role.model?.split('/').pop() || t('modelSourceSession')
              return h('button', { key: role.id || index, className: 'atr-cfg-role', type: 'button',
                title: [role.name, role.id, role.model].filter(Boolean).join(' · '), 'aria-pressed': selectedRole === role.id,
                onClick: () => choose(role.id),
              }, [
                roleIcon(role.id, role.color),
                h('span', { key: 'copy', className: 'atr-cfg-role-copy' }, [
                  h('strong', { key: 'title' }, role.name || role.id),
                  h('span', { key: 'model', className: 'atr-cfg-muted' }, model),
                ]),
                selectedRole === role.id && leadIcon('m5 12 4 4L19 6', 15),
              ])
            })),
          h('select', {
            key: 'compact', style: input, className: 'atr-cfg-compact', 'aria-label': t('settingsRoles'),
            value: selectedRole || '', disabled: !roles.length, onChange: e => choose(e.target.value),
          }, roles.map(role => h('option', { key: role.id, value: role.id }, (role.name || role.id) + ' (' + role.id + ')'))),
          writable && h('button', { key: 'add', type: 'button', className: 'atr-cfg-btn', onClick: add },
            [leadIcon('M5 12h14M12 5v14', 15), t('addRole')]),
        ]),
        h('fieldset', { key: 'body', className: 'atr-cfg-content', disabled: !writable }, [
          h('details', { key: 'chain-templates', className: 'atr-cfg-template' }, [
            h('summary', { key: 'summary' }, [t('modelChainTemplates'),
              h('span', { key: 'count', className: 'atr-cfg-badge' }, String(templates?.length || 0)),
            ]),
            h(ModelChainTemplatesPanel, {
              key: 'templates', t, roles, templates: Array.isArray(templates) ? templates : [],
              catalogPairs, effortLevels, busy, onChange: onTemplatesChange, onRolesChange, onDraft,
            }),
          ]),
        h('div', { key: 'editor', style: { ...panel, ...card } }, selected === undefined
          ? [h('span', { key: 'empty', style: small }, t('empty'))]
          : [
              h('div', { key: 'role-title', className: 'atr-cfg-line' }, [
                roleIcon(selected.id, selected.color),
                h('h3', { key: 'title' }, selected.name || selected.id),
                h('span', { key: 'id', className: 'atr-cfg-badge' }, selected.id),
              ]),
              h('div', { key: 'row1', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12 } }, [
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
              settingsGroup('model-group', t('settingsRouting')),
              h('div', { key: 'route', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 12 } }, [(() => {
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
                        return h('div', { key: index, className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr) auto', gap: 6, alignItems: 'end' } }, [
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
              settingsGroup('tools-group', t('settingsTools')),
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
                    onClick: () => setDeleting(selected.id),
                  }, t('deleteRole')),
                ]),
                deleting === selected.id && h('div', { key: 'confirm', role: 'alert', className: 'atr-cfg-alert atr-cfg-line' }, [
                  h('strong', { key: 'name' }, selected.name + ' · ' + selected.id),
                  t('settingsDeleteHint'),
                  h('button', { key: 'keep', type: 'button', style: button, onClick: () => setDeleting(null) }, t('modelCancel')),
                  h('button', { key: 'confirm', type: 'button', style: { ...button, color: 'var(--cfg-danger)' },
                    onClick: () => { setDeleting(null); setQuery(''); onRemove() } }, t('settingsDelete')),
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
        ]),
      ])
    }

    function RulesPanel({ t, roles, rules, busy, setRules, onSave, onRefresh, onDraft }) {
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
        onDraft?.('')
        if (roleFilter && roleFilter !== draft.roleId) setRoleFilter(draft.roleId)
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
                onChange: (event) => {
                  const roleId = event.target.value
                  setRoleFilter(roleId)
                  if (roleId && !draft.text.trim()) setDraft(current => ({ ...current, roleId }))
                },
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
            onChange: (event) => {
              const text = event.target.value
              setDraft(current => ({ ...current, text }))
              onDraft?.(text.trim() ? 'settingsRuleDraft' : '')
            },
          }),
          h('div', { key: 'controls', className: 'atr-cfg-grid', style: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 120px 120px auto', gap: 8 } }, [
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
            h('button', { key: 'add', type: 'button', style: button, disabled: !draft.text.trim(), onClick: addRule }, t('addRule')),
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

    const TEAM_CSS = `
.atr-team {
  --edge:var(--dsw-alias-border-l1, #8995a32e);
  --soft:var(--dsw-alias-bg-layer-2, #8995a319);
  --paper:var(--dsw-alias-bg-layer-1, Canvas);
  --muted:var(--dsw-alias-label-secondary, #717984);
  --hover:var(--dsw-alias-interactive-bg-hover, #8995a321);
  --danger:var(--dsw-alias-state-error-primary, #c64845);
  --accent:var(--dsw-alias-brand-primary, #326acb);
  position:fixed; z-index:1001; display:flex; flex-direction:column; gap:12px; padding:14px;
  box-sizing:border-box; border-radius:16px; background:var(--dsw-alias-bg-overlay, var(--paper));
  border:1px solid var(--edge); color:var(--dsw-alias-label-primary, inherit);
  box-shadow:0 12px 42px #11182724,0 2px 8px #1118270d; font:inherit; font-size:13px;
  line-height:1.45; overflow:auto; overscroll-behavior:contain; overflow-wrap:anywhere;
  container:team-dialog / inline-size; outline:none; scrollbar-width:thin;
}
.atr-team > * { flex:none; min-width:0; }
.atr-team .atr-bar { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
.atr-team .atr-bar > strong { flex:1; font-size:16px; }
.atr-team .atr-tool, .atr-team .atr-person {
  appearance:none; cursor:pointer; color:inherit; border:0; background:transparent;
  margin:0; font:inherit; display:flex; align-items:center; gap:6px; padding:7px 10px;
  border-radius:8px; justify-content:center; text-align:left; box-sizing:border-box;
}
.atr-team .atr-icon { width:30px; height:30px; padding:0; color:var(--muted); }
.atr-team .atr-tool:hover, .atr-team .atr-person:hover, .atr-team .atr-tool[aria-expanded=true] { background:var(--hover); }
.atr-team button:disabled { cursor:default; opacity:.5; }
.atr-team :is(button,select,input):focus-visible { outline:2px solid var(--accent); outline-offset:-2px; }
.atr-team .atr-tabs { display:flex; gap:3px; border-radius:10px; padding:3px; background:var(--soft); }
.atr-team .atr-tabs .atr-tool { flex:1; padding:5px 3px; color:var(--muted); font-size:12px; }
.atr-team .atr-tabs .atr-tool[aria-pressed=true] { background:var(--paper); box-shadow:0 1px 3px #0001,0 0 0 1px var(--edge); font-weight:600; color:inherit; }
.atr-team .atr-stack { display:flex; flex-direction:column; gap:10px; min-width:0; }
.atr-team .atr-scroll { flex:1 1 auto; min-height:96px; overflow:auto; scrollbar-width:thin; overscroll-behavior:contain; }
.atr-team .atr-list { background:var(--paper); border-radius:11px; border:1px solid var(--edge); }
.atr-team .atr-list > * + * { border-top:1px solid var(--edge); border-top-left-radius:0; border-top-right-radius:0; }
.atr-team .atr-person { width:100%; padding:9px 10px; gap:10px; }
.atr-team .atr-person svg { flex:none; }
.atr-team .atr-person > svg { color:var(--muted); }
.atr-team .atr-person .atr-copy { min-width:0; flex:1; display:grid; gap:2px; }
.atr-team .atr-copy > * { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
.atr-team .atr-copy strong { font-weight:600; }
.atr-team .atr-tm-icon { flex:none; display:grid; place-items:center; width:30px; height:30px; border-radius:9px; background:color-mix(in srgb,var(--role-color) 11%,transparent); color:color-mix(in srgb,var(--role-color) 80%,currentColor); }
.atr-team .atr-sub, .atr-team .atr-chip, .atr-team .atr-state { font-size:12px; color:var(--muted); }
.atr-team .atr-chip { padding:2px 7px; background:var(--soft); border-radius:6px; font-size:11px; max-width:23%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.atr-team .atr-state { display:inline-flex; align-items:center; gap:6px; }
.atr-team .atr-state::before { content:""; width:6px; height:6px; border-radius:50%; background:var(--state,#a5aebb); }
.atr-team .atr-state[data-state=running] { --state:var(--dsw-alias-state-business-primary,#4787df); }
.atr-team .atr-state[data-state=failed] { --state:var(--danger); }
.atr-team .atr-state[data-state=unknown]::before { background:transparent; border:1px solid currentColor; }
.atr-team .atr-filter { display:flex; gap:5px; flex-wrap:wrap; }
.atr-team .atr-filter .atr-tool { padding:4px 9px; font-size:12px; border-radius:7px; color:var(--muted); }
.atr-team .atr-filter .atr-tool[aria-pressed=true] { color:var(--accent); background:color-mix(in srgb,var(--accent) 11%,transparent); }
.atr-team .atr-box { padding:11px; border-radius:10px; background:var(--paper); border:1px solid var(--edge); }
.atr-team .atr-info { display:grid; grid-template-columns:minmax(0,32%) minmax(0,1fr); gap:9px; }
.atr-team .atr-info > span:nth-child(odd) { color:var(--muted); }
.atr-team .atr-main { background:var(--accent); color:var(--dsw-alias-bg-base,white); font-weight:550; }
.atr-team .atr-main:hover { background:var(--accent); filter:brightness(1.08); }
.atr-team .atr-bordered { border:1px solid var(--edge); background:var(--paper); }
.atr-team .atr-danger { color:var(--danger); }
.atr-team .atr-warning { padding:10px; border-radius:8px; background:color-mix(in srgb,var(--danger) 8%,transparent); color:var(--danger); }
.atr-team .atr-tool.atr-add { border:1px dashed var(--dsw-alias-border-l2,var(--edge)); width:100%; font-weight:500; }
@container team-dialog (max-width:350px) {
  .atr-team .atr-person { gap:6px; padding-inline:6px; }
  .atr-team .atr-chip { max-width:18%; padding-inline:4px; }
  .atr-team .atr-bar { gap:4px; }
  .atr-team .atr-bar > strong { font-size:14px; }
}
`

    function createTeamPanel(ctx, t) {
      const Settings = createSection(ctx, t)
      const LeadStatusLauncher = createLeadStatusLauncher(ctx, t)
      const btn = (key, title, onClick, variant = '', props = {}, children = title) =>
        h('button', { key, type: 'button', className: 'atr-tool ' + variant, onClick, ...props }, children)
      const icon = (key, title, path, fn, props) => btn(key, title, fn, 'atr-icon', { title, 'aria-label': title, ...props }, leadIcon(path, 17))
      const sub = (key, text) => h('span', { key, className: 'atr-sub' }, text)
      const box = (key, ...items) => h('div', { key, className: 'atr-stack atr-box' }, items)
      const bar = (key, ...items) => h('div', { key, className: 'atr-bar' }, items)
      const field = (key, text, control) => h('label', { key, style: label }, [text, control])
      const flag = (message, error = false) => !message ? null : h('div', {
        key: error ? 'error' : 'notice', role: error ? 'alert' : 'status', className: error ? 'atr-warning' : 'atr-sub',
      }, message)
      const projectName = (projects, id) => projects.find(p => p.id === id)?.name || id || t('teamShared')
      const roleTitle = member => {
        if (member.lead) return t('membersLead')
        const role = member.roleName || member.roleId || member.name
        if (role.replace(/\//g, '').toLowerCase() === member.name.toLowerCase()) return role
        if (member.project && member.name === member.roleId + '-' + member.project) return role
        return role + ' · ' + member.name
      }
      const source = member => {
        const name = ({ primary: 'modelSourcePrimary', manual: 'modelSourceManual', 'fallback-auto': 'modelSourceFallbackAuto', 'fallback-manual': 'modelSourceFallbackManual' })[member.source]
        return t(name || 'modelSourceSession') + (member.fallbackIndex === undefined ? '' : ' #' + (member.fallbackIndex + 1))
      }
      const modelText = member => [member.provider, member.model].filter(Boolean).join('/') || t('membersNoModel')
      const activity = status => ['running', 'active'].includes(status) ? 'running'
        : ['idle', 'inactive'].includes(status) ? 'idle' : ['failed', 'error'].includes(status) ? 'failed' : 'unknown'
      const state = member => {
        const id = activity(member.status)
        return h('span', { key: 'state', className: 'atr-state', 'data-state': id },
          t(({ running: 'leadAgentRunning', idle: 'leadAgentIdle', unknown: 'leadAgentUnknown', failed: 'task_failed' })[id]))
      }
      function MemberDetails({ member, projects, reportsTo, sessionId, refresh, stale }) {
        const [editing, setEditing] = React.useState(false)
        const [draft, setDraft] = React.useState('')
        const [saving, setSaving] = React.useState(false)
        const [note, setNote] = React.useState('')
        const [error, setError] = React.useState('')
        const routes = member.routes || []
        const routeKey = r => JSON.stringify([r.provider, r.model, r.reasoningEffort || ''])
        const route = routes.find(r => routeKey(r) === draft)
        const save = async clear => {
          if (stale || saving || (!clear && !route)) return
          setSaving(true)
          setNote('')
          setError('')
          try {
            const response = await fetch('/agent-team-roles/member-model', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ rootId: sessionId, member: member.name,
                ...(clear ? { clear: true } : { provider: route.provider, model: route.model, reasoningEffort: route.reasoningEffort || '' }) }),
            })
            const data = await response.json()
            if (!response.ok) throw new Error(data.error || 'HTTP ' + response.status)
            setEditing(false)
            const result = clear ? t('modelCleared') + member.name : t('modelApplied') + ' ' + member.name + ' → ' + modelText(data)
            setNote(result + (data.live === false ? ' · ' + t('teamNext') : ''))
            refresh()
          } catch (e) {
            setError(t('modelApplyFailed') + e.message)
          } finally { setSaving(false) }
        }
        const info = [
          ['teamID', member.name], ['teamScope', projectName(projects, member.project)],
          ...(!member.lead && reportsTo ? [['teamReports', reportsTo]] : []),
          ['model', modelText(member)], ['teamProvider', source(member)],
          ['effort', member.reasoningEffort || t('effortDefault')],
          ...(!member.lead ? [['teamRoutes', String(routes.filter(r => r.kind === 'fallback').length)]] : []),
        ]
        return box('member',
          bar('name', roleIcon(member.roleId || member.name), h('strong', { key: 'title' }, roleTitle(member)), state(member)),
          h('div', { key: 'info', className: 'atr-info' }, info.flatMap(([id, value]) => [
            sub(id, t(id)), h('span', { key: id + '-value' }, value),
          ])),
          member.pending && !stale ? sub('next', t('teamNext')) : null,
          flag(error, true), flag(note),
          member.lead ? null : editing ? h('div', { key: 'edit', className: 'atr-stack' }, [
            field('choice', t('modelPick'), h('select', {
              key: 'select', style: input, 'aria-label': t('modelPick'), value: route ? draft : '',
              disabled: saving, onChange: event => setDraft(event.target.value),
            }, [
              !route && h('option', { key: 'empty', value: '', disabled: true }, t('modelPick')),
              ...routes.map(r => h('option', { key: routeKey(r), value: routeKey(r) },
                (r.kind === 'primary' ? t('modelRoutePrimary') : t('modelRouteFallback') + ' ' + (r.index + 1))
                + ' · ' + modelText(r) + (r.reasoningEffort ? ' · ' + r.reasoningEffort : ''))),
            ])),
            bar('actions', btn('apply', t('modelApply'), () => save(false), 'atr-main', { disabled: stale || saving || !route }),
              btn('cancel', t('modelCancel'), () => setEditing(false), '', { disabled: saving })),
          ]) : bar('actions',
            routes.length ? btn('edit', t('modelSwitch'), () => {
              setDraft(routeKey(routes.find(r => routeKey(r) === routeKey(member)) || routes[0]))
              setEditing(true)
              setNote('')
              setError('')
            }, 'atr-main', { disabled: stale || saving }) : sub('empty', t('modelNoRoutes')),
            btn('clear', t('modelClear'), () => save(true), 'atr-bordered', { disabled: stale || saving || !['manual', 'fallback-manual', 'fallback-auto'].includes(member.source) })),
        )
      }

      function AddMember({ sessionId, team, initialProject, refresh, stale }) {
        const roles = team.roles || []
        const projects = team.projects || []
        const [roleId, selectRole] = React.useState(roles[0]?.id || '')
        const [project, selectProject] = React.useState(initialProject)
        const [task, setTask] = React.useState('')
        const [busy, setBusy] = React.useState(false)
        const [error, setError] = React.useState('')
        const [notice, setNotice] = React.useState('')
        const role = roles.find(r => r.id === roleId)
        const required = projects.length > 0 && ['dev', 'cr', 'tse'].includes(roleId)
        const valid = role && !stale && !team.projectError && (project ? projects.some(p => p.id === project) : !required)
        const match = team.members.find(m => m.roleId === roleId && (m.project || '') === project
          && m.status !== 'failed' && (m.executor || 'native') === 'native')
        const pull = async () => {
          if (busy || !valid) return
          setBusy(true)
          setNotice('')
          setError('')
          const target = roleId + (project ? '@' + project : '')
          try {
            const line = '/team-spawn ' + target + (task.trim() ? ' ' + task.trim() : '')
            const response = await ctx.remote.commands.execute(sessionId, line, [])
            if (!response.ok) throw new Error(response.error.message)
            const result = response.value?.result
            if (!result || result.kind === 'error') throw new Error(result?.text || 'team-spawn unavailable')
            setNotice(t('pullSuccess') + ' · ' + target)
            setTask('')
            refresh()
            try { await ctx.sessions?.refreshProjections(sessionId) } catch { /* projection also updates by push */ }
          } catch (e) { setError(t('pullFailed') + e.message) }
          finally { setBusy(false) }
        }
        return box('add',
          sub('hint', t('pullHint')),
          field('role', t('ruleRole'), h('select', {
            key: 'role', 'aria-label': t('ruleRole'), style: input, value: roleId, disabled: busy,
            onChange: e => { selectRole(e.target.value); setNotice(''); setError('') },
          }, roles.map(r => h('option', { key: r.id, value: r.id }, r.name || r.id)))),
          projects.length === 0 ? null : field('project', t('teamScope'), h('select', {
            key: 'project', 'aria-label': t('teamScope'), style: input, value: project, disabled: busy,
            onChange: e => { selectProject(e.target.value); setNotice(''); setError('') },
          }, [
            h('option', { key: 'none', value: '', disabled: required }, required ? t('teamChoose') : t('teamShared')),
            ...projects.map(p => h('option', { key: p.id, value: p.id }, p.name + ' · ' + p.id)),
          ])),
          field('task', t('teamTask'), h('input', {
            key: 'task', style: input, placeholder: t('pullTaskPlaceholder'), value: task, disabled: busy,
            onChange: e => { setTask(e.target.value); setNotice('') },
          })),
          !roles.length ? sub('empty', t('pullNoRoles')) : !valid ? null : sub('preview', match
            ? t('teamReuse') + ' · ' + match.name : t('teamCreate') + ' · ' + roleId + (project ? '@' + project : '')),
          flag(error, true), flag(notice),
          btn('add', busy ? t('pulling') : task.trim() ? t('teamSend') : t('teamConfirm'), pull, 'atr-main', { disabled: busy || !valid }),
        )
      }

      function GatesPage({ sessionId, refresh }) {
        const [view, setView] = React.useState(null)
        const [error, setError] = React.useState('')
        const [busy, setBusy] = React.useState(false)
        const [confirm, setConfirm] = React.useState('')
        const [version, reload] = React.useState(0)
        React.useEffect(() => {
          let alive = true
          setConfirm('')
          setView(null)
          setError('')
          fetch('/agent-team-roles/gates/' + encodeURIComponent(sessionId))
            .then(res => {
              if (!res.ok) throw new Error('HTTP ' + res.status)
              return res.json()
            })
            .then(data => { if (alive) setView(data) })
            .catch(e => { if (alive) setError(t('gatesLoadFailed') + e.message) })
          return () => { alive = false }
        }, [sessionId, refresh, version])
        const toggle = async (gate, action) => {
          if (busy || !gate.applicable || (action === 'disable' && confirm !== gate.id)) return
          setBusy(true)
          setError('')
          try {
            const response = await ctx.remote.commands.execute(sessionId, '/team-gates ' + action + ' ' + gate.id, [])
            if (!response.ok) throw new Error(response.error.message)
            const result = response.value?.result
            if (!result || result.kind === 'error') throw new Error(result?.text || 'team-gates unavailable')
            reload(n => n + 1)
          } catch (e) { setError(t('gatesToggleFailed') + e.message) }
          finally { setBusy(false); setConfirm('') }
        }
        const states = { 'off-session': 'gateStateOffSession', 'off-global': 'gateStateOffGlobal', 'on-session': 'gateStateOnSession' }
        return h(React.Fragment, null, [
          sub('scope', t('teamGatesHint') + ' ' + t('teamGatePolicy')),
          flag(error, true),
          !view ? (!error && sub('loading', t('loading'))) : !view.gates?.length
            ? sub('empty', view.reason || t('gatesEmpty'))
            : view.gates.map(gate => {
              const off = ['off-global', 'off-session'].includes(gate.state)
              const pending = gate.id === confirm
              const summary = gate.deny + ' ← ' + gate.require
              return box(gate.id,
                bar('title', h('strong', { key: 'id' }, gate.id),
                  sub('state', t(!gate.applicable ? 'gateStateNa' : states[gate.state] || 'gateStateOn')),
                  pending ? null : btn('change', t(off ? 'gatesEnable' : 'gatesDisable'),
                    () => off ? toggle(gate, 'enable') : setConfirm(gate.id), 'atr-bordered',
                    { disabled: busy || !gate.applicable, 'aria-label': t(off ? 'gatesEnable' : 'gatesDisable') + ' ' + gate.id })),
                gate.description && sub('desc', gate.description),
                pending ? h('div', { key: 'warning', className: 'atr-stack atr-warning', role: 'alert' }, [
                  t('teamGateWarning'), h('code', { key: 'what' }, summary),
                  bar('actions', btn('cancel', t('modelCancel'), () => setConfirm(''), 'atr-bordered', { disabled: busy }),
                    btn('confirm', t('teamGateConfirm'), () => toggle(gate, 'disable'), 'atr-danger', { disabled: busy })),
                ]) : h('details', { key: 'details' }, [
                  h('summary', { key: 'what', style: { cursor: 'pointer' } }, t('teamGateDetails')),
                  h('code', { key: 'rule' }, summary),
                ]),
              )
            }),
          view?.history?.length ? box('history', h('strong', { key: 'title' }, t('teamGateHistory')),
            ...view.history.map((entry, i) => sub(String(i), new Date(entry.at).toLocaleString() + ' · '
              + t(entry.action === 'disable' ? 'gatesDisable' : 'gatesEnable') + ' · ' + entry.id))) : null,
        ])
      }

      function useTeam(sessionId, active, version) {
        const [team, setTeam] = React.useState(null)
        const [error, setError] = React.useState('')
        const [loading, setLoading] = React.useState(false)
        React.useEffect(() => {
          if (!active) return
          let alive = true
          let pending = false
          const read = async () => {
            if (pending || !alive) return
            pending = true
            try {
              const signal = typeof AbortSignal !== 'undefined' ? AbortSignal.timeout?.(10000) : undefined
              const res = await fetch('/agent-team-roles/member-models?rootId=' + encodeURIComponent(sessionId), { signal })
              if (!res.ok) throw new Error('HTTP ' + res.status)
              const data = await res.json()
              if (!alive) return
              const root = data.roots?.find(row => row.rootId === sessionId)
              setTeam(root || null)
              setError(root ? '' : t('membersNoTeam'))
            } catch (e) {
              if (alive) setError(t('membersRefreshFailed') + e.message)
            } finally {
              pending = false
              if (alive) setLoading(false)
            }
          }
          setLoading(true)
          void read()
          const timer = window.setInterval?.(read, 3000)
          return () => { alive = false; window.clearInterval?.(timer) }
        }, [sessionId, active, version])
        return { team, error, loading }
      }

      function TeamDialog({ sessionId, trigger, close, running, roles }) {
        const [page, setPage] = React.useState('members')
        const [filter, setFilter] = React.useState('')
        const [selected, select] = React.useState('')
        const [version, bump] = React.useState(0)
        const [more, setMore] = React.useState(false)
        const [applying, setApplying] = React.useState(false)
        const [notice, setNotice] = React.useState('')
        const [failure, setFailure] = React.useState('')
        const [position, setPosition] = React.useState({})
        const popup = React.useRef(null)
        const settings = page === 'settings'
        const active = ['members', 'details', 'projects', 'add', 'apply'].includes(page)
        const { team, loading, error } = useTeam(sessionId, active, version)
        const refresh = () => bump(v => v + 1)
        const navigate = next => {
          setMore(false)
          setNotice('')
          setFailure('')
          setPage(next)
        }
        const back = () => navigate('members')
        const rootPage = ['members', 'projects', 'gates'].includes(page)
        React.useEffect(() => {
          popup.current?.focus()
          if (popup.current) popup.current.scrollTop = 0
        }, [page])
        React.useEffect(() => {
          const place = () => {
            const rect = trigger.current?.getBoundingClientRect()
            if (!rect) return
            const width = Math.min(468, window.innerWidth - 16)
            const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))
            const bottom = rect.bottom ?? rect.top
            const below = window.innerHeight - bottom
            const above = rect.top >= 380 || rect.top >= below
            const anchor = above ? { bottom: window.innerHeight - rect.top + 6 } : { top: bottom + 6 }
            setPosition({ left, width, ...anchor, maxHeight: Math.min(690, (above ? rect.top : below) - 14) })
          }
          place()
          const outside = e => {
            if (!settings && !popup.current?.contains(e.target) && !trigger.current?.contains(e.target)) close(false)
          }
          const key = e => {
            if (e.key !== 'Escape' || e.defaultPrevented) return
            e.preventDefault()
            if (more) setMore(false)
            else if (!rootPage) back()
            else close()
          }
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
        }, [settings, rootPage, more])

        const projects = team?.projects || []
        const members = team?.members || []
        const scoped = filter && projects.some(p => p.id === filter) ? filter : ''
        const visible = scoped ? members.filter(m => m.project === scoped) : members
        const lead = { ...team?.lead, name: 'Lead', roleId: 'lead', lead: true, source: 'session',
          status: running === true ? 'running' : running === false ? 'idle' : 'unknown' }
        const member = selected === '' ? lead : members.find(m => m.name === selected)
        const stale = !!error || !team
        const apply = async () => {
          if (stale || !sessionId || applying || page !== 'apply') return
          setApplying(true)
          setFailure('')
          try {
            const res = await fetch('/agent-team-roles/apply-settings', {
              method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ rootId: sessionId }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status)
            const updated = data.members.filter(m => m.applied?.length).length
            back()
            setNotice(t('appliedMembers') + ' ' + updated + ' ' + t('appliedMembersUnit')
              + (updated < data.members.length ? ' · ' + t('teamNoChanges') + ' ' + (data.members.length - updated) : ''))
            refresh()
          } catch (e) { setFailure(t('applyFailed') + e.message) }
          finally { setApplying(false) }
        }
        const person = m => {
          const title = roleTitle(m)
          const model = [m.model?.split('/').pop() || t('membersNoModel'), source(m)].join(' · ')
          return h('button', {
            key: m.lead ? 'lead' : 'person-' + m.name, type: 'button', className: 'atr-person',
            'aria-label': [t('teamDetails'), title, m.project && projectName(projects, m.project), !title.includes(m.name) && m.name, model].filter(Boolean).join(' · '), title: modelText(m),
            onClick: () => { select(m.lead ? '' : m.name); navigate('details') },
          }, [
            roleIcon(m.roleId || m.name),
            h('span', { key: 'copy', className: 'atr-copy' }, [
              h('strong', { key: 'name' }, title), sub('model', model),
            ]),
            m.project && !scoped ? h('span', { key: 'project', className: 'atr-chip', title: m.project }, projectName(projects, m.project)) : null,
            state(error && !m.lead ? { status: 'unknown' } : m), leadIcon('m9 6 6 6-6 6', 14),
          ])
        }
        const screens = {
          members: () => [
            projects.length > 0 && h('div', { key: 'filters', className: 'atr-filter' }, [
              { id: '', name: t('teamAll') }, ...projects,
            ].map(p => btn('filter-' + p.id, p.name, () => setFilter(p.id), '', { 'aria-pressed': scoped === p.id, title: p.id || p.name }))),
            team && h('div', { key: 'people', className: 'atr-list' }, [
              !scoped && person(lead), ...visible.map(person),
              !visible.length && h('div', { key: 'empty', style: { padding: 12 } }, sub('hint', t('membersEmpty'))),
            ]),
          ],
          projects: () => projects.map(p => {
            const group = members.filter(m => m.project === p.id)
            return box('project-' + p.id,
              bar('head', h('strong', { key: 'label' }, p.name + ' · ' + p.id),
                btn('open', t('teamMembers') + ' ' + group.length, () => { setFilter(p.id); back() }, 'atr-bordered')),
              sub('roles', group.map(m => m.name).join(' · ') || t('membersEmpty')),
              p.dependsOn?.length ? sub('deps', t('teamDependencies') + ' · ' + p.dependsOn.map(id => projectName(projects, id)).join(', ')) : null,
            )
          }),
          gates: () => h(GatesPage, { sessionId, refresh: version }),
          details: () => member ? h(MemberDetails, { key: selected, member: error && !member.lead ? { ...member, status: 'unknown' } : member,
            projects, sessionId, refresh, stale, reportsTo: roles?.find(r => r.id === member.roleId)?.reportsTo }) : sub('gone', t('teamUnavailable')),
          add: () => team && h(AddMember, { team, sessionId, refresh, initialProject: scoped, stale }),
          log: () => h(SettingsLogPanel, { t, version }),
          apply: () => box('apply', t('teamApplyHint'), bar('actions',
            btn('cancel', t('modelCancel'), back, 'atr-bordered', { disabled: applying }),
            btn('confirm', t('teamApplyConfirm'), apply, 'atr-main', { disabled: applying || stale || loading }))),
        }
        const titles = { add: 'pullMembers', details: 'teamDetails', apply: 'applySettings', log: 'logTab' }
        const count = visible.filter(m => activity(m.status) === 'running').length
        const tabs = [['members', 'teamMembers'], ...(projects.length ? [['projects', 'teamProjects']] : []), ['gates', 'gatesModel']]
        const dialog = { ref: popup, role: 'dialog', tabIndex: -1, 'aria-label': t('teamTitle') }
        if (settings) return h('div', { style: { position: 'fixed', inset: 0, zIndex: 1002, background: '#0005', display: 'grid', placeItems: 'center' } },
          h('section', { ...dialog, 'aria-label': t('teamSettings'), 'aria-modal': true, style: {
            background: 'var(--dsw-alias-bg-base, Canvas)', width: 'min(1100px,96vw)', height: '92vh', overflow: 'auto', borderRadius: 14,
          } }, h(Settings, { close: back })))
        return h('section', { ...dialog, className: 'atr-team', style: position }, [
          h('style', { key: 'style' }, TEAM_CSS),
          bar('header',
            !rootPage && icon('back', t('teamBack'), 'm15 6-6 6 6 6', back, { disabled: applying }),
            h('strong', { key: 'title' }, t(titles[page] || 'teamTitle')),
            page === 'members' && team && !error && sub('count', count + '/' + visible.length + ' ' + t('leadAgentRunning')),
            page !== 'apply' && icon('refresh', t('refresh'), 'M20 11a8 8 0 1 0-2 6M20 4v7h-7', () => { setMore(false); setNotice(''); refresh() }, { disabled: loading && active }),
            rootPage && icon('more', t('teamMore'), 'M5 12h.5M12 12h.5M19 12h.5', () => setMore(!more), { 'aria-expanded': more }),
            icon('close', t('teamClose'), 'M6 6l12 12M18 6 6 18', () => close())),
          more && bar('menu', ...[['apply','applySettings'],['log','logTab'],['settings','teamSettings']].map(([id, key]) =>
            btn(id, t(key), () => navigate(id), 'atr-bordered'))),
          rootPage && h('div', { key: 'tabs', className: 'atr-tabs' }, tabs.map(([id, key]) =>
            btn(id, t(key), () => navigate(id), '', { 'aria-pressed': id === page }))),
          h('div', { key: page, className: 'atr-scroll atr-stack' }, [
            flag(failure || (active && (error || (team?.projectError && t('projectBoardError')))), true),
            flag(notice), active && !team && !error && sub('loading', t('loading')), screens[page](),
          ]),
          page === 'members' && btn('add', t('pullMembers'), () => navigate('add'), 'atr-add',
            { disabled: stale || team?.projectError, 'aria-label': t('pullMembers') }, [leadIcon('M5 12h14M12 5v14', 16), t('pullMembers')]),
        ])
      }

      function TeamButton({ sessionId, running, roles }) {
        const [open, setOpen] = React.useState(false)
        const trigger = React.useRef(null)
        const close = (focus = true) => { setOpen(false); if (focus) trigger.current?.focus() }
        const dialog = open && h(TeamDialog, { key: 'dialog', trigger, sessionId, close, running, roles })
        return h(React.Fragment, null, [
          h('button', {
            key: 'team', type: 'button', title: t('teamPanel'), 'aria-label': t('teamPanel'), ref: trigger,
            'aria-haspopup': 'dialog', 'aria-expanded': open, onClick: () => open ? close() : setOpen(true),
            style: { ...button, display: 'inline-flex', gap: 5, alignItems: 'center', padding: '4px 8px' },
          }, [h(TeamRolesIcon, { key: 'icon', size: 15 }), t('teamPanel')]),
          open && (createPortal ? createPortal(dialog, document.body) : dialog),
        ])
      }
      return function TeamControl({ sessionId, useSessions }) {
        const preset = useSessions?.(state => state.byId?.[sessionId]?.projectionValues?.agentPreset)
        const running = useSessions?.(state => state.byId?.[sessionId]?.running)
        const roles = useSessions?.(state => state.byId?.[sessionId]?.projectionValues?.agentTeamRoster?.roles)
        if (!sessionId || preset !== 'team-lead') return null
        return h(React.Fragment, null, [
          h(TeamButton, { key: sessionId, sessionId, running, roles }),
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
    const LEAD_PANEL_CSS = `
.atr-stop-line { display:flex; align-items:center; gap:8px; min-width:0; }
.atr-stop-line { justify-content:space-between; flex-wrap:wrap; font-size:12px; color:var(--lp-muted); }
.atr-lp .atr-stop-button { display:inline-flex; align-items:center; gap:6px; white-space:nowrap; color:var(--lp-red); border:1px solid var(--lp-edge); border-radius:8px; background:transparent; font:inherit; font-size:12px; padding:6px 10px; cursor:pointer; }
.atr-lp .atr-stop-button::before { content:""; width:8px; height:8px; border-radius:2px; background:currentColor; }
.atr-lp .atr-stop-button:hover:not(:disabled) { background:var(--lp-hover); border-color:currentColor; }
.atr-lp .atr-stop-button:disabled { opacity:.55; cursor:default; }
.atr-lp {
  --lp-muted:var(--dsw-alias-label-secondary, #687380);
  --lp-edge:var(--dsw-alias-border-l1, rgba(128,138,150,.22));
  --lp-surface:var(--dsw-alias-bg-layer-1, rgba(128,138,150,.18));
  --lp-soft:var(--dsw-alias-bg-layer-2, rgba(128,138,150,.09));
  --lp-hover:var(--dsw-alias-interactive-bg-hover, rgba(128,138,150,.12));
  --lp-focus:var(--dsw-alias-brand-primary, #4177d8);
  --lp-green:var(--dsw-alias-state-success-primary, #16996a);
  --lp-red:var(--dsw-alias-state-error-primary, #cf5149);
  --lp-amber:var(--dsw-alias-state-warn-primary, #b67419);
  display:flex; flex-direction:column; gap:20px; padding:16px 16px 24px; box-sizing:border-box;
  font-family:inherit; font-size:13px; line-height:1.55;
  color:var(--dsw-alias-label-primary, inherit); height:100%; max-height:100%; min-height:0; min-width:0;
  overflow-y:auto; overscroll-behavior:contain; scrollbar-width:thin; container:lead-pane / inline-size;
}
.atr-lp > * { flex-shrink:0; min-width:0; overflow-wrap:anywhere; }
.atr-lp__status { display:flex; flex-direction:column; gap:10px; }
.atr-lp__meta { display:flex; align-items:center; gap:8px; flex-wrap:wrap; color:var(--lp-muted); font-size:12px; font-variant-numeric:tabular-nums; }
.atr-lp__dot { width:7px; height:7px; border-radius:50%; flex:none; background:#99a3b2; }
.atr-lp__dot--live { background:var(--dsw-alias-state-business-primary, #4787df); }
.atr-lp__dot--done { background:var(--lp-green); }
.atr-lp__dot--stale { background:var(--lp-amber); }
.atr-lp__meta .atr-lp__dot { margin-left:3px; box-shadow:0 0 0 3px var(--lp-soft); }
.atr-lp__goal { margin:0; font-size:17px; line-height:1.45; font-weight:650; letter-spacing:-.01em; text-wrap:pretty; }
.atr-lp__goal--empty { font-weight:500; color:var(--lp-muted); }
.atr-lp__hint { margin:0; font-size:12px; color:var(--lp-muted); }
.atr-lp__hint--stale { color:var(--lp-amber); }
.atr-lp__block { display:flex; flex-direction:column; gap:5px; margin-top:4px; }
.atr-lp__eyebrow { font-size:13px; font-weight:600; line-height:1.45; }
.atr-lp__block .atr-lp__eyebrow { color:var(--lp-muted); font-size:12px; font-weight:500; }
.atr-lp__body { margin:0; font-size:13px; line-height:1.72; white-space:pre-wrap; overflow-wrap:anywhere; }
.atr-lp__next { padding:10px 12px; gap:3px; background:var(--lp-soft); border-radius:9px; }
.atr-lp__section { display:flex; flex-direction:column; gap:10px; }
.atr-lp__sectionhead { display:flex; align-items:center; flex-wrap:wrap; gap:8px; min-width:0; }
.atr-lp__count { color:var(--lp-muted); font-size:12px; font-variant-numeric:tabular-nums; }
.atr-lp__empty { display:flex; align-items:center; gap:8px; margin:0; padding-top:14px; border-top:1px solid var(--lp-edge); color:var(--lp-muted); font-size:12px; }
.atr-lp__empty svg { flex:none; color:var(--lp-green); }
.atr-lp__tasks { display:grid; gap:6px; }
.atr-lp__task { padding:9px 11px; border-radius:8px; background:var(--lp-soft); font-size:12px; }
.atr-lp__task summary { cursor:pointer; }
.atr-lp__task[open] summary { margin-bottom:6px; }
.atr-lp .atr-tm-switch { display:inline-flex; gap:2px; margin-left:auto; padding:3px; border-radius:9px; background:var(--lp-soft); }
.atr-lp .atr-tm-switch__btn, .atr-lp .atr-tm-row {
  appearance:none; display:flex; align-items:center; font:inherit; text-align:left; color:inherit;
  cursor:pointer; border:0; margin:0; box-sizing:border-box; background:transparent;
}
.atr-lp .atr-tm-switch__btn { justify-content:center; gap:5px; font-size:12px; line-height:18px; font-weight:500; padding:4px 9px; color:var(--lp-muted); border-radius:6px; }
.atr-lp .atr-tm-switch__btn:hover { color:inherit; }
.atr-lp .atr-tm-switch__btn.is-on { box-shadow:0 1px 3px #00000014, 0 0 0 1px #8080801a; background:var(--lp-surface); color:inherit; }
.atr-lp .atr-tm-row:focus-visible, .atr-lp .atr-tm-switch__btn:focus-visible, .atr-lp__task summary:focus-visible { outline:2px solid var(--lp-focus); outline-offset:-2px; }
.atr-tm-list { display:grid; gap:7px; grid-template-columns:minmax(0,1fr); align-items:start; }
.atr-tm-item { min-width:0; border:1px solid var(--lp-edge); border-radius:10px; }
.atr-lp .atr-tm-row { gap:10px; width:100%; min-height:46px; padding:8px 10px; border-radius:9px; }
.atr-lp .atr-tm-row:hover, .atr-tm-item[data-open="1"] { background:var(--lp-hover); }
.atr-tm-icon { flex:none; display:grid; place-items:center; width:28px; height:28px; border-radius:8px; background:var(--lp-soft); color:var(--lp-muted); }
.atr-tm-icon { background:color-mix(in srgb,var(--role-color) 11%,transparent); color:color-mix(in srgb,var(--role-color) 80%,currentColor); }
.atr-tm-name { font-size:13px; font-weight:550; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.atr-tm-tail { margin-left:auto; display:flex; gap:6px; align-items:center; flex-wrap:wrap; justify-content:flex-end; color:var(--lp-muted); font-size:12px; }
.atr-tm-wait { color:var(--lp-amber); font-size:11px; }
.atr-tm-pill { display:inline-flex; align-items:center; gap:6px; }
.atr-tm-pill::before { content:""; width:6px; height:6px; flex:none; border-radius:50%; background:var(--state-dot,#a5aebb); }
.atr-tm-pill--running { --state-dot:var(--dsw-alias-state-business-primary, #4787df); }
.atr-tm-pill--blocked { --state-dot:var(--lp-red); }
.atr-tm-pill--done { --state-dot:var(--lp-green); }
.atr-tm-pill--unknown::before { background:transparent; border:1px solid currentColor; }
.atr-tm-chevron { flex:none; color:var(--lp-muted); opacity:.75; }
.atr-tm-row[aria-expanded="true"] .atr-tm-chevron { transform:rotate(180deg); }
.atr-tm-detail { padding:0 12px 11px; display:grid; gap:5px; font-size:12px; line-height:1.6; overflow-wrap:anywhere; }
.atr-tm-detail p { margin:0; }
.atr-tm-detail__empty, .atr-tm-detail__meta { color:var(--lp-muted); }
.atr-tm-detail__blocked { color:var(--lp-red); }
.atr-tm-graph { display:flex; flex-direction:column; gap:6px; }
.atr-tm-lead { display:flex; align-items:center; gap:9px; font-weight:600; padding:2px 0 3px; }
.atr-tm-branch { position:relative; margin-left:14px; padding:6px 0 0 19px; }
.atr-tm-branch::before { content:""; position:absolute; left:0; top:0; bottom:0; border-left:1px solid var(--dsw-alias-border-l2, #b7c1cf); }
.atr-tm-branch:last-child::before { bottom:auto; height:30px; }
.atr-tm-join { position:absolute; top:25px; left:0; color:var(--dsw-alias-border-l2, #b7c1cf); }
@container lead-pane (min-width:510px) { .atr-tm-list { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@container lead-pane (min-width:770px) { .atr-tm-list { grid-template-columns:repeat(3,minmax(0,1fr)); } .atr-lp__goal { font-size:18px; } }
@container lead-pane (min-width:1040px) { .atr-tm-list { grid-template-columns:repeat(4,minmax(0,1fr)); } }
@container lead-pane (max-width:295px) {
  .atr-lp .atr-tm-switch__btn { padding-inline:7px; }
  .atr-tm-switch__btn svg { display:none; }
  .atr-lp .atr-tm-row { gap:7px; padding-inline:8px; }
  .atr-tm-tail { max-width:45%; font-size:11px; }
  .atr-tm-branch { margin-left:6px; }
}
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

    // A role's color identifies its function. Only the separate state dot
    // describes current activity.
    const LEAD_ICONS = {
      dev: ['#3576df', 'M8 6 2 12l6 6m8-12 6 6-6 6M14 3l-4 18'],
      pm: ['#be7724', 'M9 6V4h6v2M3 7h18v13H3zM3 11q9 5 18 0M12 12v3'],
      se: ['#8651cf', 'm12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5'],
      tse: ['#098b85', 'M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8'],
      cr: ['#ba5885', 'M11 20H5V3h10l4 4v3M9 8h4m-4 4h2m8.5 4a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM19 19l3 3'],
      cicd: ['#2283ac', 'M7 18a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-2 8M12 21V11m-4 4 4-4 4 4'],
      general: ['#748197', 'M3 4h7v7H3zm11 0h7v7h-7zM3 15h7v6H3zm11 0h7v6h-7z'],
      lead: ['#4471ce', 'M8 3h8v6H8zM12 9v4M5 17v-4h14v4M2 17h6v4H2zm14 0h6v4h-6z'],
    }

    function leadIcon(d, size, className) {
      return h('svg', {
        key: 'icon', width: size, height: size, viewBox: '0 0 24 24', className,
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.8,
        strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d }))
    }

    function roleIcon(id, accent) {
      const base = id.split('-')[0]
      const [color, d] = Object.hasOwn(LEAD_ICONS, base) ? LEAD_ICONS[base] : LEAD_ICONS.general
      return h('span', { key: 'role', className: 'atr-tm-icon', style: { '--role-color': accent || color } }, leadIcon(d, 16))
    }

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
        // The session log supplies role metadata and reports, not live activity.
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
        const [snapshot, setSnapshot] = React.useState(null)
        const current = snapshot?.sessionId === sessionId ? snapshot : leadRosterCache.get(sessionId)
        const roster = current?.members
        const [stopFeedback, setStopFeedback] = React.useState(null)
        const [refreshStops, setRefreshStops] = React.useState(0)
        const stopLock = React.useRef(null)
        const stopInfo = stopFeedback?.sessionId === sessionId ? stopFeedback : null
        const stopState = current?.stopState
        const recovery = !stopState?.all && !current?.stale ? current?.recovery : null
        const stopTeam = async member => {
          if (!sessionId || stopLock.current === sessionId) return
          const name = member?.name
          if (member && !/^[a-zA-Z0-9_.-]{1,128}$/.test(name)) return
          const id = member?.id && /^[a-zA-Z0-9_.-]{1,160}$/.test(member.id) ? ' ' + member.id : ''
          const command = name ? '/team-stop member ' + name + id : '/team-stop all'
          stopLock.current = sessionId
          setStopFeedback({ sessionId, target: name || '*', busy: true })
          try {
            const response = await ctx.remote.commands.execute(sessionId, command, [])
            const result = response?.value?.result
            if (!response?.ok || result?.kind !== 'success') throw Error(result?.text || response?.error?.message || command)
            setStopFeedback({ sessionId, text: t('stopRequested') + ' · ' + (name || t('stopScope')) })
          } catch (error) {
            setStopFeedback({ sessionId, failed: true, text: t('stopFailed') + ' · ' + error.message })
          } finally {
            if (stopLock.current === sessionId) stopLock.current = null
            setRefreshStops(value => value + 1)
          }
        }
        React.useEffect(() => { setStopFeedback(null) }, [sessionId])
        const projectBoard = current?.product || current?.boardError ? current : null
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
              reportsTo: role.reportsTo,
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
          let loading = false
          const load = async () => {
            if (loading || !alive) return
            loading = true
            let data
            try {
              const signal = typeof AbortSignal !== 'undefined' ? AbortSignal.timeout?.(10_000) : undefined
              const response = await fetch(`/agent-team-roles/roster?rootId=${encodeURIComponent(sessionId)}`, { signal })
              if (!response || response.ok === false) throw new Error('Roster unavailable')
              data = await response.json()
              if (!Array.isArray(data?.members)) throw new Error('Invalid roster')
            } catch {
              const last = leadRosterCache.get(sessionId)
              data = { ...last, stale: true, members: last?.members?.map(row => ({ ...row, status: 'unknown' })) }
            } finally {
              loading = false
            }
            if (!alive) return
            const next = { ...data, sessionId }
            leadRosterCache.set(sessionId, next)
            setSnapshot(next)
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
        }, [sessionId, waitingAgentsKey, refreshStops])
        const agentStatusOf = (name) => {
          if (!Array.isArray(roster)) return 'unknown'
          const member = roster.find((row) => row?.name === name)
          if (member === undefined) return 'missing'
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
          status?.next ? h('div', { key: 'next', className: 'atr-lp__block atr-lp__next' }, [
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
        const rosterRows = !projectBoard && projectionRows !== null && projectionRows.length > 0
          ? projectionRows
          : liveRosterRows
        const rosterRunning = rosterRows.filter((row) => row.status === 'running').length
        const memberId = row => row.roleId || row.name
        const isAwaited = row => waitingAgents.includes(row.name) || waitingAgents.includes(memberId(row))
        const stateLabel = {
          running: t('leadAgentRunning'), idle: t('leadAgentIdle'), unknown: t('leadAgentUnknown'),
          blocked: t('leadTeamBlocked'), done: t('leadTeamDone'), failed: t('task_failed'),
        }
        const memberState = (row, latest) => {
          if (current?.stale) return 'unknown'
          if (row.status === 'running') return 'running'
          if (['failed', 'error'].includes(row.status)) return 'failed'
          if (['blocked', 'done'].includes(latest?.status)) return latest.status
          if (['done', 'completed'].includes(row.status)) return 'done'
          if (['idle', 'inactive'].includes(row.status)) return 'idle'
          return 'unknown'
        }

        const memberRow = row => {
          const id = memberId(row)
          const latest = latestReportOf(id)
          const open = openMember === id
          const state = memberState(row, latest)
          const display = ({ __proto__: null, cicd: 'CI/CD', pm: 'PM', se: 'SE', dev: 'DEV', cr: 'CR', tse: 'TSE', general: 'General' })[row.name] || row.name
          return h('div', { key: id, className: 'atr-tm-item', 'data-state': state, 'data-open': open ? '1' : '0' }, [
            h('button', {
              key: 'row', type: 'button', className: 'atr-tm-row',
              'aria-expanded': open ? 'true' : 'false',
              onClick: () => setOpenMember(open ? '' : id),
            }, [
              roleIcon(id, row.color),
              h('span', { key: 'name', className: 'atr-tm-name', title: row.name }, display),
              h('span', { key: 'state', className: 'atr-tm-tail' }, [
                isAwaited(row) ? h('span', { key: 'wait', className: 'atr-tm-wait' }, t('leadTeamWaiting')) : null,
                h('span', { key: 'pill', className: 'atr-tm-pill atr-tm-pill--' + (state === 'failed' ? 'blocked' : state) }, stateLabel[state]),
              ]),
              leadIcon('m6 9 6 6 6-6', 14, 'atr-tm-chevron'),
            ]),
            open ? h('div', { key: 'detail', className: 'atr-tm-detail' }, [
              row.description ? h('p', { key: 'description', className: 'atr-tm-detail__meta' }, row.description) : null,
              h('p', { key: 'summary', className: latest?.summary ? 'atr-tm-detail__text' : 'atr-tm-detail__empty' },
                latest?.summary || t('leadTeamNoReport')),
              latest?.blockers ? h('p', { key: 'blockers', className: 'atr-tm-detail__blocked' }, latest.blockers) : null,
              latest?.evidence ? h('p', { key: 'evidence', className: 'atr-tm-detail__meta' }, t('leadTeamEvidence') + ' · ' + latest.evidence) : null,
              latest?.next ? h('p', { key: 'next', className: 'atr-tm-detail__meta' }, t('leadStatusNext') + ' · ' + latest.next) : null,
            ]) : null,
          ])
        }

        // A vertical tree keeps names readable at sidebar widths. Render the
        // same disclosure buttons in both views, including disconnected roles.
        const reportingTree = () => {
          const children = new Map()
          for (const row of rosterRows) {
            const parent = row.reportsTo || 'lead'
            if (!children.has(parent)) children.set(parent, [])
            children.get(parent).push(row)
          }
          const visited = new Set()
          const branch = (row, depth) => {
            const id = memberId(row)
            if (visited.has(id)) return null
            visited.add(id)
            return h('div', { key: id, className: 'atr-tm-branch' }, [
              h('svg', { key: 'join', className: 'atr-tm-join', width: 19, height: 10, 'aria-hidden': true }, [
                h('line', { key: 'bar', x1: 0, y1: 5, x2: 19, y2: 5, stroke: 'currentColor' }),
                h('circle', { key: 'node', cx: 10, cy: 5, r: 2.5, fill: 'currentColor' }),
              ]),
              memberRow(row),
              depth < 5 ? (children.get(id) || []).map(child => branch(child, depth + 1)) : null,
            ])
          }
          return h('div', { key: 'graph', className: 'atr-tm-graph' }, [
            h('div', { key: 'head', className: 'atr-tm-lead' }, [roleIcon('lead'), 'Lead']),
            h('div', { key: 'tree' }, [
              ...(children.get('lead') || []).map(row => branch(row, 1)),
              ...rosterRows.filter(row => !visited.has(memberId(row))).map(row => branch(row, 1)),
            ]),
          ])
        }

        const teamSection = rosterRows.length === 0 ? null : h('section', { key: 'team', className: 'atr-lp__section' }, [
          h('div', { key: 'title', className: 'atr-lp__sectionhead' }, [
            h('span', { key: 'label', className: 'atr-lp__eyebrow' }, t('leadTeamTitle')),
            h('span', { key: 'count', className: 'atr-lp__count' }, `${rosterRunning}/${rosterRows.length} ${t('leadAgentRunning')}`),
            h('span', { key: 'switch', className: 'atr-tm-switch', role: 'group', 'aria-label': t('leadTeamTitle') }, [
              h('button', {
                key: 'list',
                type: 'button',
                className: teamView === 'list' ? 'atr-tm-switch__btn is-on' : 'atr-tm-switch__btn',
                'aria-pressed': teamView === 'list' ? 'true' : 'false',
                onClick: () => setTeamView('list'),
              }, [leadIcon('M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5', 14), t('leadTeamListView')]),
              h('button', {
                key: 'graph',
                type: 'button',
                className: teamView === 'graph' ? 'atr-tm-switch__btn is-on' : 'atr-tm-switch__btn',
                'aria-pressed': teamView === 'graph' ? 'true' : 'false',
                onClick: () => setTeamView('graph'),
              }, [leadIcon(LEAD_ICONS.lead[1], 14), t('leadTeamGraphView')]),
            ]),
          ]),
          teamView === 'graph' ? reportingTree() : h('div', { key: 'rows', className: 'atr-tm-list' }, rosterRows.map(memberRow)),
        ])

        return h('div', { className: 'atr-lp' }, [
          h('style', { key: 'style' }, LEAD_PANEL_CSS),
          h('section', { key: 'stop-controls', className: 'atr-lp__section' }, [
            h('div', { key: 'line', className: 'atr-stop-line' }, [
              h('span', { key: 'scope' }, t('stopScope')),
              h('button', { key: 'stop-all', type: 'button', className: 'atr-stop-button', title: t('stopHint'),
                disabled: !sessionId || !!stopInfo?.busy, onClick: () => stopTeam() },
                stopInfo?.target === '*' ? t('stopping') : t('stopAll')),
            ]),
            stopState?.all ? h('p', { key: 'paused', role: 'status', className: 'atr-lp__hint' }, t('stopPaused')) : null,
            recovery ? h('div', { key: 'recovery', role: 'status' }, [
              h('strong', { key: 'title' }, fill(t('recoveryCount'), { code: recovery.code, count: recovery.attempts })),
              h('p', { key: 'detail', className: 'atr-lp__hint' }, recovery.phase === 'waiting'
                ? fill(t('recoveryWaiting'), { time: new Date(recovery.nextAt).toLocaleString() })
                : t(({ pending: 'recoveryPending', sent: 'recoverySent', uncertain: 'recoveryUncertain' })[recovery.phase] ?? 'recoveryExpired')),
            ]) : null,
            stopInfo?.text && (stopInfo.failed || !stopState?.all) ? h('p', { key: 'feedback', role: stopInfo.failed ? 'alert' : 'status', className: 'atr-lp__hint' }, stopInfo.text) : null,
          ]),
          statusCard,
          active.length ? h('section', { key: 'decisions', className: 'atr-lp__section' }, [
            h('div', { key: 'title', className: 'atr-lp__sectionhead' }, [
              h('span', { key: 'label', className: 'atr-lp__eyebrow' }, t('leadNeedsTitle')),
              h('span', { key: 'count', className: 'atr-lp__count' }, String(active.length)),
            ]),
            decisionCards,
          ]) : null,
          current?.stale ? h('p', { key: 'refresh', className: 'atr-lp__hint atr-lp__hint--stale', role: 'status' }, t('leadRosterUnavailable')) : null,
          projectBoard?.boardError ? h('p', { key: 'error', className: 'atr-lp-note' }, t('projectBoardError'))
            : !projectBoard?.tasks?.length ? null : h('section', { key: 'projects', className: 'atr-lp__section' }, [
              h('div', { key: 'title', className: 'atr-lp__sectionhead' }, [
                h('span', { key: 'label', className: 'atr-lp__eyebrow' }, t('projectTasks')),
                h('span', { key: 'name', className: 'atr-lp__count' }, projectBoard.product),
              ]),
              h('div', { key: 'tasks', className: 'atr-lp__tasks' }, projectBoard.tasks.map(row => h('details', { key: row.id, className: 'atr-lp__task' }, [
                h('summary', { key: 'head' },
                  row.feature + ' · ' + row.member + ' · ' + t('task_' + row.state)),
                h('p', { key: 'detail', className: 'atr-lp-dep' }, row.project + ' / ' + row.id + (row.summary ? ' · ' + row.summary : '')),
              ]))),
            ]),
          teamSection,
          active.length === 0 ? h('p', { key: 'empty', className: 'atr-lp__empty' }, [
            leadIcon('M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM7.5 12l3 3 6-6', 15),
            t('leadNeedsEmpty'),
          ]) : null,
          questions?.timed === false && compatActive.length === 0
            ? h('p', { key: 'legacy', className: 'atr-lp-note' }, t('leadDecisionLegacy'))
            : null,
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
