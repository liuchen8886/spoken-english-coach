---
document_type: context
context_id: BC-PLANNING
---

# 规划上下文详细设计

规划根据本人确认的固定专题定义、真实能力证据、个人语块需求与每日可用预算制定本人日期唯一的正式日计划，管理学习状态、执行资格、专题结束与报告。训练提供注册方法、真实作答和专属评价，用户提供可信身份及个人默认设置。本文按 1.13 步骤 5.3 分轮复查，沿用 [Q1～Q17](../planning-revision-decisions-1.9.md)、[Q18～Q20](../topic-lifecycle-decisions-1.10.md)、已确认的[业务](../design.md#business)、[领域](../design.md#domain)、[技术架构](../design.md#architecture)及用户、训练详设。

**1.13 步骤 5.3 第 2 轮 · OPEN-071。** 按[正式验收决定](../design.md#acceptance-strategy-113)，本版只装配 `default_rules`。从 [PL21 默认日计划](#pl21-allocation)取得前置记录和原日项，分别联查 [PL48 报告](#pl48-report-cutoff)、[PL65 原号恢复](#pl65-transfer-recovery)、[PL66 首次发布](#pl66-today-publication)及 [PL75 历史计划](#history-plan-checks-112)。仅控制日期、训练事实、相关性及故障输入。历史策略及旧组合只供解释或可选回归。

**1.13 步骤 5.3 第 1 轮 · OPEN-070。** 以[整场收束规则](../design.md#capture-decision-113)和[训练交付](training.md#valid-capture-112)为准。两类空场统一按[原项资格](#dialogue-eligibility-112)处理。本人从[原任务](#unsealed-dialogue-entry)回查，训练提供空场说明。以 [PL51](#pl51-connect-check)、[PL65](#pl65-transfer-recovery)、[PL48](#pl48-two-scenes) 和 PL61 联查 [TR67](training.md#checks)、[U29](user.md#checks)。以下 1.12 各轮保留原分配、证据与结算规则，空场判据按本轮更新。

**1.12 步骤 5.3 第 1 轮。** 以[业务分配](../design.md#drill-allowance-112)、[执行顺序](../design.md#task-order-112)和[训练契约](training.md#drill-entry-112)为准。复查[强化分配](#drill-allocation-planning-112)、[同条考察资格](#drill-order-planning-112)及 [PL10、PL38、PL57～60、PL67～68](#drill-checks-planning-112)。本轮已获确认。

**1.12 步骤 5.3 第 2 轮 · OPEN-067。** 按[有效实录](../design.md#valid-dialogue-112)、[空场重开](training.md#reopen-empty-112)和[逐条交付](training.md#transfer-handoff-112)复查[原项资格](#dialogue-eligibility-112)、[迁移采用](#transfer-completion)及 [PL07、PL19、PL50](#pl07-19-50)。原项最多一场有效实录，已获确认。

**1.12 步骤 5.3 第 3 轮 · OPEN-069。** 按[覆盖与迁移条件](../design.md#goal-coverage-112)和[训练侧目标证据](training.md#goal-evidence-112)复查[目标进展](#goal-progress-112)、[比较顺序](#goal-ranking-112)及 [PL02、PL21、PL32](#goal-scenarios-112)。已获确认。

**1.12 步骤 5.3 第 4 轮。** 按[预算与名单](../design.md#budget-roster-112)、[训练逐条交付](training.md#roster-cases-112)和[历史计划授权](user.md#plan-history-session-112)复查[日计划分配](#allocation-planning-112)、[冻结名单](#transfer-selection)及 [P09 历史计划](#plan-history-112)。见 [PL69～72](#allocation-checks-112) 和 [PL73～75](#history-plan-checks-112)。

**历史依据。** 1.10 第二轮按需求方确认简化 OPEN-050 收藏幂等，以本人精确表达为唯一业务依据，并沿用第一轮已复查的 [OPEN-047/048](training.md#dialogue-timing) 和 [OPEN-049](../design.md#ai-capacity) 的消费侧契约。1.10 第 6 阶段获准同步明确口答收下时间、报告缺证空场取数及后台领取协作。第 1 轮按已确认的[原场恢复](../design.md#dialogue-recovery)与[实时接话](../design.md#realtime-turn-capacity)补齐[原尝试核对](#dialogue-attempt-recovery)、[首页与关闭提示](#unsealed-dialogue-entry)及[补缺资格](#dialogue-capacity-effects)。第 2 轮按训练[逐次证据](training.md#occurrence-evidence)补齐[规划采用](#occurrence-adoption)、[自然运用晋级](#mastery-rule)和[报告原话定位](#report-occurrences)。第 3 轮对齐[首次强化跨日续练](#initial-drill-continuation)与[训练提交契约](training.md#drill-submission-paths)。第 4 轮按 [PL21](#pl21-allocation)核对默认分配、受控执行及报告统计。本次修订第 1 轮按 [OPEN-062](../design.md#dialogue-connect-confirmation)复查[原尝试回读](#dialogue-attempt-recovery)、[启动核对](#startup-connect-check)及 [PL51](#pl51-connect-check)。第 2 轮按 [OPEN-063](../design.md#summary)复查[PL48 的原场投入与报告截止](#pl48-report-cutoff)。第 3 轮按 [OPEN-064](../design.md#recovery)复查[笔记本原答恢复](#chunk-answer-recovery)与[历史入口](#history-answer-recovery)。第 4 轮按 [OPEN-065](../design.md#effects)复查[普通迁移结束与补缺](#transfer-completion)及 [PL07、PL19、PL50](#pl07-19-50)。1.11 第 1 轮按 [OPEN-066](../design.md#migration-adoption-transaction)复查[普通迁移需求及进展锚点](#migration-need-progress)、[同日补缺](#dialogue-capacity-effects)和 [PL21 跨日分配](#pl21-migration-need)。第 2 轮复查 [P09 迁移恢复](#history-transfer-recovery)及 [PL65](#pl65-transfer-recovery)。第 3 轮按[今日计划权限](user.md#today-session-boundary)复查[查询与首次发布](#ct-planning-004)、[跨日采用顺序](#plan-read-order)及 [PL66](#pl66-today-publication)。第 4 轮复查[报告取证与固定依据](#report-transfer-selection)及 [PL48 原场与补缺场对照](#pl48-two-scenes)。

| 章节 | 阅读重点 | 常用索引 |
| --- | --- | --- |
| [职责与边界](#responsibilities) | 模块权威职责、依赖与事务协作 | [模块职责](#模块职责) · [协作](#dependencies) |
| [业务规则与核心机制](#scheduling) | 专题、跨日需求、规划策略、固定计划及结果采用 | [候选与策略](#calendar) · [目标进展](#goal-progress-112) · [目标排序](#goal-ranking-112) · [名单](#transfer-selection) · [预算](#daily-budget) · [强化额度](#drill-allocation-planning-112) · [同条考察](#drill-order-planning-112) · [原子发布](#publication) · [跨日采用顺序](#plan-read-order) · [逐次采用](#occurrence-adoption) · [正式复习](#review-rule) |
| [场景详设](#scenarios) | 创建、日计划、采用、收藏、练习和结束 | [创建](#sc-planning-001) · [今日训练](#sc-planning-002) · [接通核对](#dialogue-attempt-recovery) · [启动核对](#startup-connect-check) · [笔记本原答](#chunk-answer-recovery) · [强化续练](#initial-drill-continuation) · [迁移需求与进展](#migration-need-progress) · [迁移采用](#sc-planning-007) · [原项资格](#dialogue-eligibility-112) · [迁移结束与抵扣](#transfer-completion) · [跨日迁移回查](#history-transfer-recovery) · [主动关闭与正常结题](#sc-planning-009) |
| [领域模型与状态](#model) | 实体、值对象、枚举、报告依据及状态 | [枚举](#planning-enums) · [值对象](#values) · [报告依据](#报告依据与快照模型) · [目标取证](#report-transfer-selection) |
| [数据模型与持久化](#storage) | 数据表、约束及任务恢复 | [表结构](#tables) · [报告作业](#report-job) |
| [接口契约](#interfaces) | 应用协调、HTTP 与失败恢复 | [任务授权](#ct-planning-001) · [采用](#ct-planning-002) · [今日计划](#ct-planning-004) · [历史计划](#plan-history-112) · [语块详情](#ct-planning-005) · [记录历史](#ct-planning-006) · [原场恢复](#history-transfer-recovery) · [报告](#ct-planning-007) |
| [质量约束与实施验证](#checks) | 受控事实、规则路径、实施联调 | [验收样例](#samples) · [预算及名单](#allocation-checks-112) · [历史计划验收](#history-plan-checks-112) · [目标覆盖与排序](#goal-scenarios-112) · [强化验收](#drill-checks-planning-112) · [PL07、PL19、PL50](#pl07-19-50) · [PL62～64 原答恢复](#pl62-answer-recovery) · [PL65 迁移原场恢复](#pl65-transfer-recovery) · [PL66 查询与首次发布](#pl66-today-publication) · [PL48 报告统计](#pl48-report-cutoff) · [重开截止对照](#pl48-two-scenes) · [PL51 接通核对](#pl51-connect-check) · [PL21 逐日复算](#pl21-allocation) · [跨日迁移分配](#pl21-migration-need) |

[主文档与实施约定](../design.md#planning-implementation) · [训练详设](training.md) · [训练事实契约](training.md#ct-training-003) · [用户详设](user.md) · [用户默认预算](user.md#ct-user-006) · [第 4 轮复验](../verification.md#revision112-planning-allocation-checks) · [第 1 轮确认](../progress.md#revision-112-planning-drill) · [第 2 轮确认](../progress.md#revision-112-planning-capture) · [本轮进度](../progress.md#revision-112-planning-goals) · [本轮复验](../verification.md#revision112-planning-goal-checks) · [接通核对复核](../progress.md#review-111-open062-planning) · [报告统计复核](../progress.md#review-111-open063-planning) · [原答恢复复核](../progress.md#review-111-open064-planning) · [迁移补缺复核](../progress.md#review-111-open065-planning) · [迁移需求复核](../progress.md#review-111-open066-planning) · [历史恢复复核](../progress.md#review-111-open066-history) · [日计划入口复核](../progress.md#review-111-open066-today) · [报告取证复核](../progress.md#review-111-open066-report) · [评审记录](../progress.md#revision-110-stage53)

<a id="responsibilities"></a>

<a id="职责与业务规则"></a>

## 职责与边界

### 模块职责

| 子域 / Python 模块 | 权威事实与决定 | 对外协作 |
| --- | --- | --- |
| 专题与目标（topics） | 创建后固定 TopicDefinition、稳定 Topic/Goal ID、实际起止、活动专题资格、结束原因 | 用户提供创建初值；训练按固定目标执行 |
| 训练规划（plans） | TrainingNeed、规则/策略、本人日期唯一 DailyPlan 及固定 DailyPlanItem、任务授权、固定单位与实际执行 | 查询训练 MethodRegistry 及版本、调配合法执行要求；应用传给训练 |
| 语块学习（chunks） | 个人唯一收藏与来源、初次/重新强化周期、阶段、掌握程度、唯一到期需求、正式复习与活动历史 | 训练核实定义、组进度、逐条实际表现及证据 |
| 能力画像（profiles） | 固定目标的首份充分可判的基线、最近实际迁移、缺证/待分析及证据视图 | 训练拥有专属评价和真实原声，规划按对应目标选取事实 |
| 进展与报告（reports） | 个人和专题实际投入、结束状态、固定 ReportBasis 及报告生成状态 | 通过训练授权查询取得事实和结束时已有证据，报告模型解释固定内容 |

依据 [PRD §3～§7](../../../docs/需求分析/MVP版PRD.md#plan)、[业务规则](../design.md#business-rules)、[跨专题归属](../design.md#topic-scope)与 [MVP 范围](../design.md#exclusions)。题目、角色、原声、证据判断与 Method SPI 仍由训练维护。能力画像在 MVP 体现为各目标与个人语块的真实表现，专题难度由本人确认。首期按固定预算和有效日任务执行，范围外的自由加练、多个同时活动专题、跨级或自动降级、自适应难度、通用规则 DSL 留后续版本。

<a id="dependencies"></a>

<a id="模块依赖与事务协作"></a>

### 模块组织与上下文协作

`coach/planning` 自己声明仓储与模型端口，使用训练公开的 MethodDescriptor、ExecutionSpec、ConnectedFact、SubmissionFact、AssessmentEnvelope、ChunkDefinition 等类型及只读查询。`application` 装配 app/worker 的相应工作单元，协调训练和规划在同一 PostgreSQL 事务提交；训练和用户模块保持各自的仓储与领域所有权。app 处理首页查询、首次发布、个人收藏、创建与关闭；worker 处理训练分析采用和规划持久报告。两个进程各自装配必要 Adapter，不通过彼此 HTTP 入口转发内部工作。[架构运行边界](../design.md#composition)

| 公开依赖 | 使用处 |
| --- | --- |
| [CT-USER-001/002](user.md#ct-user-001)、[CT-USER-006](user.md#ct-user-006) | app 逐次取得本人标识，写入核对来源和防伪值。普通读取创建初值及个人预算；最终发布采用个人预算的新计划时经用户权威仓储锁定读。 |
| [CT-TRAINING-001](training.md#ct-training-001) | 方法目录、冻结方法版本、执行规格验证、单位预留及起步条件。强化最低新增提交数只作方法估算。 |
| [CT-TRAINING-002](training.md#ct-training-002) | 应用调用 prepare_dialogue、save_prepared_dialogue、connect_dialogue（ConnectedFact）、prepare_question、accept_answer、seal_dialogue（SubmissionFact / EmptyRecord）；app 在接通结果未知时以原 DialogueCaptureRef 和本人锁内的共享 UoW 调用 load_dialogue_capture，完成启动核对后调用 list_active_dialogue_refs。新记录按规划授权核对首次空场原号。对已接通原场，锁外经 verify_dialogue_capture 核验实录，锁内按原接通身份收束。worker 依 adopt_analysis、complete_analysis 配合共同事务。 |
| [CT-TRAINING-003](training.md#ct-training-003) | RecordFact（含原场 DialogueContextSummary）、PracticeProgress、AssessmentEnvelope、SubmissionFact 及普通证据查询。按原号核对常规充分性、目标结果、实际日期及已采用评价，按原日项识别用途。读取原组进度并与规划原尝试的收下、采用状态核对。语块详情及历史按本人原记录号调用 get_record 核对收下事实、实际归属、当前作业和已采用评价；总结接通和主动关闭前以各自当前 UoW 调用 list_unsealed_dialogue_ids，合法结束以结束事务的 UoW 取 list_topic_end_facts。 |
| [CT-TRAINING-004](training.md#ct-training-004) | 候选、来源与最终定义核验；首次确认收藏的实际提交由规划负责。 |

Web 通过训练的[记录入口](training.md#dialogue-phase)按本人原记录号读取 RecordView.dialoguePhase。训练处理[实时接话](training.md#turn-admission)及终止原因，规划在共同收束后采用实际结果。[P09](#history-transfer-recovery)按原尝试定位已保存的迁移场次，Web 通过[训练记录查询与重试](training.md#transfer-record-recovery)访问本场状态，回听时由训练单独核验原发言权限。

### 业务事实归属

**DEC-012。** 普通查询、PlanningInput、规则计算、模型相关性判断、一般材料准备/保存、作业领取与报告文本生成在本人协调锁外。application 仅在创建/实际起算/结束、实际接通和收束、收下新答、确认首次收藏、评价采用及正式日计划发布的最终短事务中经规划取得本人协调记录锁。先本人，再必要账号、任务、训练记录/作业等行锁。关键写入及结束查询共享由 application 开启的 UoW，按同一 PostgreSQL 事务/连接绑定两上下文仓储，模块方法不得独立提交；事务失败整体回退。普通终止事实冻结仅属训练的独立技术事务，其间不改变规划状态或投入。普通领域读值允许有限滞后；真正新执行须复核当前资格，原已保存答卷的采用沿冻结身份及实际归属。详见[协调边界](../design.md#learner-transaction)。

<a id="scheduling"></a>

<a id="训练计划与任务编排"></a>

## 业务规则与核心机制

<a id="topic-config"></a>

<a id="专题配置与默认值"></a>

### 专题配置与生命周期

TopicTemplate 为开发时预设。MVP 内置技术面试，可用同一创建表单从空白自定义。TopicDefinition 是本人确认后固定的完整定义，由 Topic 和其 1..n 个 TopicGoal 共同保存。每个新专题、目标均分配独立正 BIGINT 身份，创建确认前只有客户端草稿/服务端建议，尚无 Topic/Goal ID。

| 字段 | 含义及默认 |
| --- | --- |
| `templateKey?` | `technical_interview` 或 null。模板仅提供初值，模板背景要求按预设校验；可自由修改目标与周期。 |
| `name`, `scene`, `background` | 专题名称、现实沟通场景、必要自述背景。技术面试预填场景英文技术面试，role/experience 取用户默认值且确认必填，project 可空；自定义 scene 必填，background 可空，自由文本表达当次背景。 |
| `goals` | 非空列表；每项 name、description、expectedPerformance、evaluationCriteria 必填，priority 可选，默认 normal。确认时按提交顺序分配目标 ID 和 ordinal；同名不等于同一目标。 |
| `durationDays` | 正整数自然日；技术面试预填 14。创建预览时按当前业务日期校验预计结束日期可表示，实际起算时再次核对。 |
| `selfAssessment?`, `difficulty` | Difficulty 初/中/高或跳过，自评空时取 intermediate，实际难度固定。 |
| `dailyBudgetMinutes` | 10、15、20、30 中一项，模板及自定义都优先用 CT-USER-006 的个人默认值；可由学习者修改确认。选择 10 时按[原提示](../design.md#today)提示可能只够一场对话。 |
| `strategyKey`, `strategyParameters` | 首期 `default_rules`、空覆写对象，服务端校验。扩展点保留按专题选择策略及参数的能力，MVP 运行和正式验收仅登记这一个预设策略，无在线编排规则配置。固定策略选择与实际每份计划采用的策略、规则版本是独立事实。 |

技术面试模板的默认目标顺序为描述项目经历、自我介绍、解释技术方案、回答临时追问；目标描述及表现要求沿原 PRD 的四个目标预填，可编辑。`scene` 与 `background` 转为训练 GoalSnapshot.scene/background 的已确认文本；技术面试包含岗位、经历、项目的必要实际背景，不把个人设置变化传播到已确认专题。自定义目标可由 AI 通过 `suggest_goals` 提供候选 name/description/expectedPerformance/evaluationCriteria，输入仅当次确认需用的场景、背景及自由描述，按渠道准入控制，经 Adapter 在锁外申请共享容量，未获得许可或调用失败仍可手工编辑。输出通过同一表单校验，未经确认不写业务表。建议、预览、取消均未形成正式专题或计划。

预览容量使用对话方法目录 10 分钟/场和首期每日至多一场新对话的约束，上限 `durationDays * min(1, budgetMinutes // 10)`，每个目标完成基线+迁移至少需两场，另有正常练习、个人任务及总结优先的实际限制。显示预计最多场次、`goalCount`、基于 `min(goalCount, estimatedSlots // 2)` 的可前后比较目标数上限，容量不足或仅能理论覆盖时明确提示未必覆盖全部目标。1 天专题按截止总结，不宣称有基线。用户可继续确认，报告按真实证据。该估计不确定未来日任务和训练记录。

确认时按本人、规范化完整输入与稳定 createKey 核验；在本人最终短事务检查当前待开始/进行中专题唯一性并插入 Topic 与全部 TopicGoal。重复同 Key 同摘要返回原专题，即使此前已结束；同 Key 内容不同返回冲突，另一意图已有活动专题则返回已存在。设置带入值仅供当前草稿，保存以学习者本次确认值为准。创建后定义整个固定（包含待开始），详情只读。调整需求时按[专题结束](#sc-planning-009)关闭再创建，产生新身份。新增目标数不必等于模板目标数。

<a id="业务日期与归属"></a>

### 业务日期与训练归属

业务日取 `shared.clock` 的试点配置时区（初始 Asia/Shanghai）及服务端真实时刻，TIMESTAMPTZ 保存 UTC，日期存 DATE。Topic.actualStartDate 在首次合法专题任务准备成功且共同提交时确定，计划终点 `endDate = actualStartDate + durationDays - 1`。尚未起算的专题参与日计划时按当天为预计第 1 天；只有首次成功准备才确定实际日期，次日仍待开始时按该新日拟起算。一日周期首练即总结迁移。错过截止日的仍进行中专题优先总结，结束时实际 `endedAt` 与计划 `endDate` 分开。

- DailyPlan 归本人及业务日期，可带待开始或进行中专题（planningTopicId）。日计划预算取纳入专题固定预算，否则取用户默认预算。个人任务不因计划引用专题而自动成为其实际投入。
- 对话在实际接通时固定真实日期与实际专题（必须是原任务的活动专题）；个人口答在收下时固定真实日期及当时实际进行中的专题，首练起算之前、结束后且无其他进行中专题为个人历史。已接通对话跨日收束仍用接通日。真实新提交必须由当前合法日任务授权，原分析重试沿历史 recordId。
- 首次收藏的实际新增归属在确认提交时取当时进行中专题；来源引用独立留存，重复表达保持原收藏身份及归属。旧语块生命周期跨专题延续，旧条目在新专题内的合法实际训练计入新专题投入，不计新收藏或新专题新增等级分布，也不入新专题迁移名单。
- 每日计划发布后固定原集合、顺序、分配及规划依据。专题结束释放活动专题资格，旧任务历史及真实个人学习继续；若同日已发布计划，新专题下一训练日参与。当日无正式计划且新建后存在可执行需求，返回首页按查询与首次发布流程自动生成。

<a id="calendar"></a>

### 规划需求与规则策略

TrainingNeed 从当前实际事实推导，DailyPlanItem 固定一次分配。以下键表示同一需求的规范化结构，用内部类型及 ID/业务日期组成，数据库保存为 NeedRef（结构字段见[共享值对象](#values)），同一键跨日可多次分配给不同 itemId。普通日常对话没有漏日欠账。

| NeedKind | 稳定 key 的组成 | 满足及继续条件 |
| --- | --- | --- |
| baseline | (topicId, goalId) | 首次采用证据充分且目标可判的常规无提示对话时满足。缺证或目标待核实则继续。 |
| daily | (topicId, goalId, planDate) | 本日有效常规实录；普通漏练或空场不形成跨日欠账。 |
| migration | (topicId, goalId, triggerRecordId) | 首次以基线记录为触发依据。再次迁移以最近已满足的普通迁移需求对应场次为触发依据。首次采用可判目标结果时满足本需求，未满足时跨日沿用原键。 |
| summary | (topicId) | 截止日或错过后待完成的一次总结义务，选定本场目标；可判定即正常完成，待核实保留。主动关闭停止后续执行资格。 |
| review | (chunkId, originalDueDate) | 是否仍到期及未正式结算决定，可由单条或迁移抵扣满足。 |
| initial_drill / remedial_drill | (chunkId, practiceCycleKey) | 同一强化周期达标才满足，可跨日使用同一训练组及冻结方法版本。 |

一个日计划项保存一个主要需求引用；迁移还可承担多个不同的到期需求，未到期观察条目只有观察用途。未满足需求从权威状态复算，采用事实和历史日项、组、原答引用持久化。原已完成日常或到期需求不再作为同一义务进入下一日，真正新到期和新强化周期有新键。无专题时只生成个人需求。

<a id="goal-progress-112"></a>

#### 目标覆盖与充分基线（OPEN-069）

**统一读取。** 规划以本人、实际专题、固定 `goalId` 为范围，从原日项及 `planning_attempt` 取得本场用途、原号、实际训练日、采用状态和已采用结果。按 `recordId` 去重。首次发布 POST 在本人协调锁外一次读取各目标所需的原日项和尝试事实，按同一读值推导覆盖、最近表现、基线、迁移进展和待分析保护。读取到待采用时即使训练稍后已完成也按本次读取的待分析状态处理。目标进展查询复用相同判据。核对训练事实时用 CT-TRAINING-003 读取同一原号，不跨包读取训练表。

| 原场状态 | 目标进展 | 其他影响 |
| --- | --- | --- |
| 准备、未接通或确认空场 | 不计覆盖。空场保留实际接通及结束事实，迁移或总结空场可成为最近实际迁移 | 准备不计投入，空场无有效时长、分析或抵扣 |
| 已接通未收束 | 不计覆盖 | 暂缓受影响目标，沿原号恢复 |
| 有效实录已保存，待分析或分析失败 | 不计覆盖，暂不进入基线或合格日常 | 已计投入。保护该目标及实际名单，沿原号等待或恢复 |
| 已采用有效对话 | 基线、日常、普通迁移及总结逐场计入 `effectiveDialogueCount`，含 `unverified` | 取实际训练日和本场结果。只按各自条件核对基线、合格日常及完成次数 |

**覆盖与最近表现。** 同一日项在 1.11 历史中若有两场已采用有效实录，分别计两场。1.12 首次空场后重开，只计已采用的有效场。重试、重复读取、同场多条语块及总结兼迁移不重复增场。强化与单条口答不计目标覆盖。按 `training_date,record_id` 降序取最近已采用有效对话，得到 `lastOutcome`、`lastTrainingDate`。无记录时两者为空。最近实际迁移另按[已结束的迁移或总结](#migration-need-progress)取值，空场或未采用场也保留原号。

**充分基线。** 原常规对话须已采用、`baselineSufficient=true` 且 `outcome` 为 `achieved` 或 `unachieved`。按[训练交付](training.md#goal-adoption-112)核对本场学习者回答的原声、确认转写、必要语境与反馈。首次满足时在采用事务内固定基线记录号和评价号，后续不替换。原用途为日常的首份充分常规对话也可建立基线，此场不计为基线后的新日常。迁移与总结均不建立基线。

**三种不同结果。** 仅有澄清请求或关键回答证据不足，目标待核实，交付 `unverified/false`。完整提问后沉默到时，必需信息确未给出时为 `unachieved/false`，无作答依据。两者均计覆盖，不能建基线或计合格日常。充分的未达成结果为 `unachieved/true`，可按原用途支持基线或迁移。非关键维度缺证单列，不推翻已核实的充分性。缺失、矛盾或身份不符的结果按[目标评价采用](#goal-result-planning-112)处理。

<a id="migration-need-progress"></a>

#### 普通迁移需求与进展锚点（OPEN-066）

[原场交付](training.md#transfer-per-record)以单场为单位。[原日项](#task-authorization)的主要 `NeedRef.key` 确定这场对话承担的目标需求。规划按本人、实际专题和固定 Goal ID 读取原日项与各次 `PlanningAttempt`。原日项用 `plan_id` 核对本人和专题，按 `goal_id` 定位目标。真实接通后的尝试须与原日项的本人、专题、目标和方法一致。每个普通迁移日项恰有一个迁移键，从 `need_refs.items` 按 `key.kind` 取出，与原日项核对。其他到期键不参与目标计数。

| 判断 | 取数与约束 |
| --- | --- |
| 本次需求是否满足 | 只取 `purpose=migration` 的原日项，按完整 `NeedKey(migration, topicId, goalId, triggerRecordId)` 归并。同一键可跨日关联多个日项，本版一项最多一次有效实录。历史同项有效多场各计覆盖，仍按原键判断首次满足。首次采用 `achieved` 或 `unachieved` 时满足，保留该次 `recordId` 和 `trainingDate`。仅有 `unverified`、空场、准备或待分析时不计完成。 |
| 完成次数 | `completedTransferCount` 为已满足的不同迁移需求键数。同键后续采用、重试及重复读取不再增加。截止总结按 `summary` 义务处理，不计入普通迁移完成次数。 |
| 进展锚点 | `latestCompletedTransferRecordId` 和 `latestCompletedTransferDate` 取最近一次已满足需求的首次可判场次。以该场实际训练日为日期。后续同键场次、分析完成日和任务收束时间不改变它。 |
| 最近实际迁移 | `latestTransferRecordId` 及相关字段从已结束的真实 `transfer` 场次取最近值，含空场重开和总结，按实际接通时点 `connectedAt, recordId` 降序取首条，保留该场 `trainingDate`。最近场待分析或为空时仍保留记录引用，评价为空。该场提供对照依据，与进展锚点分别计算。报告按结束时的[目标取证规则](#report-transfer-selection)固定最近场次及其证据。 |
| 原任务及语块 | 有效实录保存即停止当日接通。目标需求是否满足按已采用结果判定，各语块按原到期键独立结算。未满足的需求分别留给后续日计划。 |

**复算顺序。** 从已采用的原尝试及[当次固定效果](#adoption)读取本场结果。对每个原需求键，按 `adopted_at` 升序取第一条可判记录，同一时刻按 `connected_at, record_id` 升序确定先后。同一原项仅首次技术中断且确认空场后可按资格重开一次，重开场单独判定。对这些首次满足的记录按 `training_date, record_id` 降序取最近锚点。无已满足键时次数为 0，锚点为空。按同一规则计算首次采用前后的差异或重建历史，无需单独累计计数。

**读取一致性。** 在同一次规划事实读取中，从同一组原日项及尝试推导覆盖、最近表现、充分基线、合格日常、完成次数、锚点、未满足键和待分析保护。已分配的迁移键扣除已满足键即为未满足集合，按专题及目标限定。同一目标的未满足需求跨日再次分配时沿用原键。缺失原日项、迁移键或已采用结果，或出现同目标多个冲突的未满足键时，返回 `DATA_UNAVAILABLE`。不可将无法核实的目标当作首次迁移。

<a id="策略-spi-与规则组件"></a>

#### PlanningStrategy SPI 与规则组件

```mermaid
flowchart TB
    IN["PlanningInput"] --> STR["RuleBasedPlanningStrategy"]
    STR --> C["候选生成"] --> E["资格过滤"] --> R["优先级排序"] --> A["分配、去重及顺序保护"] --> D["DailyPlanDraft"]
    F["未来 AgentBasedPlanningStrategy"] -.-> D
    D --> V{"DailyPlanValidator"}
    V -->|合规非空| P["最终发布短事务"]
    V -->|空或失败| X["空态、等待分析或重试"]
```

| Python 接口或组件 | 职责 |
| --- | --- |
| `PlanningStrategy.plan(input: PlanningInput) -> DailyPlanDraft` | 策略 SPI 由规划拥有，策略及配置按稳定 key/version 显式注册。首期 RuleBasedPlanningStrategy 编排选定的规则；外部相关性端口只提供合法语义建议。未来 AgentBasedPlanningStrategy 生成同型草案，由相同 validator 约束；不合规可回落到 rule-based。 |
| `CandidateRule.generate(input) -> list[TaskCandidate]` | Baseline、DailyConversation、Transfer、Summary、DueReview、Reinforcement 六组候选规则。每个可练目标只产生一个下一步，原迁移未满足先沿原键，新键按充分基线或首次满足锚点生成。强化按周期、已交答卷和采用状态生成候选。纯业务函数，以事实推导可安排需求，不持久化。 |
| `EligibilityRule.filter(input, candidates)` | 活动专题、方法兼容、真实到期、目标进展、待续练、未分析影响等约束，各规则对含理由的资格作确定性判定。 |
| `PriorityPolicy.sort(input, candidates)` | 按[版本化类别与类内比较键](#goal-ranking-112)排序，配置化迁移阈值与目标优先级，不依赖模型随机顺序。 |
| `BudgetAllocationPolicy.allocate(input, candidates)` | 调配固定单位、单日最多一场新对话，选中普通迁移或总结时使用相关性结果及原到期键，强化按[已交事实](#drill-allocation-planning-112)整项分配，形成固定顺序及额度。 |
| `DailyPlanValidator.validate(input, draft)` | 对所得输入整体独立校验硬约束和完整性，核对目标资格、触发依据、冻结名单及到期路径、强化单位和同条考察先后，校验不合规禁止发布；未来策略同样适用。 |
| `DailyPlanService.read_today(principal, date)` | 只读取本人当日正式计划、实际资格及恢复入口。无正式计划返回 `unpublished`。不组装候选输入、不调用策略或 Adapter。 |
| `DailyPlanService.read_plan(principal, business_date) -> PlanHistoryView` | 从 [P09](#plan-history-112)按本人和所选业务日读原日项及消费。无正式计划返回 `unpublished`。只读，沿原分配展示，不调用今日发布流程。 |
| `DailyPlanService.get_or_create(principal, date)` | 仅由经写入核验的首次发布 POST 调用。先查同日计划，仍无计划时才组装输入、调用策略及 validator，按最终短事务复核并原子发布。普通空态和等待分析均不保存空 DailyPlan。 |

MVP 启动时只登记 `RuleBasedPlanningStrategy`，`strategyKey=default_rules`、`strategyVersion=1`、`ruleConfigVersion=1`，正式验收使用同一装配，规则和其参数通过代码与经校验的配置发布，历史计划记录实际采用版本和参数快照。策略选择与覆写参数属于专题固定定义；新日计划解析当前登记的策略/适用配置并保存实际版本，已有事项使用冻结的方法及业务依据。未知策略/版本或配置非法明确失败；不动态解析任意 DSL。Method SPI 和 PlanningStrategy 独立演进。

<a id="规划输入和候选资格"></a>

#### 规划输入与候选资格

首次发布 POST 确认仍无正式计划后，在本人协调锁外读取 `PlanningInput`。输入须含本人日期、活动专题及固定定义（可空）、起算状态与剩余周期、目标进展（覆盖数、最近表现和实际训练日、充分基线、最近实际迁移及结果、已完成次数、最近完成锚点和对应起点之后的合格日常）、未满足的原迁移需求键、个人语块学习状态、当前强化周期/原组和练习进度、尚待分析影响集合、预算来源和分钟数、方法目录及策略参数。使用公开查询取真实 SubmissionFact、专属结果和组进度。初次读取允许事实在读取期间变化；必需数据读取失败返回失败，不能以默认空历史代替。候选处理只使用获取到的实际输入，普通状态更新可有限滞后。

| 事实 | 候选生成与筛选规则 |
| --- | --- |
| 活动专题待开始 | 按今天拟起算，每个可练目标各生成基线候选。1 天专题直接总结；无实际起算之前不计算已经错过的周期。 |
| 活动专题进行中，有目标缺充分基线 | 按目标生成 `baseline`。仅首份充分可判的常规对话可以建立基线，已有基线保持原值。 |
| 已有充分基线 | 有未满足的普通迁移需求时优先沿原键续评。否则按[合格日常与迁移条件](#goal-ranking-112)为该目标生成一个 `migration` 或 `daily` 候选。 |
| 截止日/逾期仍进行中 | 只生成总结对话候选，优先接续仍需完成的原总结目标。可用空基线，待核实保留总结需求，后续日计划再安排，若本次有原总结未采用则暂停该专题所有新对话。 |
| 个人语块 | 首次未达标或重新强化周期开放时，按[原周期与已交答卷](#drill-allocation-planning-112)生成候选。已有组读取训练原版本及进度，原答未采用时先恢复原工作。按原到期日生成 review。同一语块原到期日不晚于业务日、未结算、无当日考察限制且未受保护时才可分配。 |
| 未采用的已交记录及已接通未收束的记录 | 受其影响的对应目标、组、语块及迁移观察条目暂不分配；已接通未收束或已交未采用的总结可能结束当前专题，故暂停该专题新对话；未受影响的个人需求、其他目标依资格正常规划。已关闭的原专题只影响相关个人状态，独立新专题目标可继续。 |

受影响集合 PauseScope 从 PlanningAttempt 的 connected、saved 及训练关联事实推导。普通预备材料不构成等待分析；已有日任务的原答分析失败只恢复被保存的工作，未授权额外记录。实际已经发生的结果即时采用，后续新需求进入下一次日计划。原记录跨日仍按实际专题及原范围保护，直到 empty 或 adopted 提交。当日执行还须检查同条考察，次日仍未收束或未采用时按原场实际范围保护。已发布项当前资格和最终执行授权都复核该范围。

<a id="summary-connect-after-seal"></a>

**总结接通前的原场核对。** 截止日或逾期时，若同一专题的普通对话尚未收束，按原规则排除其受影响目标和语块。仍有其他合格目标时，照常分配总结，固定目标、名单及预算。此时总结暂不可开始。若无合格目标，保留总结需要，按现有规则处理其他候选。原场为未收束或未采用的总结时，继续暂停该专题所有新对话。

总结任务的当前资格取本人、该实际专题下全部 `connected` 对话，跨日也查。任一场未收束时暂缓该总结，即使其目标不同或已冻结终止事实。原场全部提交 `saved` 或 `empty` 后，重新核对原日项、顺序、受保护范围和剩余单位。仍合法时可用当天原任务，已过期则按次日计划执行。`saved` 待分析只继续保护实际受影响范围。两类 `empty` 均在共同提交后解除本场保护，原空场无需等待分析。其他合法个人任务可执行。

<a id="首期策略参数与确定性优先顺序"></a>

#### 默认策略参数与优先级

<a id="goal-ranking-112"></a>

**普通迁移候选（OPEN-039）。** 首次迁移须在充分基线之后有至少一场该固定目标的新合格日常。再次迁移须在上次满足需求的场次之后有至少一场该目标的合格日常，且业务日期距该场实际训练日至少两天。新需求键的 `triggerRecordId` 取上述基线或最近完成锚点的记录号。覆盖数只参与排序。

- 合格日常须是原日项 `purpose=daily`、方法为 `conversation` 的有效实录，已采用、`baselineSufficient=true` 且目标可判。达成或未达成都算。`dailyAfterBaseline` 和 `dailyAfterLastTransfer` 分别统计其在基线或最近完成锚点之后的场数。按 `(trainingDate,recordId)` 严格晚于相应起点，原号去重。无相应起点取 0。同一记录不能同时是起点和之后的新日常。
- 若原迁移需求已分配但未满足，含缺席、空场或已采用待核实，按原键续评，保留原触发依据和 `NeedBasis.sourceRecordIds` 中的支持记录，无需重新积累日常练习或等待新间隔。原任务跨日后只供回查和恢复。新日项须重新核对专题、目标、待分析范围、预算及其他资格。
- 若已有采用的可判结果使该键满足，即使原项仍有缺证语块，也从未满足集合移除该键。本次迁移只留下尚未结算的到期需求。结束日及逾期总结按独立优先规则处理，1 天专题可直接总结。

| 规则配置字段（default_rules v1） | 初始取值 |
| --- | --- |
| `minDailyAfterBaseline` | 1 场 |
| `minDailyAfterTransfer` | 1 场（最近已满足需求的首次可判场次之后） |
| `minTransferGapDays` | 2 自然日（从该场实际训练日算起） |
| `maxNewDialoguePerDay` | 1 场 |
| `maxObservedChunks` | 3 条（业务上限，程序 validator 同样保护） |
| `categoryOrder` | summary, baseline, migration, recall, remedial_drill, daily, initial_drill |
| `relevanceDeadlineSeconds` | 5（调用期限，遵循首次发布请求总截止） |

配置代码对整数、正值及不可突破的业务上限验型，未知规则版本或非法配置不发布。业务硬约束（同日唯一计划、预算、真实资格、当前专题身份、重复到期路径及先无提示后提示）由统一 validator 实现。先比较类别，再按下表从左到右选第一处差异，均相同取专题确认顺序。

| 类别 | 类内比较键（依次，平局最终取目标 ordinal 或 chunkId） |
| --- | --- |
| summary | 仍需完成的原总结目标优先。首次选择依次比较有充分基线、优先级高、最近实际迁移状态（尚未迁移、未达成、缺证、达成）、距该次迁移更久、ordinal。无基线仍按其余条件选目标评本场。 |
| baseline | 优先级高、覆盖少、最近表现较弱、上次实际训练更早、ordinal。 |
| migration | 优先级高、有未满足的原迁移需求、已完成普通迁移次数少、最近表现为未达成或待核实、距最近实际迁移更久、首次迁移其余条件相同才比较覆盖少、ordinal。 |
| recall | 原到期日升序、收藏顺序（同到期日同等资格可任选已分配单条）。 |
| remedial_drill | 触发正式错误或遗忘的日期升序、收藏顺序，正在进行的同周期组接续；无需新建已存在组。 |
| daily | 优先级高、覆盖少、最近表现较弱、上次实际训练更早、ordinal。 |
| initial_drill | 有已交答卷且均已采用的未达标组优先，再排无已交答卷的需求。各类按实际确认收藏时间升序、chunkId。只准备首题仍属无答卷。 |

**比较输入。** 优先级按 high、normal、low。基线与日常取最近已采用有效对话，按无记录、未达成、待核实、达成优先。普通迁移用同一最近表现，未达成与待核实同档，先于达成。迁移和总结的距离取最近实际迁移日，未迁移优先。总结按最近实际迁移的目标结果排序，空场或无已采用评价为缺证。迁移对照不足不改变可判的目标结果。日期均取实际训练日。各类仅在前项相同时比较下一项。

模板同优先级且每天全勤、预算足够，无待分析时默认优先补齐四个目标基线，不按绝对第 7、14 天硬编码普通迁移。周期终点优先总结，所以短周期允许只有部分目标完成基线或迁移。高优先级不越过更高种类的候选；类内可在配置演进时调整规则，新计划才生效。受控 J01～J07 样本与规则自动运行的实际日程分别用于验收。

<a id="transfer-selection"></a>

<a id="迁移名单选择相关性任务及冻结"></a>

### 迁移名单选择与冻结

选择发生在 app 制定 DailyPlan 草案时（包括总结），不延到开始准备。候选集为本专题真实新增的本人语块（originTopicId 相同），无需先达标。排除受旧答待分析或未收束保护的条目。旧专题新增和个人原收藏条目不参与本场名单，仍可按个人资格分配单条。候选短引用 k1... 按 chunkId 稳定分配，模型只接收固定目标实际用途、必要的候选表达、双语释义（有必要时）及 usage，不发账号、履历、原话、复习计划、音频链接。

**收藏顺序。** 以首次确认新增时的 `planning_chunk.created_at` 作为 `savedAt`，按 `(savedAt,chunkId)` 升序。确认重复表达不改变顺序。此顺序用于名单、同日到期的单条、同日触发的重新强化及同类首次强化。模型的短引用只负责关联候选。

| 步骤 | 规则与输入输出 |
| --- | --- |
| 相关性任务 assess_relevance | 受准入限制的文字端口在本人协调锁外返回每候选 `{key, relevance: high/related/unrelated, reason}`，逐项一一对应，模型不决定名单、排期、等级或任务数量。 |
| 评价建议校验 | 严格 schema，重复/未知 key、非法分类、缺项或输出无效整份放弃，失败、不可用、短截止或无候选则使用空名单，仍可评合法本场。 |
| 程序筛选 | 仅保留 `high` 或 `related`，两者同等入选资格。先按原到期日从早到晚选到期及逾期项，同日按收藏顺序，已达自然运用的到期项也可选。还有空位时，按收藏顺序补未到期或无首次复习日且未达自然运用的条目，包括尚未完成首次强化的条目。取前 0～3 条。 |
| 分配与冻结 | 按选定顺序冻结 `ObservedSelection`、完整 ChunkTarget、相关性依据、基线 ID 和 GoalSnapshot。当前已到期且具备复习资格时，`reviewNeed` 指向原 `NeedKey(review,chunkId,originalDueDate)`，与本日项 `needRefs` 中同条引用一致。其余仅观察，`reviewNeed` 为空。 |

普通学习事实在草案生成过程中可变化，只要最终必要硬条件有效，仍发布原合规名单及原到期需求路径；实际接通复核原日期/资格，当时失效的复习需求不产生正式抵扣，真实观察仍可依训练实录记录。入选列表、隐藏目标及需求参考不提前暴露给学习者或角色模型。首次技术中断空场重开沿原目标、基线和完整冻结名单，包含仅观察项，不再调用相关性模型。跨日重新编排可选择新名单，仍保留历史原名单和未满足需求。统计实际成本使用本次实际 Adapter 调用，模型没有产出正式日计划时也可计入调用费用；未真实录音不计训练投入。相关性模型任务配置 `schemaVersion=1`, `promptVersion=1` 初始。在首次发布 POST 的草案生成过程中，app 通过 Adapter [共享容量许可](../design.md#ai-capacity)调用，取得许可与模型实际响应共用总期限初始 5 秒，整段均在业务锁和数据库事务外；未获许可或超时按空名单继续统一校验。未实际发送的调用不生成供应商用量或费用。

<a id="当日预算顺序与名单去重"></a>

<a id="daily-budget"></a>

### 任务排序、预算分配与需求去重

<a id="allocation-planning-112"></a>

**按剩余预算分配。** 已筛选候选按[类别及类内顺序](#goal-ranking-112)逐项试放。先放选中的总结、基线或普通迁移，再放其余到期单条、重新强化、日常和首次强化。每天至多一项对话。每项按原方法版本的 `reservedMinutesPerUnit` 乘完整单位数预留，余量不足时跳过该项，记录未选原因并继续检查后项。日常只有在单条和重新强化后仍余至少 10 分钟才分配。分配顺序固定为推荐顺序，独立任务按[执行资格](#drill-order-planning-112)任选。

**原到期键去重。** 迁移或总结入选后先冻结名单，将其中实际承担的原到期键从单条候选移除。每键只占一个日项。仅观察项不占用复习单位，正式抵扣也不另占口答单位或 2 分钟。无关、未入选、其他专题或个人原有的到期语块仍可按预算排单条。未分配或已承担但未抵扣的需求保留原日期。若同条另有强化需求，按预算独立分配，执行时先无提示考察。

**校验。** 以同一份 `PlanningInput` 和本次已校验的相关性结果重算选取顺序及承担的原到期键，核对完整名单、`reviewNeed` 与日项 `needRefs` 的对应关系、顺序和总预留。重复键、漏配应承担的键、把观察项当作到期项或单位数错误均拒绝整份草案。相关性失败按空名单重算，其余合法需求正常分配。

| 活动 | 分配与消费 |
| --- | --- |
| baseline/daily/migration/summary | 一个固定 10 分钟单位（含反馈）。首次实际接通消费一次。首次技术中断确认空场时，按[原项资格](#dialogue-eligibility-112)可重开一次，沿原单位。有效实录保存或第二次接通后均停止新接通。 |
| recall | 一条一个 2 分钟单位；真实提交才消费，保留原到期 needKey，无论最终是否正式结算。另次考察须有新日任务、新组和新题。 |
| initial_drill | 无已交答卷分配 2 单位（4 分钟），有已交答卷且均已采用、未达标时分配 1 单位（2 分钟）。每次真实新提交含参考后重答均消费 1 单位。 |
| remedial_drill | 有效新周期或未达标续组均分配 1 单位（2 分钟），达标即停。 |
| 原答分析重试、回听、试听 | 沿原记录/真实历史，不追加任何执行单位。 |

<a id="drill-allocation-planning-112"></a>

#### 按已交答卷分配强化日项

**读取。** 按本人、语块、强化类型和 `practiceCycleKey` 确认当前需求。未绑定组时，核实该周期尚无已交答卷。已有组时按 `activePracticeId` 和原版本调用 CT-TRAINING-003 的 `get_practice_progress`。从同一份规划事实读取该周期全部原尝试，按原 `recordId` 去重，核对 `submittedAttempts`、采用状态和 `methodSatisfied`。已收下的答卷含待分析、失败和已采用的记录。准备、试听、未交重录和旧日分配均不计。

**筛选。** 同条受旧答或未收束原场保护时，按 `PauseScope` 暂缓新分配。已交原答尚未采用时，保留原号及恢复入口。已达标或周期已失效时不再分配。已有绑定却查不到原组、身份或版本不符、提交数与尝试不一致时重读相关事实，仍无法核实则返回 `DATA_UNAVAILABLE`，不按零提交处理。已绑定但未交的原组保留原身份和未交题。

| 读取时的有效需求 | 新日项的 `minUnits` 与 `requestedUnits` | 预算边界 |
| --- | ---: | --- |
| 首次强化，尚无答卷。含无组、只准备首题、前日已排未练 | 2 | 余量至少 4 分钟才整项分配。 |
| 首次强化，至少一份答卷，均已采用且组未达标 | 1 | 余量至少 2 分钟。即使没有可核实的有答情境，也只分配一次。 |
| 重新强化，新周期或原组未达标 | 1 | 余量至少 2 分钟。 |
| 有待采用答卷、已达标、周期失效或受旧答保护 | 不生成可分配候选 | 恢复原答或保留历史。 |

**排序与校验。** 先按[类别顺序](#首期策略参数与确定性优先顺序)筛选和排序。首次强化先排有已交答卷的续组，同类按收藏时间、语块 ID。准备未交不取得续组优先级。按原方法版本的 `reservedMinutesPerUnit` 计费，每次 2 分钟。余量不足时跳过该项，继续检查后续候选。校验器按同一输入独立核对每个强化项的资格、原周期、组、版本及准确单位数，拒绝多分、少分和重复分配。受控样本可限制选取数量，已选项仍须完整分配。

**估算与执行。** `get_remaining_drill_units` 只表示理想达标所需的最低提交数。已交一份且已采用但无法核实有答，累计 1 / 0 / 0 时，该估算为 2。次日余 2、4 或 6 分钟都只分配 1 单位。当日是否还能交，取已发布的 `allocatedUnits - usedUnits` 及[实时资格](#drill-order-planning-112)。首份答卷已采用且仍未达标时可使用当天原第二次。达标立即停止，剩余单位留在当日原项。跨日重新分配，旧日单位不结转。

**日内顺序。** 同一语块的单条或名单内考察在强化前。不同语块、无关对话和其他合法独立任务可从任一入口先做。首练准备前完成的个人旧语块任务按真实提交时状态归个人；起算至专题结束前归该专题。两者共用原预算。

单位分钟及实际分配从发布时固定，不随策略升版、任务达标、失去资格或预算设置变化释放重排。用整数计算：

```text
plannedMinutes = Σ(item.allocatedUnits × item.unitMinutes)
usedMinutes    = Σ(item.usedUnits × item.unitMinutes)
unconsumedMinutes = plannedMinutes - usedMinutes
unallocatedMinutes = adoptedBudgetMinutes - plannedMinutes
0 <= usedUnits <= allocatedUnits; plannedMinutes <= adoptedBudgetMinutes
```

`unconsumedMinutes` 包括已失去资格、未完成和达标后原未用单位，仅供查看；`unallocatedMinutes` 是最初未分配预算，不再自动利用。真实实录时长与上述估时分别统计。UI 总待复习为本人实际 `nextReviewDate <= today` 的条目数（含待分析、今日未安排等），今日可练读已分配项及实时资格，可执行数字与待办数量各有含义。顺序对象 `order` 固定为严格正整数 1..n，只用于分配、展示与首页推荐。`orderGroup` 标记同原到期日期且同优先级的单条，其他独立任务同样可先做。未提交的本地重录不消费。任意入口只取得原 taskId，不能新增预约。

例：20 分钟，迁移观察 A、B（均到期），独立到期 C、新首次强化 D。分配迁移 10、C 2、D 两题 4，共 16，A/B 的 review NeedRef 已由迁移承担。B 未抵扣仍保留原日期，C 及 D 可按既有资格继续；余 4 不新增任务。若原专题关闭，迁移项及原分配保留但失去执行资格，A/B 原到期需求留后续计划。该日即使全部项目失去资格也不生成第二份正式计划。

<a id="publication"></a>

<a id="每日正式计划生成与发布"></a>

### 每日计划生成与发布

[今日计划权限](user.md#today-session-boundary)区分只读查询与首次发布。首页在确认当前会话有效后先查本人当日计划。已有正式计划直接进入，尚未发布时首页自动发起一次 POST。提醒、历史、笔记本、专题详情及原答恢复均不触发日计划发布。

```mermaid
sequenceDiagram
    participant W as Web 首页
    participant A as app
    participant U as 用户
    participant P as 规划
    W->>A: GET /planning/today
    A->>U: 核验当前会话
    alt 身份或查询失败
        A-->>W: 失败，停止自动发布
    else 核验通过
        A->>P: 只读本人当日计划及状态
        P-->>A: 已发布或尚未发布
        A-->>W: TodayView
    end
    opt 当前会话有效且本次查询返回 unpublished
        W->>A: 自动 POST /planning/today
        A->>U: 重新核验当前会话
        Note over A: 核验精确来源及防伪值
        alt 核验失败
            A-->>W: 拒绝请求
        else 核验通过
            A->>P: 查询或首次发布
            P-->>A: 正式计划、空态、等待分析或失败
            A-->>W: 返回本次结果
        end
    end
```

**首次发布的规划处理。** 下图从 POST 通过写入核验开始。相关性调用与草案校验在本人协调锁外，最终提交仅在仍需发布时复核必要条件。

```mermaid
sequenceDiagram
    participant A as app
    participant P as 规划
    participant U as 用户
    participant T as 训练
    participant X as 相关性 Adapter
    A->>P: 查本人当日正式计划
    alt 已发布
        P-->>A: 原计划和当前资格
    else 仍无正式计划
        P->>U: 按需普通读取个人预算
        P->>T: 查询方法及实际事实
        Note over P: 按原场用途与采用事实推导目标候选
        opt 需要迁移相关性判断
            P->>X: 受限候选和目标
            X-->>P: 相关性或空名单降级
        end
        P->>P: 比较同类目标，分配并校验草案
        alt 无可分配项
            P-->>A: 重查原计划，仍无则返回相应空态
        else 校验失败
            P-->>A: 整份拒绝
        else 草案合规且非空
            A->>P: 取得本人协调锁
            A->>U: CT-USER-001 复核本次 POST 的原会话及本人
            alt 原会话已失效或身份核验失败
                A->>P: 结束事务，不发布草案
            else 原会话及本人一致
                A->>P: 先查同日正式计划
                alt 已有计划
                    P-->>A: 原计划和当前资格
                else 仍需发布
                    P->>P: 复核日期、专题和必要条件
                    opt 采用个人预算
                        P->>U: 同一事务锁定读取预算
                    end
                    alt 硬条件有效
                        P->>P: 原子插入计划和全部项
                        P-->>A: 返回正式计划
                    else 硬条件失效
                        P-->>A: 释放锁后刷新输入或提示重试
                    end
                end
            end
        end
    end
```

**查询与首次发布。** [CT-PLANNING-004](#ct-planning-004)按请求分别取得本人和服务端业务日。GET 查询成功且未发布时返回 `unpublished`，供首页判断是否需要首次发布。POST 在通过权限校验后先读原计划，已有计划时直接返回。仍无计划时才进入下述候选流程。任务集合与预算以正式计划为准，已发布的每一项另查当前资格。

候选生成、相关性短调用、规则分配、整份草案校验在本人协调锁外。validator 对所读取 PlanningInput 核对以下硬约束：本人和日期，所有需求来源合法、目标资格及迁移需求键与所读进展一致且同一需求只分配一次、方法/版本及相应输入合法，待分析影响，固定目标与专题归属、最多一场新对话、名单最多三条且只考察本专题新增、跨路径原到期需求去重、同条先后、强化单位与预算总量。默认策略按所读目标进展复核候选类别、比较顺序和支持记录。一个合法非空草案必须固定 `plannedDate`、预算来源/采用值、`planningTopicId`、策略/配置、输入依据、每项目的/版本/顺序/目标、选择理由、NeedRef 和固定单位，禁止部分发布。

**最终复核。** 应用在共享 UoW 内取得 `planning_owner` 本人协调锁，依[用户侧发布权限](user.md#today-session-boundary)经 CT-USER-001 重新核对本次 POST 绑定的原会话和本人，再查本人当前业务日的正式计划。原会话已退出、到期或被替换时，结束本次请求，拒绝原草案。即使同一账号已重新登录，也须由新会话另行查询。会话失效返回 401，身份存储不可用返回 503，均不写计划、日项或依据。已有计划时直接返回其原分配和当前资格。仍无计划且草案非空时，复核本人、实际业务日、活动专题身份及状态、影响首练和总结的起算条件、固定定义、目标、方法及版本和适用预算。采用专题预算时按该专题固定值核对。采用个人预算时才调用 CT-USER-006 的 `lock_default_daily_budget`，在同一事务内锁定账号行并比较当前有效值。

**硬条件失效。** T1 关闭后改为 T2、原无专题变为有专题、业务日变化、适用预算变化或其他硬条件不符时，旧草案不能发布。释放锁后在本次请求剩余期限内可重新读取输入并生成、校验一次。仍失效或超时则提示重试。规则非法、超预算、重复需求或缺必需数据时整份拒绝。空草案在返回前核对是否已有其他请求发布。若仍无计划，按实际原因返回 `empty` 或 `waiting_analysis`，不保存空计划。

<a id="plan-read-order"></a>

#### 跨日迟到采用与草案发布顺序（OPEN-066）

**判定依据。** 按 [DEC-012](../design.md#migration-publication-order)使用本次 POST 生成该草案时实际读取的学习事实。GET 查询和 POST 到达时均未固定候选，最终提交只复核必要硬条件。同一目标的覆盖、最近表现、基线、合格日常、原需求、锚点、已采用结果、相关语块及受影响范围须按[同一组原事实](#migration-need-progress)核对。若原场在多次读取之间完成采用，按本次读取的原尝试状态统一解释该场。读到待分析时保留本场受影响范围，读到已采用时核对该场效果及对应排期。普通学习事实在读取后变化时，硬条件仍有效即可发布原合规草案。已发布项失去资格时保留原选择和预留，执行前按当前事实复核。

以 [PL21](#pl21-migration-need) 第 7 天 P 迁移原场 71 为例。目标已判、D 独立流畅、C 缺证，有效实录保存即停止接通。第 8 天尚无正式计划，默认策略按以下顺序处理。

| 采用时点 | 草案和最终发布 | 采用后的学习状态 |
| --- | --- | --- |
| 在 POST 读取规划输入前已采用，含 GET 之后才采用 | 所读事实已有 71，安排 S 迁移和 C 单条，预留 12 分钟 | 71 满足 P 本次需求，D 第 10 天到期，C 单条沿原到期键执行 |
| POST 已读到 71 待分析，采用先于最终发布 | 读取时排除 P 及本场 C、D、B。硬条件有效时原草案只安排 S 迁移，预留 10 分钟 | 采用即时更新 P 和 D，C 原到期日仍为第 7 天，留后续日计划 |
| 先发布，再采用 71 | 只含 S 的计划保留，重新查询仍返回原计划和当前资格 | P 以 71 完成一次，D 第 10 天到期，C 留后续 |

若 71 的目标待核实，读取前已采用时沿 P 原键续评；读取后才采用时，原合规草案仍只安排 S。若 71 首次中断为空场，73 同日重开并保存，按同一规则读取 73。仍待分析时保护 P 及完整名单 C、D、B。若 73 已采用且可判，首次满足记录为 73，71 无评价和抵扣。硬条件变化触发重新读取时，以新草案实际读取的事实为准。详见 [PL66](#pl66-today-publication)。

日计划及全部项一次写入，数据库 UNIQUE(user_id,business_date) 保证唯一；唯一冲突时回退本次写入并重查原计划。响应丢失时先用 GET 核对。已经发布的旧安排不可被此后的新策略、设置或专题覆盖。

<a id="task-authorization"></a>

### 任务授权与执行身份

<a id="drill-order-planning-112"></a>

#### 同条无提示考察与强化资格

**判定范围。** 用本人、当前业务日、`chunkId` 核对已发布日项。考察取同条 `recall` 及 `migration`、`summary` 的完整冻结名单 `frozenSpec.observations`。仅观察项也受保护，包括尚未到期或尚无首次复习日的条目。另查本人原尝试，跨日仍待收束或待采用时按原实际范围保护。旧日未执行的任务、未获分配的待办及无关任务不形成先后限制。

| 对应考察事实 | 同条首次强化、续练和重新强化 |
| --- | --- |
| 当日仍可开始、已准备、执行中、待收束或首次技术中断空场仍可重开 | 暂缓。只查原日项及等待状态，原额度、组和题保留。即使对话单位已用也要判断是否仍可重开。 |
| 原答已收下、等待采用或分析失败 | 暂缓，沿原号恢复。专题关闭或跨日不解除已交原答的保护。仍未采用时受影响语块不生成新分配。 |
| 已采用，含目标或语块待核实、未抵扣、恰当替代 | 前项结束，复查现有强化需求、原组及剩余单位。有合法原日项即可继续，当天新需求留后续计划。 |
| 原考察已失效且无待收束或待采用原答 | 如专题关闭后原对话不可接通，或已确认空场不能再重开。按当前资格继续原个人强化。 |

**统一检查。** 规划从原日项和尝试复算该条件。首页、提醒、任务详情及笔记本用同一判断。应用开始、准备、返回题面、重开、换题和真实新提交时复核。准备材料和普通保存仍在锁外，保存或返回前复查，失效时保留原历史。真实提交先核对原 Key。已收下的同载荷重放直接回读，变更任务、题或录音返回冲突。确为新答时在本人协调事务内用同一业务日再查。受限时不创建答卷、作业，不开放参考或消费单位。其余任务以自身真实资格执行。

**身份及可见性。** 仅用本人权威记录确定语块。应用查原组、原题或请求参考朗读时，同样核对保护条件。已知题号及参考已开放均不能跳过检查。先按原号回查已交记录、原声和作业，保护解除后按原开放事实查已交题。新题及未交原题必须另有当日授权。普通笔记本查阅不改变日期或考察资格。

CT-PLANNING-001 提供 `authorize_prepare` 普通查询、`accept_prepared` 绑定真实对象、最终 `authorize_connect` / `authorize_answer`、`record_connected` / `record_empty`。使用当前日任务、本人、关联组/题/recordId、固定方法版本与 NeedRef、同条先后及资格校验。训练的 `taskId = DailyPlanItem.id`，`planDate` 为其计划日期，`planningTopicId` 为该计划纳入专题（可空），真实 `topicId/trainingDate` 只在接通或新口答提交时通过 ExecutionScope 确定。口答跨日新执行引用当前日项，强化可续原组；recall 每个新日任务用新组和新题，未交旧题只保留历史。

| 用途 | 训练 ExecutionSpec 的专属输入 |
| --- | --- |
| baseline、daily | 由固定 TopicGoal 和 TopicDefinition 映射 GoalSnapshot（仅固定 Goal ID、name/description、expectedPerformance、evaluationCriteria、scene、background、difficulty）；avoidScenarios 来自训练公开实际历史情境摘要。 |
| migration、summary | 同上，冻结指定 baselineRecordId（可空）、完整 `observedChunks` 和同序 `observationChunkIds`。基线须同本人同专题同 Goal ID。首次空场重开沿原基线和完整名单，不因到期状态变化增删或重排。 |
| initial_drill / remedial_drill | 固定 ChunkTarget，当前周期的原 `practiceId`（未绑定时为空）及允许接续的 `questionId`。续练使用今日 `taskId` 及原组版本，重新强化沿原 `focus`。即使冻结分配时尚未建组，也按当前周期的有效绑定核对。 |
| recall | 固定 ChunkTarget 与本日唯一记载的组/题（新准备时为空）；到期 needKey 及档位只由规划保存，不交给训练模型。 |

一次实际准备由原 Key 身份去重。准备先查已发布任务当前资格，若仍可执行则生成材料；一般材料生成及普通保存不取得本人协调锁，应用在保存及返回题面前普通复核资格和同条先后。首次专题准备若触发实际起算，则 app 经过本人协调短事务再次核对待开始专题、当前日合法任务及原准备请求，训练 save_prepared_dialogue 保存与规划 accept_prepared 实际起算共同提交。关闭先提交禁止旧任务起算；普通准备如遇关闭可留技术历史，后续新执行拒绝。准备跨日后老日任务不能产生新接通或新提交，必须用当天新任务；已交原答及已接通原通话收束仍走原记录和实际归属。

真实接通前，app 在本人锁外按[每场预留](../design.md#realtime-turn-capacity)取得各组容量、识别许可并准备媒体。进入最终短事务先取得本人协调锁，app 一次采样 UTC 毫秒时点与场内单调时钟，按同一 UTC 时点换算业务日期，作为 `authorize_connect` 的 date。规划核对原任务计划日、有效专题身份、prepared attempt、当前真实资格及单位，取得可信 ExecutionScope。总结在此处还须通过[原场核对](#summary-connect-after-seal)。训练按该 scope、原 connectedAt 和同一 UoW 条件接通，返回训练权威 [ConnectedFact](training.md#dialogue-timing)。

app 在提交前核对返回的 recordId、userId、taskId、planDate、planningTopicId、topicId、method/version 与原授权及日项一致，connectedAt 等于该次 UTC 时点，trainingDate 等于 scope.trainingDate 和按 connectedAt 推导的业务日期。核对通过后，以原授权和事实投影调用 `record_connected(auth, fact.recordId, fact.connectedAt, uow)`。规划以原授权确定当次资格，保存训练返回的精确接通时点、原真实归属及 AttemptScope，并按原分配条件消费一次。采样后事务即使跨午夜仍沿同一业务日，两方不重新取时。若在午夜之后才采样且旧计划日失效，拒绝此次新接通。两方同一 UoW 提交成功后 app 才发 connected，提交失败整体回退，提交结果未知时应用保留原登记，按[接通核对](#dialogue-attempt-recovery)重读原尝试。确认已接通后沿原单位及原计时零点处理。许可不可用且尚未接通时保持 prepared 及原分配；已接通后许可失效按训练原场技术中断收束。旧专题终态后，未执行对话或原空场重开均拒绝新接通，已接通先依原会话收束。对话 originalDueDate 要求对应已在本日分配给该迁移的 review NeedRef，接通保存当时真实档位/到期/阶段；失效需求仍保留名单观察事实，但不得换成另一日期正式结算。空场重开引用已用单位，第二次接通即用完机会。

真正新口答在音频验证封存后进入本人协调短事务，先按本人+原提交 Key 查训练原 record，如已收下同事实返回原时间与身份。确为新提交时 app 一次采样可信 UTC 毫秒时点 submittedAt，换算业务日作为 authorize_answer 的 date，并校验本人、当前日项、组/题、当前需求、同条考察、原到期身份及实际剩余单位，取得 ExecutionScope。训练 accept_answer 接收该同一时点，规划在 adopt_submission 核验 fact.submittedAt 等于本次采样并符合原授权日期，同事务保存实际投入、首次参考开放及消费一单位。采样后短事务跨午夜仍沿原合法业务日，采样已跨日时拒绝旧日项的真实新执行。失败整体回退；已保存的重复请求依原作答固定的时间、日期及归属恢复。若失去资格，则拒绝新作答、不得开放本次参考及登记额外工作；已保存的原答仍可查和重试。原日计划未用单位不得转给新需求。普通准备或无提示题的目标及参考均按照训练契约的可见时点投影。

历史避重情境：按 CT-TRAINING-003 的本人、实际 topicId 与 goalId 查询常规及迁移场次，取 `RecordFact.dialogueContext` 的已冻结 ScenarioSummary，按实际使用日期及 recordId 去重；另保留指定基线及本需要曾有的迁移情境。不另复制原声或根据当前 topic 重新构造历史目标。同日新场只限首次技术中断空场的合法重开。次日按未满足的目标与语块需求分别规划，使用新日项。原目标已经可判且已采用时，仅有未结算的到期需求参与后续规划。原已交分析工作绝不重新授权新答。

<a id="adoption"></a>

<a id="学习状态与结果采用"></a>

### 训练结果采用与事务边界

<a id="两次事务与幂等身份"></a>

#### 作答保存与结果采用

应用从训练核实真实 record、owner、task、method/version、原日期/实际归属、固定目标、组/题及结果版本，规划根据已发布计划及 AttemptScope 处理。训练返回的原接通、结束、时长与收下时刻由训练提供并经规划核验采用，规划索引只保存现有业务所需的实际时点与时长。每个 recordId 对应唯一 PlanningAttempt，只有对应评估可采用一次。`assessmentId` 唯一；原请求重复查询既有记录和效果，不从当前学习状态填造旧前后值。应用经 planning_owner 行锁统一关键事实的生效边界。

| 提交点 | 权威核验及规划生效事实 |
| --- | --- |
| 普通准备回存 | 应用普通查询当前任务资格，训练按 Key 保存；规划仅绑定准备记录 ID 或原组/题（cycle 匹配，若已绑定重取原值），准备归属实际为空。不消费单位，不改学习阶段。首次专题起算是例外，准备确认及实际起算同本人最终短事务。 |
| 最终接通 | app 以同一时间采样授权并核验训练 ConnectedFact，规划使用事实投影保存原 connectedAt、实际日期与专题及当场资格；首次消费对话项的一个已分配单位，条件更新 prepared attempt 至 connected。合法空场重开沿原单位，保留首次空场关联。 |
| 收束 empty | 两类空场均只接受训练真实 EmptyRecord，按原 connected attempt 的真实接通身份和同一结束事实核验后共同提交 empty、endReason；captureElapsedMs 只用于核实技术历时，规划不记有效时长、submittedAt 或分析作业。已消费对话单位留存，按原任务核对首次技术中断空场的重开资格。 |
| 事务一 | 新口答最终授权检查原固定单位与原需练身份，先按 Key/recordId 去重。训练 SubmissionFact 与相应实际资格/原接通身份一致且 validRecord=true；保存实际归属、日期、权威 actualDurationMs、submittedAt 及适用参考状态，对话沿接通时已消费单位，口答真正收下才消费单位。口答 submittedAt 与 trainingDate 同源于本次最终事务内的服务端采样，保存及采用时沿原时点。第一份初次强化有效口答收下时阶段改 drilling。与训练原答及唯一分析作业共同提交。 |
| 事务二 | worker 应用已取得协调锁并通过训练核验当前有效领取，核查原事实及 AssessmentEnvelope、正确专属类型、method/result/schema/version、原目标与范围，对每条实际业务事实采用。条件更新 saved → adopted 并固定 assessmentId，保存活动及效果。普通迁移保存本场目标结果，按原需求键核对首次满足记录，再独立核对逐条结算及后续需求；与训练评价、规划的必要结束状态/报告依据及 complete_analysis 的成功标记共同提交。 |

对话结束事实可在训练原记录中提前冻结，但不产生 SubmissionFact。规划保持原 connected attempt，无额外时长、分析、正式结算及投入，专题关闭仍须等待训练与规划共同提交 saved 或 empty。有效对话收束以原 ConnectedFact 为身份，训练 `seal_dialogue` 返回的 SubmissionFact 中 connectedAt、trainingDate、topicId 与原 attempt 一致，endedAt 与实际历时依训练 [DialogueEndFact](training.md#dialogue-timing) 校验。实际时长直接采用 fact.actualDurationMs；即使音频部分缺失、跨午夜保存或分析延迟，也沿原日期、归属及可信历时。由训练核实 [实录依据](training.md#valid-capture-112)，规划按同一原场的 `SubmissionFact` 或 `EmptyRecord` 分别记入有效投入或空场历史。只有已收下的有效实录计投入；口答仍按真实录音时长及实际收下归属。

重要约定：原 Key 相同、相同输入返回原已保存/收束记录，若不同录音/规格返回 REQUEST_KEY_CONFLICT。相同 recordId 的原 SubmissionFact 不重复消费和登记；相同 recordId+assessmentId 及相同事实已采用返回当次冻结效果；任何不同身份、非法版本/专属类型、目标或本场范围不符合冻结值时拒绝整个事务，保留原答及重试入口。正式复习再以原到期身份唯一结算，非正式评价仍逐条记历史。所有外部模型、音频准备、普通查询和分析重试领取在协调锁外；实际学习状态、关闭截止依据及日计划唯一性在最终短事务生效。

<a id="专属评价的实际采用"></a>

#### 专属评价采用与幂等身份

<a id="goal-result-planning-112"></a>

#### 目标评价采用与进展回查

**原场核对。** 训练按 [CT-TRAINING-002/003](training.md#goal-adoption-112)交付有效 `SubmissionFact` 及 `AssessmentEnvelope`。应用在事务二核对本人、实际专题、固定目标、日项、原号、接通事实、实际训练日、方法版本及结束原因。训练核对冻结情境。规划按原日项 `purpose` 决定用途。常规对话使用 `ConversationAssessment`，迁移和总结使用 `TransferAssessment` 及本场 `DialogueContextSummary`。基线和日常都须交付本场充分性。

**证据处理。** `baselineSufficient=true` 必须有可判结果和能定位确认原话、原声及反馈的本场回答依据。核对 `baselineEvidence`、`outcomeRefs` 与训练已核实引用。缺证时保留可核实部分及理由。错记录、跨场引用、错目标、错说话方、越界引用、空充分性依据或 `unverified` 与 true 同时出现等矛盾均拒绝采用。事务二整体回退，保留有效实录和原工作。缺证的合法评价正常采用。重复交付同一事实只回读原效果。

**进展与时序。** 采用与原场结果投影、首次基线写入、任务影响及作业成功共同提交。失败时不增加覆盖。迁移和总结均按指定基线核对对照，缺少比较条件时保留可判的本场目标结果。原专题关闭后的迟到采用只更新原专题实际历史及相关个人状态，固定报告仍读截止时依据。已发布日项和当时的规划依据不因晚到结果而重排。

| 方法与条件 | 规划采用算法及本日实际状态 |
| --- | --- |
| conversation · baseline/daily | 核对同一目标及本场 `baselineSufficient`、`baselineEvidence` 与 `outcome`。首次充分可判时条件写入基线，已有基线不覆盖。基线不足时保留需求。日常采用后结束本日项，仅有合格日常才参与迁移触发。 |
| transfer · migration/summary | 先核实原记录的基线引用、固定名单与本场 observationChunkIds，按[逐次采用](#occurrence-adoption)核对 ChunkObservation，逐条保存实际表现并结算正式需求；按[目标需求](#migration-need-progress)确定首次满足记录，再按[迁移结束与抵扣](#transfer-completion)判定任务完成和未满足的需求。每份有效实录采用后计一场覆盖。最近实际迁移与对照取真实历史，迁移不补建基线。合法 summary 可判定且原专题仍 active 时建议正常结束，同事务固定 ReportBasis；已结束原专题仍存评价与个人学习事实。 |
| initial_drill | 保存真实 DrillResult 和 PracticeProgress，核对原周期、原组、方法版本及原答采用状态。已交但无法确认有答仍计一次提交，未达标时按原日项剩余单位继续。达标须核实 `satisfiedRecordId` 对应的原 SubmissionFact，按该记录的 `trainingDate` 次日设首次复习，初始 1 天档，升初步理解，结束该周期。 |
| remedial_drill | 按原 cycle 及组达标结束再强，保留最近正式结果确定的实际复习日期与档位，阶段回 periodic_review；未达标原组/轮次续留，状态无等级降级。 |
| recall | 采用一份 RecallAssessment 的核实事实，如已授权的原 review 需求仍有效且结果和证据合格则正式结算一次；恰当替代/最终缺证等结果保留原排期及该原答，当前 recall item 无新的提交额度。 |

组达标仅同步更新与当前 cycle 匹配的个人语块状态；历史已交原组评价可查询，不使后续新周期重新开启或覆盖。未提交的题组准备、技术失败、模型候选和个人当前状态读取不直接计算等级或改日期。

<a id="occurrence-adoption"></a>

#### 迁移逐次证据的采用（R06-001）

训练负责[原话、时间、提示先后及重叠引用裁决](training.md#occurrence-evidence)。规划在事务二消费本次已核实的 `TransferAssessment`。本次实际场次由 `SubmissionFact`、原 `AttemptScope` 和 `DialogueContextSummary` 共同确定。先核对本人、原记录、评价、方法版本、目标、基线及名单。新场按冻结顺序核对 `observedChunkIds`、`observationChunkIds`、本场 `AttemptScope.eligibility` 与 `observations[].chunkId`，包含仅观察项。旧场沿原冻结范围回读。目标与语块引用均核对本场 `recordId`，对照前项另核对指定基线。

1. **保留原位置。** 以 `recordId、speakerSide、turnId、sentenceId、chunkId、startChar、endChar` 标识每次使用。新评价的 `Occurrence.ref` 须有本场学习者的 `sentenceId` 和完整 `sentenceSpan`。按训练确认顺序逐次保存。核对 `AssessmentEnvelope.evidenceRefs` 中的完整引用，含原话、时间及 `wordAligned`。同文、同时间的两处选区分别保留，禁止搜索原话补位置或按回听区间合并。
2. **核对逐条汇总。** `actualUseCount` 等于 `correct=true` 的位置数，含提示后正确及先后未知的正确使用。`independentUse` 有独立正确时为 true，只有先后未知的正确使用且无独立正确依据时为 null，其他为 false。`naturalUseEvidence` 须与独立、自然、正确的原引用逐一相符。另存 `refs` 中的机会、替代、忘记或缺证依据。
3. **提交一次活动。** 每个 `recordId,chunkId` 只写一条活动。以训练本条的 `result`、机会、充分性、`promptReused` 和本场原资格判定正式复习，更新档位、日期和等级。错误尝试可留证并按原规则正式结算，正确次数仍为零。没有机会或证据不足时保留已核实部分，未结算的原需求继续有效。只为有效场原名单各条写活动。首次空场无活动，重开场按该场独立证据采用。
4. **异常与重试。** 重复建议由训练归并。规划收到重复位置、同条残留重叠、错位自然引用、身份不符或汇总冲突时，拒绝采用并回退事务二，原答及工作按原规则恢复。对训练已正常交付的局部缺证，保留其他条目与可核实位置。相同已采用事实回读原效果。

**同句样例。** [训练原句](training.md#occurrence-evidence)的记录 51、发言 8、句子 2 中，B 两处 `ran into a problem` 分别位于 `[3,21)`、`[44,62)`。以下各行均为独立样本，B 首次到期、原档 1 天，已分配原到期需求且有机会。场次指本场新增独立使用场次。

| 训练核实的事实 | 实际次数 / 场次 / 自然引用数 | 正式复习与排期 |
| --- | --- | --- |
| 两处均独立、自然、正确，无先行示范 | 2 / 1 / 2 | 流畅，正式 1 次，3 天档，实际日 +3。词级或整句回听均相同计数。 |
| 仅第一处核实正确，重复引用已归并，其他位置无有效依据 | 1 / 1 / 1 | 第一处自然、证据充分且流畅时正式 1 次。 |
| 两次间有完整实播示范，词级先后明确，第一处独立自然流畅，第二处提示后正确 | 2 / 1 / 1 | 按第一处独立表现结算一次，`promptReused=false`。保留第二处提示后原话。 |
| 同一示范落在整句时间内，两处均正确，先后均未知 | 2 / 0 / 0 | `independentUse=null`，本条待核实，正式 0 次，原日期不变。 |
| 完整示范在前，两次均确认复用 | 2 / 0 / 0 | 提示后正确，正式 0 次，原日期不变。 |

<a id="review-rule"></a>

<a id="正式复习资格与下次日期"></a>

### 正式复习与复习排期

个人唯一复习计划由 intervalDays、nextReviewDate、正式历史表达。单条与迁移共用 `NeedKey(review,chunkId,originalDueDate)`，**发布时同一原到期需求只能由一个日计划项承担**。迁移名单中的未到期条目可累积使用事实，但本项无到期 NeedRef 即不正式抵扣。真实执行时还须保存原需求当时的实际资格与原档位；采用时核对原日期仍是本人当前唯一到期日、此前未正式结算。若收下/接通前计划读值已滞后或另一合法原答曾推进同一需求，禁止新的正式消耗，实际已发生的真实表现仍保留。正式活动唯一部分索引 `(chunk_id,due_date_before) WHERE formal_review` 是一次生效保护；程序核对该列不空且实际 reviewDate ≥ 原日期/档位与资格一致。

以唯一有效场的 `AttemptScope.eligibility` 核对执行时的原到期需求。未到期条目、无对应分配或资格已失效的真实表现只留活动。逐条对应原日项的 `ObservedSelection.reviewNeed` 和实际接通时的 `allocatedReviewNeed`。跨日由新日项承接的单条或迁移仍按原到期键核对；若另一场已结算，保留本场适用的历史事实，不重复推进当前日期和档位。

| 检查项 | 单条 recall | 迁移 transfer |
| --- | --- | --- |
| 冻结分配和实际执行 | 原到期 NeedRef 已分配给此项且提交时原日期仍到期 | 原项名单中此条已承担同一到期 NeedRef，接通时原日期仍有效并到期；原名单中未到期项仅观察 |
| 真实依据 | sufficient=true、opportunity=yes、referenceSeenBefore=false、对应依据 | evidenceSufficient=true、opportunity=yes、对应结果为有独立有效依据，结算依据未复用示范，核对训练 result、promptReused 和对应原话。仅有未知先后或提示后复用时不结算 |
| 合格结果 | fluent、difficult、wrong、forgotten | 同四项。提示后使用、恰当替代、无机会、待核实均不结算 |
| 一次性 | recordId+chunkId 活动唯一；原到期需求仅一次正式结算 | 同一场每条唯一活动；同原到期需求在多次实际场及不同日项之间最多正式一次 |

单条即使结论为恰当替代或最终待核实，也保存真实提交并消耗单位，日期和档位保留。已开放参考的此类非正式结果记录 recallBlockedDate，该日不再单条考察。未抵扣的迁移条目保留原日期并进入后续日计划，已有日计划未另分配同一到期需求；不能当日补出一个新单条任务。独立错误或忘记在符合资格时仍正式加 1 次，实际正确使用次数为 0。

| ChunkResult | intervalDaysAfter | 阶段及后续 |
| --- | --- | --- |
| fluent | 有序档 `[1,3,7,14,30,60]` 上进一档，封顶 60 | 保留定期复习或正在再强状态，检查晋级 |
| difficult | 下退一档，最低 1 | 同上；最终独立用对时为真实独立表现 |
| wrong / forgotten | 1 | 进入/维持 drilling，若无尚未达标的再强周期则创建稳定新 cycleKey，并用已核实原因确定 focus；否则延续原周期、触发日期、focus 和已有组。新需求留后续日项 |
| 其他或资格不足 | 保留 | 非正式活动，真实表现可查，日期/档位及正式次数不推进 |

前四种合格结果的 `nextReviewDateAfter = actualTrainingDate + intervalDaysAfter`（自然日），活动保存原正式需求的 `dueDateBefore`、原档与当次新值。首次强化达标 `intervalDays=1, nextReviewDate=训练所确认首次达标记录实际日期+1`；重新强化达标不推迟已经安排的真实复习日。若当次活动的业务日期晚于原 due，按实际训练日计算；失效的历史需求不能覆盖更晚的有效日期。组进度与正式复习分别处理。

<a id="mastery-rule"></a>

### 掌握程度与训练阶段

阶段、等级、日期独立。收藏为 pending_initial + unlearned，首题普通准备不持久化阶段变化。首次真实有效原答收下（事务一）才 `pending_initial` → drilling，等级仍待学习；首次组达标进入 periodic_review 并开始排期。正式错误/遗忘触发 drilling，再强达标恢复 periodic_review。drilling 与到期可同时存在。只有已经核实的真实采用推进等级，禁止跨级及自动降级。

```mermaid
stateDiagram-v2
    state "待强化" as Pending
    state "强化中" as Drilling
    state "定期复习" as Review
    [*] --> Pending: 确认收藏
    Pending --> Drilling: 首次有效原答收下
    Drilling --> Review: 首次或重新组达标
    Review --> Drilling: 正式错误或遗忘
```

| 原掌握程度 | 下一等级 | 采用判据 |
| --- | --- | --- |
| unlearned 待学习 | understood 初步理解 | 当前首次强化周期的 methodSatisfied，真实 satisfiedRecordId 依据 |
| understood 初步理解 | retrieving 尝试调取 | 第一次有效正式复习（流畅、困难、错误或遗忘） |
| retrieving 尝试调取 | proficient 熟练调取 | 当次为正式复习，最近两次正式活动按实际日期/recordId 连续均 fluent 且不同实际日期 |
| proficient 熟练调取 | natural 自然运用 | 本次独立有效表现采用时，累计有两场实际日期与具体情境均不同的独立自然正确迁移证据 |
| natural 自然运用 | 保留 | 后续按真实表现排期与再强 |

按照 OPEN-037，达到熟练调取以前的真实自然使用证据计入历史，达到熟练的那次最多升一级，下一次独立正确采用时再检查晋级。后续独立有效表现包含 recall fluent/difficult 最终独立正确，或 transfer 的 independentUse=true 且实际正确。提示后复用、错误尝试、模型评分或普通日常对话不触发自然晋级。自然证据按训练核实且明确不同日期、不同具体情境（scenarioId 不同且情境确有差异）去重，两场需分别有足够证据，单场多个 occurrence 只算一场。采用之前的当前等级与当时已可用合法历史共同决定最多一级；根据信息迟到更新个人历史，不改已冻结报告。

**晋级取数。** 先读该语块采用前的等级，合并此前已采用活动与本次核实的新活动，按 `recordId` 取场。每场至少一处合格自然引用才能作为候选。两场须分别有不同 `trainingDate`、不同 `scenarioId` 和明确不同的具体情境。沿训练核实的原情境及 `contextSummary` 判断，只有不同 ID、文字变化或同一句中的不同话题时证据不足。单场多次、同日换场或换日重用相同情境均不能满足两场要求。待验证名单与晋级共用该条件。

**当次生效。** 已熟练时，本次独立有效迁移可以提供第二场。若两场证据在熟练前已有，达到熟练的那次只升一级，下一次独立有效采用才可再升。J06 第 7 天及第 14 天分别贡献一场。第 14 天四次正确合计只增一场，B 已熟练且两场条件满足，采用后升自然运用。B 未到期，仍保留原第 27 天。

<a id="dialogue-eligibility-112"></a>

### 有效实录与原项资格（OPEN-067、070）

基线、日常、普通迁移和总结共用[训练实录判据](training.md#valid-capture-112)。训练在本人协调锁外核验原媒体与终止事实，应用在本人协调事务内核对原接通、任务和收束结果。规划依据同一场的权威事实更新原尝试和日项。结束原因与目标结果分别保存。

| 训练交付 | 规划事实及原项 |
| --- | --- |
| 未接通或提交待核对 | 仅确认未接通后可按实际资格重试。未决时查原登记，不能推断空场或开启新场。 |
| `active`，仍在通话、媒体核验或恢复保存 | 原尝试保持 `connected`，保留原单位。未核实前无有效时长、分析工作或抵扣。原项新接通、同专题总结接通及关闭暂缓。 |
| `saved`，已核实学习者发言 `speech` | 包括请求澄清或部分作答。按原接通至结束计实际投入，转写缺失只影响评价。原项停止接通。 |
| `saved`，完整提问后沉默到时 `silent_timeout` | 问题完整实播、收音正常、无学习者发言且持续至 `time_limit/live_clock` 的 480 秒截止。计一场及 480 秒。无虚构发言或语块抵扣。 |
| `empty`，确认未开口且不满足沉默到时 `no_speech` | 包括仅开场断线、完整提问后未开口就断网或主动结束。仅留原接通、原因及技术历时，不计有效投入、分析、评价或抵扣。 |
| `empty`，核验完成后仍无法确认学习者发言，且不满足沉默到时条件 | 例如短片段混有回声，整场无其他可核实发言。按同一空场路径收束，保留原接通、结束原因及已用单位。 |

**两类空场的交接。** 训练在原清单中分别保留 `no_speech` 和 `insufficient_speech_evidence`。两者都交付同一结构的 `EmptyRecord`。规划只记录原接通事实、`empty` 和实际 `endReason`。技术历时由训练保存，规划在收束及原号核对时校验。两类均无有效日、场次、时长、分析、覆盖、评价、活动或抵扣。原目标需求、逐条到期键和学习状态保持原值。

**收束与恢复。** `SubmissionFact.validRecord=true` 对应已核实的有效实录，`EmptyRecord` 只记空场。应用核对训练[收束依据](training.md#valid-capture-112)和原 `ConnectedFact`，规划不从转写、音轨大小或结束原因反推实录。有效场保存实录、实际时长及唯一分析工作，空场只收束原尝试。双方共同提交。核验未完成、原卷不可读或共同提交回滚时沿原号恢复，已收束的重试只读原结果。保存后无论分析排队、失败或已采用，原项均不能再接通。

**重开条件。** `authorize_prepare` 和 `authorize_connect` 按本人及原日项核对 `connected_at` 非空的尝试。首次实际接通前按原资格使用一个单位。只有已接通恰好一次、原场共同提交为 `empty` 且 `endReason=interrupted`、仍在原计划业务日、原专题进行中、原项仍有资格且原单位已用时，才可重开一次。新准备使用新 Key 和新记录，`reopenOfRecordId` 指向首次空场。沿原日项、目标、方法版本、基线、完整冻结名单及原到期键，生成新情境，重新取得容量。未接通卡不计次数。原号或同键重放只回读原事实。

**最终复核。** app 在本人协调事务内按共同采样业务日重新核验原条件及新准备身份，核对两方冻结材料与首次空场关联。第二次实际接通提交后用完重开机会，保留 `usedUnits=1`，另取接通零点。准备失败或确认回滚不消耗机会，结果未知先按[原场核对](#dialogue-attempt-recovery)处理。再次空场、非技术中断空场、日切、关闭或资格失效均拒绝新接通。两类空场的资格相同。技术中断看原结束原因，空场说明仅供本人回查。旧卡或换端不改变同项接通次数。

<a id="transfer-completion"></a>

### 迁移任务完成与逐条抵扣

采用时核对原场 `SubmissionFact.endReason`、`TransferAssessment.endReason` 和冻结范围。以[本场交付](training.md#transfer-per-record)核对目标及各条证据。四种结束原因共用下表，缺证只影响对应目标或条目。

| 已收束事实 | 普通迁移 | 截止总结 |
| --- | --- | --- |
| 有效实录，尚未采用或分析失败 | 等候或沿原号恢复。保护原目标及完整名单，未采用时不结算 | 原总结未采用期间暂停该专题新对话 |
| 采用 `achieved` 或 `unachieved` | 首次可判结果满足原目标需求一次，原项 `done`。仍有缺证条目时保留原到期日 | 原专题仍进行中则正常结题，未达成也可结题。无基线或对照不足如实记录 |
| 采用 `unverified` | 原项显示 `exhausted`，原目标需求留后续日计划。已核实条目照常结算 | 保留总结需求，后续日计划安排 |
| 确认空场 | 无目标结果和抵扣。仅按[原项资格](#dialogue-eligibility-112)判断能否重开。未重开或再次空场时未满足需求留后续 | 同左，空场不结题 |
| 先关闭再采用 | 原已交评价与个人事实沿原日期采用，原项无新接通资格 | 保留已结束终态与唯一 ReportBasis，不再次结题 |

**逐条结算。** 逐项核对完整冻结名单与原尝试实际资格。每条按 `chunkId,originalDueDate` 识别原需求。已分配、接通时合格、采用时仍有效且未结算，并有机会、证据充分、结算依据未复用同场提示，结果为流畅、困难、错误或明确想不起时，正式抵扣一次。仅观察项保留证据，不改期。无机会、缺证、恰当替代和提示后复用保留原日期。已抵扣的原需求不再分配，未抵扣的原需求只由后续正式日项承接。原记录已交时不再授权新场或追加同条单条。

**跨日。** 原目标需求按[首次满足记录](#migration-need-progress)取数，未判目标沿原键续评，已判目标按再次迁移条件判断。后续日项重新核对资格、名单及预算。当前日项只供回查与恢复，不沿用旧单位。若旧场仍待收束或待采用，暂缓受影响目标和名单语块。迟到采用按原实际训练日结算，已发布计划保留原分配。报告按[最近实际迁移](#report-transfer-selection)取证。

<a id="dialogue-capacity-effects"></a>

#### 实时接话与空场重开

按[接话结果](training.md#turn-admission)及[原项资格](#dialogue-eligibility-112)处理。容量状态只决定本次能否接通、继续或终止，实录由训练核实。

| 触发 | 规划处理 |
| --- | --- |
| 接通前未准入或等待超期 | 配置不足返回 `SERVICE_DISABLED`，等待超期返回 `PREPARATION_UNAVAILABLE`。保留准备卡，首次已用 0，重开已用 1。无新接通，按当前资格重试。 |
| 接通后打断、等待或旧轮迟到 | 保留原 `connected`、计时零点和已用单位。新轮获许可时沿原场继续，旧轮迟到只影响其调用。 |
| 当前请求先到期且无许可 | 训练按 `interrupted` 结束。已核实发言则保存，沿原号采用。首次确认空场时才核对重开资格。 |
| 整场 480 秒先到或同时到达 | 无更早终止事实时取 `time_limit`。有发言或符合沉默到时均保存。确认空场时原项结束，不重开。 |

**入口与执行。** 首页、反馈、准备和最终授权都按[原项资格](#dialogue-eligibility-112)重查。已保存的原答只提供回听、查看评价或原工作恢复。重开需新记录且沿原单位，不能只凭旧卡或缺项取得授权。见 [PL07、PL19、PL50](#pl07-19-50)。

### 专题结束与报告生成

| 结束操作 | 最终提交及失败恢复 |
| --- | --- |
| 主动关闭待开始专题 | app 在本人协调短事务核对 ready、本人和 Topic ID，条件写 closed/endedAt；无实际起算和报告。原正式日计划如已存在，仍显示原固定项和失去的执行资格。 |
| 主动关闭进行中 | app 取原本人协调锁，通过训练 `list_unsealed_dialogue_ids(principal, topicId, uow)` 在同一共享 UoW 核实本人该实际专题尚无 active 对话。如果有 active（含媒体已停止、待收束），释放锁后返回 409 及原 recordIds，按[原记录状态](#unsealed-dialogue-entry)提示，收束后由本人再次确认。仅 prepared 不阻止关闭。即使训练已冻结终止事实，active 仍在未收束列表。已收下但待分析/失败的原作答允许关闭。查询结束事实 `list_topic_end_facts(scope, cursor, limit, uow)` 在同一 UoW 内按所有真实投入与已采用结果取固定值。 |
| 正常完成 | worker 在合法原 summary 的 AssessmentEnvelope 与 SubmissionFact 中判定 outcome 达成或未达成、当前专题仍 active；总结接通前已核实原场全部收束，自总结接通至采用期间暂停该专题其他新对话。采用本次结果，完成规划本次学习事实，再使当前事务的训练写入可见（flush），以 `TopicEndScope(reason=completed, summaryRecordId)` 取相同真实事实，固定 ReportBasis、正常结束与唯一报告。最后经训练 complete_analysis 共同提交。末场待核实保留原总结义务。 |
| 结束之后 | 另一关闭请求或正常总结最终提交先读真实终态。主动关闭先成功时，晚到总结、普通评估及个人复习仍按真实原答采用，不再次改变结束原因或生成第二份报告；正常结题先成功时，关闭返回已完成及其原报告。结束成功后可以立即创建专题；今日已经发布日计划时新专题次日参与。 |

**ReportBasis 截止。** 所有影响截止投入、已采用评价、首次确认收藏与实际结束的最终写入通过本人协调锁串行。锁内取服务器结束时间；真实实录、已采用评价及必要引用、个人语块截至结束时的当前状态和该专题全部固定目标作为唯一报告依据。有效原答一经收下即纳入投入统计，评价缺项如实记录。主动关闭以取得本人协调锁后读到的已采用事实为准。正常结题包含同一事务内已写入且完成规划采用的本次总结。原场在关闭前已收下的，两种采用顺序下均计入该份原实录。关闭前已采用的评价及活动才进入报告。训练结束事实页只含 saved 的 SubmissionFact 及已采用评价。规划另按[最近实际迁移](#report-transfer-selection)核对原尝试，含确认空场。有效投入按训练提供的 actualDurationMs、trainingDate 和原 topicId 汇总，冻结但尚未收束的时间、empty 技术历时及报告自身结束时间均不进入实录统计。报告模型解释已固定数据，不从晚到转写或当前画像重建。写入终态、报告依据及唯一 queued 工作在一个事务内，失败全部回退，重试查询原 Topic ID 或按原任务恢复。报告生成及失败恢复独立于是否还有活跃用户会话，原报告依据保持。报告失败不阻止新建专题；旧个人语块连续排期及真实活动历史可查。

**空场与重开。** 两类空场均在共同提交后解除本场对关闭及总结接通的阻挡。已关闭的原项不能再重开。总结本场为空时专题仍进行中，保留总结义务。 若 71 首次中断确认空场，73 合法重开但尚未收束，关闭返回 73，无报告工作。73 已收下后先关闭，报告只计 73 一场有效实录，最近实际迁移为 73，尚无评价时列证据不足。先采用 73 再关闭，报告包含 73 评价及本场已核实结果。两场均空时最近实际迁移为 73，原项无新增投入、活动或抵扣。报告以成功提交顺序为准。见 [PL48 重开对照](#pl48-two-scenes)。

<a id="scenarios"></a>

## 场景详设

### 场景索引

| 场景 | 规划的本地成功条件 | 主要依据 |
| --- | --- | --- |
| [SC-PLANNING-001](#sc-planning-001) 创建、重建及实际起算 | 固定专题及任意目标，任何时候至多一个活动专题 | UC-02/03/20、Q1/Q2/Q8/Q9/Q18/Q20 |
| [SC-PLANNING-002](#sc-planning-002) 今日训练及跨端接续 | 一个本人日计划、冻结单位和真实资格 | UC-03/13/19、Q3～Q7 |
| [SC-PLANNING-003](#sc-planning-003) 原答及评价采用 | 原事实与作业一次生效，后续需求即时更新 | UC-04/11/14/17/19、DEC-005/012 |
| [SC-PLANNING-004](#sc-planning-004) 确认收藏及来源 | 本人字面唯一条目、独立归属、原证据及已交口答恢复 | UC-06/08/11/19、Q4/Q5/Q14/Q15/Q19 |
| [SC-PLANNING-005](#sc-planning-005) 初/再强化与续组 | 原组、固定单位、实际达标生效 | UC-07/17、Q14/Q15 |
| [SC-PLANNING-006](#sc-planning-006) 单条复习 | 原到期需求一次正式结算，未满足继续 | UC-08/16/19 |
| [SC-PLANNING-007](#sc-planning-007) 迁移和逐条抵扣 | 原名单及真实逐条事实，避免重复分配和结算 | UC-09/15/16、Q3/Q14 |
| [SC-PLANNING-008](#sc-planning-008) 画像和历史 | 每个固定目标进展、本人实际历史、可核实证据 | UC-10/11/12/15/18/19 |
| [SC-PLANNING-009](#sc-planning-009) 正常结题、主动关闭、报告恢复 | 唯一终态与固定依据共同提交，后续个人学习延续 | UC-18/20、Q11/Q18～Q20 |

<a id="sc-planning-001"></a>

### 专题创建与启动（SC-PLANNING-001）

**专题创建与启动。** 使用统一表单确认自定义或模板预填的专题；专题从创建即固定。本人可关闭再建，实际第 1 天只有首次专题准备成功才确定。

```mermaid
sequenceDiagram
    actor L as 学习者
    participant A as 应用
    participant U as 用户
    participant P as 规划
    participant T as 训练
    L->>A: 新建表单或模板预填
    A->>U: 读取默认背景、个人预算
    A->>P: 预览配置和预计容量
    P-->>L: 本次草稿可确认
    L->>A: 确认并提交创建 Key
    rect rgb(231,245,239)
        A->>P: 本人协调锁，确认可创建
        P->>P: 插入固定 Topic 和目标
    end
    P-->>L: 待开始专题
    L->>A: 返回首页，GET 查询本人今日计划
    alt 今日已发布原计划
        A-->>L: 保留原安排，新专题次日参与
    else 尚无正式计划
        L->>A: 首页自动 POST 首次发布
        A->>U: 复核会话、来源及防伪值
        A->>P: 核验通过后按真实需求制定并发布
        P-->>A: 正式计划、空态、等待分析或错误
        A-->>L: 显示结果或失败提示
    end
    opt 当日合法首练
        A->>T: 外部准备情境材料
        rect rgb(231,245,239)
            A->>P: 本人协调锁复核当前待开始专题及日项
            A->>T: 保存有效准备记录
            A->>P: 确定实际起算
        end
    end
```

首次创建提示关闭只保存本人 dismiss 状态，取消草稿无业务副作用。创建及首练失败的结果以数据库实际事实为准，响应丢失先用原创建/准备 Key 获取已有对象。首次成功起算不消费对话单位，也无有效场次及基线；实际接通在独立最终短事务确认。旧专题关闭重建的 T2 即使文字相同也拥有独立 Goal ID；已有正式计划时只展示 T2 待开始以及原已发布安排。

<a id="sc-planning-002"></a>

### 今日训练与跨端接续（SC-PLANNING-002）

**今日训练与跨端。** 首次打开首页、创建专题返回首页或换端重开时，按[查询与首次发布](#today-entry-flow)取同一份计划。首页、提醒、专题页和笔记本从同一计划查询本人任务身份；B 可以先于 A 复习，也可先于无关基线。电脑重开继续 A。相关语块按[同条先后](#drill-order-planning-112)等待。回顾、收听和笔记本普通查询不占预算。实际计划状态从已提交的计划/attempt/组状态及当前资格组合，任务集合及预算保持固定。已分配但尚未开始的任务保留原入口与固定预留，今日完成数及已用单位按实际提交与采用计算。见 [PL21 的第 4～6 天](#pl21-allocation)。

| 输入场景 | 可见状态 |
| --- | --- |
| 本人无任何可执行需求 | GET 只读返回 `unpublished`。首页自动 POST 后按原因显示空态或等待分析，`planId` 为空。新建后返回首页可再次查询，具备需求时首次发布。 |
| 本人有已接通未收束的原场 | 首页提供原记录入口。即使当前日无计划或已另有合法任务，也可按原记录号查看通话或恢复进度。原场不进入新日任务列表。 |
| 当天已分配总结，原场仍在收束 | 显示原场状态与总结暂不可开始的原因。按顺序推荐其他合法个人任务。原场收束后刷新同一计划，再按实际资格显示总结入口。 |
| 本日已有待开始专题计划 | 展示正式分配及预计周期，专题实际起算日仍空；可先做合法个人任务。 |
| 已到期需求大于预算 | 真实待复习总数及本日安排分列，未安排的日期不变，无新增入口。 |
| 旧计划已发布，当前专题关闭 | 旧对话、迁移/总结失去资格，其他合法个人分配照常；当天新专题待下个训练日。 |
| 跨日 | 查询和首次发布按服务端当前业务日执行。旧计划和原记录可回查，未用分配不沿用；新日按当前事实生成。 |
| 已分配但未开始的首次强化 | 原日项保留预留和零消费。未准备时不绑定组或题，语块保持待强化。只准备未交时保留组题。两者次日都按无答卷规则分配，余量不足 4 分钟时跳过。 |
| 查询或生成失败 | 查询失败时显示重试入口，不自动发起 POST。发布失败时无部分正式安排，已有资料及原答仍可查。响应未知先查原计划。 |

<a id="unsealed-dialogue-entry"></a>

#### 首页与关闭提示

首页取 `TodayView.unsealedRecordIds`，任务详情取 `TaskView.resumeRecordId`，关闭受阻取 `TRAINING_MUST_END` 返回的 `recordIds`。Web 以当前会话按原记录号调用 [GET /training/records/{recordId}](training.md#dialogue-phase)，用同一 `RecordView` 判定当前提示。重复记录号只读一次。查询在关闭事务释放锁后进行。

接通提交在途或结果未明时，首页的普通读取仍可能看到旧准备卡。对已登记的原记录，app 按原本人和记录号核对运行中登记。若仍待核对，按[任务入口](#pending-connect-entry)提示重查，禁止从旧卡重接。

| 原记录查询结果 | 首页与任务入口 | 主动关闭 |
| --- | --- | --- |
| `active / in_call` | 显示「通话中」，仅原连接可继续或结束。其他端可查看、刷新或返回。 | 提示从原通话结束。 |
| `active / sealing` | 显示「通话已结束，正在恢复保存」，可刷新或返回。原场由 app 自动收束，禁止重接或重试分析。 | 等待原场保存，可刷新查看。 |
| `saved` 或 `empty` | 刷新原任务与计划状态。已保存可回听并查看分析状态，空场分别展示实际结束原因、训练返回的 `emptyMessage`、原项已用单位和当前资格。 | 全部原场已收束时恢复关闭确认入口。已保存待分析也可关闭。 |
| `503 DATA_UNAVAILABLE` | 保留原记录入口，提示稍后重查，不推断空场或已保存。 | 等待核实，暂不代为提交。 |
| `401` 或 `404` | 重新核验会话或提示资源不可用，切换账号时清除旧入口。 | 当前账号重新读取本人专题，禁止沿用旧请求。 |

**空场回查。** 本人可从 P09 的历史计划按业务日取原任务号，或从已有任务详情取 `TaskView.recordIds`。逐号调用训练记录查询，按原号对应结束原因和说明。两类空场在任务详情均可查，P09 训练历史和最近记录只列有效实录及已交口答。无有效实录的原项无回听、分析重试或逐条效果入口。旧空场缺少判定依据时原样展示训练的通用说明。换端以新会话逐次核权，原会话失效后按[用户契约](user.md#checks)处理。

关闭请求被拒后，后续查询只更新提示。再次确认时重新核对专题与未收束列表。查询期间若已提交收束，以返回的终态为准。刷新原记录不发布日计划，重新进入今日训练按[首页流程](#today-entry-flow)查询或首次发布。

总结暂缓时，Web 在首页按 `unsealedRecordIds` 查询原场。直接打开任务详情时，按[总结任务投影](#ct-planning-004)读 `resumeRecordId`，提示「请先结束原通话」或「原通话正在恢复保存，收束后可重新检查总结资格」。若原场已收束，刷新当天任务资格。总结接通被拒时回查原任务和原场，由本人重新开始。

<a id="sc-planning-003"></a>

### 作答保存与后台恢复（SC-PLANNING-003）

**作答保存与后台恢复。** 按原记录两次事务采用真实事实，读取当前状态区分真实原答与有效学习结论。

```mermaid
sequenceDiagram
    participant App as app 应用
    participant P as 规划
    participant T as 训练
    participant W as worker 应用
    alt 原对话收束
        opt 接通提交结果未知
            Note over App,P: 先完成原接通核对
            break 未确认接通或原场无需收束
                Note over App,P: 按核对结果处理，停止本次收束
            end
        end
        App->>T: load_dialogue_capture（原记录）
        App->>P: load_dialogue_attempt（原身份）
        break 读取失败或两侧事实不一致
            Note over App,P: 释放资源，重新查两方原状态
        end
        break 已收束
            Note over App,P: 核对并返回原结果，结束本次处理
        end
        App->>T: 待收束时锁外核验原终止事实与媒体
    else 新口答
        App->>T: 锁外核验封存录音
    end
    rect rgb(231,245,239)
        App->>P: 本人协调锁
        alt 待收束原对话
            App->>P: 同一 UoW 复核原 connected 尝试
        else 新口答
            Note over App,P: 新口答共同采样 submittedAt
            App->>P: 按本次采样日授权提交
        end
        App->>T: accept_answer（submittedAt）或 seal_dialogue（同一 UoW）
        alt 有效原答
            T-->>App: SubmissionFact
            App->>P: adopt_submission（同一 UoW）
            Note over App,P: 对话沿原接通单位，口答消费本次单位
        else 无有效实录的已接通对话
            T-->>App: EmptyRecord
            App->>P: record_empty（同一 UoW）
        end
        Note over App,P: 同一事务提交或整体回退
        Note over App,P: 对话回滚或结果未知时由 app 重新查原记录
    end
    opt 已提交 saved 且有待分析工作
        W->>T: 领取作业、读取原记录
        W->>W: 锁外经容量许可分析及核验
        rect rgb(231,245,239)
            W->>P: 原本人协调锁
            W->>T: adopt_analysis 锁定领取，暂存评价
            T-->>W: 原 SubmissionFact 与 AssessmentEnvelope
            W->>P: adopt_assessment
            opt 合法总结且专题仍进行中
                W->>T: 共享 UoW 取结束时真实事实
                W->>P: 正常结题及报告依据
            end
            W->>T: complete_analysis
            Note over W,P: 同一事务提交或整体回退
        end
    end
```

收下后原记录可回听，分析失败重试旧作业；待分析只保护受影响目标/语块，不阻止其他独立合法日项完成。结果采用更新真实学习状态及原任务效果，未来的新需求不补进今日计划。真实结算首次提交才返回有效结果，响应未知按 Key / recordId 核对。旧记录的归属、目标、方法版本及资格始终从原计划和 AttemptScope 读取，当前专题不能改挂旧作答。实际 app 会话与持久工作独立。

<a id="dialogue-attempt-recovery"></a>

#### 原对话收束与回读

**接通结果未知。** app 保留原登记、原授权、原采样和首次终止事实。原连接退出、会话撤销或取消均由 app 原场任务接管。禁止重发接通。按[接通核对架构](../design.md#dialogue-connect-confirmation)另开短事务，以原本人锁定同一 `planning_owner` 行。原事务提交或回滚后才能取得该锁。按 [CT-PLANNING-001](#ct-planning-001) 在同一 UoW 内先后重读训练记录和规划尝试，核对原固定身份、实际接通事实和原单位。退出事务后才处理媒体、收束或退避。

```mermaid
sequenceDiagram
    participant A as app 原场任务
    participant P as 规划
    participant T as 训练
    A->>P: 新短事务锁定原本人协调行
    alt 取得锁，原事务已结束
        A->>T: 同一 UoW 重读原记录
        T-->>A: 原记录及接通事实
        A->>P: 同一 UoW 重读原尝试
        P-->>A: 原尝试身份及累计单位
        alt 两侧事实一致
            Note over A,P: 结束短事务，按下表判定原场
        else 读取失败或不一致
            Note over A,P: 回滚，保留登记并退避
        end
    else 锁等待失败
        Note over A,P: 归还连接，保留登记并退避
    end
```

**已确认接通后的普通收束。** 原连接退出前交接给 [app 收束任务](training.md#dialogue-seal-retry)。已知回滚、响应未知、进程内任务异常退出和启动恢复均按原 `DialogueCaptureRef` 处理。先调用训练 `load_dialogue_capture`，再按同一引用调用规划 `load_dialogue_attempt`。已确认接通后的这两次普通短读若跨越收束提交，重读双方。两次短读均见 `prepared` 也不足以判定接通回滚。按[原场退避](../design.md#dialogue-recovery)处理暂不可读或持续不一致，保留登记并记录异常。

| 训练状态 | 规划尝试 | app 处理 |
| --- | --- | --- |
| `prepared` | `prepared` | 仅在锁后重读确认双方原身份一致、均无本次接通事实且原单位相符时，确认未接通并释放本次登记。首次仍为 0，空场重开保留原 1。无本次收束或分析作业。 |
| `active` | `connected` | 原接通事实和实际单位一致。仅原连接、会话、许可仍有效且未到原截止时可以继续，沿原零点计时。已交接或启动登记的原场在锁外经 `verify_dialogue_capture` 核验，沿持久冻结值、进程内首次值或训练授权的启动恢复边界收束。 |
| `saved` | `saved` 或 `adopted` | 核对原 `SubmissionFact` 的收下时刻、实际时长、原因及原身份，回读已提交效果。已采用时使用原 `assessmentId` 和固定影响。 |
| `empty` | `empty` | 核对原 `EmptyRecord` 的身份、实际结束原因及原单位，返回原空场。无有效时长、收下时间或分析工作。 |
| 读取失败或其他组合 | 原身份、接通事实或单位不符 | 结束失败的短事务，归还连接，保留原登记和已取得的事实。重读仍不一致时记录异常并退避再查，不写入原场。 |

原连接退出且接通迟到提交时，接通确认前未开放业务媒体。训练完成整场核验后，无可核实发言且不符合沉默到时条件时收束为 `empty`，原任务已用单位保持 1，实际投入和分析作业均为零。原截止先到且无更早终止事实时按到时处理。

锁外核验成功后，app 取原本人协调锁，在同一 UoW 内再次读取原尝试并与 `ConnectedFact` 比对。仍为 `connected` 时调用 `seal_dialogue`，有有效实录调用 `adopt_submission`，确认无有效实录调用 `record_empty`。已转终态时释放锁并重新查两方。身份、范围或状态不符时返回 `DATA_UNAVAILABLE`，禁止写入。终止事实冲突按训练原值重新核验。事务失败回滚，下一次从原状态读取开始。收束提交结果未知时保留原登记，另开短事务取得本人协调锁，在同一 UoW 重读双方。只有共同终态才回读并结束登记。仍为 `active/connected` 时沿原证据和终止边界恢复。

共同提交后解除未收束限制。`saved` 继续保护受影响范围直到采用，实际新建分析作业时通知 worker。回读已提交结果不再收束或登记工作，通知丢失由原作业扫描兜底。无有效会话、跨日或旧日项过期均可恢复。仅新执行才要求当前任务授权。

<a id="startup-connect-check"></a>

#### 启动时核对在途接通

单 app 确认旧实例已退出，先关闭新接通入口。数据库仍可能正在提交旧实例的接通事务。app 先用规划的 `list_prepared_dialogue_owner_ids()` 取可能有在途接通的本人，再逐人核对。原事务如果仍未提交，其已提交的准备记录对枚举可见。若枚举前已经提交，训练的后续扫描可见原 `active` 记录。

```mermaid
sequenceDiagram
    participant A as app 启动任务
    participant P as 规划
    participant T as 训练
    Note over A,T: 旧实例已退出，暂停新接通
    A->>P: 枚举 prepared 对话的本人
    P-->>A: 去重后的本人 ID
    loop 逐人独立短事务
        A->>P: 锁定该本人原协调行
        P-->>A: 取锁成功，原事务已结束
        Note over A,P: 结束本次事务并释放锁
    end
    A->>T: 新事务扫描全部 active 对话
    T-->>A: 原本人和原记录号
    A->>A: 按原记录号逐场登记
    Note over A,T: 全量登记完成后开放新接通
```

**失败与重试。** 枚举失败、任一人取锁超时、训练扫描失败或登记不完整时，释放本轮锁和连接，保持新接通入口关闭，按[原场退避](../design.md#dialogue-recovery)重新执行核对。已登记记录按原号去重。枚举结果为空也要继续扫描训练原场。准备记录仅用于选出需要等锁的本人，训练扫描覆盖全部已接通未收束对话。启动不要求会话，不恢复旧连接。运行期间只处理已交接的原场。

<a id="sc-planning-004"></a>

### 确认收藏与笔记本（SC-PLANNING-004）

**确认收藏与笔记本。** 用户当前表单可以修改表达、释义、用途、例句与备注，取消未确认的草稿无收藏。以去首尾空白的英文原表达作为本人重复键，区分大小写与句内空白，相似表达可独立收藏。

每次确认保留 requestKey 作为客户端请求标识。提交后响应丢失或技术失败时，客户端可用原请求及原编辑内容重试。服务端根据本人及规范化后的当前英文表达查找已有收藏。匹配时只读返回 200 duplicate 与同一 chunkId，原定义、来源、实际新增归属、阶段、排期及更新时间保持原值。修改表达后再次确认，按新的规范化表达判断当前是否存在。

真正首次新增先在本人协调锁外由训练 CT-TRAINING-004 核验来源与最终定义。应用最终短事务重新核对可信本人及精确表达，按当时实际进行中专题确定新增归属，共同保存个人语块、来源快照及首次强化 cycleKey，返回 201 created。第一次真实新增属于专题关闭时固定依据需统计的事实，关闭后确认的新语块按届时实际归属。首次新增立即显示待强化、待学习，随后训练日才参与规划。具体唯一性与响应见 [CT-PLANNING-005](#ct-planning-005)。

点击历史原音或示例朗读沿训练公开资源，笔记本列表按本人全域语块真实阶段/到期情况搜索与筛选，新训练授权依今日现有合法任务。发现 duplicate 时直接显示原条目；表单中另一个表达仍须由用户再次确认。

<a id="chunk-answer-recovery"></a>

#### 从语块详情恢复已交口答

**跨日换端。** 手机已交口答，分析超时。次日电脑登录同一账号，在 [P07 笔记本](../../../docs/MVP版设计交接/页面与状态清单.md#p07)打开语块详情。即使没有当天计划，也可凭原记录号打开 [P08 原答](../../../docs/MVP版设计交接/页面与状态清单.md#p08)。新练习按当日任务授权，已交口答按原记录恢复。

```mermaid
sequenceDiagram
    actor L as 学习者
    participant A as app 应用
    participant P as 规划
    participant T as 训练
    L->>A: 打开本人语块详情
    A->>P: 查本人语块、原日项及未采用口答
    P-->>A: 当前学习状态与原尝试
    opt 有已交未采用的口答
        A->>T: 按本人及原记录号调用 get_record
        T-->>A: 收下事实、作业状态及采用结果
        Note over A,P: 核对原身份，采用交错时重读
    end
    A-->>L: 语块详情及原答恢复引用
    opt 打开原答
        L->>A: 按原记录号读取答卷
        A->>T: 核权回查原答和当前作业
        T-->>A: 原记录及当前状态
        A-->>L: 原答、回听入口及当前操作
        opt 原作业失败且本人确认重试
            L->>A: 重试原记录的分析
            A->>T: 核权并按当前作业状态处理
            T-->>A: 原作业状态或已采用结果
            A-->>L: 显示等待状态或已采用结果
        end
    end
```

**入口优先级。** [语块详情](#ct-planning-005)有 `answerRecovery` 时先显示原答入口。排队或处理中可查看原答和进度，失败时提供「重试分析」。即使原任务过期、当日未分配、语块未到期或原专题已关闭，也按原记录处理。没有恢复引用时按当前资格显示新练习或待办。已采用的历史答卷可回顾原结果。

**恢复后回查。** 页面按[训练原答契约](training.md#answer-analysis-retry)查询最新状态。重试只沿原记录，不发起新口答提交。完成采用后重新读取语块详情、历史及原记录的效果，核对原日期、当前日期、原组状态和实际提交次数。返回笔记本时恢复原筛选、展开位置及当前真实排期。

<a id="sc-planning-005"></a>

### 首次强化与重新强化（SC-PLANNING-005）

**首次强化与重新强化。** 收藏形成初次强化周期，只有正式单条或迁移抵扣的错误、明确想不起才形成或延续重新强化周期。首次强化答错、困难、替代、待核实、提示后复用和仅观察项错误均不触发。普通题目准备保存训练组/题的身份，并用训练返回的已核实组信息使规划绑定当前 cycle 的 activePracticeId 及 methodVersion（同组续用）；该准备事实不改变正式个人训练阶段。首次有效提交在本人协调事务一中把原待强化改为强化中，真正消费一题单位，训练开放该题参考。离开未交题可接续或重录，原待强化状态保留。绑定准备时按 cycle 条件保存，仅写准备关联；当前资格失效不绑定新的有效组，已生成材料保留历史，题面按当前授权读取。已存在组跨日使用新 taskId 与原组版本、目标/再强 focus。真实跨日续练依据当日本人正式计划的合法新日项。

```mermaid
flowchart TB
    A["按已交答卷及采用状态分配"] --> P{"日项有效且同条考察已解除？"}
    P -->|否| W["等候或回查原答"]
    P -->|是| C["准备或接续原题"]
    C --> Q{"核对提交 Key"}
    R["重放原提交"] --> Q
    Q -->|已收下| U["同载荷回读，变更则拒绝"]
    Q -->|新提交| V{"资格和额度仍有效？"}
    V -->|否| W
    V -->|是| D["收下答卷，消费一次<br/>首次开放本题参考"]
    D --> E{"已采用？"}
    E -->|否| J["等待或重试原答分析"]
    J --> E
    E -->|是| F{"本组达标？"}
    F -->|是| G["初强次日复习<br/>再强保留原排期"]
    F -->|否| H{"仍有单位？"}
    H -->|是| P
    H -->|否| I["保留原组，后续重新分配"]
```

提交前未真正作答不增加次数，参考后真实重答消耗一单位；训练给出 PracticeProgress，应用在事务二验证当前 cycle/组的 methodSatisfied 和 satisfiedRecordId，再采用状态。初次达标首次排期实际达标日+1，等级按相邻晋升判据；重新强化每个新日项只分配一次。原题参考后用对仍未达标，新题参考前用对即结束。保留最近一次正式考察确定的日期、档位和正式次数。已无单位或需求因实际结果变化而失去资格，当日原任务与剩余预留保持历史，跨日原 cycle 继续。待采用原答只按原记录处理。若旧专题已结束，合法个人新任务仍承接原组，新任务的实际归属依提交事实确定。

<a id="initial-drill-continuation"></a>

#### 首次强化的跨日续练与 PL10（R12-001）

**执行身份。** 同一 `chunkId,practiceCycleKey` 对应一次首次强化。原组 `practiceId`、方法版本、题目身份和各题首次参考开放时点跨日保留。每日合法分配使用新的 `taskId`。每次新提交使用独立提交 Key，生成独立 `recordId` 和分析工作。已交的同一题可重答，仍须使用当日任务与新提交 Key。

| 操作 | 规划与训练共同核对 |
| --- | --- |
| 首次准备或续组 | 无已交答卷时分配两次，首题仅绑定原周期和组，首次收下前保持待强化。跨日未交原题用新任务和原组题接续。换题用 `action=next` 和原 `practiceId`，不传 `questionId`。重答用 `action=retry`、原组及原题号。新题参考隐藏，旧题沿原参考。未提交的试听、重录和准备均不消费。 |
| 事务一收下 | 先查本人原提交 Key。真正新提交按同一次 `submittedAt` 采样复核当日任务、周期、组、题、同条考察及额度。训练首次收下该题时开放参考，原答 `referenceSeenBefore=false`，以后同题为 true。规划按该份答卷记 1 单位，首次有效提交改为强化中。 |
| 事务二采用 | `submittedAttempts` 取原组已收下的不同记录数。`answeredContexts` 按已采用且有答的不同题号统计，错误但有答也计入。已交但无法核实有答时只增加提交数，计入次日续组条件。`correctBeforeReferenceContexts` 仅计已采用且参考前正确的不同题。规划核对原任务及训练 `PracticeProgress`，当次已收下记录不重复计入。 |
| 未达标 | 保持强化中、待学习，档位与首次复习日为空。仍有单位且资格有效时可重答或换题。单位耗尽时保留原组，待后续训练日合法分配。原答待分析或分析失败时先恢复该份原答。 |
| 首次达标 | 不同有答情境至少 2，参考前正确至少 1。按首次满足条件的 `satisfiedRecordId` 核实原答实际日，结束组和当前周期，任务完成，进入定期复习、初步理解，1 天档，次日首次复习。强化提交不计正式复习。 |

**PL10 前提。** 以第一次强化日为第 1 天，语块已收藏，首次周期未达标。每日均有足够预算、顺序和资格允许，原答在下一次操作前已完成采用。A、B、C 是同一语块的三个不同情境题，均属于原组 G。T1～T4 为四个独立日项，R1～R5 为五份答卷。按 [TR09 的训练路径](training.md#drill-submission-paths)逐笔核对。

| 训练日与任务 | 当日分配 | 新答卷与参考状态 | 当日剩余 | 累计提交 / 有答情境 / 参考前用对 | 采用后状态 |
| --- | ---: | --- | ---: | --- | --- |
| 第 1 天 · T1 | 2 | R1 首答 A，参考前有答但错误，收下后开放 A 参考 | 1 | 1 / 1 / 0 | 可继续，未排期 |
| 第 1 天 · T1 | 同一分配 | R2 重答 A，参考后正确，沿 R1 开放时点 | 0 | 2 / 1 / 0 | 额度耗尽，未排期 |
| 第 2 天 · T2 | 1 | R3 换题 B，参考前有答但错误，收下后开放 B 参考 | 0 | 3 / 2 / 0 | 额度耗尽，未排期 |
| 第 3 天 · T3 | 1 | R4 重答原题 B，参考后正确，沿 R3 开放时点 | 0 | 4 / 2 / 0 | 两题均在参考后用对，仍未达标 |
| 第 4 天 · T4 | 1 | R5 换题 C，试听、重录后首答正确，提交前参考隐藏 | 0 | 5 / 3 / 1 | R5 首次达标，第 5 天首次复习 |

**核对结果。** 第 1 天 R2 之后即使整日还有预算，原任务也无第三次提交资格。第 2～4 天每次均已有已采用答卷且原组未达标，各分配 1 单位，四日共 5 单位、10 分钟预留，实际投入按五份原录音时长累计。A 的原答列表为 R1、R2，B 为 R3、R4，C 为 R5。`referenceSeenBefore` 依次为 false、true、false、true、false。各题参考首次开放于 R1、R3、R5 的原 `submittedAt`。前三天均保持原周期，达标后保留历史组、题和答卷。第 5 天首次复习到期，能否执行由当日日计划决定。

<a id="sc-planning-006"></a>

### 单条无提示复习（SC-PLANNING-006）

**单条无提示复习。** 当日计划项须确实分配该 (chunkId, originalDueDate)，到期日期仍有效，原需求尚未结算、无待分析保护或当天再次考察限制且有固定单位。开始或提交资格依实际状态重查。已提交的原组只供回看或重试分析；下次新考察使用新日期任务、新组新题。事务一保存真实录音和本次第 1 次参考开启、消费 2 分钟单位；事务二采用 RecallAssessment。正确/困难/错误/遗忘且充分有机会符合条件时结算一次，实际训练日加新档期。恰当替代或最终待核实等非正式结果不改日期、等级，仍保留实际投入及原答；已开放参考后不再同日考察。待办真实数量、计划状态和历史结果分别投影。

<a id="sc-planning-007"></a>

### 迁移评估与逐条复习结算（SC-PLANNING-007）

**迁移与逐条正式复习。** 发布前用固定目标与对应基线（可空）选择该专题新增的 0～3 条语块及其承接的原到期需求，训练执行完整隐藏名单。应用交付同一原记录的 SubmissionFact、AssessmentEnvelope 和冻结的 DialogueContextSummary，规划核实每条观察与原 item、topic/goalId、冻结列表和本场授权的对应。逐次定位及重复引用按[规划采用](#occurrence-adoption)核对，使用次数、独立场次、自然证据和抵扣分别计算。空场不进入评价。有效实录保存即停止当日接通。本场结束原因与收下事实不符，或评价与本场范围不一致时，拒绝采用并回退事务二，保留原工作。

```mermaid
flowchart TB
    A["原场事实、评价与冻结情境"] --> B["核对原记录、结束原因、目标和本场范围"]
    B --> C["逐条核对位置及使用汇总"]
    B --> T["按用途核对目标结果，普通迁移按原键计次"]
    C --> K["每场每条一份活动，保留全部逐次证据"]
    K --> D{"符合原到期需求的正式抵扣条件？"}
    K --> M["按场次、日期和情境核对晋级条件"]
    D -->|是| E["原需求只正式结算一次"]
    D -->|否| F["保留原日期与实际证据"]
    E --> G["即时更新真实学习状态"]
    F --> G
    M --> G
    G --> H{"按用途、目标结果和专题状态判断任务"}
    T --> H
    H -->|普通迁移原项已完成| J["完成原项"]
    H -->|普通迁移待核实| L["保留原目标需求"]
    L --> N["未满足需求留后续计划"]
    H -->|总结待核实| Q["保留总结需求"]
    H -->|总结可判且专题进行中| R["结题并固定报告依据"]
    H -->|专题已结束| X["保留历史与原报告依据"]
```

沿已确认 OPEN-030～032：同场先独立错用后独立正确为困难，实际正确使用 1 次，两处原话；提示后正确计实际次数但无独立场次或自然证据；错用留证据、实际正确数 0。J04 B 未到期独立正确、记录 B 实际 1 及自然证据，日期不变；C 恰当替代保留原到期日，D 到期流畅正式抵扣至实际日+3。C 所承担的 NeedRef 已经由今日迁移分配，未抵扣后仍待复习，后续日计划才可另外评估。普通迁移按[迁移需求满足](#migration-need-progress)记录原目标进展，按[迁移任务完成与抵扣](#transfer-completion)判定原任务及未满足需求。各场分别保留原声与本场评价。见 [PL07、PL19、PL50](#pl07-19-50)。

<a id="sc-planning-008"></a>

### 能力画像、进展与历史（SC-PLANNING-008）

**能力画像、进展和历史。** 本人真实已保存/已采用事实经原 Topic ID 与 Goal ID 聚合。难度不是个人等级，实际表现及六维证据可回顾。

| 入口 | 数据来源与投影 |
| --- | --- |
| P02 最近 7 天 | 本人七个自然日有效原答和实际时长，按实际日期去重。缺席日为 0、数据不可用显示错误。 |
| P03 专题详情 | 固定定义、目标数、实际起止、已发布日计划与真实任务/记录：未来为规则可用容量/预计周期；未经规划不物化未来项或虚构成绩。 |
| P06 反馈 | 按原 `recordId` 组合训练 RecordView 与规划 TaskEffects。未采用时可查看本场已保存内容，分析失败时重试原作业。已采用后展示本场评价、逐条结算及当时前后值。当前资格和排期另外查询。 |
| P07 语块详情 | 本人当前阶段、等级、复习日期、练习组进度及已采用活动。已交未采用的口答通过[原答恢复引用](#chunk-answer-recovery)单独展示。 |
| P09 进展和历史 | 按本人全部、纯个人或实际专题分页。有效场按原记录号打开。空场从原任务回查，重开后的有效场独立显示。已保存迁移进 P06，已交口答进 P08。固定报告使用独立报告依据。 |

按[目标进展](#goal-progress-112)逐场计已采用有效对话，含待核实。基线取第一份本人同专题同目标、常规无提示、baselineSufficient 且可判定的已采用评价。未达成也可充分；缺证则继续，迁移不补建基线。最近实际迁移按实际接通时点和原号取已接通后真实结束的 transfer 场，包括 empty；没有迁移显示尚未评估，最新场缺评价、缺基线或不可比为证据不足。迁移对比按实际已采用 comparison 及依据判定有进步或未改善。[迁移完成次数与进展锚点](#migration-need-progress)从已满足的普通迁移需求复算。一般日常反馈不替代迁移。老专题的迟到采用可更新原专题 GoalProgress 和个人学习状态。已结束专题的报告按[固定依据](#report-transfer-selection)回查。新专题按自身目标建立基线。

<a id="history-transfer-recovery"></a>

#### P09 跨日换端恢复迁移评价（OPEN-066）

第 7 天手机完成 P 迁移。样本为 71 首次技术中断确认空场，73 在原日项 t7 重开后保存有效实录，分析失败。仅 73 有实录和分析工作。第 8 天电脑登录同一账号，直接从 P09 进入[本人历史](#ct-planning-006)。按原专题或全部记录定位第 7 天的迁移。原专题已关闭、当日无新计划或已有只含 S 的计划时均可查询。原提交 Key 不必随设备迁移。

```mermaid
sequenceDiagram
    actor U as 学习者
    participant B as P09 与 P06
    participant A as app
    participant P as 规划
    participant T as 训练
    U->>B: 电脑登录后打开本人历史
    B->>A: 查询原专题的第 7 天记录
    A->>P: 按本人、实际专题和训练日分页
    P-->>A: 原日项及各场原号
    A->>T: 按本人和本页原号核对原场及作业
    T-->>A: 71 为空场，73 分析失败
    A-->>B: 列出 73 的有效记录
    U->>B: 打开 73 并回听原发言
    B->>A: 按 73 读原记录、效果及所选发言
    A->>T: 核验原场与发言，读取状态及原声
    A->>P: 核对 73 的原效果
    A-->>B: 已保存，分析失败，可重试
    U->>B: 确认重试 73
    B->>A: 以本次请求键重试原分析
    A->>T: 通过写入校验后核对 73 的作业
    alt 失败作业重新入队或已在处理
        T-->>A: 当前作业状态
        A-->>B: 202 等待或刷新
    else 73 已采用
        T-->>A: 原记录和本场评价
        A-->>B: 200 读取原结果
    end
    B->>A: 重新查询 73 和原效果
    A-->>B: 返回 73 的当前状态与效果
    B-->>U: 展示本场反馈，可返回原列表
```

图中每个浏览器请求单独核验当前会话和资源归属。重试时还须验证来源及防伪值。等待期间可刷新，采用成功后刷新原记录和效果。若首场 71 已收下且分析失败，沿 71 走同一路径，无重开场。若 71 为空场，73 失败时只恢复 73，71 保留原结束事实。页面返回时保留筛选和原列表位置，沿原号刷新对应记录。详见[跨端权限](user.md#migration-session-boundary)、[训练原场恢复](training.md#transfer-record-recovery)和 [PL65](#pl65-transfer-recovery)。

<a id="sc-planning-009"></a>

### 正常结题、主动关闭与报告（SC-PLANNING-009）

**专题结束与报告。** 依据 Q18～Q20、Q11，待开始主动关闭只保存历史；进行中本人确认关闭可生成阶段报告；截止日总结本场可判定则正常完成，缺证待核实保留总结需求，后续日计划安排。报告解释由 worker 独立处理，结束状态与固定 ReportBasis 一起生效。

```mermaid
stateDiagram-v2
    [*] --> Ready: 确认创建
    Ready --> Active: 首次有效准备
    Ready --> Closed: 本人主动关闭
    Active --> Completed: 原场已收束且合法总结可判定
    Active --> Closed: 本人主动关闭
    Completed --> [*]
    Closed --> [*]
```

```mermaid
sequenceDiagram
    actor L as 学习者
    participant A as app 应用
    participant P as 规划
    participant T as 训练
    participant W as worker
    L->>A: 确认主动关闭 topicId
    rect rgb(231,245,239)
        A->>P: 本人协调锁，读专题状态
        alt 已结束
            P-->>A: 原终态与报告状态
        else 待开始
            P->>P: 条件更新已关闭、endedAt
        else 进行中
            A->>T: list_unsealed_dialogue_ids（同一 UoW）
            alt 仍有未收束对话
                T-->>A: 原 recordIds
                Note over A,P: 结束事务，释放锁，保持原专题状态
            else 全部收束
                A->>T: list_topic_end_facts（同一 UoW）
                T-->>A: 真实投入与已采用评价
                A->>P: 交付完整结束事实页
                P->>P: 核对每场投入、已采用活动及最近实际迁移
                P->>P: 固定 ReportBasis，写入关闭终态及唯一报告工作
            end
        end
        Note over A,P: 原子提交或整体回退
    end
    alt 仍有未收束对话
        A-->>L: 409 TRAINING_MUST_END 与原 recordIds
        L->>A: 查询本人原记录
        A->>T: get_record（只读）
        A-->>L: 当前 RecordView 与通话阶段
    else 已提交关闭或已有终态
        A-->>L: 实际终态与报告状态
        Note over A,W: 仅本次提交新报告作业时唤醒
    end
    Note over L,A: 原场收束后由本人再次确认关闭
    opt 通知或兜底扫描触发，且有空闲执行位
        W->>P: claim_report() 尝试领取
        P-->>W: 当前领取身份或无可领工作
        opt 成功领取
            W->>P: load_report_basis(work)
            P-->>W: 已固定 ReportBasis
            W->>W: 锁外生成解释及建议
            W->>P: 校验领取并提交报告
        end
    end
```

各结束操作的最终提交、失败恢复及报告截止原则见[专题结束与报告生成](#专题结束与报告生成)。正常结题随训练评价采用事务登记报告作业，提交后由 worker 应用处理器发送同一[唤醒信号](../design.md#job-wakeup)。报告处理器领取成功后才读取固定依据。[PL21](#pl21-allocation)的报告只按真实训练记录和已采用活动汇总，已发布但未执行的强化项只在计划历史中可查。见 [PL48](#pl48-report-cutoff) 的关闭与采用顺序、分日统计和固定报告回查。空场与重开场的[目标取证](#report-transfer-selection)分别核对原号。

<a id="model"></a>

<a id="概念模型与状态"></a>

## 领域模型与状态

### 实体与关系

实体 ID 为正 BIGINT，内部 int、HTTP 十进制字符串，时间点为 UTC Instant，`?` 可空，业务日期为 DATE。图用于表达实体关系与核心身份，完整字段与类型由下列[值对象](#values)和[物理表](#tables)统一定义。

#### 专题、目标与报告

```mermaid
classDiagram
    direction TB
    class Topic {
        int id
        int userId
        TopicDefinition definition
        TopicStatus status
        date? actualStartDate
        date? endDate
        Instant? activatedAt
        Instant? endedAt
        TopicEndReason? endReason
        int? summaryRecordId
        int? summaryAssessmentId
    }
    class TopicDefinition {
        string? templateKey
        string name
        string scene
        string background
        string role
        string experience
        string project
        int durationDays
        Difficulty? selfAssessment
        Difficulty difficulty
        int dailyBudgetMinutes
        StrategySelection strategySelection
    }
    class TopicGoal {
        int id
        int topicId
        int ordinal
        string name
        string description
        string expectedPerformance
        string evaluationCriteria
        GoalPriority priority
    }
    class GoalProgress {
        int goalId
        int? baselineRecordId
        int effectiveDialogueCount
        int? lastRecordId
        Outcome? lastOutcome
        date? lastTrainingDate
        int dailyAfterBaseline
        int dailyAfterLastTransfer
        int completedTransferCount
        int? latestCompletedTransferRecordId
        date? latestCompletedTransferDate
        int? latestTransferRecordId
        int? baselineAssessmentId
        int? latestTransferAssessmentId
        GoalConclusion conclusion
    }
    class TopicReport {
        int id
        int topicId
        int userId
        ReportBasis basis
        ReportStatus status
        ReportNarrative? narrative
        int attemptCount
        UUID? leaseKey
        Instant? leaseExpiresAt
        Instant? publishedAt
    }
    class ReportBasis {
        int schemaVersion
        Instant endedAt
        TopicEndReason endReason
        int? summaryRecordId
        int? summaryAssessmentId
        TrainingStats stats
        GoalReportEvidence[] goals
        ReportRecord[] records
        ReportChunk[] chunks
        ReportEvidence[] evidence
    }
    Topic "1" *-- "1" TopicDefinition
    TopicDefinition "1" *-- "1..*" TopicGoal
    TopicGoal "1" --> "1" GoalProgress : 实际进展
    Topic "1" --> "0..1" TopicReport
    TopicReport "1" *-- "1" ReportBasis
```

TopicDefinition 与固定 TopicGoal 由专题拥有，一个目标只能属于一个专题。GoalProgress 是实际证据视图，首次基线引用单独保存，覆盖、最近表现、合格日常、最近实际迁移及首次满足锚点由原尝试分别推导。TopicReport 一份固定 basis 加报告工作状态和仅成功时可用的文字结果（可使用同一持久行）。待开始关闭无 ReportBasis；其他合法结束有且只有一份。Topic 的固定定义、结束原因和真实投入不得从最新用户设置或晚到评价重构历史。

<a id="每日计划跨日需要与采用索引"></a>

#### 每日计划、跨日需求与采用记录

```mermaid
classDiagram
    direction TB
    class DailyPlan {
        int id
        int userId
        date businessDate
        int? planningTopicId
        BudgetSource budgetSource
        int budgetMinutes
        string strategyKey
        int strategyVersion
        int ruleConfigVersion
        PlanningBasis basis
    }
    class DailyPlanItem {
        int id
        int planId
        int order
        int orderGroup
        TaskPurpose purpose
        Method method
        int methodVersion
        int? goalId
        int? chunkId
        NeedRef[] needs
        FrozenTaskSpec spec
        int allocatedUnits
        int unitMinutes
        int usedUnits
        TaskStatus resolution
        int? boundPracticeId
        int? boundQuestionId
    }
    class NeedRef {
        NeedKey key
        string selectionReason
    }
    class TrainingNeed {
        NeedKey key
        NeedBasis basis
    }
    class PlanningAttempt {
        int id
        int itemId
        int userId
        UUID requestKey
        int recordId
        int? assessmentId
        Method method
        int methodVersion
        AttemptState state
        date? trainingDate
        int? topicId
        AttemptScope scope
        int? actualDurationMs
        Instant? connectedAt
        Instant? submittedAt
        Instant? adoptedAt
        EndReason? endReason
    }
    DailyPlan "1" *-- "1..*" DailyPlanItem
    DailyPlanItem "1" *-- "1..*" NeedRef
    NeedRef ..> TrainingNeed : 当前需求推导
    DailyPlanItem "1" --> "0..*" PlanningAttempt
```

旧 PlanTask 与动态 DayAllocation 在物理层收敛为 DailyPlan 与 DailyPlanItem。一个日任务具有唯一日期的身份；未满足 TrainingNeed 是跨日业务标识，并由权威事实推导。固定字段与真实消费/完成分别保存。PlanningAttempt 按真实 TrainingRecord 唯一作为规划所有的关联与采用索引，记录真实日期、归属、当次资格与最终效果。准备历史/empty 不是提交，不能凭此造训练投入。实际结果不改变既有计划项的分配字段。

#### 个人语块与学习历史

```mermaid
classDiagram
    direction TB
    class PersonalChunk {
        int id
        int userId
        int? originTopicId
        ChunkDefinition definition
        ChunkPhase phase
        MasteryLevel mastery
        int? intervalDays
        date? nextReviewDate
        UUID? practiceCycleKey
        date? cycleTriggerDate
        string? remedialFocus
        int? activePracticeId
        int? practiceMethodVersion
        date? recallBlockedDate
    }
    class ChunkActivity {
        int id
        int chunkId
        int attemptId
        int recordId
        int assessmentId
        date trainingDate
        int? topicId
        Method method
        int methodVersion
        bool formalReview
        SettlementReason settlementReason
        int actualUseCount
        bool? independentUse
        EvidenceRef[] naturalEvidenceRefs
        LearningStateSnapshot before
        LearningStateSnapshot after
        ChunkActivityResult result
    }
    class PracticeGroup {
        int id
        Method method
        int methodVersion
    }
    PersonalChunk "1" --> "0..*" ChunkActivity
    PersonalChunk "1" --> "0..1" PracticeGroup : 当前周期逻辑引用
    PlanningAttempt "1" --> "0..*" ChunkActivity
```

个人语块以 chunkId 标识，本人及规范化表达构成收藏业务唯一键，表达键由 definition.expression 的首尾去空白得到。个人语块拥有唯一的学习状态及复习计划，原定义及新增归属固定。练习题、组状态及达标事实归训练。规划保留当前 cycleKey 和选定的组/方法版本引用，冻结的旧 item、attempt 和活动保留历史周期身份。每个已采用 recordId/chunkId 最多一个活动，正式复习按原到期日期再保护一次。实际迁移次数与独立场次、自然证据、正式次数均从活动可核对。

<a id="规划-ai-调用记录"></a>

#### AI 调用记录

PlanningAICall 保留实际 `callKey`、本人、可选 topicId/planId/draftKey/reportId、用途、渠道/配置版本、状态、Usage 与费用。每次真正外呼尝试一个 ID；草案失败或候选建议生成时可能没有已发布计划/专题，调用原事实仍可核对。报告生成重试对应同一报告，但各自新 callKey。已结束报告的费用汇总可独立按实际账单查询；固定训练统计不随费用补齐变化。

<a id="values"></a>

<a id="共享值对象与读模型"></a>

### 值对象与读模型

| 对象 | 字段及约束 |
| --- | --- |
| `GoalInput` | `name, description, expectedPerformance, evaluationCriteria: str`, `priority: GoalPriority=normal`；`TopicGoal` 增 `goalId: int`, `ordinal: int`（从 1 起），定义建专题时固定。 |
| `TopicInput` | `templateKey?: str`, `name, scene, background, role, experience, project: str`（background 和后三个可空串，适用模板约束），`goals: GoalInput[]` 非空，`selfAssessment?: Difficulty`, `durationDays: int`, `dailyBudgetMinutes: int`；程序固定 `strategyKey/strategyParameters`，新增策略另按登记的可配置定义接入。 |
| `TopicDefinition` | TopicInput 规范化内容并以 `TopicGoal[]` 表达目标，增加 `difficulty: Difficulty`, `strategySelection: StrategySelection`（`strategyKey: str, parameters: object`，当前仅已验证的默认配置）。只在确认创建时保存，技术面试 role/experience/project 为本次确认内容。 |
| `NeedKey` | 按 NeedKind 判别；baseline=(kind,topicId,goalId)，daily 另含 planDate，migration 另含 triggerRecordId；summary=(kind,topicId)，review=(kind,chunkId,originalDueDate)，初/再强=(kind,chunkId,practiceCycleKey)。对应字段必填且其余分支不接受。 |
| `NeedBasis` | `kind: NeedKind`, `reason: str`, `sourceRecordIds: int[]`（触发及支持事实引用），review 另含实际原日期/档位，强化含组 ID（可空）与分配时的 `submittedAttempts`。旧版最低新增提交数按历史依据读取，目标类含原 goalId 及支持记录。迁移引用基线或最近完成锚点及合格日常，原键续评保留原依据；作为当时依据，与 NeedKey 对应。 |
| `TrainingNeed` | `key: NeedKey`, `basis: NeedBasis`；推导值，不另持久化。`NeedRef` 保留 `key`, `basis`, `selectionReason: str`，写入日项冻结 JSONB。 |
| `GoalProgress` | `goalId: int`, `baselineRecordId?: int`, `baselineAssessmentId?: int`, `latestTransferRecordId?: int`, `latestTransferAssessmentId?: int`, `latestTransferDate?: date`, `latestTransferOutcome?: Outcome`, `conclusion: GoalConclusion`, `comparisonReason: str`, `beforeAfterDimensions: BeforeAfterDimension[]`（未发生可空），`lastRecordId?: int`, `lastOutcome?: Outcome`, `lastTrainingDate?: date`, `effectiveDialogueCount: int`, `completedTransferCount: int`, `dailyAfterBaseline: int`, `dailyAfterLastTransfer: int`, `latestCompletedTransferDate?: date`, `latestCompletedTransferRecordId?: int`。最近实际迁移及其对照按实际结束场次选取，最近完成记录和日期按[首次满足依据](#migration-need-progress)选取，完成次数按已满足的普通迁移需求键去重。覆盖数按已采用有效对话的不同原号计算。最近已采用场的原号、结果及实际日期成组存在，未覆盖时均为空。迟到采用可更新原专题的历史进展，固定报告按结束时的 GoalReportEvidence 读取。 |
| `PlanningInput` | `userId: int`, `businessDate: date`, `capturedAt: Instant`, `topic?: TopicPlanningView`（固定定义、topicId、status、actualStartDate/endDate、该专题 GoalProgress 列表），`unmetMigrationKeys: NeedKey[]`（当前专题已分配且仍未满足的普通迁移键，按键去重）， `chunks: ChunkPlanningView[]`, `pauseScope: PauseScope`, `budgetSource: BudgetSource`, `budgetMinutes: int`, `methods: MethodDescriptor[]`, `strategyKey: str`, `strategyVersion/ruleConfigVersion: int`, `ruleConfig: RuleConfig`（经校验参数快照）。普通读取当日事实。 |
| `ChunkPlanningView` | `chunkId, originTopicId?`, `target: ChunkTarget`, `savedAt: Instant`（首次确认新增时间）, `learning: LearningStateSnapshot`, `recallBlockedDate?`, `practiceCycleKey?`, `activePracticeId?`, `practiceMethodVersion?`, `remedialFocus?`, `cycleTriggerDate?: date`, `progress?: PracticeProgress`, `naturalEvidenceSceneCount: int`，已有组须读 `progress`，未采用状态由 `PauseScope` 和原尝试核对，用于需求推导及排序。 |
| `PauseScope` | `goalIds: int[]`, `chunkIds: int[]`, `practiceIds: int[]`, `blockingRecordIds: int[]`, `topicSummaryBlocked: bool`（当前专题的总结处于 `connected` 或 `saved` 未采用时为真）。实际保护范围从原 attempt 推导，迁移或总结按本场目标及完整名单核对。普通对话未收束时，另按[总结接通条件](#summary-connect-after-seal)核对该专题全部 `connected` 对话。 |
| `TaskCandidate` | `need: TrainingNeed`, `purpose: TaskPurpose`, `method: Method`, `methodVersion: int`, `minUnits: int`, `requestedUnits: int`, `unitMinutes: int`, `orderingBasis: object`（本规则的具体比较字段与数值），`selectionReason: str`；对话候选对应固定目标，口答对应 ChunkTarget、组/轮次或原到期需要。强化的 `minUnits=requestedUnits`，按原答事实取 2 或 1。 |
| `ObservedSelection` | `target: ChunkTarget`, `relevance: Relevance`, `reason: str`, `reviewNeed?: NeedRef`（仅真正承担该条原到期时有值）；0～3 条，按选取顺序保存，`chunkId` 唯一，须为本专题确认新增。 |
| `FrozenTaskSpec` | `schemaVersion: int`=1，`method`, `methodVersion` 由日项列固定；对话 `goal: GoalSnapshot`, `baselineRecordId?: int`, `observations: ObservedSelection[]`（仅 transfer），口答 `target: ChunkTarget`, `practiceCycleKey?: UUID`, `practiceId?: int`（生成时已有组），`focus?: str`；冻结任务参数与对应 needRefs 一致。实际题、近场情境与原冻结范围在准备时核实。 |
| `DailyPlanDraft` | `userId`, `businessDate`, `planningTopicId?`, `observedTopicStatus?`, `observedActualStartDate?`, `budgetSource`, `budgetMinutes`, `strategyKey`, `strategyVersion/ruleConfigVersion`, `basis: PlanningBasis`, `items: DraftItem[]`（顺序唯一连续），DraftItem 含 `purpose`, `method`, `methodVersion`, `order`, `orderGroup`, `unitMinutes`, `allocatedUnits`, `needs: NeedRef[]`, `frozenSpec: FrozenTaskSpec`, `selectionReason`。保存后生成 planId 和所有 itemId，usedUnits=0，status=open。 |
| `PlanningBasis` | `schemaVersion=1`, `capturedAt`, `expectedTopicDay?: int`, `topicId?/topicStatus?/actualStartDate?`, `budgetSource`, `budgetMinutes`, `strategyKey/version`, `ruleConfigVersion`, `ruleConfig`, `methodRefs: {method,version,unitMinutes,minUnits}[]`, `goalFacts: GoalProgress[]`（保留原号、覆盖、最近表现、充分基线、合格日常及迁移进展），`chunkFacts: {chunkId, originTopicId?, savedAt?, cycleTriggerDate?, learning, practiceCycleKey?, practiceId?, recallBlockedDate?, naturalEvidenceSceneCount, submittedAttempts?（本版强化候选的已交数，未交为 0）, remainingUnits?（旧版方法估算，仅历史读取）}[]`, `pauseScope`, `candidateDecisions: {needKey,eligible,sortKeys,selectionReason,allocatedUnits?, rejectionReason?}[]`, `relevanceCallKeys: UUID[]`、`rosterDecisions?: {chunkId, relevance?, selected, reason}[]` 及选择依据。新计划保留参与比较的 `savedAt`、再强触发日及迁移或总结的名单筛选结果。相关性失败时留失败原因及空名单。历史缺少新增字段按原版本读，不重新排序。目标比较键按实际比较顺序保存。未采用目标记录通过 pauseScope 解释暂缓。方法目录的起步条件与实际日项分配分别留存。只保存编排解释所需的真实状态、标识与摘要，不复制训练原声/全文转写；固定专题/语块内容位于原 item.spec。 |
| `LearningStateSnapshot` | `phase: ChunkPhase`, `mastery: MasteryLevel`, `intervalDays?: int`, `nextReviewDate?: date`；首次强化前档位与日期均空。 |
| `ReviewEligibility` | `chunkId: int`, `allocatedReviewNeed?: NeedKey`（原分配日期，非正式观察为空），`dueDateBefore?: date`, `intervalDaysBefore?: int`, `phaseBefore: ChunkPhase`, `eligibleAtExecution: bool`；由该次实际接通/收下时核验，采用时仍核对原排期有效、日期及唯一性。 |
| `AttemptScope` | `schemaVersion=1`, `goalId?: int`, `reopenOfRecordId?: int`（仅空场重开指向首次空场）， `baselineRecordId?: int`, `observationChunkIds: int[]`, `eligibility: ReviewEligibility[]`, `practiceCycleKey?: UUID`, `practiceId?: int`, `questionId?: int`, `referenceSeenBefore?: bool`；对话基线、原名单来自固定项，新场按完整名单冻结本场范围，真实资格于接通/提交冻结。迁移的 `eligibility` 仅对应本场观察范围，各条原到期需求从冻结日项核对；口答原提交参考由训练事实核定。 |
| `ChunkActivityResult` | `schemaVersion=1`, `reason: str`, `refs: EvidenceRef[]`（本条原辅助依据）, `opportunity?: Opportunity`, `evidenceSufficient?: bool`, `promptReused?: bool`, `occurrences: Occurrence[]`（迁移保存全部已核实尝试，含位置、判断和理由；其他空列表）。 |
| `UseSummary` | `actualUseCount: int`, `independentUseCount: int`, `naturalEvidenceSceneCount: int`, `formalReviewCount: int`；按本人/需要的实际专题事实从活动聚合，实际次数按正确位置合计，独立场次按 recordId 去重，合格自然场次按日期和具体情境核对，正式次数按唯一正式活动统计。 |
| `ChunkEffect` | `chunkId`, `method`, `result: ChunkResult or DrillResult`, `settlementReason`, `formalReview: bool`, `actualUseCount`, `independentUse?: bool`, `naturalEvidenceRefs: EvidenceRef[]`, `occurrences?: Occurrence[]`, `before/after: LearningStateSnapshot`, `refs: EvidenceRef[]`。新效果含逐次列表，非迁移为空。历史前后值从不可变活动取。 |
| `TaskEffects` | `recordId`, `taskId`, `assessmentId?: int`, `adopted: bool`, `taskStatus`, `baselineEstablished: bool`, `topicStatus?: TopicStatus`（原实际专题当前状态），`topicCompleted: bool`（原实际专题当前已完成），`endedByThisAssessment: bool`, `reportId?: int`, `needsSupplement: bool`, `chunkEffects: ChunkEffect[]`；个人原答 topicStatus/reportId 空。`needsSupplement` 仅兼容旧记录。新记录恒为 false，原项可否重开按当前真实资格计算。历史影响字段固定，current task/topic 状态由实际状态投影，endedByThisAssessment 固定。 |
| `DayBudget` | `businessDate`, `budgetSource`, `budgetMinutes`, `plannedMinutes`, `usedMinutes`, `unconsumedMinutes`, `unallocatedMinutes`, `dueCount`, `scheduledDueCount`, `blockedDueCount`；只有正式计划有预算对象。dueCount 为本人当前仍到期数，scheduledDueCount 为当前仍有效的已分配到期需求数（包含迁移承担的条目，以原键去重），blockedDueCount 为当前不能合法新执行的到期需求数（含未安排、等待或资格失效），与任务数量分别展示。 |
| `TrainingStats` | `trainingDays`, `actualDurationMs`, `dialogueCount`, `baseCount`, `dailyDialogueCount`, `transferCount`, `drillCount`, `recallSubmissionCount`, `validRecallCount`, `transferCreditCount`, `formalReviewCount`, `newChunkCount`（均非负整数）。以实际真实有效事实/采用活动统计，旧专题范围独立。 |

训练 GoalSnapshot、ExecutionSpec、ScenarioSummary、ChunkTarget、EvidenceRef、SubmissionFact、AssessmentEnvelope、JobView、PracticeProgress 等按 [训练](training.md#training-values)及其公开[事实查询](training.md#ct-training-003)定义。领域枚举使用程序显式双向映射。PlanningBasis 的比较键数组类型由 ruleConfigVersion 规定，存原字段或可核对整数/日期值，任何缺必要依据的输入返回数据不可用而不冒用默认零状态。

**活动与效果投影。** `ChunkActivityResult.occurrences` 保留训练核实的全部逐次结果，`naturalEvidenceRefs` 取同条原 `naturalUseEvidence`。`ChunkEffect.refs` 和 `ChunkHistoryItem.refs` 为逐次引用与辅助依据的并集，完整引用相同只列一次。同一位置在逐次结果、自然证据与历史入口中出现时只计一次。`UseSummary.actualUseCount` 为迁移活动正确次数之和，`independentUseCount` 为有独立正确证据的迁移记录数。`naturalEvidenceSceneCount` 只比较有合格引用的实际场次，按[晋级条件](#mastery-rule)识别不同日期与不同情境。`formalReviewCount` 为该范围内单条及迁移正式活动数之和。

<a id="planning-enums"></a>

### 枚举与稳定编码

领域枚举按表明确映射并由程序校验，JSONB 内也存业务枚举整数；HTTP 使用语义名。来自训练的 Method、Difficulty、EndReason、Outcome、Comparison、DrillResult、ChunkResult、Opportunity、EvidenceRef 等继续使用[训练映射](training.md#training-enums)。TopicTemplate/PlanningStrategy 使用登记的稳定字符串 key（可扩展标识）；目标 ID 为实体 ID。非枚举的业务预算和间隔存实际分钟/天数。

| 枚举 | 语义及 DB 数值 | 含义 |
| --- | --- | --- |
| TopicStatus | ready=1, active=2, completed=3, closed=4 | 待开始、进行中、已完成、已关闭 |
| TopicEndReason | completed=1, closed=2 | 正常结题、本人主动关闭 |
| GoalPriority | low=1, normal=2, high=3 | 目标重要性，缺省 normal |
| BudgetSource | personal=1, topic=2 | 本次日计划预算归属 |
| TaskPurpose | baseline=1, daily=2, migration=3, summary=4, initial_drill=5, remedial_drill=6, recall=7 | 规划任务用途 |
| NeedKind | baseline=1, daily=2, migration=3, summary=4, initial_drill=5, remedial_drill=6, review=7 | 稳定需求类别，review 可由迁移承担 |
| TaskStatus | open=1, done=2, closed_unsettled=3 | 持久化业务收束，expired=4 为历史查询派生，不持久写旧项 |
| AttemptState | prepared=1, connected=2, saved=3, adopted=4, empty=5 | 准备、接通、收下、采用、无有效实录 |
| ChunkPhase | pending_initial=1, drilling=2, periodic_review=3 | 待强化、强化中、定期复习 |
| MasteryLevel | unlearned=1, understood=2, retrieving=3, proficient=4, natural=5 | 五级掌握程度 |
| ReportStatus | queued=1, running=2, failed=3, ready=4 | 后台生成状态 |
| GoalConclusion | improved=1, not_improved=2, not_assessed=3, insufficient=4 | 有进步、未改善、尚未评估、证据不足 |
| Relevance | high=1, related=2, unrelated=3 | 相关性语义建议 |
| SettlementReason | formal=1, drill_only=2, not_due=3, alternative=4, prompted=5, insufficient=6, no_opportunity=7, already_settled=8, not_allocated=9 | 正式复习或未结算原因 |
| PlanningCallPurpose | assess_relevance=1, report=2, suggest_goals=3 | 规划独立模型调用用途 |
| PlanningCallStatus | started=1, ok=2, failed=3, cancelled=4 | 调用态 |

`PlanState` 及 `TaskDisplayState`、`EligibilityReason` 是 API 实时投影，不持久存储成另一套业务规则。PlanState 为 published / unpublished / empty / waiting_analysis；TaskDisplayState 为 pending、prepared、active、awaiting_analysis、analysis_failed、can_continue、reopen、done、attempted_unsettled、exhausted、ineligible、expired，对应[任务状态表](#专题任务与报告状态)。EligibilityReason 为 not_due、budget_exhausted、blocked_by_order、another_attempt_pending、deferred_to_next_day、topic_closed、task_closed、group_satisfied、need_satisfied、not_planned、expired；合法项为空。旧版 `supplement` 仅作历史解读，不作为当前授权。`unpublished` 只表示查询时没有正式计划。计划生成失败使用统一错误响应。intervalDays 仅允许 1/3/7/14/30/60 整数，budgetMinutes 使用 10/15/20/30 整数。

<a id="结题快照与报告数据"></a>

### 报告依据与快照模型

报告对象使用 `ReportBasis`（原 ReportSnapshot 的结束时固定依据）。TopicReport 关联唯一 topicId，正常结题必须有 summaryRecordId/assessmentId，进行中主动关闭两者均为空。基础统计使用 TopicEndFactPage 真实投入及已采用活动，个人旧语块的合法实际投入计入该专题训练总量，报告语块列表与等级分布只含本专题首次确认新增。按真实 trainingDate 去重日数，actualDurationMs 求和后展示 floor(ms/1000)；已收下待分析计实际投入；复习计次仅已采用的单条正式+迁移抵扣；对话每份有效记录计一场（首次空场不计，重开有效场只计一场，末次迁移兼总结只计一场），强化每个真实有效口答一次。记录、学习结果及报告生成费用各自独立。

**统计核对。** 关闭事务按本人及实际专题读取所有 `TopicEndFactPage`，核对有效记录及采用事实。每个有效 `recordId` 只进入一次 `records` 和相应日期的 `byDay`。按 `trainingDate` 分组，训练天数等于有效日期数。分日时长以毫秒合计后再求全专题总量，显示时统一转秒。对话、强化及单条提交分别核对原记录。正式复习按截止时已采用的正式活动计数，`formalReviewCount = validRecallCount + transferCreditCount`。每次迁移抵扣沿原活动回查，不增加实录或场次。分日正式复习之和须与 `reviewActivities` 及总数一致。空场和重开场共享一个日项时，仅有效场按原 `recordId` 入账；同日只计一个有效日，任务单位不参与报告场次计算。

| 值对象 | 完整语义及字段 |
| --- | --- |
| `ReportBasis` | `schemaVersion=2`（新写入，旧版按原版本读）, `topicId, userId`, `definition: TopicDefinition`, `actualStartDate: date`, `plannedEndDate: date`, `endedAt: Instant`, `endReason: TopicEndReason`, `summaryRecordId?, summaryAssessmentId?`, `stats: TrainingStats`, `records: ReportRecord[]`, `byDay: ReportDay[]`, `goals: GoalReportEvidence[]`（每固定 Goal ID 一条），`chunks: ReportChunk[]`, `reviewActivities: ReportReviewItem[]`, `masteryDistribution: MasteryBucket[]`（固定五级），`evidence: ReportEvidence[]`。仅进行中结束才存在。 |
| `ReportRecord` | `recordId,taskId,trainingDate,method,methodVersion,purpose,goalId?,actualDurationMs,endReason?,assessmentId?,outcome?`；固定有效 SubmissionFact 及结束时已采用评价 ID，待分析的原答无评价 ID 和 outcome，口答无沟通 outcome。 |
| `ReportDay` | `trainingDate,recordIds: int[],actualDurationMs,dialogueCount,drillCount,recallSubmissionCount,formalReviewCount`；仅有效训练日、升序。 |
| `GoalReportEvidence` | `goalId`, `name`, `description`, `expectedPerformance`, `evaluationCriteria`, `baselineRecordId?,baselineAssessmentId?,latestTransferRecordId?,latestTransferAssessmentId?`, `latestTransferOutcome?: Outcome`, `conclusion: GoalConclusion`, `comparisonReason`, `dimensions: BeforeAfterDimension[]`, `evidenceKeys: str[]`。每个固定目标一行，按结束时最近实际迁移取证。已确认空场只作缺证引用，已收下的有效实录计投入。 |
| `ReportChunk` | `chunkId`, `definition: ChunkContent`, `source: ResolvedSource`, `state: LearningStateSnapshot`, `use: UseSummary`（该实际专题范围的活动），`formalReviewActivities: ReportReview[]`, `migrationUses: ReportChunkUse[]`, `naturalEvidence: EvidenceRef[]`, `needsReinforcement: bool`；状态值固定在结束时，不读取后来的个人详情来填充。 |
| `ReportChunkUse` | `recordId,assessmentId,trainingDate,scenarioId,contextSummary,result: ChunkResult,actualUseCount,independentUse: bool 或 null,formalReview: bool`, `occurrences: ReportOccurrence[]`。每个已采用的迁移记录和语块一项，含未结算的观察。旧活动缺位置时保留原粒度。 |
| `ReportOccurrence` | `evidenceKey: str`, `correct: bool`, `independence: Independence`, `natural: bool 或 null`。按原顺序指向 `ReportEvidence` 中的完整原话、位置及理由。 |
| `ReportReview` / `ReportReviewItem` | `recordId,assessmentId,trainingDate,method,result: ChunkResult,before/after: LearningStateSnapshot`；Item 另有 `chunkId`。全量正式活动含旧条目实际归属此专题的复习。 |
| `MasteryBucket` | `level: MasteryLevel`, `count`, `chunkIds`（只含本专题新增，五桶计数之和 newChunkCount）。 |
| `ReportEvidence` | `key: str` 唯一，`ref: EvidenceRef`（该真实位置与原 quote），`purpose: str`（对应目标前后/语块/表现），`chunkId?: int`（逐次引用必填），`frozenExplanation: str`（结束时已核实评价理由或选定最少必要事实）；保留报告生成所需真实内容。涉及声音事实时保存必要已采用的事实解释及固定音频位置。 |
| `ReportNarrative` | `schemaVersion=1`, `goalNotes: GoalNote[]`（各固定 goalId 对应一条），`nextSteps: ReportSuggestion[]`（0～5） |
| `GoalNote` | `goalId: int`, `text: str`, `evidenceKeys: str[]`（有进步或未改善需有对应前后依据，缺证如实列原因、可空） |
| `ReportSuggestion` | `text: str`, `goalId?: int`, `chunkId?: int`, `evidenceKeys: str[]`；至少有真实固定目标、语块或证据依据，静态建议可标目标缺项。 |

<a id="report-transfer-selection"></a>

#### 报告的最近实际迁移与进展锚点（OPEN-066）

**取数范围。** 在结束事务内，按本人、实际专题和固定 Goal ID 读取原日项及 `planning_attempt`。基线取该目标首份充分、常规无提示且有可判结果的已采用对话，核对原基线记录、评价及实际归属。最近迁移只取 `method=transfer`、用途为 `migration` 或 `summary`、状态为 `saved`、`adopted` 或 `empty` 的场次。按 `connected_at, record_id` 降序取首条，原训练日仅用于日期归属和统计。首次空场与重开场共用日项也分别参与选择。未接通的准备卡不参与，尚未收束的实际通话须先完成收束。

**报告与进展。** [目标进展](#migration-need-progress)按原需求键首次采用可判结果计次，`latestCompletedTransferRecordId` 记录满足该需求的场次。报告的 `GoalReportEvidence.latestTransferRecordId` 指向截止时最近实际迁移。`GoalReportEvidence` 只保存报告选定的依据，进展锚点和完成次数从 `GoalProgress` 查询。71 首次空场后重开 73，73 仅准备时仍取 71。73 已收束时取 73，只有 73 已采用且可判才以其为本次需求的首次满足依据。两场均空时保留原需求，最近实际迁移为 73。最近场缺证时，早期可比场次只供原记录回查，报告保留最近场的缺证状态。

| 最近实际迁移及当时证据 | 固定目标报告行 | 记录与统计 |
| --- | --- | --- |
| 没有真实迁移 | 最近迁移引用和结果为空，`not_assessed`。已有基线仍可查 | 日常和基线按有效实录计入 |
| 最近场为 `empty` | 固定原记录号，评价号与结果为空，`insufficient`，说明「本次迁移缺少有效实录」 | 无该场有效投入、评价或活动。保留同日其他记录 |
| 最近场为 `saved`，尚未采用 | 固定原记录号，评价号与结果为空，`insufficient`，说明截止时尚无已采用评价 | 有效实录按原日期计一次。无本场已采用活动、正式抵扣及评价引用 |
| 最近场为 `adopted`，比较依据不足 | 固定本场评价号、原 `outcome` 和缺证原因，`insufficient` | 本场已核实的语块事实及抵扣按原条件独立计入 |
| 最近场为 `adopted`，有可比依据 | 固定本场评价号、原 `outcome`、对照理由及六维结果。按训练的 `comparison` 取 `improved` 或 `not_improved` | 以本专题同目标有效基线和此场已核实的前后依据取证，逐条活动独立汇总 |

**原证据核对。** 已收下的每场均与 [训练结束事实](training.md#topic-end-training) 中同一原号的 `SubmissionFact` 对账。对已采用场次按原 `AssessmentEnvelope` 核对评价标识、实际归属、方法版本、目标和基线引用。缺充分基线、该场指定的基线与报告基线不符、前后条件不具可比性或缺关键原声时列证据不足。本场目标是否达成与前后比较分别读取。具备比较依据时，`dimensions` 采用该场的 `beforeAfterDimensions`，目标证据键引用指定基线和最近场的原话。缺证时保留当时可核实的部分和原因。没有已采用评价时，`dimensions=[]`，不生成本场评价证据键。原场关联、已采用事实或逐条引用与权威记录不一致时结束事务整体回退。

**冻结后回查。** 报告的目标行、统计、活动、等级、原话、理由和证据键随 `ReportBasis` 固定。关闭后的迟到采用沿原号、实际日期、原需求更新历史及个人状态，允许更新原专题的 `GoalProgress`。报告生成、重试、回查和明细分页均读同一固定依据。报告页跳到原记录时按本人权限读取实际历史，返回报告时仍显示截止值。见 [PL48](#pl48-two-scenes)。

<a id="report-occurrences"></a>

#### 报告中的逐次原话与回听

**固定范围。** 在结束事务内，以 `TopicEndFactPage` 中已采用的迁移评价匹配本人、实际专题、`recordId、assessmentId、chunkId` 对应的活动。正常结题含本次总结，主动关闭只取当时已采用的评价。未采用原答只计有效投入。71 空场后重开 73 时，71 无活动。73 已采用时按完整名单纳入 73 的活动和已核实引用。核对完整活动、评价及原范围后，按 `trainingDate、recordId` 排列各条 `migrationUses`。若已采用事实缺失或投影不符，结束事务整体回退，保留原答及重试入口。

**原话定位。** 每次已核实尝试都保存一个 `ReportOccurrence`，含提示后正确、先后未知和错误尝试。按 `chunkId`、实际日期、原记录号及训练确认的逐次顺序分配报告内唯一短键，避开已有目标证据键。`ReportEvidence` 保存原 `EvidenceRef`、对应语块和原理由。两处同文共用整句时间时仍有两个键。`ReportChunk.naturalEvidence` 只取相应的自然证据原引用。真实使用、独立场次和自然证据均从活动核对，正式复习从原正式活动汇总。报告生成或重试沿用固定键。

**访问与解释。** 模型只接收该次授权的必要原话和短键。目标对照采用固定目标行的证据，较早场次的逐条证据仅用于其对应语块事实。返回的引用须属于本次实际发送的范围及对应目标或语块。逐次键只指向原位置，禁止拿同文另一处替换。报告工作通过训练 `get_evidence` 核对本次依据内的完整引用。核对失败按报告工作失败处理，固定依据保留。

Web 从 `ReportChunkSummary.migrationUses` 逐项解析 `evidenceKey`，按训练的[逐次引用规则](training.md#occurrence-evidence)定位原发言。`wordAligned=true` 时按词段回听，`false` 时分别高亮原文位置并回听整句。历史与报告都可回到同一处原话。若原声暂不可用，保留原文及已采用结果。

模型仅接受 ReportBasis 固定的目标、真实统计、已核实事实、选定短引用和相关语块内容。服务端构造每次同型报表输入，选定有限字数的必要解释；不取实时 transcript/GoalProgress/Chunk 状态替换原内容。迟到转写、评价和原答重试不扩展固定输入，重试报告沿同一批证据键生成。所有模型返回 goalId/chunkId/evidenceKeys 需属于该依据，结论/统计由程序提供，模型仅生成文字解释与建议。缺证可直接描述，不虚构比较；失败明确报告作业状态并可恢复。回听以固定证据标识向训练核对每次授权，播放不可用只影响当前媒体查询。文字模型调用沿主文档批准渠道、初期 4096 输出 token 建议、90 秒超时（收束与报告生成独立）。

### 专题、任务与报告状态

TopicStatus 状态图见[结束场景](#sc-planning-009)。计划仅在正式发布后存在，无空态、draft、失败的持久计划记录。失败信息以本次请求结果/日志及真实模型调用记录体现。DailyPlanItem 持久 resolution 只表示已发生的业务收束，当前资格取任务与状态实时推导。

| 状态/展示 | 事实与可用操作 |
| --- | --- |
| open / pending | 原项未满足，自身资格及同条先后允许时开始；无剩余再次授权条件时原项可能仍为 open，展示 exhausted/ineligible |
| prepared | 原卡/组/题已准备但尚未真实接通或提交；如合法可续，无实际投入。准备过的组仍按已交答卷判断次日分配 |
| active | 原尝试为 `connected`，`canStart=false`。按原记录区分通话与恢复保存，收束前阻止关闭。 |
| awaiting_analysis / analysis_failed | 已收下、旧分析未生效，回看和重试原工作；受影响的同条强化先等待，其他独立项按自身资格执行 |
| can_continue / reopen | 真实需求未满足且有原剩余固定单位，且同条考察已解除，或原项符合首次技术中断空场重开条件。后者沿用已消费的单位。 |
| done | 原任务业务目标已满足（普通已完成对话、有效基线、普通迁移已采用可判结果、组达标或正式单条结算），不另开新执行 |
| attempted_unsettled / exhausted | 单条已交但无正式结算、或原固定单位耗尽而需求未满足。保留原日期、组及历史，后续日新任务继续 |
| ineligible / expired | 已完成/关闭旧专题任务、原需求已满足，或其他资格变化，或任务日期早于当前业务日。仍展示原安排与实际历史 |

`attempt` 状态受训练权威记录约束：prepared → connected → saved / empty，口答直接 saved；saved → adopted；采用失败仍 saved。准备未接通和活动收束后的终态不产生新的收录记录。真实提交状态与分析 JobState 独立。

```mermaid
stateDiagram-v2
    [*] --> Queued: 结束时固定依据
    Queued --> Running: 领取
    Running --> Ready: 核验并发布
    Running --> Failed: 技术失败
    Running --> Queued: 领取过期首次恢复
    Failed --> Queued: 本人重试
    Ready --> [*]
```

报告 queued/running/failed 时固定程序统计仍可看，文字仅 ready 提供。锁定领取与提交只影响报告行，无需本人协调锁。专题是否可创建新专题由实际 TopicStatus 决定。

<a id="storage"></a>

## 数据模型与持久化

<a id="tables"></a>

<a id="存储约定与数据表总览"></a>

### 存储规范与数据表总览

按 [通用数据表规范](../design.md#data-table-standard)，PostgreSQL 17；各表 id 为 BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY，created_at 为 TIMESTAMPTZ NOT NULL 默认 CURRENT_TIMESTAMP，可修改表加 updated_at，实际变化时更新。除明确 NULL 外字段均 NOT NULL；不可变活动表只保留 created_at。枚举 SMALLINT、JSONB 的领域枚举按既定数值编码验证，数据库承担主键、外键、唯一与条件更新，业务枚举校验由程序承担。独立 JSONB 对象有 `schemaVersion` 或由结构版本列绑定，列表按 `{schemaVersion,items}` 保存。跨上下文 ID 为逻辑引用，按公开权威能力核实，不跨归属模块直接联表。当前为首次产品实施规格，1.8 设计稿中的动态 `planning_task/planning_day_allocation` 收敛到正式计划两张表；未有真实产品旧库需要转换的依据，开发测试库按当前 DDL/受控测试数据更新或重建，已真实保存的数据若存在需先对照迁移，禁止自动丢弃。设计稿不是历史真实训练事实。

| 数据表 | 权威职责 |
| --- | --- |
| planning_owner | 本人协调记录及首次提示关闭 |
| planning_topic / planning_topic_goal | 固定专题定义、固定目标、实际起止及首份有效基线引用 |
| planning_chunk | 个人唯一收藏、当前学习状态及训练周期/组引用 |
| planning_daily_plan / planning_daily_plan_item | 本人日期唯一正式计划、整个冻结分配、原需求及当时依据、真实消费/收束状态 |
| planning_attempt | 真实训练记录、实际授权资格、提交、采用和组/实录引用 |
| planning_chunk_activity | 不可变逐条学习历史与正式到期需求唯一结算 |
| planning_report | 一专题唯一 ReportBasis、生成工作、最终文字 |
| planning_ai_call | 规划模型实际调用及费用 |

共 10 表。TopicDefinition/ReportBasis 依所属行表达，TrainingNeed 由事实推导，策略及规则配置由代码及版本化校验配置提供，DailyPlan 持久采用版本及相关依据。MVP 不为每个值对象或任务候选建立独立表。

<a id="本人规划记录planning_owner"></a>

### 学习者规划记录（planning_owner）

| 字段 | 类型/约束 | 语义 |
| --- | --- | --- |
| id, created_at, updated_at | 公共字段 | 本人协调记录 |
| user_id | BIGINT UNIQUE | 用户公开 Principal 的真实 ID |
| first_hint_dismissed_at | TIMESTAMPTZ NULL | 首次提示关闭；已有专题历史同样不再展示首次提示 |

普通查询若没有 owner 可直接呈现空历史。首次需要关键提交时由规划在当前 UoW 按 user_id INSERT ON CONFLICT DO NOTHING 后查询该唯一行，以 `SELECT ... FOR UPDATE` 取得本人协调锁，锁随事务结束。关闭首次提示可普通更新 owner 的相应字段。DEC-012 规定最终业务生效、接通结果核对及启动时等待在途接通使用该协调锁。读取初始输入、普通准备和模型请求等不持有。`lock_owner` 只接受应用核实的本人或原工作归属。核对既有接通时只锁已有行，缺失时返回 `DATA_UNAVAILABLE`。事务控制由 application 持有；后续必要行锁按本人、相应用户账号/任务及训练记录或作业等稳定顺序取得。已发布同日计划可普通读取；发布最终短事务使用唯一键复核。不要求额外分布式锁。

<a id="专题及目标planning_topic--planning_topic_goal"></a>

### 专题与目标

<a id="planning_topic"></a>

#### 专题（planning_topic）

| `planning_topic` 字段 | 类型、约束 | 用途 |
| --- | --- | --- |
| id、created_at、updated_at | 公共字段 | Topic ID |
| user_id | BIGINT | 本人 |
| create_key、create_digest | UUID、VARCHAR(64)，UNIQUE(user_id,create_key) | 确认创建意图及规范化完整输入 SHA-256 |
| template_key | VARCHAR(80) NULL | 可选预填来源，稳定登记标识 |
| name、scene、background | VARCHAR(100)、VARCHAR(500)、TEXT | 本次固定名称、实际沟通场景与自由背景 |
| role、experience、project | VARCHAR(100)、VARCHAR(2000)、VARCHAR(2000) | 本次确认面试背景；自定义可空串，非个人设置引用 |
| difficulty、self_assessment | SMALLINT、SMALLINT NULL | 本次固定训练 Difficulty、本人可空自评 |
| daily_budget_minutes、duration_days | SMALLINT、INTEGER | 固定预算及正整数周期 |
| strategy_key、strategy_parameters | VARCHAR(80)、JSONB | 创建确认固定策略选择及经校验参数对象，当前 default_rules/空；实际采用版本在日计划 |
| status | SMALLINT DEFAULT 1 | ready/active/completed/closed |
| actual_start_date、end_date | DATE NULL | 首次成功准备才固定实际起算与计划结束日，成对写入 |
| activated_at、ended_at | TIMESTAMPTZ NULL | 实际起算成功及实际结束时刻 |
| end_reason | SMALLINT NULL | completed/closed，仅终态有值 |
| summary_record_id、summary_assessment_id | BIGINT NULL | 正常结题对应真实总结；主动关闭为空 |

条件唯一索引 `(user_id) WHERE status IN (1,2)`；状态及枚举转换由程序校验。索引 `(user_id,created_at,id)` 供历史列表。创建在本人短事务内检查/插入，起算条件更新 `WHERE id=... AND user_id=... AND status=1 AND actual_start_date IS NULL`；已是 active 的重复请求核查原日期和原 Key，终态或不同专题拒绝新起算。结束按相应合法前态 ready/active 条件更新，正常结题仅 active，实际终态已经存在即读原事实；进行中结束与唯一报告依据同事务。模板/定义列、目标字段、策略选择创建确认后不更新。

<a id="planning_topic_goal"></a>

#### 沟通目标（planning_topic_goal）

| `planning_topic_goal` 字段 | 类型、约束 | 用途 |
| --- | --- | --- |
| id、created_at、updated_at | 公共字段 | 独立 Goal ID |
| topic_id | BIGINT FK → planning_topic.id | 固定专题 |
| ordinal、priority | INTEGER、SMALLINT DEFAULT 2 | 创建顺序（从 1 起）与固定目标优先级 |
| name、description、expected_performance、evaluation_criteria | VARCHAR(100)、TEXT、TEXT、TEXT | 固定目标要求 |
| baseline_record_id、baseline_assessment_id | BIGINT NULL | 首次充分可判的基线，成对存在 |
| baseline_selected_at | TIMESTAMPTZ NULL | 首个充分结果采用时刻 |

UNIQUE(topic_id,ordinal)，支持任意非空目标集合，基线 ID 与本人同专题同目标的首次充分可判常规已采用事实一致。只在基线两列均 NULL 时条件设置首次有效基线及采用时刻，其他结果不覆盖。最新实际迁移由原日项及 attempt 按实际日期/recordId 推导。目标和专题均无独立评价版字段或在线编辑。正文长字段初始工程上限以用户表单及 LLM 可用上下文控制（名称 100，目标各自由字段 2000 Unicode 码点），超长明确提示并保留草稿，避免静默截断用户确认的条件。

<a id="个人收藏与学习状态planning_chunk"></a>

### 个人语块与学习状态（planning_chunk）

| 字段 | 类型、约束 | 用途 |
| --- | --- | --- |
| id、created_at、updated_at | 公共字段 | 稳定个人语块 ID，created_at 为首次确认新增时间 |
| user_id、origin_topic_id | BIGINT、BIGINT NULL FK → planning_topic.id | 本人、首次确认新增的实际进行中专题 |
| expression、expression_key | VARCHAR(500)、VARCHAR(500)（键 C collation） | 英文及首尾去空白的精确字面键 |
| meaning_zh、meaning_en、usage、note | TEXT | 双语释义、用途、备注可空串 |
| examples、structure、source_ref | JSONB | 例句、StructureSpec、真实 ResolvedSource，版本化结构 |
| phase、mastery | SMALLINT DEFAULT 1 | 待强化、待学习，首次真实提交才阶段变更 |
| interval_days、next_review_date | SMALLINT NULL、DATE NULL | 首次达标前成对为空，之后是唯一个人复习排期 |
| recall_blocked_date | DATE NULL | 已提交恰当替代或最终待核实的原实际训练日 |
| practice_cycle_key | UUID NULL | 当前首次或再强轮次的稳定业务键，收藏时建立首次周期 |
| cycle_trigger_date | DATE NULL | 当前周期触发业务日（收藏或最近触发该新周期的真实错误/遗忘日） |
| active_practice_id、practice_method_version | BIGINT NULL、SMALLINT NULL | 当前轮已绑定训练组及固定版本，普通准备可条件绑定 |
| remedial_focus | TEXT NULL | 当前再强周期核实原因，绑定时训练使用固定值 |

UNIQUE(user_id,expression_key) 保证同一本人只有一个精确字面条目。expression_key 由规范化最终英文表达确定，使用已定义的 C collation。实际新增在本人协调短事务内核对本人、精确表达与届时实际归属，原子插入个人语块、来源及首次强化周期。同本人重复表达返回原条目，保留原定义、来源、归属、周期、学习状态与更新时间。发生表达唯一性冲突，回退本次插入后按该业务键读取原条目。收藏确认保留 HTTP 请求标识 requestKey，其语义见 [CT-PLANNING-005](#ct-planning-005)。字段长度应用校验，表达最多 500，释义/用途/备注 2000，例句至少 1（初始至多 8 条、每条 500），引用按训练结构不截断原文。来源实际读取由训练核权。索引 `(user_id,next_review_date,id)`（非空）、`(user_id,phase,cycle_trigger_date,id)` 及 `(user_id,origin_topic_id,id)`，供到期、强化及迁移名单。

普通训练组/题由训练自己的短事务先按 Key 保存；应用读取可信返回，规划在随后普通自身短事务按当前 cycleKey 匹配及组绑定为空或已有同组的条件保存绑定（原阶段/等级/日期不变）。绑定失败按原训练准备 Key 读取已保存组/题并重试合法绑定。真实首次收下写 drilling，随后首次达标或再强达标关闭当前周期、清 current 组引用及适用 focus；历史项和 attempt 的 key/组不变。正式错误/遗忘恢复 drilling，新再强轮次获得新 Key 和触发日期；已有未完成组则延续。绑定普通保存即使遇到阶段变化也不可以已失效 cycle 的条件覆盖新的轮次。个人语块及当前周期不随专题关闭删除。

<a id="日计划与任务项planning_daily_plan--planning_daily_plan_item"></a>

### 每日计划与任务项

<a id="planning_daily_plan"></a>

#### 每日计划（planning_daily_plan）

| `planning_daily_plan` 字段 | 类型、约束 | 用途 |
| --- | --- | --- |
| id、created_at | 公共字段 | 正式计划唯一身份（固定事实） |
| user_id、business_date | BIGINT、DATE，UNIQUE(user_id,business_date) | 本人及业务日 |
| planning_topic_id | BIGINT NULL FK → planning_topic.id | 当天纳入的专题，可空 |
| budget_source、budget_minutes | SMALLINT、SMALLINT | 实际采用预算来源及分钟数 |
| strategy_key、strategy_version、rule_config_version | VARCHAR(80)、INTEGER、INTEGER | 实际适用策略及配置版本 |
| basis_version、planning_basis | SMALLINT、JSONB | PlanningBasis，含真实当时依据、规则参数快照、候选理由及调用引用 |
| draft_key | UUID | 生成时应用内部实际意图，用于关联实际 AI 调用和核对发布 |

本表只在完整非空计划发布时插入，`created_at` 为正式发布时点，没有动态刷新状态列。索引 `(user_id,planning_topic_id,business_date,id)` 供专题安排及日历。首次发布 POST 在本人协调短事务中整体插入本表与全部项，唯一冲突读原计划，不覆盖所选日期。`planning_basis` 及分配不可变。

<a id="planning_daily_plan_item"></a>

#### 每日计划任务项（planning_daily_plan_item）

| `planning_daily_plan_item` 字段 | 类型、约束 | 用途 |
| --- | --- | --- |
| id、created_at、updated_at | 公共字段 | 训练侧 taskId，独立当日分配 |
| plan_id | BIGINT FK → planning_daily_plan.id | 正式计划（本人、业务日期及 planningTopicId 从该权威关联取） |
| item_order、order_group | INTEGER、INTEGER，UNIQUE(plan_id,item_order) | 固定分配及推荐顺序，同日独立任务可任选 |
| purpose、method、method_version | SMALLINT | 固定 TaskPurpose 及训练方法和版本 |
| goal_id、chunk_id | BIGINT NULL FK → planning_topic_goal.id / planning_chunk.id | 对话必有目标、口答必有语块，各分支其余为空；核对同本人及计划纳入专题 |
| need_refs、frozen_spec | JSONB | 固定 NeedRef 列表（至少一个）及 FrozenTaskSpec，各以明确 schemaVersion 绑定 |
| selection_reason | TEXT | 该项实际为何被挑选、当时理由 |
| allocated_units、unit_minutes | INTEGER、SMALLINT | 发布固定数量及方法版本估时，正整数 |
| used_units、resolution | INTEGER DEFAULT 0、SMALLINT DEFAULT 1 | 实际消费及业务收束状态，程序校验 0 ≤ used ≤ allocated |
| bound_practice_id、bound_question_id | BIGINT NULL | 当前本日项已准备的执行关联（训练拥有组/题及实际参考状态），对话从 attempt 查询 |
| resolved_at | TIMESTAMPTZ NULL | 实际业务收束时刻；尚未收束为空 |

本表固定字段为 plan_id、item_order/order_group、用途、方法和版本、目标及语块、need_refs/frozen_spec、选择理由、allocated_units/unit_minutes。只更新 used_units、resolution、prepared 关联及 resolved_at 等实际发生结果。已失去资格/过期由实际状态和时钟派生，不删除旧项、不重新排序。首次接通的条件 `used_units=0` → 1；首次技术中断空场重开只引用已用 1 单位。按原日项内的实际接通次数与原场事实锁内复核，第二次接通即停止新增。真实新口答通过原 recordKey 去重并条件 `used_units < allocated_units` 后 +1，当前资格、同条考察及原日期由应用取得本人协调锁后复核。即使状态漂移、需求达标或关闭，已消费/分配值不变。索引 `(plan_id,item_order)`、`(goal_id,id)`、`(chunk_id,id)`（各非空），获取跨日训练需要和原项回查。

### 准备、作答与采用索引（planning_attempt）

| 字段 | 类型、约束 | 语义 |
| --- | --- | --- |
| id、created_at、updated_at | 公共字段 | 规划关联身份 |
| user_id、item_id | BIGINT、BIGINT FK → planning_daily_plan_item.id | 本人及真实 taskId，计划日期/纳入专题经原日计划权威关联读取 |
| request_key | UUID，UNIQUE(user_id,request_key) | 对话准备或口答真正提交的原意图 |
| record_id、assessment_id | BIGINT UNIQUE、BIGINT NULL UNIQUE | 实际训练 recordId（准备保存后或收下口答才创建 attempt）；评价采用前 NULL |
| topic_id | BIGINT NULL FK → planning_topic.id | 实际发生归属，准备时 NULL，接通或收下时固定 |
| method、method_version、state | SMALLINT | 原项冻结训练方法/版本与 AttemptState |
| training_date、connected_at、submitted_at | DATE NULL、TIMESTAMPTZ NULL、TIMESTAMPTZ NULL | 对话实际日期及 connected_at 来自训练 ConnectedFact，经原授权核验共同保存，submitted_at 从有效 SubmissionFact 投影。口答无接通，按应用共同采样的 submittedAt 和实际业务日期保存。prepared 无实际日期，empty 保留原接通日与时点、submitted_at 空 |
| actual_duration_ms、end_reason | INTEGER NULL、SMALLINT NULL | saved/adopted 的真实时长来自训练 SubmissionFact；connected 即使已冻结结束也为空。empty actual_duration_ms 为空，只保存原 EndReason。口答 end_reason 为空 |
| scope | JSONB | AttemptScope（实际场次、首次空场关联、原 Key、资格、组题及参考） |
| adopted_at、adopted_effects | TIMESTAMPTZ NULL、JSONB NULL | 事务二生效时刻及固定 TaskEffects 的当次字段，已采用对话另存本场结果及适用的充分性（当前 task/topic 状态由查询组合） |

按 record_id、item_id/state/id、user_id/topic_id/training_date/record_id 及 user_id/state/created_at 建索引；真实 `goalId` 从关联日项查。条件 prepared→connected、connected→saved/empty（真实接通/收束）；口答直接 saved；saved→adopted 且 assessment_id IS NULL 的唯一结论条件更新。本人锁内核对原身份、同 UoW 核查训练当前领取；失败保持原已提交事实。对话在实际接通时按共同采样固定真实日期与归属，收束沿原时点和实际专题；新口答按收下时授权固定日期与归属。后续不因 app 当前专题、会话或任务过期而改挂。训练独立持久保存 endedAt、endTimeSource 及 empty 的技术 captureElapsedMs；规划核验相关 DTO 后仅以已有列保存需要的权威投影，历史终态按原真实事实读取，未记录的旧时间来源不补造。普通准备记录可以在关闭交叠留下，真实资格由日计划和当前权威状态核查。重开准备在原尝试的 scope 记录首次空场号，实际接通时在协调锁内核对原项和接通次数。原场状态、实际时长及新号分别按原记录保存。采用结果前后值由固定 adopted_effects 或不可变 chunk_activity 读取，不重复构造历史。训练表实际原声及结果字段由其负责，不跨包直接查询。

**对话采用事实。** 同一 `planning_attempt` 的 `adopted_effects` 按原用途保存本场结果。常规对话写 `conversationOutcome` 与 `baselineSufficient`，普通迁移沿用 `migrationOutcome`，总结写 `summaryOutcome`。取训练核实的 `outcome`，按 `achieved=1`、`unachieved=2`、`unverified=3` 存储。各字段与 `assessment_id`、`adopted_at` 共同提交。只保留推导所需的结果与标志，原始证据归训练。

**兼容读取。** 已有历史若缺少上述新增字段，按 CT-TRAINING-003 的原号和评价号核对原已采用结果。仅在原身份和实际归属一致时使用相应结果。旧记录按原冻结范围读取，不改写原计划或报告。来源缺失或冲突返回 `DATA_UNAVAILABLE`。按原日项取得目标、用途与迁移键，复算[覆盖和基线](#goal-progress-112)及[迁移进展](#migration-need-progress)。不单独维护计数或进展表。

本次新增的内部字段沿用原 JSONB。若早期测试数据缺少该字段，沿原记录及已采用评价核实本场结果；无法核实或发现归属不符时返回 `DATA_UNAVAILABLE`，不据任务状态猜测。

<a id="语块历史和正式结算planning_chunk_activity"></a>

### 语块历史与正式结算（planning_chunk_activity）

| 字段 | 类型、约束 | 语义 |
| --- | --- | --- |
| id、created_at | 公共字段 | 不可变条目活动 |
| user_id、chunk_id、item_id、attempt_id、topic_id | BIGINT，topic_id NULL；其余拥有明确本模块 FK（chunk、item、attempt） | 本人、条目、原日任务、实际练习及实际归属 |
| record_id、assessment_id | BIGINT | 实际训练评价身份，与 attempt 匹配 |
| method、method_version、training_date | SMALLINT、SMALLINT、DATE | 实际冻结方法及训练日期 |
| scenario_id、context_summary | UUID NULL、TEXT NULL | 迁移真实冻结情境及可查语境摘要，新迁移活动必填，取原 DialogueContextSummary，其他可空 |
| result_code、result_data | SMALLINT、JSONB | 按 Method 解码 DrillResult 或 ChunkResult；固定 ChunkActivityResult schemaVersion |
| formal_review、settlement_reason | BOOLEAN、SMALLINT | 是否为正式复习、原因 |
| actual_use_count、independent_use | INTEGER DEFAULT 0、BOOLEAN NULL | 迁移正确使用次数及独立场次；其他不作迁移统计 |
| natural_evidence_refs | JSONB | 原 naturalUseEvidence 完整引用列表（无为空列表） |
| phase_before、phase_after、mastery_before、mastery_after | SMALLINT | 当次前后值 |
| interval_days_before/after、due_date_before/after | SMALLINT NULL、DATE NULL | 当时实际前后档与日期；formal_review 时 before 即原 NeedRef 日期且非空 |

UNIQUE(record_id,chunk_id)，唯一部分索引 `(chunk_id,due_date_before) WHERE formal_review=true`；程序核对所有正式活动的原到期日期非空且匹配当时分配、实际日及当前有效原日期。正式复习写活动与个人计划条件更新（原日期仍匹配）同事务，冲突读既有正式活动、其他真实非正式表现按原因留档；不将本次新档位覆盖已经由另一有效原答推进的当前日期。索引 `(user_id,chunk_id,training_date,record_id)`、`(user_id,topic_id,training_date,record_id)`、`(chunk_id,training_date,record_id) WHERE formal_review` 支撑历史及两次连续场次判断。采用与历史固定效果、实际槽位及状态同库原子生效。

**逐次存储。** `result_data.occurrences[].ref`、`natural_evidence_refs` 和 `planning_attempt.adopted_effects` 中的对应引用保留同一 `sentenceSpan`、音频时段与原文。按[训练版本约定](training.md#assessment-table)校验，迁移活动及效果的新写入必须包含逐次位置。读回时核对原活动、计数、独立标志和自然证据子集，缺失或不匹配返回 `DATA_UNAVAILABLE`。旧测试记录按原粒度读取，使用原已采用次数及判断。禁止根据同文补位置或重新计次。

<a id="report-job"></a>

### 专题报告与生成作业（planning_report）

| 字段 | 类型、约束 | 语义 |
| --- | --- | --- |
| id、created_at、updated_at | 公共字段 | 唯一 Report ID 及工作身份 |
| user_id、topic_id | BIGINT、BIGINT UNIQUE FK → planning_topic.id | 本人与专题 |
| end_reason、ended_at | SMALLINT、TIMESTAMPTZ | 固定结束原因及截止时刻，与 Topic 终态一致 |
| summary_record_id、summary_assessment_id | BIGINT NULL | 正常结题必填；进行中主动关闭为空 |
| basis_version、basis | SMALLINT、JSONB | ReportBasis 固定数据，basis_version 与 schemaVersion 一致；相应结束事务共同插入 |
| narrative_version、narrative | SMALLINT NULL、JSONB NULL | ReportNarrative，ready 时固定 |
| status | SMALLINT DEFAULT 1 | 报告作业状态 |
| attempt_count、recovery_count | INTEGER DEFAULT 0 | 实际领取及自动恢复次数 |
| lease_key、lease_expires_at、failure_code | UUID NULL、TIMESTAMPTZ NULL、VARCHAR(48) NULL | 当前领取/期限及失败类别 |
| published_at | TIMESTAMPTZ NULL | 文字报告实际发布时刻 |

唯一 topic_id 同时保护 ReportBasis、报告身份及唯一生成工作。进行中结束在本人协调短事务内先读取应用授权的 `TopicEndScope` 全量实际事实（以现行 UoW 分批读取 TopicEndFactPage），核对真实目标、实际专题归属、原活动汇总、最近迁移及截止时间，写固定 basis、结束条件更新及 queued 工作原子提交；重复结束读取原状态及报告。失败整体回退。queued/running/failed 状态均返回固定统计与目标证据。报告生成只更新工作与文字字段，ready 后文字固定。

**报告版本。** 新报告使用 `basis_version=2`，固定逐次键及其原引用。旧版 `1` 继续按原结构读取和重试，沿用旧统计及原有证据粒度。新报告包含旧活动时保留原统计与可回查的原句或发言，缺位置时标明历史粒度。不得从后续评价补写旧报告。报告模型文字仍用 `ReportNarrative.schemaVersion=1`。

索引 `(status,created_at,id)`、`(status,lease_expires_at)`。worker 通过规划公开作业接口在自己的短事务以行锁跳过已有领取，`claim_report` queued→running，设置唯一 leaseKey/截止及 attemptCount。领取、续期、释放、过期恢复、失败及最终结果提交仅使用报告行的条件更新（当前 status、leaseKey、有效期、固定 basis 身份），不取得本人协调锁。按主架构报告初始 90 秒，lease 120 秒，可按实际进展续期，过期自动恢复一次、明确失败由本人重试。锁外使用固定 basis 完成模型调用及校验，提交时若领取失效或已有 ready 不覆盖。需要容量等待且未发送外呼时，由 `defer_report(work)` 按现行领取键、状态、basis 条件释放至原 queued，并清当前 lease 和 failure_code，按[调度延后](../design.md#job-wakeup)在本地计时后重新领取。通知和兜底扫描均从原表领工作。attempt_count 记录真实领取次数，外呼次数和费用由实际 PlanningAICall 统计；此类延迟不增加 recovery_count 或产生技术失败、供应商重试用量、新报告或变更截止统计。重复重试 queued/running 返回原状态，ready 返回原报告。报告文本不能改变固定值，已结束专题不会因报告失败重新进行中。

<a id="ai-调用记录与费用planning_ai_call"></a>

### AI 调用记录（planning_ai_call）

| 字段 | 类型、约束 | 语义 |
| --- | --- | --- |
| id、created_at、updated_at | 公共字段 | 一次实际模型调用 |
| user_id、topic_id、plan_id、draft_key、report_id | BIGINT、BIGINT NULL、BIGINT NULL FK、UUID NULL、BIGINT NULL FK | 归属、可选正式计划/草案意图/报告。新建目标建议允许专题为空，未发布草案允许 plan_id NULL |
| call_key | UUID UNIQUE | 一次实际外部尝试身份 |
| purpose、status | SMALLINT | PlanningCallPurpose、PlanningCallStatus |
| provider、model_id、region、params_version、prompt_version | VARCHAR(100)（prompt_version VARCHAR(40)） | 实际准入调用环境及配置版本 |
| schema_version | SMALLINT | 对应结构返回版本 |
| usage | JSONB NULL | 训练公开的 Usage 同义，按实际回执及单位 |
| cost_cny、price_version | NUMERIC(14,6) NULL、VARCHAR(40) NULL | 费用/有据估计，未知为空 |

索引 `(user_id,topic_id,created_at,id)`、`(draft_key,id)`、`(report_id,id)`。规划保存草案在成功发布时可关联 plan_id；失败的尝试仍保留用途与 draft_key。调用记录走普通技术事实短事务。按实际渠道计量，与 CT-TRAINING-003 UsageSummary 分开取得后汇总，不增加有效口语场次或正式复习。来源、履历、完整音频/转写等数据不落普通日志；建议、相关性、报告生成遵循[数据准入](../design.md#ai-channel)及最少必要输入。

<a id="访问路径容量与备份"></a>

### 访问路径与事务边界

| 访问 | 索引及一致性 |
| --- | --- |
| 用户活动专题与今日计划 | user_id, 活动状态条件索引；(user_id,business_date) 计划唯一键，item 按固定顺序；GET 仅普通读取，POST 先查已发布计划，再按需读取输入并在最终发布事务校验必要条件 |
| 候选推导 | 本人语块到期/阶段/新增专题索引；当前专题固定目标、实际对话及采用事实（item/attempt）。按本人和实际专题联查原日项、目标与尝试，以同次读取复算进展和候选，已接通/待分析保护从本人 attempt 查询。强化按周期和原组核对各日提交及采用，单条与名单内考察从原日项及尝试核对。必要列表分批取数，错误不按空历史 |
| 原场核对与首页入口 | 按唯一 record_id 与原 user_id 联查 attempt、原日项及计划。首页按 user_id/state 取全部 connected 对话，按 recordId 升序返回，不限制计划日。原场核对及首页均无须读取训练私表。 |
| 启动核对在途接通 | 以 `planning_attempt` 的 `state=prepared` 和对话方法筛选，取去重的 `user_id`，按 ID 升序。使用现有 `(user_id,state,created_at)` 索引及原行方法字段，不按业务日或专题状态过滤。结果只用于 app 逐人等待原事务结束。 |
| 历史/进展 | 按实际 topic_id、training_date、record_id 稳定游标，按原 item.goal_id 关联 attempt 计算覆盖、基线、最近表现和迁移进展，具体原声在训练公开入口查询。本人所有或纯个人无专题范围均可读 |
| 语块详情恢复原答 | 按本人和 `chunk_id` 核验语块，沿日项 `(chunk_id,id)`、尝试 `(item_id,state,id)` 查原口答。核对原计划及尝试归属、方法和组题。已采用的活动另按 `(user_id,chunk_id,training_date,record_id)` 倒序读取。 |
| 报告 | user_id/topicId、唯一 topic_id，生成索引按状态、时间，固定 basis 保证分页与细节一致 |

### 容量、备份与恢复

NAS 试点单人或少量受邀者，日项最多一次对话加预算允许的少量语块，计划依据保留当时真实标识和决策摘要，原音频仅训练私有卷。14 日模板按实际每日项及复习、强化计数生成数十日项，汇总费用及数据容量按主文档估算校准。备份同一版本数据库与训练原声卷，恢复后校验用户、计划、原记录与实际 topic 归属、原到期日期唯一、报告固定 basis 及任务作业引用。训练提供历史方法/Schema 解码定义，规划保存实际策略/参数及 report schema。未知数据格式拒绝使用并明确可恢复状态，不自动迁移或重新采用已生效历史。

<a id="interfaces"></a>

<a id="接口与事件"></a>

## 接口契约

<a id="web-通用约定"></a>

### 契约索引与公共约定

提供两项进程内契约及五组 Web 契约，编号沿用[主文档索引](../design.md#契约索引)。涉及跨模块工作单元均由应用协调。业务结果函数直接交接；无需消息中间件，持久报告工作由数据库调度。Python 内部 `principal` 为用户模块核验的可信本人，`work` 为应用已核实的原持久作业及真实归属，Web 不构造授权值对象。训练的 Web/WSS 路径、数据和语音协议依 [训练公开契约](training.md#interfaces)，本章只表达规划对真实状态的授权及采用。

路径均相对 `/api/v1`。保护资源按用户 Principal 及权威归属核验，统一 404 防泄露他人内容。写入检查同源与防伪值，JSON 字段采用 camelCase；BIGINT 标识为十进制字符串，UUID 为规范化字符串，DATE/Instant 为 ISO/RFC 3339，整数分钟与枚举严格解码。明确可空字段才允许空。实际写操作按各自契约使用稳定业务身份或 requestKey 保证重试，数据库写入后响应未知先读取实际结果。收藏确认适用 CT-PLANNING-005 的精确表达唯一性约定，requestKey 在该接口用于标识客户端请求。今日计划以本人和业务日为唯一身份。GET 只读，首次发布 POST 按[首页流程](#today-entry-flow)执行，响应未知先查询原计划。

<a id="ct-planning-001"></a>

### 任务授权与准备状态（CT-PLANNING-001）

**任务授权与准备状态。** 使用真实计划项的 taskId 与服务端当日事实，应用负责在必要的业务最终提交前复核，并以公共能力与训练调用协调。

| 操作 | 输入、输出及事务前提 |
| --- | --- |
| `authorize_prepare(principal, taskId, date, requestKey, practiceId?, questionId?, action?) -> PrepareAuthorization` | 只读，必须属于本人正式日计划。获取当前资格及原固定用途、方法和材料。强化核对[同条考察](#drill-order-planning-112)和当日剩余单位，开始、续原题及换题均适用。action=start/next/retry 只适用于口答。已绑定组须匹配原周期、原组及方法版本。未交题用原题接续，重答携带原题号，换题使用新准备 Key。原查询可返回准备、已交或分析恢复入口。无本人锁。对话按[原项资格](#dialogue-eligibility-112)核对全部真实接通。原项仍 connected、已保存有效实录或已有第二次接通时拒绝新场准备。仅首次技术中断空场重开在授权 spec 中填 `reopenOfRecordId`，迁移和总结沿原基线与完整名单。总结还须按[原场核对](#summary-connect-after-seal)检查该实际专题的未收束对话。 |
| `accept_prepared(principal, authorization, prepared, uow) -> TaskView` | 可信 PreparedDialogue 或 PracticeView，检查原 Key、原任务、固定方法和对应组/题。强化回存或交付题面前再查同条先后与日项资格。空场重开核对原空场与规格，在准备尝试的 scope 保存原号。一般在普通仓储短事务保存对话 prepared attempt 或组/题绑定，资格消失时材料仅作历史；只有须首次实际起算时经 application 持本人协调锁复核同一待开始专题及合法任务，和训练 `save_prepared_dialogue`、实际起算同事务。首题准备不改变语块阶段。 |
| `authorize_connect(principal, taskId, recordId, date, uow) -> ConnectAuthorization` | 媒体链路及容量已锁外准备，处在应用已持本人协调锁的最终短事务。date 由 app 同一次接通时钟样本 connectedAt 按业务时区推导，核对合法 prepared 实际身份、活动专题、该日实际日项、固定目标和[原项资格](#dialogue-eligibility-112)。已接通同记录先回读。按原日项核对真实接通次数、首场结束事实及已用单位。首次须有可用单位，重开须有首次空场原号，重查新准备的原目标、原基线、方法版本及完整冻结名单。原场未收束、已有有效实录、第二次已接通或资格失效均拒绝新场。新总结还须通过下述同事务核对。通过后取得 ExecutionScope 和本场资格。 |
| `record_connected(auth, recordId, connectedAt, uow) -> TaskEffects` | app 在同一 UoW 核验训练 connect_dialogue 返回的 ConnectedFact 与原授权一致后，直接投影 recordId、connectedAt；按授权身份、真实日期/归属、prepared 前态保存精确接通时点及资格，消费固定对话单位（重开引用原单位，保留第二次真实接通事实）。同一已接通记录只读原结果。禁止在该函数另采业务时间。 |
| `load_dialogue_attempt(ref: DialogueCaptureRef, uow=None) -> DialogueAttemptView` | 仅 app 原接通核对、已交接收束任务或启动恢复。按可信原 `userId,recordId` 联查原尝试、日项及计划。接通结果未知及最终收束复核时，必须传入本人锁内的共享 UoW。仅已确认接通后的普通收束回读可省略，省略时使用独立短读。关联缺失、身份或方法不符、事实不完整及查询失败返回 `DATA_UNAVAILABLE`。只读，无需新会话或新授权。 |
| `authorize_answer(principal, taskId, questionId, date, requestKey, uow) -> AnswerAuthorization` | 应用先查原 Key（已收下原答返回原事实），锁外核验封存媒体。锁内一次采样 submittedAt 并将其业务日期作为 date，核对原合法任务和组/题、原需求及剩余单位，取得真实 ExecutionScope。强化复核同条考察、原周期、原组和当前题，原组有未采用答卷时先恢复原工作。旧日项、资格失效、单位耗尽、组已达标或 recall 已收下时拒绝。应用按同一采样时点调用训练 accept_answer 并核验返回的 SubmissionFact。 |
| `record_empty(taskId, emptyRecord: EmptyRecord, uow) -> TaskEffects` | taskId 等于事实 taskId；app 以训练 seal_dialogue 返回的可信 EmptyRecord 及现行共享 UoW，核验原 connected attempt 本人、日期、实际专题、connectedAt、原日项及 method/version；校验 state=empty 与原结束事实的范围、原因及来源，captureElapsedMs 与 endedAt、connectedAt 的关系符合训练契约，条件记 empty 及原 endReason，技术历时不投影为有效投入或 submittedAt。原消费保持；同记录已 empty 时回读，按[原项资格](#dialogue-eligibility-112)核对首次空场能否重开。 |
| `get_entry(principal, taskId) -> TaskView` | 普通只读，当前任务真实状态及已接通原记录或合法准备/已提交入口引用。与 preview_eligibility 共用当前资格判断，受保护的强化只给等待状态，不产生新分配。 |
| `list_prepared_dialogue_owner_ids() -> int[]` | 仅单 app 启动任务在旧实例已退出且新接通尚未开放时调用。独立普通短读，取全部 `prepared` 的 `conversation`、`transfer` 尝试的本人 ID，去重、升序，无记录返回 `[]`。查询失败返回 `DATA_UNAVAILABLE`，禁止使用部分结果。无 Web 入口。 |

| 授权值对象 | 字段及约束 |
| --- | --- |
| `PrepareAuthorization` | `userId: int`, `taskId: int`, `planDate: date`, `planningTopicId?: int`, `requestKey: UUID`, `spec: ExecutionSpec`, `needsFirstTopicStart: bool`（按读取时状态的提示，最终复核才能生效）, `reuseRecordId?: int`, `practiceId?: int`, `questionId?: int`；固定日项数据来自规划，训练定义 spec schema。重开时 `spec.reopenOfRecordId` 指向唯一的首次技术中断空场，普通准备无此值。 |
| `ConnectAuthorization` | `userId: int`, `taskId: int`, `recordId: int`, `attemptId: int`, `planDate: date`, `scope: ExecutionScope`（taskId/trainingDate/topicId）及 `eligibility: ReviewEligibility[]`（本次观察范围）。实际日期等于依共同采样确认的合法 planDate，冻结方法版本及纳入专题由原日项取得。迁移和总结的 `eligibility` 与完整名单同序，重开时查原空场号及原到期键，当前实际资格随新场冻结。 |
| `AnswerAuthorization` | `userId`, `taskId`, `questionId`, `requestKey`, `planDate`, `scope: ExecutionScope`, `spec: ExecutionSpec`, `eligibility: ReviewEligibility[]`（单条原需求），`practiceCycleKey?: UUID`（强化）；普通口答准备不固定实际归属。 |
| `DialogueAttemptView` | `attemptId: int`, `userId: int`, `recordId: int`, `taskId: int`, `planDate: date`, `planningTopicId: int`, `method: Method`, `methodVersion: int`, `state: AttemptState`, `connected?: ConnectedFact`（原接通字段投影）, `scope: AttemptScope`, `usedUnits: int`（原日项累计）, `submittedAt?: Instant`, `actualDurationMs?: int`, `endReason?: EndReason`, `effects?: TaskEffects`。仅对话内部使用。 |

**总结最终授权。** 规划在 `authorize_connect` 内按本人及已核实的原日项专题查询 `connected` 对话，通过 CT-TRAINING-003 在同一本人协调锁及 UoW 内调用 `list_unsealed_dialogue_ids(principal, topicId, uow)`。两方原记录号集合必须一致且为空。仍有原场时拒绝新接通，使用 `another_attempt_pending`。查询失败或不一致返回 `DATA_UNAVAILABLE`，重查原记录。判断只用于新接通，已接通的同记录先回读原结果。

规划拒绝授权时，app 负责释放本次连接登记、媒体及容量。资格受阻返回 `TASK_UNAVAILABLE`，核对失败返回 `DATA_UNAVAILABLE`。原卡保持 `prepared`，无新接通、计时、单位消费或收束作业。未取得确认时沿原接通结果未知流程回读。

**锁后回读。** 接通结果未知时，app 以可信原本人开启新短事务，调用 `lock_owner(userId, uow, existing_only=True)`。取锁后在同一 PostgreSQL 连接发出新查询，先调用 `load_dialogue_capture(ref, uow)`，再调用 `load_dialogue_attempt(ref, uow)`。规划仓储使用传入的 UoW，禁止另开事务、自行提交、复用锁前对象或缓存。缺少共享 UoW、未持原本人锁或读取失败均返回 `DATA_UNAVAILABLE`。核对只读，锁内不执行媒体核验及外呼。

**固定身份。** `DialogueAttemptView` 从 `planning_attempt` 按本人和原记录号读原尝试，以 `item_id` 取原日项，以 `plan_id` 取原计划。原计划提供本人、计划日、纳入专题，原日项提供任务、方法版本及累计单位。运行中原尝试 ID 须与原授权一致。启动恢复以持久原尝试和训练原记录核验身份。校验原尝试与日项一致，原计划本人和原引用一致。应用把这些字段与原登记及训练 `DialogueCaptureView` 逐项核对。已接通时再比较 `ConnectedFact` 的实际日期、实际专题和原接通时点，运行中须与登记保留的原采样相符。目标与本场观察范围沿 `AttemptScope` 和原项核验。

**单位与状态。** `usedUnits` 是原日项累计值。按同一本人、同一原日项的真实接通尝试核对，存在任一 `connected_at` 非空的尝试时为 1，否则为 0。首次 `prepared` 为 0，已有首次空场的重开卡为 1。判断本次是否接通只看本次原尝试和训练记录的接通事实。重开次数按同一日项已接通记录数判断。`prepared` 无接通及终止事实，`connected` 有原接通身份且 `usedUnits=1`，规划终止列仍空。`saved`、`adopted` 有收下时刻、有效历时、原因，`empty` 只保留原接通身份及结束原因。已收束时 `effects` 复用原记录的内部效果投影，已采用取 `adopted_effects` 及原 `assessmentId`，未采用时无评价影响。

应用在最终事务使用同一 UoW 绑定训练与规划各自的仓储及授权参数。与 CT-TRAINING-002/003 的真实接通、收束和原答契约衔接如下。

| 训练侧实际事实 | application 调用及规划校验 |
| --- | --- |
| `ConnectedFact`（训练 connect_dialogue） | 核对原授权中的 userId/taskId/recordId，原日项的 planDate/planningTopicId/method/version，ExecutionScope 的 trainingDate/topicId，connectedAt 等于原采样时点并推导同一业务日。精确 connectedAt、recordId 投影至本契约 record_connected，使用同一 UoW。 |
| `DialogueEndFact`（训练技术冻结） | 训练保存原 active 的技术事实，不调用规划状态写接口。原记录在日切、恢复及关闭时仍以已接通待收束处理，最终 seal_dialogue 由 app 在本人协调事务中调用。 |
| `SubmissionFact`（训练有效收束或口答） | 调用 CT-PLANNING-002 adopt_submission。对话依据原 connected attempt，核对真实身份及 endReason/connectedAt/endedAt/actualDurationMs/endTimeSource 的训练定义，新事实须完整，实际时长正数、最多 480000ms，endedAt = connectedAt + actualDurationMs，endReason 及 endTimeSource 符合训练枚举关系；口答依据 AnswerAuthorization 和原提交 Key，核对 fact.submittedAt 与 app 原采样一致且其业务日期等于 scope.trainingDate，使用录音实际时长。强化按本次事实核对原组、题号及参考标志，写入原答的 AttemptScope。 |
| `EmptyRecord`（训练已核验的两类空场） | 调用本契约 record_empty；核对原接通身份及结束事实，不增加有效日、场次、时长、分析或单位。 |
| 原收束已知回滚、响应未知或重启恢复 | app 按[原对话回读](#dialogue-attempt-recovery)以同一引用查询 `load_dialogue_capture` 和 `load_dialogue_attempt`。提交结果未知时先锁本人再在同一 UoW 重读双方。已收束核对原效果，待收束按训练原边界核验，再在本人锁内复核原尝试并共同提交。 |
| 接通提交结果未知 | 应用按[接通核对](#dialogue-attempt-recovery)核对原登记和两侧事实，确认未接通才释放本次登记。确认已接通且原连接已退出时交接原场收束。 |
| 启动核对 | app 按[启动顺序](#startup-connect-check)先枚举本人，逐人取得并释放协调锁。全部成功后由训练新事务扫描 `active` 记录。 |

正常新收束的结束事实严格遵守训练 DTO 及枚举约束，历史终态未登记 endTimeSource 的原记录依训练公开只读事实返回。规划沿现有事实索引保存权威投影，实际时长沿训练原值。

准备时业务日期或原资格已失效，旧材料只能回查；真实新执行需要当天的合法 item。相同 key 同内容优先返回原准备/真实提交；真实新场或新口答是新意图 Key 且在原计划合法分配内。需要外部模型时先结束数据库读取事务，再以适用场景复核。原已收下作答的分析恢复不依赖当前任务资格。Web 只传已有资源 ID、操作 Key 和训练要求的录音等，不接收或返回隐含迁移目标/NeedRef/资格快照/隐藏参考。

<a id="ct-planning-002"></a>

### 训练事实采用、结束与权威查询（CT-PLANNING-002）

**训练事实采用、结束与权威查询。** application 或可信 worker 通过各模块公开端口在同一共享事务调用关键写入，结果核对、权限、报告工作和短事务职责明确。

| 操作 | 入参、返回与生效 |
| --- | --- |
| `lock_owner(userId, uow, *, existing_only=False)` | 应用已核实本人或持久原工作归属，在调用方短事务内锁定唯一 `planning_owner` 行。首次关键提交沿原规则建立或锁定。接通结果核对及启动等待旧事务时传 `existing_only=True`，只用 `SELECT ... FOR UPDATE` 锁既有原行，缺行、超时或失败返回 `DATA_UNAVAILABLE`，不创建新行。 |
| `adopt_submission(fact: SubmissionFact, auth?, uow) -> TaskEffects` | 对话按原 connected attempt，口答经 AnswerAuthorization；app 在共同 UoW 收到训练已核实 validRecord=true 的原事实，核验真实身份、日期/归属、方法及原分配。有效对话沿原实际接通日期，保存即停止原项新接通，口答由应用核对 fact.submittedAt 等于传入训练的原采样，规划核对 date(fact.submittedAt,businessTimezone)==auth.scope.trainingDate，直接保存实际时长、收下时点和适用的学习阶段。对话保留原消费，口答消费原固定单位，强化以新记录为单位，首次强化首份有效答卷收下时同步转为强化中；相同已保存 recordId 返回原真实效果。 |
| `adopt_assessment(fact, envelope, uow, dialogueContext=None) -> AdoptionOutcome` | worker 当前有效领取已由 CT-TRAINING-002 adopt_analysis 校验，规划在本人协调事务内核查原记录及专属 result，按[目标评价](#goal-result-planning-112)核对原用途、充分性及目标结果，迁移须传原 DialogueContextSummary 并按[逐次采用](#occurrence-adoption)核验，其他方法省略。同一事务保存真实活动和唯一采用，按[迁移任务完成与抵扣](#transfer-completion)核对结束原因、目标需求满足、逐条抵扣及未满足需求。普通迁移在原尝试固定本场结果并复算该键首次满足记录。如果是可判定总结且专题仍 active，返回 `pendingEnd`，应用在同一 UoW 完成正常结题后调用训练 complete_analysis，再一起提交。已结束时无 pendingEnd。 |
| `authorize_close(principal, topicId, uow) -> CloseDecision` | 本人确认关闭，应用已取本人协调锁；读真实状态，已终态直接返回原 TopicView/报告状态。待开始可直接授权无报告关闭；进行中返回结束授权，应用持有本人协调锁并经训练 list_unsealed_dialogue_ids(principal, topicId, uow) 查询同一 UoW 的未收束列表。 |
| `finish_topic_end(auth: EndAuthorization, topicEndFacts, unsealedRecordIds?, uow) -> TopicView` | 待开始关闭无投入列表与报告；进行中关闭须同一 UoW 核验最新未收束列表为空及完整 TopicEndFactPage，正常完成须原 pendingEnd 及本事务当前已写评价，并核实本人该实际专题无 `connected` 尝试。发现残留时按事实不一致整体回退，保留原答供核验恢复。目标按[截止时最近迁移](#report-transfer-selection)查同一 UoW 内已真实结束的原尝试（含 empty），实际投入取训练 saved 事实，逐条活动与当时已采用的原评价核对。程序核对原日项与真实记录、截止时评价及活动，冻结真实 ReportBasis、条件迁移终态及唯一工作、正常结题时更新本次 TaskEffects，外层共同提交。 |
| `get_task_effects(principal, recordId) -> TaskEffects` | 核验本人原记录后读取当次采用固定影响与真实当前任务/原专题状态。已收下尚未采用时 adopted=false、assessmentId 为空、chunkEffects=[]，待分析或失败状态取该场的训练 JobView。新记录的 `needsSupplement=false`。按[任务完成与抵扣](#transfer-completion)分别判断原目标和逐条需求。未抵扣的原到期需求独立保留。今日能否新开由当前 `TaskView.canStart` 与最终授权决定。 |
| `get_chunk_for_example(principal, chunkId) -> ChunkTarget` | 本人固定条目；应用对来自尚未开放参考的特定无提示训练入口拒绝额外揭示。普通笔记本仍可看原收藏。 |
| `preview_eligibility(principal, taskId, date)` | 普通查询，按原日项、同条考察和剩余单位返回当前资格、原因及获准的准备或提交入口；真正执行必须使用 CT-PLANNING-001 的最终授权。 |
| `can_reveal_drill(principal, chunkId, date) -> bool` | 应用内部只读。按已核实本人、原组或原题对应的语块和服务端当前业务日，复用[同条考察条件](#drill-order-planning-112)。允许查已交历史时无须新日项。无今日计划仍须核对原待收束及未采用事实。返回 true 只表示同条考察已解除或不存在，未交题仍须核对当日授权。读取失败返回 DATA_UNAVAILABLE。 |
| `claim_report() -> ReportWork?` / `load_report_basis(work)` | worker 在唤醒或兜底触发后从持久 queued 作业尝试领取。行锁短事务设置当次有效领取，返回当前领取引用或空。成功后才加载固定 ReportBasis，原场分析是否晚到不改变已选证据范围，校验 reportId/owner/topicId/basisVersion 和 lease。 |
| `renew_report(work: ReportWork) -> ReportWork?` | worker 现有 running 且未过期的领取身份，按同一 reportId/leaseKey 和固定 basis，在报告自身短事务内基于当前数据库时间及配置有效期延长 lease_expires_at，返回原身份及新期限。条件不符返回空。 |
| `defer_report(work) -> bool` | 仅 worker 在等待许可且未发送实际模型请求时调用；以报告 ID、原 leaseKey、有效期、running 及固定 basis 条件更新到 queued，清领取和失败字段。使用报告自身短事务，条件更新成功返回 true，旧领取或已 ready 返回 false。下次调度重领同报告。 |
| `complete_report(work, narrative)` / `fail_report(work, failureCode)` | 校验同一固定 basis、当前有效 lease 和报告状态。成功写唯一 narrative/ready 或失败，使用报告自身的条件短事务。旧领取无效，不覆盖。 |

**强化进度交接。** `adopt_assessment` 以原 `SubmissionFact`、`AttemptScope` 及训练 `InitialDrillAssessment` 核对当前周期的组、题目、原 `referenceSeenBefore`、方法及版本。核验 `PracticeProgress` 与原组已收下及采用的事实一致。当次答卷已在已收下记录中。达标时 `satisfiedRecordId` 必须指向本次首次满足条件的真实答卷。进度或身份不符时整体回退事务二，保留原答与已消费单位。原采用重放先回读固定效果，即使当前组引用已清除，也不再次结算或改期。

**迁移情境交接。** worker 在本人锁外通过 CT-TRAINING-003 `get_record`，以当前分析工作身份读取原 `RecordFact.dialogueContext`。app 将同一原记录的 `DialogueContextSummary` 传给 `adopt_assessment`。锁内按 `SubmissionFact`、原任务、`AttemptScope` 及 `TransferAssessment` 核对原记录号、目标、`scenarioId`、基线、完整名单及各条原资格。核对原结束原因、实际记录与逐次证据来源，拒绝跨场引用。逐条活动存入原 `scenarioId` 与 `contextSummary`。迁移及总结在原尝试分别保存本场目标结果。普通迁移按原键核对现有满足记录，首次可判且成功采用时满足一次。缺失或不符时回退事务二，沿原工作恢复。重复采用回读各场原效果，当前目标进展另查。原场情境与观察范围取已冻结材料，禁止用当前任务重建。

`AdoptionOutcome = {effects: TaskEffects, pendingEnd?: EndAuthorization}`；事务二只有最终成功提交才可发布效果。`EndAuthorization` 由应用可信工作范围内的规划判断得到：`userId,topicId,expectedStatus: ready/active,reason: TopicEndReason,summaryRecordId?,summaryAssessmentId?,endingScope?: TopicEndScope`。active 的结束授权附带训练契约 TopicEndScope（ownerUserId/topicId/reason；正常完成含原 summaryRecordId），待开始关闭无 scope。`CloseDecision = {outcome: already_ended, topic: TopicView}` 或 `{outcome: authorized, authorization: EndAuthorization}`。正常完成授权的 summary ID 来自本次真实已采用的共同事务，结束查询可包含当前已经暂存的 AssessmentEnvelope；应用必要时 flush，并须读完 TopicEndFactPage（默认 50/最多 100 条每批）才提交固定依据。主动关闭同一 UoW 的未收束列表非空（包括原终止事实已冻结但仍 active）时返回 `TRAINING_MUST_END` + 本人原 recordIds，释放锁，先通过训练原收束流程完成再处理。无训练事实的进行中关闭允许空列表，生成零投入阶段报告。结束过程中任何失败共同回退，已提交终态返回现有报告，晚到结果不重写依据。

`ReportWork = {reportId,ownerUserId,topicId,basisVersion,leaseKey,leaseExpiresAt}`。报告工作与个人会话独立，只使用当前保存 ReportBasis；经 [容量许可](../design.md#ai-capacity)完成锁外模型请求，当前领取无法及时获得许可且未发送请求时通过 defer_report 将原工作原子恢复 queued，后续再领。授权调用训练读取其固定证据引用时遵守 CT-TRAINING-003 的受信 report actor。实际 UI 重试调用规划报告自身短事务，未改变报告截止事实。处理期间依当前有效领取通过 renew_report 续期，原 fixed basis 和 leaseKey 保持。事务一失败提示原 Key 查询，事务二失败保留原作答并由训练原工作恢复。原需要和固定正式计划不能因重试而添加新日项。

**应用与 Worker 的交接。** `finish_topic_end` 实际写入唯一报告工作并随外层事务成功提交后，由应用发送[唤醒信号](../design.md#job-wakeup)。待开始关闭无报告，重复关闭回读原状态，失败回滚无新工作。手动重试按 CT-PLANNING-007，容量延后由 worker 在本地定时重领，过期恢复交由当轮调度。实际可领资格取规划持久作业状态。

<a id="ct-planning-003"></a>

### 专题模板、创建、详情与关闭（CT-PLANNING-003）

**专题模板、自定义预览、确认创建、详情、主动关闭。**

| 方法与路径 | 请求 | 响应 |
| --- | --- | --- |
| GET /planning/topics/template?templateKey= | technical_interview（默认）或 custom（无模板） | TopicDraft，含可用模板、个人默认背景与预算的可编辑初值，及 canCreate/existingTopicId。自定义尚无目标时可空草稿。 |
| POST /planning/topics/goal-suggestions | `{scene,background,description}`（真实最少必要输入） | 200 `{goals:GoalInput[]}`，允许空并提示手工确认；渠道禁用或异常明确失败、草稿保留。 |
| POST /planning/topics/preview | TopicInput | 200 TopicPreview（仅规范化草稿、预计容量与提示） |
| POST /planning/topics | `{requestKey: UUID, config: TopicInput}` | 201 TopicView 或同 Key 同内容原 TopicView 200，已有另一活动专题则 409 |
| GET /planning/topics?after=&limit= | 默认 20、最多 100 | TopicPage 当前活动专题可空，历史分页（completed 及 closed） |
| GET /planning/topics/{topicId} | 本人专题 | TopicDetail 固定定义、全部目标当前进展、实际日计划/历史摘要及报告状态 |
| POST /planning/topics/{topicId}/close | `{requestKey: UUID}`（本人确认） | 200 TopicView（关闭已提交或已有终态、reportId?）；未收束通话 409 `TRAINING_MUST_END` + `recordIds`，按[原记录提示](#unsealed-dialogue-entry)处理；失败整体回退。TopicId 是结束幂等身份，重复读取实际终态（包括已正常完成）。 |

| DTO | 字段 |
| --- | --- |
| `TopicDraft` | `input: TopicInput`（草稿允许空必填项）、`availableTemplates: {key,label}[]`, `canCreate: bool`, `existingTopicId?: int` |
| `TopicPreview` | `input: TopicInput` 规范化值（尚无 Goal ID）、`difficulty: Difficulty`, `estimatedDialogueSlots: int`, `maxComparableGoals: int`, `goalCount: int`, `notices: str[]`，覆盖提示、10 分钟说明等 |
| `TopicView` | `topicId`, `definition: TopicDefinition`, `status: TopicStatus`, `actualStartDate?: date`, `endDate?: date`, `dayNumber?: int`（进行中按服务端日；结束时可按 endedAt 日期推算），`endedAt?: Instant`, `endReason?: TopicEndReason`, `reportId?: int`, `firstPlanParticipatesFrom?: date`（如待开始且当日已有另计划仍未纳入本专题则为次日）；无起算日期则 dayNumber 空 |
| `TopicPage` | `current?: TopicView`, `history: TopicView[]`（createdAt、id 倒序）, `nextCursor?: str` |
| `TopicDetail` | `topic: TopicView`, `goals: GoalProgress[]`（全部固定目标有一行）、`calendar: CalendarItem[]`（已发布实际日计划或实际历史的有限区间摘要，默认最近 14 天，按日排序）、`latestRecords: RecordListItem[]`（最多 10 条）、`reportStatus?: ReportStatus` |
| `CalendarItem` | `date: date`, `dayNumber?: int`（按实际起算）、`planId?: int`, `taskIds: int[]`, `recordIds: int[]`, `state: planned/has_record/no_record`；仅显示实际日期，未来没有正式项时可说明预计周期但不分配计划 ID。 |

TopicInput 与固定 TopicDefinition 区别在于尚无目标身份的草稿与已确认完整目标。默认读取失败提示 SETTINGS_UNAVAILABLE，候选及表单编辑可恢复。确认创建后专题定义只读，原编辑入口从产品移除。关闭失去原对话执行资格，报告独立恢复，新建按照原日计划的规则参与。

<a id="ct-planning-004"></a>

### 每日计划、提醒与任务入口（CT-PLANNING-004）

**当日正式计划、按日回查、提醒、历史任务及允许的练习入口。**

| 方法与路径 | 请求 | 返回 |
| --- | --- | --- |
| GET /planning/today | 无正文，按当前会话及服务端业务日查询 | 200 TodayView。已有正式计划为 `published`，尚无计划为 `unpublished`。只读，不生成草案、不调用模型、不发布。 |
| GET /planning/plans/{businessDate} | 无正文、无查询参数，按当前会话及所选业务日只读查询 | 200 [PlanHistoryView](#plan-history-112)。返回原分配或 `unpublished`，不触发首页首次发布。 |
| POST /planning/today | 空对象 `{}`，精确 Origin、有效会话及匹配的 `X-CSRF-Token` | 200 TodayView。已有计划返回原值；仍无计划时按[发布流程](#publication)校验并一次发布，或返回 `empty`、`waiting_analysis`。草案生成或校验失败返回 503 PLAN_GENERATION_FAILED。 |
| GET /planning/reminders | 无 | 200 ReminderView，无正式计划时仅显示实际待办/等待及今日训练入口；不另发布计划。 |
| POST /planning/intro/dismiss | 空对象 | 200 `{firstHint:false}`，本人首次提示关闭 |
| GET /planning/tasks/{taskId} | 无 | TaskView（本人原日任务及当前实际状态，历史提交仍可回看） |
| POST /planning/chunks/{chunkId}/task | `{purpose: initial_drill/remedial_drill/recall, requestKey: UUID}` | 200 TaskView，仅查找并授权原当天已分配且合法的任务。已交原答分析恢复直接按原记录号走训练接口。无对应项 409 TASK_UNAVAILABLE 并指向今日训练或后续规划，没有新建日项。 |

实际问答通过训练的 Web/WSS 入口，使用取得的 taskId、适用请求 Key 和组/题引用。页面无提示回顾目标及隐藏名单与参考按训练契约，最近看过个人笔记本不改变无提示资格。首页按固定顺序推荐第一项当前可执行的任务，跳过暂缓项。提醒、笔记本及任务详情允许任选已分配且合法的独立任务。

| DTO | 字段 |
| --- | --- |
| `TodayView` | `date: date`, `firstHint: bool`, `topic?: TopicView`（当前活动专题），`planId?: int`, `planningTopicId?: int`（该日计划原纳入专题，区别于当前 topic），`planState: published/unpublished/empty/waiting_analysis`, `budget?: DayBudget`, `tasks: TaskView[]`, `focus?: str`, `nextTaskId?: int`, `doneCount: int`, `totalCount: int`（固定原项数，含当前失效项）, `recent7: TrainingStats`, `dueCount: int`, `pendingAnalysisCount: int`, `unsealedRecordIds: int[]`, `canCreateTopic: bool` |
| `TaskView` | `taskId`, `planId`, `planDate`, `planningTopicId?`, `order`, `orderGroup`, `purpose`, `method`, `methodVersion`, `goalId?`, `chunkId?`（仅合法公开的目标），`displayTitle`, `state: TaskStatus`, `displayState: TaskDisplayState`, `allocatedUnits`, `usedUnits`, `reservedMinutes`（allocatedUnits × unitMinutes，总固定额）, `usedMinutes`, `canStart`, `blockedReason?`, `recordIds: int[]`, `resumeRecordId?`, `practiceId?`, `questionId?`。`recordIds` 包含本人该日项每次实际接通的原号，含已确认空场。重开后仍可分别查原场和重开场。迁移隐藏列表、单条提交前的目标及参考不公开。 |
| `ReminderView` | `date`, `planId?`, `dueCount`, `blockedDueCount`, `scheduledDueCount`, `pendingAnalysisCount`, `items: TaskView[]`, `hasMore: bool`。有正式计划沿原顺序与实际资格；无计划 items=[]。 |
| `RecordListItem` | `recordId,taskId`, `trainingDate?`, `topicId?`（实际归属）, `method`, `goalId?`, `purpose`, `state: AttemptState`, `job?: JobView`, `outcome?: Outcome`, `actualDurationMs?`, `assessmentId?`；每份有效对话实录或已收下的口答独立一行。P09 的已收下记录必有原 `recordId`、`taskId`、实际 `trainingDate`、`actualDurationMs` 及当前 `job`，按[历史投影](#history-answer-recovery)返回。空场从原任务回查。 |

<a id="today-entry-flow"></a>

#### 首页查询与首次发布

**当前会话。** Web 以已登录会话进入首页，按[用户侧约定](user.md#today-session-boundary)先 GET。app 每次通过 CT-USER-001 取得当前 `Principal`，按服务端业务时区计算日期。客户端不提交本人、日期、预算、草案或任务集合。两种响应均为私有数据，使用 `Cache-Control: private, no-store`。

**自动发起。** 只有当前首页的 GET 成功返回 `unpublished`，且响应仍属于当前有效会话和本次页面请求时才自动 POST 一次。已有计划直接展示。请求失败、会话失效、账号切换或旧响应迟到时停止相应流程。丢弃旧会话的结果和请求意图。app 接收 POST 后重新核验精确来源、当前会话和该会话的防伪值，核验成功才进入规划。首次发布按本人和业务日去重，无需请求 Key。每个请求独立按服务端实际业务日处理。日切时刷新当前日，旧日草案不得发布。

| 返回状态 | 来源和页面动作 |
| --- | --- |
| `published` | GET 或 POST 返回当日唯一正式计划。读取原日项及当前资格，按实际状态展示，无需再次发布。 |
| `unpublished` | 仅 GET 返回，表示查询时没有正式计划。首页按当前会话自动发起首次发布。其他查询、后台刷新及原答恢复不自动发布。 |
| `empty` | POST 已完成判定，无可分配项，展示空态、创建入口或原场恢复提示。 |
| `waiting_analysis` | POST 已完成判定，当前无可分配项且受已交原答分析影响，显示等待或原记录恢复入口。仍有其他合法任务时照常发布。 |

**重试和换端。** 空态或等待分析均结束本次自动发起流程。重新进入首页、创建成功返回首页或主动重试时，从 GET 开始一轮新查询。响应未知时先 GET 核对，查到正式计划直接使用。若仍未发布，重新核验当前会话并按首页流程处理。旧会话返回 401，来源或防伪不符返回 403，会话存储异常返回 503。入口核验失败时不生成草案。草案计算完成后原会话失效时丢弃草案，两种情形均不写计划或任务。读取失败提示重查。生成失败不返回空态。

**数据投影。** 无正式计划时 `planId`、`planningTopicId`、`budget`、`focus` 和 `nextTaskId` 为空，`tasks=[]`，`totalCount=doneCount=0`。当日、当前专题、待办、待分析及原场状态按本人真实事实返回。已发布后关闭原专题仍显示原计划、原专题引用、原任务及固定预算，同时显示当前活动专题和实时资格。已失效的任务保留历史和原预留。未分配的到期需求在个人待办中显示，不计入正式计划任务数。

**当前入口。** `unsealedRecordIds` 必返，取本人全部 `connected` 对话的原记录号，跨日也返回，按 ID 升序，无记录为 `[]`。同一次首页读投影复用该列表生成当日任务入口。未收束记录不计入 `pendingAnalysisCount`，前日记录不增加今日 `tasks`、`totalCount`、`doneCount` 或预算。无正式计划且只有未收束原场时，GET 返回 `unpublished`，首次发布 POST 无可分配项则返回 `empty`，页面优先提示原通话状态。已交待分析原答按上表处理。读取失败返回 `503 DATA_UNAVAILABLE`。

**任务入口。** 该项存在 `connected` 时 `displayState=active`，`resumeRecordId` 指向原接通记录，优先于其他准备卡及过期展示。`canStart=false`，`blockedReason=another_attempt_pending`，不选作 `nextTaskId`。原日项 `usedUnits=1`，该对话占用原预留 10 分钟。收束后按原历史及实时资格重新投影。`saved` 未采用时指向已交记录并显示等待分析或失败，`empty` 只有符合[重开资格](#dialogue-eligibility-112)且尚无新卡时显示 `reopen`、`canStart=true`，提示「重开一次」。重开卡已准备时展示 `prepared` 并复查原资格。其他空场显示 `exhausted`，无新入口。已收束空场只通过 `recordIds` 回查，`resumeRecordId` 不指向该空场。有效实录保存后禁止新接通，普通迁移采用可判结果为 `done`，待核实为 `exhausted`。跨日或专题结束后原项仅供历史回查和原工作恢复。

<a id="pending-connect-entry"></a>

**接通待核对。** app 组合首页、提醒及任务详情时，按本人和原日项核对进程内原登记。若原接通仍在提交或待核对，原项只提供原号查询入口，`canStart=false`、`blockedReason=another_attempt_pending`，`resumeRecordId` 指向该原记录。计算 `nextTaskId` 时跳过该项。原尝试若仍为 `prepared`，不计入 `unsealedRecordIds`。Web 按原号查询，待核对时按训练返回的 503 提示稍后重查，暂不展示准备卡。已有缓存的旧卡也须经过 WSS 原登记核验。确认回滚后按当前资格重新投影，确认接通后按真实状态显示。

**总结任务投影。** 同项已接通或已保存待采用时优先按上文展示。对其余满足当日资格的总结，按本人及实际专题核对全部 `connected` 原场。仍有原场时保留原 `pending`、`prepared` 或 `reopen` 展示，`canStart=false`，`blockedReason=another_attempt_pending`，`resumeRecordId` 指向按 ID 升序的首个阻塞原场。`TodayView.unsealedRecordIds` 仍列全量，`TaskView.recordIds` 仅列本项记录。`nextTaskId` 跳过暂缓项，取下一合法项或为空。收束后按当前资格重算，原场入口随之移除。

**强化入口。** `TaskView` 提供原日项的 `allocatedUnits`、`usedUnits`、组题引用和实际资格。今日剩余为两项之差，训练页按当前日项显示该数，组进度从训练 `PracticeProgress` 读取。已收下未采用优先显示 `awaiting_analysis` 或 `analysis_failed`，沿原 `resumeRecordId` 恢复。已分配的强化仍受同条考察保护时保留原状态，`canStart=false`、`blockedReason=blocked_by_order`，显示等待前项，不提供题面、参考或名单。解除后复查资格。采用后未达标且有剩余时可继续，耗尽时 `displayState=exhausted`、`canStart=false`、`blockedReason=budget_exhausted`。跨日旧任务仅供历史回查，实际续练从新日项进入。达标日项显示 `done`，历史答卷仍可查询。

**题面与恢复。** 已知原组或题号时，app 先核对本人和资源归属，再以权威语块 ID 调用 `can_reveal_drill`。同条考察受保护时，训练组、题目、准备及参考朗读入口返回 `409 TASK_UNAVAILABLE`。当日已有未交题也须核对当前执行资格。已交原记录、原声及分析恢复仍沿原号，原 Key 同载荷回读优先。保护解除后已交原题按实际开放状态回查，不要求当前日项。

**未执行的分配。** 以[默认路径的 D](#pl21-allocation)为例，`TodayView.tasks` 仍列出原日项。未准备时 `state=open`、`displayState=pending`，`allocatedUnits=2`、`usedUnits=0`、`reservedMinutes=4`、`usedMinutes=0`，无组题、无原答、无首次复习日。`canStart` 按当前顺序和资格判定。该项计入 `totalCount`，未完成时不计入 `doneCount`。重开首页或换端读同一 `planId` 与 `taskId`。跨日查询旧项显示 `expired`，保留原分配与零消费。当天另有新日项时，以新 `taskId` 执行，沿原需求键。

<a id="plan-history-112"></a>

#### P09 按业务日回查原计划（OPEN-068）

**入口。** 学习者在「学习进展」选择业务日。app 依[用户契约](user.md#plan-history-session-112)按每次请求通过 CT-USER-001 取得当前 `Principal`，只把可信本人和所选日期交给规划。无须专题、任务号或原提交键。响应为 `Cache-Control: private, no-store`。账号切换、退出或更换查询日期后，Web 丢弃旧会话或旧选择的迟到响应。

**查询。** 按 `planning_daily_plan(user_id,business_date)` 唯一键查正式计划，以原 `plan_id` 读取全部日项，按 `item_order` 升序。在同一只读快照下读取计划、日项及原尝试状态，核对本人和原关联。保留 `planning_topic_id` 原值，允许为空，不按当前专题筛选。没有原答的日项也要返回。历史结果按原计划版本读取，不重算候选、名单或预算。历史读取只使用已保存的版本、配置、名单和原日项，旧策略无需再注册。缺失必要关联时按读取失败返回，不能用当前规则补造。

| DTO | 字段与规则 |
| --- | --- |
| `PlanHistoryView` | `businessDate: date`、`planState: published/unpublished`、`planId?: int`、`planningTopicId?: int`、`budget?: PlanHistoryBudget`、`tasks: PlanHistoryItem[]`。已发布必有原计划号、预算和全部日项，个人计划的专题为空。仅查询成功无正式计划时返回 `unpublished`，`planId`、`planningTopicId`、`budget` 为空，`tasks=[]`，页面显示「当日无计划」。 |
| `PlanHistoryBudget` | `budgetSource`、`budgetMinutes`、`plannedMinutes`、`usedMinutes`、`unconsumedMinutes`、`unallocatedMinutes`，沿[原单位与预算公式](#daily-budget)计算。历史不套用当前设置和今日待办数。 |
| `PlanHistoryItem` | `taskId`、`order`、`orderGroup`、`purpose`、`method`、`methodVersion`、`displayTitle`、`goalId?`、`chunkId?`、`allocatedUnits`、`usedUnits`、`reservedMinutes`、`usedMinutes`、`displayState: TaskDisplayState`。标识和标题沿 `TaskView` 的公开范围。未交的单条及受保护的强化只显示通用标题，不返回可识别目标语块的字段。仅返回展示字段，无新执行入口、题面、参考、隐藏名单、原到期键或内部规划依据。 |

**状态与消费。** 预留和已用分别取原日项 `allocated_units`、`used_units` 乘原 `unit_minutes`。未练项已用为 0。跨日未执行项显示 `expired`，已完成项保留 `done`。有未收束原场或已交待采用记录时保留 `active`、`awaiting_analysis` 或 `analysis_failed`。其他已结束项按[任务状态表](#专题任务与报告状态)展示。过期从服务端当前业务日派生，查询不写回。迟到采用可更新原任务结果，原分配及实际消费保持原值。选择当日也只读，按当前状态显示，实际训练从今日入口另行核权。

**与训练历史的关系。** P09 的[训练历史](#history-answer-recovery)另按实际训练日和实际归属查询。未练项无原答、原声或重试入口。确认空场时从历史计划取得原 `taskId`，另查 `GET /planning/tasks/{taskId}` 的 `TaskView.recordIds`，按原号读取[结束事实和空场说明](training.md#dialogue-phase)。已交原答从训练历史按原号定位，回听、重试和恢复均单独核权。旧任务新执行按原日期校验拒绝。新日项可沿未满足的原到期键分配，原计划仍只显示自身的任务与消费。

**失败。** 日期不符合 `YYYY-MM-DD` 或非有效日历日期、请求额外指定账号或其他未定义字段时返回 `422 INVALID_INPUT`。旧会话返回 `401 UNAUTHENTICATED`，会话存储故障返回 `503 IDENTITY_UNAVAILABLE`。计划读取失败、日项缺失或原关联不一致返回 `503 DATA_UNAVAILABLE`。指定他人任务或原记录返回 `404 RESOURCE_UNAVAILABLE`。失败显示重新登录或重试，不显示无计划或零消费。该页不调用策略或模型，不触发首页首次发布，不改变计划、日项、作业或学习状态。

<a id="ct-planning-005"></a>

### 收藏、笔记本与历史（CT-PLANNING-005）

**收藏、笔记本与历史。** 本人语块详情提供[原答恢复入口](#chunk-answer-recovery)。搜索、语块详情和语块历史只读，均不发布日计划。

| 方法与路径 | 请求 | 返回 |
| --- | --- | --- |
| POST /planning/chunks | `{requestKey: UUID, source: SourceSelection, finalContent: ChunkContent}` | 当次实际新增 201 `{outcome:created,chunk:ChunkDetail}`，已存在本人精确表达（含首次新增成功的原请求重放）200 `{outcome:duplicate,chunk:ChunkDetail}` |
| GET /planning/chunks?filter=&q=&after=&limit= | all/due/pending_initial/drilling/periodic_review，搜索，默认 50/最多 100 | 200 ChunkPage（所有及待到期数量独立于当前筛选） |
| GET /planning/chunks/{chunkId} | 本人 ID | 200 ChunkDetail |
| GET /planning/chunks/{chunkId}/history?after=&limit= | 实际日期/recordId 游标，最多 100 | 200 ChunkHistoryPage，仅已采用活动，稳定倒序 |

| DTO | 字段 |
| --- | --- |
| `ChunkListItem` | `chunkId`, `expression`, `meaningZh`, `phase`, `mastery`, `intervalDays?`, `nextReviewDate?`, `isDue`, `overdueDays?`（到期当天 0）, `canReview`, `canDrill`, `blockedReason?`；当前可执行项由日计划查询，`canDrill` 与原任务 `canStart` 使用相同判断，受同条保护时为 false，待强化或到期未入选仍可看真实待办。 |
| `ChunkDetail` | ChunkListItem + `content: ChunkContent`, `source: ResolvedSource`, `originTopicId?`, `savedAt`, `use: UseSummary`, `practiceProgress?: PracticeProgress`（原组由训练读取）, `recent: ChunkHistoryItem[]`（最近 10 条已采用活动）, `answerRecovery: AnswerRecoveryRef 或 null`（必返） |
| `AnswerRecoveryRef` | `recordId: int`（Web 为十进制字符串）, `jobState: queued / running / failed`（原作业当前状态）。仅用于打开本人已收下未采用的口答。 |
| `ChunkHistoryItem` | `recordId,assessmentId,trainingDate,topicId?,method,result: ChunkResult/DrillResult,reason,refs: EvidenceRef[],effect: ChunkEffect`；每次采用的活动及前后值固定，含未结算的迁移观察 |
| `ChunkPage` | `items`, `totalCount,dueCount,filteredCount,nextCursor?` |
| `ChunkHistoryPage` | `items:ChunkHistoryItem[],nextCursor?` |

个人语块详情、历史和任务效果按[活动与效果投影](#values)读取。迁移历史逐项显示 `effect.occurrences`，区分独立、提示后及先后未知，使用原 `ref` 对照原话与回听。旧记录按原粒度显示。回听和查询都不改变学习状态。

**定位与核权。** app 先按当前会话核验本人及语块。规划以该语块的 `chunkId` 查全部原口答日项及原尝试，核对日计划、日项、语块和尝试属于同一人。以 `planning_daily_plan_item.id = planning_attempt.item_id` 关联，按 `planning_daily_plan_item.plan_id` 回查原计划。仅取 `recall`、`initial_drill`、`remedial_drill` 的 `saved` 尝试，要求已有实际提交时点、`assessment_id` 为空。跨日及已结束专题也查。原语块的新增专题、当前任务、当前组题及迁移隐藏名单均不作为定位依据。

**关联与状态。** 应用以本人 Principal 及原 `recordId` 调用 [CT-TRAINING-003](training.md#ct-training-003) 的 `get_record`。核对 `SubmissionFact` 的本人、记录、任务、原计划日、纳入专题、实际日期及归属、方法、版本、组题和参考状态。组题与参考状态取该次 `AttemptScope`，强化续组按本次提交所属的原日项核对。只在训练记录为 `saved`、已收下且无已采用评价、作业处于 `queued`、`running` 或 `failed` 时，投影 `{recordId, jobState: job.state}`。同一语块有待采用口答时暂停该条新练习，`canReview=false`、`canDrill=false`，`blockedReason=another_attempt_pending`。原到期日、阶段及现有已采用活动照常显示。

**读取交错。** 正常最多有一份待恢复口答。无候选时 `answerRecovery=null`。若读取原尝试后训练已采用，重新读取语块详情、历史和原尝试，按采用结果重新组装一次。缺失原关联、身份或状态不一致、同语块多份待恢复口答、查询失败或重读仍无法核实，返回 `503 DATA_UNAVAILABLE`。本人无权访问的语块返回 `404 RESOURCE_UNAVAILABLE`。查询在本人协调锁外完成。返回的状态用于提示，打开与重试均再查原记录。

**响应范围。** `GET /planning/chunks/{chunkId}` 和收藏返回的 `ChunkDetail` 使用同一投影。新收藏无原答，重复收藏按原条目当前状态返回。语块列表不增加逐条作业查询。恢复引用与 `recent`、`ChunkHistoryPage` 分开，原答未采用前不写活动、不占历史分页位置。引用不含原提交 Key、题目、参考、原声、内部作业标识或隐藏名单。旧客户端可忽略新增字段。新版页面遇旧版响应缺少字段时提示刷新，可从[本人历史](#history-answer-recovery)查原记录。

候选来自训练 POST /training/chunk-candidates。首次真实确认保存之前由 CT-TRAINING-004 核验来源和最终定义，保存时由规划确定实际归属，后台采用及历史恢复保持已确认内容。个人语块无活动专题也由当天正式计划固定额度执行。搜索、折叠、回听、朗读及收藏查询不产生训练记录。

<a id="chunk-confirm-idempotency"></a>

**收藏幂等与精确表达去重。** OPEN-050 第二轮采用本人及规范化表达作为收藏的业务唯一身份。服务端核验本人、requestKey 的 UUID 格式、SourceSelection 和 ChunkContent 字段类型及长度，按最终确认的 expression 去除首尾空白形成 expression_key（区分大小写及句内空白）。先经 CT-TRAINING-004 resolve_source 核验请求中的来源权限，再以 `(userId, expression_key)` 查本人已有收藏。

| 合法请求的表达查找结果 | 返回与效果 |
| --- | --- |
| 已存在本人精确表达 | 200 outcome=duplicate，返回原 chunkId 的当前真实 ChunkDetail。保留已有定义、来源、初次确认归属、阶段、排期、训练周期及更新时间，无新增收藏、学习事实或当日任务。 |
| 本人尚无该精确表达 | 在本人协调锁外通过 CT-TRAINING-004 validate_chunk_definition 核验完整最终定义、来源及结构，核对返回的规范化 expression 和 source.selection 分别与本次规范化表达及原选择一致。实际新增前在本人协调短事务内再次核对本人及精确表达，仍不存在才按届时实际归属插入个人语块、真实来源及首次强化周期，返回 201 outcome=created。若复查已存在，按 duplicate 返回。 |

UNIQUE(user_id,expression_key) 保护实际新增。若在插入时出现该唯一性冲突，本次插入回退后通过原业务键读已有条目并返回 duplicate。提交失败且该表达仍不存在时，下一次合法确认仍可真实新增。来源核权失败或字段校验失败仍依原错误规范处理。已存在的合法表达只读返回时可省略最终结构生成及外部模型调用。

requestKey 仍是必填 UUID，由客户端生成，供本次请求关联和客户端重试。其作用限于请求标识，收藏持久化只保存业务条目，服务端以当前合法请求的本人及精确表达判断实际结果。同一个 requestKey 更换表达时，已有表达返回 duplicate，新表达可以真实创建。重复同一表达即使 requestKey 不同也返回原条目。

客户端收到 201 或 200 均按返回的真实 chunkId 刷新笔记本及数量。响应未知重发原载荷，当上一次已成功保存时返回 200 duplicate；若之前未真正写入，则本次按当前业务键确认。编辑后重新确认可生成新 requestKey，当前合法表达决定结果。取消草稿、重复确认和提交失败均不新增日任务。


<a id="ct-planning-006"></a>

### 学习进展、历史与采用结果（CT-PLANNING-006）

**学习进展、真实历史和采用结果。**

| 方法与路径 | 请求 | 返回 |
| --- | --- | --- |
| GET /planning/records/{recordId}/effects | 本人实际原记录，逐场核权 | TaskEffects，按原 recordId 取当次效果 |
| GET /planning/progress?scope=&topicId=&fromDate=&toDate= | scope=all/personal/topic（topic 时须本人 topicId）；可选实际日期范围 | ProgressView，all 含本人所有记录，personal 仅实际 topicId=NULL |
| GET /planning/history?scope=&topicId=&fromDate=&toDate=&after=&limit= | 同上及实际训练日/原记录号游标 | RecordPage（默认 50、最多 100），按实际训练日、原记录号降序 |

| DTO | 字段 |
| --- | --- |
| `ProgressView` | `scope: all/personal/topic`, `topic?: TopicView`, `stats: TrainingStats`, `goals: GoalProgress[]`（topic 的全部固定目标，其余空列表），`masteryDistribution: MasteryBucket[]`（topic 按本专题确认新增，all 为本人全库，personal 为无专题新增条目），`recentRecords: RecordListItem[]` |
| `RecordPage` | `items:RecordListItem[], nextCursor?: str`（实际日期/recordId 二元游标）；未采用、分析失败或缺证均保留原真实记录状态 |

未采用结论仅展示真实保存事实及工作状态；正式日期、等级和计次按相应真实采用结果。目标进展按[覆盖、最近表现和基线](#goal-progress-112)及[首次满足和最近实际迁移](#migration-need-progress)分别投影，原场的 `TaskEffects` 只含本场逐条效果。已完成/已关闭专题的普通进展及历史可包含合法迟到采用，其阶段/正常报告始终读取固定 basis。对历史列表的实际原声另经训练核权查询。已采用的迁移效果返回 `ChunkEffect` 中的逐次依据，和该条历史使用相同原引用。

<a id="history-answer-recovery"></a>

**历史定位。** P09 的[按日查计划](#plan-history-112)与实际训练记录各自查询。实际记录通过 `GET /planning/history` 读取 `RecordListItem`。规划按当前本人查询 `planning_attempt`，由 `item_id` 关联原日项及日计划，核对本人、任务、方法版本及目标。每次读取均从当前会话取本人身份，重登或切换账号后丢弃旧会话的迟到响应。以 `attempt.topic_id` 和 `training_date` 过滤实际归属及日期。`all` 含本人全部，`personal` 只取实际专题为空的记录，`topic` 先核对指定专题属于本人，再查该专题记录，含已完成或已关闭的专题。原计划纳入的专题和当前活动专题均不能代替实际归属。省略日期范围时可查跨日历史，指定范围时含起止两日。

**分页与状态。** 训练历史和最近记录只列 `saved` 或 `adopted` 的有效对话实录及已收下口答。空场、未接通的准备及未收束的通话按原任务或原号查询。按 `training_date, record_id` 降序取页，下一页严格早于上页末行的二元组。采用或重试不改变排序和原号。空场重开时只列重开后的有效实录。两次均空时训练历史无该项记录，原任务仍可查两个原号。旧版多场历史沿原号分别读取。P09 最近记录复用相同的归属及作业投影。

**核对本页。** app 在本人协调锁外使用当前本人 `Principal` 和本页原号，通过 [CT-TRAINING-003](training.md#ct-training-003) 的 `get_record` 读取每场 `RecordFact`。对照原任务、实际归属、方法版本、训练日、有效时长和评价标识。已收下时用 `SubmissionFact` 核对本人、原号及任务，对话另核对目标和结束原因。列表只投影 `RecordListItem` 约定字段。原提交 Key、原声路径、未公开名单和内部情境摘要不随历史返回。

**读取交错。** 规划的 `saved` 和 `adopted` 在训练均为 `saved`。以训练当前作业及已采用评价区分两者。已收下记录的 `job` 必须存在，`succeeded` 时原 `assessmentId` 必须与已采用评价一致。若规划读取后训练已采用，沿原筛选和游标重新读取整页一次。关联缺失、身份不符、存储不可用或重读后仍不一致时返回 `503 DATA_UNAVAILABLE`，提示重查。指定资源不存在或属于他人时返回 `404 RESOURCE_UNAVAILABLE`。旧会话返回 `401 UNAUTHENTICATED`，会话存储故障返回 `503 IDENTITY_UNAVAILABLE`。查询失败不显示空列表。

| 原尝试及训练状态 | 历史展示与后续操作 |
| --- | --- |
| `saved`，作业 `queued` 或 `running` | 显示已保存及当前进度。原声可用时可回听。无评价、结果和正式结算，等待或刷新。 |
| `saved`，作业 `failed` | 按 `job.stage` 显示失败环节，按原号打开记录。可回听，重查仍失败时允许本人重试。`TaskEffects.adopted=false`，`chunkEffects=[]`。 |
| `adopted`，作业 `succeeded` | 取本场 `assessmentId`、适用的 `outcome` 和当次效果。已采用的待核实结果按缺证规则保留需求，无分析重试。 |
| 原任务回查 `empty`，无作业 | 仅在原任务或原号查询时显示结束事实。时长、评价、作业及原声为空，不计有效投入。重试返回 `409 ANALYSIS_NOT_AVAILABLE`。 |

**打开原记录。** Web 按历史选中的 `recordId` 调用[训练记录查询](training.md#dialogue-phase)的 `GET /training/records/{recordId}`，另查 `GET /planning/records/{recordId}/effects`。历史行用于定位，操作按当前读取结果判断。核对两份响应的原号、任务、采用状态和已采用评价标识。`RecordView.assessment` 存在时，`TaskEffects.adopted=true` 且 `assessmentId` 一致。已收下未采用时，两侧都不显示已采用结论或本场抵扣。两次读取之间发生采用时按原号重读两项一次，仍不一致返回 `503 DATA_UNAVAILABLE`。历史中已采用的效果按当次记录展示，当前任务状态与个人排期另查。

- **迁移对话。** P09 进入 P06，沿[训练原场恢复](training.md#transfer-record-recovery)显示本场可用转写、原声和作业。对话没有 `questionId`。71 或重开后的 73 按有效原号读取反馈、证据和 `chunkEffects`。空场无分析，跨日原项不可再开。
- **口答。** P07 和 P09 沿[训练口答契约](training.md#answer-analysis-retry)进入 P08，按返回的 `questionId` 读取原题，确认 `submittedRecordIds` 含此原号，参考沿原开放状态展示。P07 活动历史仅展示已采用结果，待恢复口答从语块详情进入。

**回听与重试。** 从本场 `RecordView.turns` 取 `audioAvailable=true` 的原发言，由 Web 调用训练的 `GET /training/records/{recordId}/turns/{turnId}/audio`。普通读取、HEAD 和 Range 均按当前本人、原记录及原发言核权。发言不属于该记录时返回 `404 RESOURCE_UNAVAILABLE`，原声暂不可用时返回 `503 MEDIA_UNAVAILABLE`，提示重试播放。播放失败不改变作业和评价。

仅本人确认且原作业仍失败时，Web 以本次新的 `requestKey` 调用 `POST /training/records/{recordId}/analysis/retry`，不需要原提交 Key。app 按[当前会话](user.md#migration-session-boundary)核验本人、来源及防伪值，训练核对原记录和作业归属。通过原作业的 `failed` 条件更新去重，只有实际转入队列并提交后才尝试唤醒 worker。已排队或处理中返回 `202 JobView`，已采用返回 `200 RecordView`。响应未知先查原号，仍失败时才允许本人再次重试。成功采用后刷新原记录、当次效果、历史行和相应进展。无计划时直接读取历史和进展。查询、回听及重试均沿原任务和实际训练日，不发布计划、不重新接通或上传作答，也不增加单位、场次或时长。

<a id="ct-planning-007"></a>

### 专题报告与失败恢复（CT-PLANNING-007）

**正常结题报告及阶段报告查询、明细、失败恢复。**

| 方法与路径 | 请求 | 响应 |
| --- | --- | --- |
| GET /planning/topics/{topicId}/report | 无 | 本人 ReportView；ready/active 尚未结束为 409 SUMMARY_PENDING；待开始关闭没有报告为 409 REPORT_NOT_APPLICABLE，详情仍可查 |
| GET /planning/reports/{reportId} | 本人报告 ID | 200 ReportView |
| POST /planning/reports/{reportId}/retry | `{requestKey: UUID}` | failed 条件转 queued 提交后尝试发送唤醒，返回 202。queued/running 返回现有 202，ready 返回现有 200。原 reportId 固定。 |
| GET /planning/reports/{reportId}/details?metric=&level=&after=&limit= | metric=training_days/duration/dialogue/drill/formal_reviews/new_chunks/mastery，level 仅 mastery；稳定游标 | 200 ReportDetails，固定依据的真实记录/语块位置 |

| DTO | 字段 |
| --- | --- |
| `ReportView` | `reportId,topicId,basisVersion,status,actualStartDate,plannedEndDate,endedAt,endReason,summaryRecordId?,summaryAssessmentId?,publishedAt?,failureCode?`, `definition: TopicDefinition`, `stats`, `goals: GoalReportEvidence[]`, `masteryDistribution`, `byDay`, `chunkSummaries: ReportChunkSummary[]`, `evidence: ReportEvidence[]`, `narrative?: ReportNarrative`（仅 ready） |
| `ReportChunkSummary` | `chunkId,expression,state: LearningStateSnapshot,use: UseSummary,sourceRef: EvidenceRef,naturalEvidenceRefs: EvidenceRef[],migrationUses?: ReportChunkUseView[],needsReinforcement`。按固定新增条目快照，版本 2 必返逐次明细，旧版按原结构。 |
| `ReportChunkUseView` | `recordId,assessmentId,trainingDate,result: ChunkResult,actualUseCount,independentUse: bool 或 null,formalReview: bool,occurrences: ReportOccurrence[]`。按原记录打开公开情境卡，内部情境摘要只在规划核验时使用。 |
| `ReportDetails` | `metric`, `items: ReportDay[] / ReportReviewItem[] / ReportRecord[] / ReportChunkSummary[]`, `nextCursor?`（固定依据中对应数组的稳定位置或标识）；时长/日数按 ReportDay，训练场次按 ReportRecord，正式复习按 ReportReviewItem，新收藏及等级分布按快照条目 |

报告页面显示正常结题或主动关闭，summaryRecordId 仅正常完成有值，阶段报告可以为零有效训练投入。报告生成状态不影响本人新建下个专题的资格。报告统计和明细按同一份固定依据核对。已收下待采用的原场可从对话明细回查，正式复习和逐次证据只列截止时已采用的活动。目标对照按[固定证据](#report-transfer-selection)取值。最近实际迁移为空场时只显示原号与缺证结论，原场说明经原任务回查。报告中的原号即使后来已有评价，原报告仍按截止时的评价标识和结论显示。原声播放不可用时提示重试，固定证据与结论保持。报告中的来源及原声链接每次仍核验本人；跳到个人语块详情展示当下真实学习状态，原报告按固定值回看。失败重试同一 ReportBasis，不查询当前进度生成新报告。报告详情的 `evidenceKey` 在同一报告 `ReportView.evidence` 中解析。页内查原话按固定引用与本人身份核对，核验失败时不替换同文位置。

### 错误与状态

沿用户、训练统一错误 `{code,requestId,fields?}`，字段错误 REQUIRED/FORMAT/TOO_LONG。UI 保留保存结果未知、暂无计划、原答等待与生成失败的区别。`TRAINING_MUST_END` 另带顶层 `recordIds`，按升序返回该本人实际专题的非空十进制字符串列表。

| 状态 / code | 下一步 |
| --- | --- |
| 401 UNAUTHENTICATED / 403 ORIGIN_DENIED、CSRF_INVALID | 重新核验会话。来源不符停止写入，防伪失效时重查会话。身份未变时才允许重试。 |
| 503 IDENTITY_UNAVAILABLE | 会话存储不可用，停止受保护访问，提示重查。 |
| 404 RESOURCE_UNAVAILABLE | 提示无权或不可用，隐藏其他账号记录 |
| 409 ACTIVE_TOPIC_EXISTS | 回本人当前待开始或进行中专题；可主动关闭再建 |
| 409 TRAINING_MUST_END + recordIds | 释放锁后按原记录查询通话阶段。收束后由本人再次确认关闭。 |
| 409 TASK_UNAVAILABLE / ORDER_BLOCKED / BUDGET_EXHAUSTED | 返回当前固定日计划、实际资格与原已保存记录，不增加任务。同条保护使用 blocked_by_order。训练入口遇此限制、旧日项、额度耗尽或组已达标时返回 TASK_UNAVAILABLE |
| 409 REVIEW_NOT_DUE / NEXT_TRAINING_DAY | 提示原到期日、后续日计划；无原合法分配不新增任务 |
| 409 REQUEST_KEY_CONFLICT | 对按持久请求身份校验冲突的其他接口，先查真实原请求，合法新意图用新 Key。收藏适用 CT-PLANNING-005 精确表达去重约定 |
| 409 SUMMARY_PENDING / REPORT_NOT_APPLICABLE | 当前仍需合法总结或关闭待开始没有报告，详情可读 |
| 422 INVALID_INPUT / INVALID_METHOD_SPEC / UNSUPPORTED_VERSION | 明示输入、方法或历史规则不可解析 |
| 503 SETTINGS_UNAVAILABLE / PLAN_GENERATION_FAILED / PREPARATION_UNAVAILABLE / SERVICE_DISABLED | 原设置/草稿/训练历史保持，生成失败后可重试，首页重新从 GET 查询开始 |
| 503 DATA_UNAVAILABLE / MEDIA_UNAVAILABLE | 当前无法取得事实或媒体；不把不可用当无训练/零表现 |
| 报告失败 REPORT_TIMEOUT / INVALID_MODEL_OUTPUT / PROVIDER_UNAVAILABLE / UNSAFE_OUTPUT / REPORT_SAVE_FAILED | 固定依据仍可读，手动重试原报告工作 |

日计划发布响应未知时，先按[首页流程](#today-entry-flow)查询本人当日原计划。已发布时只读原结果，仍未发布时重新核验请求。收藏响应未知按原 requestKey 与原载荷重发，依 CT-PLANNING-005 查询本人当前规范化表达，已存在时回读原条目，否则在合法条件下实际新增。编辑后重新确认以当前合法表达决定结果。原答收下响应未知先按训练原请求 Key/recordId 查询；分析或采用失败按[原记录](#history-answer-recovery)重试。跨日换端从 [P09](#history-transfer-recovery)按原号进入，响应未知先读状态。恢复查询和重试不触发计划生成或新作答。关闭或创建响应未知以 Topic ID、原 createKey 或已保存真实终态核实。旧计划事实不重算，用户设置仍由用户契约保存。

<a id="checks"></a>

## 质量约束与实施验证

<a id="质量与体验"></a>

### 质量约束与体验要求

| 质量要求 | 规划措施与验收 |
| --- | --- |
| NFR-001 换端 | 不同入口共享本人日期唯一计划、原任务、原组及真实 recordId/使用单位；J03 手机 B 后电脑接续 A。PL38 另测未交原题跨日接续及首次消费。U24 两端先查询，首次发布按本人日期唯一。 |
| NFR-002 本人及渠道 | 各自权威仓储核对身份、资源及引用，相关性和建议/报告使用获准托管渠道和最小必要文本，隐藏名单与参考按训练规则。PL67 核对已知组题号和参考朗读的直接请求。 |
| NFR-003 实时及成本 | 普通计算、相关性及报告模型调用均锁外；真实接通、消费、阶段更新及采用短事务不进入语音帧循环。首页已有正式计划的 GET 普通读取目标初值 1 秒，POST 草案相关性 5 秒、首页总等待及实际设备时延按架构建议验证。 |
| NFR-004 恢复 | 计划整体一次发布、原请求/recordId/assessmentId、到期需练唯一键、同一固定报告、有效领取。空态、数据不可用、未收下、已保存未分析、任务资格消失分别返回。已接通未收束按原记录查询，跨日保留入口，app 自动重试与页面查询独立。已收下口答在语块详情和历史按原记录恢复，迁移按 P09 原记录逐场恢复，旧会话与其他账号分别拒绝。 |
| NFR-005 审核真实事实 | 固定 Topic/Goal ID、日计划与 NeedRef、实际投入归属、不可变活动及结束依据；模型不能给出不可核实统计或覆盖原任务。 |
| NFR-006 双端行为 | P02、P03、P07、P09 明确已填/草稿/固定专题、关闭确认、正式日计划与实际待办的差异、等待分析和报告生成状态。PL67 核对等待前项与合法独立任务的入口。 |

试点观测按GET 只读查询耗时、POST 实际生成耗时 `plan_generate_latency_ms`、关键最终提交持锁时间、发布过时原因/冲突次数、资格拒绝、任务采用计数、幂等返回、旧作业领取拒绝、报告队列等待/失败、真实外部模型用量。普通日志只记请求/计划/记录/作业标识及受控错误类型，个人背景及证据文本留权威数据。真实数据库、API、语音、NAS、模型效果及性能指标需要实施验证，本章演算仅验证设计条件与统计。

<a id="samples"></a>

### 实施验收样例

#### 业务验收场景

保留原 [J01～J07、T01～T09](../../../docs/需求分析/MVP版核心验收场景.md#run) 的独立受控事实，强化、执行顺序、预算、名单及 OPEN-067～069 按 1.12 校对。空场及原号回查按 OPEN-070 复查。[正式验收范围](../design.md#acceptance-strategy-113)按 OPEN-071 统一。所有新日计划只用 `default_rules`。样本控制业务日期、训练事实、分析时序、相关性输入及故障，程序按真实候选、排序、阈值和预算生成日项。原场景的具体日期按已确认的日计划冻结规则及首次迁移条件调整，详见 [PL21](#pl21-allocation)。日计划查询与首次发布见 [PL66](#pl66-today-publication)。预算及名单见 [PL69～72](#allocation-checks-112)，按日查原计划见 [PL73～75](#history-plan-checks-112)。普通迁移中断后的目标与语块分支见 [PL07、PL19](#pl07-19-50)和 [PL21 跨日对照](#pl21-migration-need)。强化见[日项与考察联验](#drill-checks-planning-112)。目标进展见[目标覆盖与排序](#goal-scenarios-112)。

| 编号与对应场景 | 给定与操作 | 规划期望 |
| --- | --- | --- |
| PL01 · J01/Q18 | 取消草稿、模板与自定义创建、同 Key 重放、第二意图、首次卡生成失败及成功 | 仅一活动专题；创建后固定，原 ID 重用，失败待开始；首练实际起算、场次及已用单位仍零。 |
| PL02 · Q12 / OPEN-039、OPEN-069、TR70～71 | 无语块、全勤、20 分钟、四目标同优先级，常规证据充分且目标可判。另测 P、S 同级，P 日常待核实或充分未达成 | 默认第 1～4 天补齐基线，每个目标有合格日常才可首次迁移。P 日常待核实时选 S，充分未达成时选 P 首次迁移。见[对照](#goal-scenarios-112)。 |
| PL03 · 10/15/20 分钟 | 首次首页时有一场合法基线和四条当前待首次强化，分别给 10/15/20 | 10、14、18 分钟分别选 0/1/2 个新组，实际分配余 0/1/2；当日对话后新收藏不增加任务。 |
| PL04 · J03/T01 | A/B 同日到期入计划，手机先完成 B、电脑继续 A，原 Key 重发 | 原 B 项保持完成，A 仍合法；B 正式一次、实录一次，乙访问甲数据无权限。 |
| PL05 · T02 | 指定已有合法迁移需要，10 分钟与六条到期，选迁移承担 D 等合法原需求，D 有效抵扣 | 当日一项迁移占满，D 日期=实际日+3，其他 5 条仍待办，原未分配或未满足需求后续规划。 |
| PL06 · T02 | 无专题，6 条逾期，个人日预算10 | 第一日最多5 条每条2 分钟，第六条原到期日期保留，后续日优先；不存在无限额个人入口。 |
| PL07 · T04 / TR04、TR25、TR63～68 / OPEN-067、070 | 第 7 天 P 迁移 t7，71 断网，分别给有效实录、首次空场及两次空场。有效场目标可判或待核实，D 独立流畅，C 缺证，B 仅观察 | 已保存只恢复原号，不再接通。只有首次中断确认空场才可按资格重开一次。有效场采用后 D 抵扣至第 10 天，C 保留第 7 天，目标按本场结果判断。见[原项与逐条复验](#pl07-19-50)。 |
| PL08 · T05 | 原口答已收下，回应丢失、分析失败/重试、事务二失败 | 实际投入、消费和作业一次；原到期状态在采用成功后才改变，原记录与评价唯一。 |
| PL09 · J02/T06 | 候选取消、修改后确认、完全重复和相似表达不同 | 只对真正首次新增返回 201 created 并记录实际归属与个人状态，新需求次日。精确重复返回 200 duplicate，原条目及来源原声可查。 |
| PL10 · T06 / TR09、TR81～82 | [四日路径](#initial-drill-continuation)按原组 G 提交 R1～R5。T1 首答 A 错、重答 A 对，T2 首答 B 错，T3 重答 B 对，T4 新题 C 首答对。每笔查任务、原组、题号、Key、首次参考时间及剩余单位 | 四日分配 2、1、1、1。第 3 天累计 4 / 2 / 0，强化中，无档位和首次复习日。第 4 天 R5 达标，累计 5 / 3 / 1，首复第 5 天。五次提交耗 5 单位，折合 10 分钟预留。 |
| PL11 · T07 | 熟练7天档原到期d5，在d7困难，随后d10错误 | 3天档到d10，之后1天档至d11，每次正式一次，不降等级，再强待续。 |
| PL12 · T07 | 1天档困难、60天档流畅、首次到期明确遗忘 | 最小/最大边界；遗忘计正式，首次晋升尝试调取，原计划次日及再强需求，不推迟次日复习。 |
| PL13 · OPEN-031 | 单条恰当替代、已开放参考后最终待核实 | 实际时长和2分钟一次，正式0，等级及日期不变，当日不再单条考，后续新任务/新题。 |
| PL14 · J04 | B 未到期独立变体、C 到期替代、D 到期流畅 | 真实正确次数1/0/1，D 唯一正式到d10，C 原d7需求保留至下一日，B 原d13。C/D 均由迁移承担，无同日临时单条。 |
| PL15 · T08/OPEN-032 | 提示后正确、无机会、替代、名单外/日常、独立错误、同场四次正确、同句同文两处或重复引用同一处 | 提示后实际=1 独立=0；不符合正式条件者不改期，独立错误在合法原分配下正式一次且正确0，四次实际正确计1场最多1正式。按 PL52～55 复核逐次位置、提示先后与固定报告。 |
| PL16 · OPEN-030 | 同场先独立错用后独立正确 | 困难、真实正确1、两处证据，符合原需求时正式一次、档位下退。 |
| PL17 · OPEN-036 / TR75～76 | 当天本专题新增、旧条目、重复收藏、自然运用、待分析保护及相关性失败 | 只从可选的本专题新增中筛相关项。到期先按原日期、同日按收藏顺序，再按收藏顺序补未到期或无首次复习日且未达自然运用的条目。失败空名单，原到期键只分配一次。见 [PL69～70](#allocation-checks-112)。 |
| PL18 · OPEN-037 | 熟练前已有跨日跨情境两场自然证据，后续流畅到熟练 | 当次仅升熟练，下一次独立正确才可利用早期证据升自然；同场重复只增一次独立场次，同日两场不能作为跨日晋级依据。 |
| PL19 · T04、T03 / TR04、TR63、TR66、TR69 / OPEN-067、070 | 普通迁移自然、主动、到时结束，按有效实录、沉默到时和空场核对。有效发言样本分别设目标达成、未达成或待核实，C 缺证、无机会或替代，D 独立流畅 | 有效场可判时原项完成，待核实时保留原需求。D 正式一次，C 保留第 7 天。沉默到时计 480 秒，无语块抵扣。未满足有效实录条件的两类空场均保留原单位，原项结束。均无同日新接通或追加单条。 |
| PL20 · T09 | 自定义任意目标分别有改善、未改善、无迁移及缺证 | 每 Goal ID 按各自基线和最近真实迁移给四类结论，历史目标身份保持。 |
| PL21 · J03～J07 / R01-001、R12-002、OPEN-066、067、069、071 / TR71、TR73～74 | [14 日逐日复算](#pl21-allocation)只用 `default_rules`。检查原任务号、预留、消费、需求、基线和报告。另按[跨日迁移对照](#pl21-migration-need)替换第 7 天结果 | 29 个日项，预留 182 分钟，已用 174 分钟。第 4、5 天各有一项未执行的 D 强化。14 有效日、14 场、8 份强化、9 份单条、1 次抵扣，共 10 次正式复习。P/S/T/F 覆盖依次为 5/3/3/3，各完成一次普通迁移。新增 4 条，熟练 3、自然 1。跨日分支按读取时点与首次满足记录核对第 8 天安排。 |
| PL22 · T05/T09/Q11 | 截止日总结已保存待核实，另测首次技术中断空场及沉默到时、可判未达成、可判却无基线 | 已保存即停止接通。待核实留后续日计划，首次技术中断确认空场才可按资格重开；达成/未达成可结题；无对照标不足。正常结束固定唯一依据，报告失败独立。 |
| PL23 · J07 | 原报告结束，个人新日做C，再启动 T2 后做旧B并尝试旧B入迁移 | C 个人归属并消耗个人预算；B 实际投入可计T2但不计新增/分布、不入T2名单。旧固定报告保持。 |
| PL24 · 两次事务/领取 | 同 recordId 重复采用、错误方法版本、失效作业、事务二失败；同报告重复生成 | 相同事实返回原影响，无双计次、改期或报告；不同身份/版本拒绝，旧工作可恢复、报告仅原 basis。 |
| PL25 · 基线选择 / TR70、TR72 | 首场有效但常规证据不足，后续新日项证据充分；另测首次空场重开与原答待分析 | 缺证不建基线，已保存原项不再接通；首份充分可判的常规评价固定为基线，已采用待核实计覆盖，已保存原答待分析时同目标先暂停，不重复生成任务。 |
| PL26 · Q1/Q2/Q18 | 自定义三目标、2天，已有短期优先及容量不足；预览、确认后尝试改定义 | 允许预览提示仅部分覆盖，确认后待开始也固定，Goal ID 唯一；结束重建相同文字是新目标，旧基线不可用。 |
| PL27 · Q3/Q8/Q8-A | 无专题无需求，GET 返回未发布、POST 返回空态，之后当天新建；另一用户已发布个人计划后新建 | 第一种返回首页可首次形成唯一今日计划；第二种保留原计划，T2 次日参与。各设备/入口读取同一 planId。 |
| PL28 · Q5/Q7/Q5-A | 待开始 T1 20分钟计划，个人任务 A 在首练准备前、B 在后完成；关闭后仍有合法 C 分配 | A/C 实际归个人，B 归该专题；全部共享20预算，不重复分配，归属按真实提交时确定。 |
| PL29 · Q3/Q4/Q14/Q15 | 当天冻结迁移 A/B（到期），C 单条、D 首次两题，共16分钟；A/B 未抵扣或部分抵扣，D 达标或额度耗尽 | 单条与迁移不重复原需求分配；原安排/余量4保持，未满足需求后续日重新规划，续原组使用新日任务。 |
| PL30 · OPEN-041/DEC-012 | 前日 A 仍待分析，今日 B/C 可练；另测读取 A 仍有效后旧分析先于发布完成 | 受影响 A 在 POST 首次读取规划输入时暂不分配，其他可做；后一种普通学习需求变化允许原合规草案发布，A 当前资格失效，新增需求次日。已有计划即使全失效仍唯一。跨日迁移见 [PL66](#pl66-today-publication)。 |
| PL31 · Q16/Q17 | 草案含重复review、超预算、未知版本或模型相关性失败；规则v1已发布后升级v2 | 违规草案整份拒绝；模型失败选择空名单再校验；原计划保存实际采用v1及依据，下一日才取适用v2。 |
| PL32 · OPEN-039、OPEN-069 / Q10～12、TR70～74 | 按充分性、结果、合格日常、首次满足日期和原需求测试迁移阈值。高优先级迁移与低优先级缺基线竞争，另测同类比较和一日专题 | 缺基线先排基线。未满足原键优先续评。首次迁移须有基线后合格日常。再次迁移须有满足后合格日常且至少隔两天。总结优先，保留多重目标比较。见[比较对照](#goal-scenarios-112)。 |
| PL33 · DEC-012 | 锁外生成时本人预算20改15、或原活动专题 T1 关闭建 T2、业务日切换；另测普通需求变化与重复发布 | 预算、业务日或活动专题硬条件失效拒绝旧草案，释放锁刷新；普通学习变化可滞后，已有正式计划返回原值，所有日项一次提交。 |
| PL34 · Q18/C01/C02 | T1 待开始且已发布任务，首练材料生成中关闭后重建；再测首次准备先成功后关闭 | 前者仅关闭历史无报告，旧任务失去资格，T2 次日；后者已实际起算、进行中关闭有阶段报告（可零投入）。 |
| PL35 · Q19/C03/R08-001 | 原通话中、停止后冻结失败、终止事实已冻结三次尝试关闭。另测只有准备卡、其他账号访问原记录、共同提交 `saved` 或 `empty` 后再次确认 | 原场未收束均返回 409 与本人原记录号。原查询依次显示 `in_call`、`sealing`、`sealing`。准备卡不阻止，越权返回 404。仅收束后再确认才可关闭，原终态、依据及报告工作一次生效。 |
| PL36 · Q19/C04 | T1 已保存60秒/20秒两答，一答待分析；关闭与分析分别先提交，后续补齐转写，另有结束后原个人任务与收藏 | 固定投入80秒，先采用的可列评价；晚到评价、旧个人需求合法采用，不更新旧阶段报告，结束后新增归届时实际状态。 |
| PL37 · Q11/Q19/C05 | 可判定总结与主动关闭先后两种顺序；结束/报告写入失败、重试及报告 worker 旧领取再回 | 只一次真实终态与唯一 ReportBasis，正常先完成含该评价，关闭先则阶段依据保持；失败整体回退，原作答可恢复，旧领取不能覆盖报告。 |
| PL38 · DEC-012 / OPEN-046、TR82 | 首题准备未交，刷新原日项，另测跨日换端用新日项接续原题、提交回滚及途中关闭 | `pending_initial` 保持至首次有效收下，才转 `drilling` 且消费一次。跨日无已交答卷且余量足够仍分配两次，沿原周期、组和题。分析失败不退回待强化。实际归属取提交时状态。 |
| PL39 · Q3/Q20 | 正式计划只剩原专题任务，在关闭后全部失去资格，新专题创建、同日重复进首页；另测有合法独立个人项 | 已有 planId、分配及历史继续保留、不发布第二份计划。独立合法个人项可继续，原迁移待复习需求后续重新分配。 |
| PL40 · OPEN-050 | 本人已有 A，分别使用同 requestKey、不同 requestKey 确认 A，模拟重复回应丢失。修改释义或合法来源、表达仍为 A，之后在新专题再次确认 | 每次均返回200 duplicate 及相同 chunkId，保留原内容、来源、首次新增归属、周期、状态、排期与更新时间。取消及重复确认不增加收藏数或今日任务。 |
| PL41 · OPEN-050 | 新表达 B 确认写入失败后重试成功，201 响应丢失。同 requestKey 或新 requestKey 重放 B，再复用该 requestKey 提交已有 A 或未收藏的 C。另测首尾空白、大小写、句内空白及另一账号的同表达 | 失败无新增，首次成功201 created。重放 B 或命中 A 均200 duplicate，C 尚不存在则201 created。首尾空白等价，大小写或句内空白差异允许独立收藏，另一账号独立收藏且来源须核权。每个本人精确表达仅一个条目。 |
| PL42 · OPEN-047/048 | 接通事务内采样到授权/事务提交时跨午夜，模拟训练写入后规划失败；成功后回读同 recordId，另测首次空场重开 | ConnectedFact、原授权、规划索引同接通时间/日期及真实归属，提交失败均回退且单位未消耗；已提交重复读取，合法空场重开不二次消费。 |
| PL43 · OPEN-047/048、R08-001 | 原场 t300 断线，实录至 t298。冻结后训练写入成功、规划写入失败，WSS 退出，app 保持运行。重试于 t310 提交，丢弃应答及通知。另测启动无冻结值、卷不可读及空场 | 回滚仍 `connected`，时长和分析工作均空。原场自动收束，固定 300 秒、缺口 2 秒、一次单位、唯一作业。重读 `saved` 或 `adopted` 返回原效果。仅启动无冻结且可信媒体至 t298 时取 298 秒。卷不可读保持待收束，确认无实录才 `empty`。 |
| PL44 · OPEN-049 | 占满共享容量造成首页相关性等待至5秒未获准入；普通创建建议失败；worker 领取报告但尚无许可，释放原领取后再领；旧领取迟到 | 空名单继续日计划完整校验，创建仍可手工编辑；原报告依据、工作身份及截止不变，无发送无外呼费用、无额外恢复次数。容量延后由本地计时触发重领，分析作业仍可领取。旧领取不能覆盖现行报告，后续取得许可正常完成。 |
| PL45 · 第6阶段口答采时 | 业务午夜前采样 submittedAt，授权与写入跨日，模拟错误日期、提交失败、成功回应丢失与午夜后新执行旧日项 | 当前任务授权和收下事实同一实际训练日，首次参考开放及归属沿原采样，错误日期拒绝，失败不消费，原已收下的重放不改变日期、时长及单位。 |
| PL46 · 第6阶段报告空场取数 | 独立样本中 d7 P 迁移可比且有进步，d8 P 合格日常，d9 P 再次迁移确认空场，随后主动关闭。另一个目标只有基线 | 最近实际迁移取 d9 空场原号，评价及 Outcome 空，结论证据不足。d7 历史及进展锚点保持。d9 空场无有效投入，其他未迁移目标尚未评估。 |
| PL47 · R08-001 / TR46～48 | d7 原迁移接通，收束回滚。跨日 d8 分别无计划、已有独立个人项。先重登查首页与原日项，再让 app 在无会话时恢复。另测原场为截止总结 | d8 首页仍列 d7 原号，原项 `active` 且不可新开。受影响目标与语块受保护，独立项不受影响。总结保护该专题新对话。恢复后原场归 d7，旧项不再授权新场，d8 既有安排保留。 |
| PL48 · OPEN-063 / R08-001 / Q19 / OPEN-066、067、070、071 | 甲完成默认 PL21 前六天，第 7 天首次迁移断线，恢复提交前尝试关闭。提交后分别先关闭、先采用。原场 300 秒，D 独立流畅、C 缺证。重放收束、采用及关闭，另测空场以及 71 首次空场后 73 待分析、已采用或再次空场 | 未收束时返回 409，无报告。收下原场后两种顺序均在前置投入上增加 300 秒、1 场。报告正式复习分别为 5、6 次。两类空场的该场增量均为零。见 [PL48 前置与截止复验](#pl48-report-cutoff)及[重开对照](#pl48-two-scenes)。 |
| PL49 · R07-001 / TR49 | 独立合成组单槽、临时容量等待超时、双槽一次打断后继续，另在已消费单位的空场重开准备时令容量不足 | 前两种保持 `prepared`、`usedUnits=0`。重开准备失败保持原 `1`。双槽接通只消费一次，旧轮迟到不改变新轮、期限或任务状态。 |
| PL50 · R07-001 / TR50、TR04、TR66 / OPEN-067 | 甲乙并行，甲连续打断耗尽本场余量。分别令新轮先获许可、请求先到期、整场先到或同时到期。注入收束回滚，另测有发言、确认未开口及沉默到时 | 乙独立继续。甲获许可沿原场。请求先到期为 `interrupted`，回滚按 PL43 恢复。有效场保存即停止接通，首次空场按原资格重开。整场先到或同时到期为 `time_limit`，按 PL19 处理。单位保持 1。见[截止对照](#pl07-19-50)。 |
| PL51 · OPEN-062、067、070 / R08-001、002 / DEC-012 | 暂停原接通提交，让两次普通短读均见 `prepared`。退出原连接，分别放行提交或回滚。再测锁超时、缺失关联、错误身份及启动核对。已确认接通后在两次收束查询之间提交 | 锁后双 `prepared` 且无本次接通事实才确认未接通。已接通沿原身份处理。跨收束提交重查两方，只返回共同终态。失败保留登记并退避。两类空场按同一结果回读。见 [PL51 分支复验](#pl51-connect-check)。 |
| PL52 · R06-001 / TR51、TR52 | B 首次到期，记录 51 同一句两处同文，词级或仅句级时间。另测同一位置重复、长短重叠已归并及跨两次的宽引用 | 两处有效时一条活动、两次正确、一场独立、两处自然证据，正式 1 次。重复同一处只计 1，宽引用不另计。位置、原话和回听粒度在历史、任务效果及报告一致。 |
| PL53 · R06-001 / TR53 | 两次正确之间实际播放示范，分别给定可信词级先后、整句时间、边界重叠。另测完整示范在前和未播尾部 | 先后明确时两次正确、独立一场，仅前一次可作自然证据，符合原资格时抵扣一次。先后均未知时两次正确、独立未知、待核实，不改期。误差只影响对应位置。完整先行示范后复用不抵扣，未播内容不作为示范。 |
| PL54 · R06-001 / OPEN-037 | 已熟练的 B 首场两处自然证据，另给同日不同情境、异日相同情境及异日不同情境的第二场。再测早期两场与达到熟练的当次 | 首场不升级。前两种第二场仍熟练，第三种第二场采用时升自然运用。早期证据保留，达到熟练当次最多升一级，后续独立正确才可再升。 |
| PL55 · R06-001 / TR54、J06 | 复核第 7 天一次和第 14 天四个不同回合的 B，另用同文样例核对 JSONB、原报告重试、回听及关闭后迟到采用。尝试替换键、位置、语块、账号 | J06 为 5 次、2 场、0 抵扣、5 处自然证据，B 升自然运用，3 次单条另计。逐次键准确回读，跨范围拒绝。迟到结果只更新历史与个人状态。 |
| PL56 · R06-001 / 事务二 | 注入重复、残留重叠、错位引用、错场、计数不符及缺失位置。另测合法局部缺证、重复采用、旧活动及旧报告 | 异常整体回退，原答仍可恢复。局部缺证保留其他合法事实，重复采用只读原效果。旧记录按原粒度读，原统计不重算。 |
| PL57 · T06 / TR55、TR81 | 第 1 天 T1 分别首答 A、B 均错误且有答。第 2 天 T2 在原组换新题 C，参考前正确 | 两题参考已开放，累计 2 / 2 / 0，没有参考后用对。第 2 天只分配 1 单位，累计 3 / 3 / 1，首次复习为第 3 天。 |
| PL58 · T06 / TR56、TR82 | 复用 PL10 至第 3 天。第 4 天 T4 再重答 B 用对，尝试同日新交 C。第 5 天 T5 换题 C，参考前用对 | 第 4 天累计 5 / 2 / 0，B 有三份答卷，参考仍沿 R3 开放时点。当日再交被拒。第 5 天 R6 达标，累计 6 / 3 / 1，首次复习为第 6 天。 |
| PL59 · Q14/Q15 / TR27、TR82 | T1 收下 R2 后分别尝试再答 A、换 B、跨日用旧任务提交、重放原 Key 原载荷及换任务或录音复用原 Key。另测事务一失败与 R2 分析失败后跨日恢复 | 新答无资格返回 409 TASK_UNAVAILABLE。原 Key 同载荷回读，变更载荷返回 409 REQUEST_KEY_CONFLICT。回滚不开放新参考。分析恢复沿原记录及单位，未采用期间不为该组分配新项，原答与历史保留。 |
| PL60 · Q3/Q15 / TR81～82 | 分别给无组、已排未练、准备未交、已交未核实有答、已有可核实回答、待采用及已达标组。测试余 1、2、3、4、6 分钟及 R5 迟到采用 | 无答卷不足 4 分钟不分配，足够时分配 2。已交且均已采用、未达标的组余 2 分钟起分配 1，1 / 0 / 0 余 6 分钟也只给 1。待采用及已达标不分配。R5 按原答日次日到期，原日项不追加。 |
| PL61 · R08-001、002 / OPEN-070 / Q11、REQ-126、TR67、U29 | 第 13 天目标 S 普通场断线，终止事实已冻结，收束回滚。第 14 天按规则分配另一目标 P 的总结。分别从首页进入、以已准备卡直接接通、让收束与最终授权交替先提交。另测已保存待分析、两类空场、跨日、查询失败及独立个人任务 | 原场仍 `active` 时 P 总结暂缓，保留 10 分钟预留、零消费。原场 `saved` 或 `empty` 后同日按原项授权，跨日拒绝旧项。已保存待分析时，若两场各 300 秒且无其他投入，正常结题报告为两天、两场、600 秒。两类空场均只计总结一天、一场、300 秒。核验失败拒绝接通。个人任务沿各自资格。 |
| PL62 · OPEN-064 / TR60、T05 | 第 7 天单条复习已交，手机退出，次日电脑无新计划、无原提交 Key，从笔记本查失败口答 | 详情定位原记录及作业，按原号回听和重试。沿原日项、日期、组题和单位采用，首次流畅至第 10 天。见[原答恢复复验](#pl62-answer-recovery)。 |
| PL63 · OPEN-064 / TR61、T01 | 复用 PL62，经历史打开原答。检查等待、失败、采用期间交错读取、重复重试、回听失败和换账号 | 以原记录当前状态判定操作。采用后恢复引用消失，语块活动仅新增一次。失效会话与他人分别返回 401 和 404。 |
| PL64 · OPEN-064 / TR62、PL30、PL59 | 同一强化题先采用首答，参考后重答分析失败。另测再强、已有其他计划项、关闭后原答、未交题、缺证已采用、迁移待分析及其他语块 | 仅原失败口答有语块详情恢复入口。原组、题、实际归属、参考状态和已有计划保持。新练习须按当前计划授权，原报告依据保持固定。 |
| PL65 · OPEN-066、067、070、071 / TR65、TR67、U21～23、U29、T01、T05 | 甲第 8 天换端从 P09 查第 7 天 71 失败，或 71 首次空场后重开 73 失败。分别测无新计划、已有 S 计划、原专题关闭、读取交错和权限 | 有效场按原号进 P06，回听及重试同一场。空场经原任务逐号查看。一次采用、原单位及日期保持，逐条效果分别回读。见[跨日迁移恢复验收](#pl65-transfer-recovery)。 |
| PL66 · OPEN-066、067、071 / U24、U27、PL21、PL27、PL30、PL33、DEC-012 | 停在首页 GET、POST 读取规划输入和最终发布前后，分别采用有效的 71 或空场重开后的 73。另测旧会话、两端竞争、硬条件失效和响应未知 | GET 只读，首次发布经核验。按实际输入及硬条件复核，保留首份正式计划及其依据。见[查询与发布对照](#pl66-today-publication)。 |
| PL67 · REQ-104/105、TR80 | 单条、普通迁移、总结及仅观察项分别与同条强化并存。测可开始、准备、执行、待收束、空场重开、待分析、失败、已采用和关闭。换端用首页、提醒、笔记本及已知原题号访问 | 保护期间同条强化只显示等待，拒绝新执行及强化题面、参考和朗读。考察已采用或失效且无待采用原答后复查原资格。独立任务可先做。 |
| PL68 · T07、TR83/84 | 单条或迁移正式错误、遗忘，另测困难、替代、缺证、提示复用、仅观察错误及首次强化答错。第 8 天同条考察与重新强化并存 | 仅正式错误和明确想不起触发。后续日项分配一次，同周期沿用原组。考察先采用，原题参考后答对不达标，新题参考前答对达标。保留正式复习更新后的日期和次数。 |

<a id="drill-checks-planning-112"></a>

#### PL10、PL38、PL57～60、PL67～68 · 强化分配与执行

**联验口径。** 每例先查已发布的 `planId`、原需求键、`taskId`、`allocatedUnits` 和 `usedUnits`，再查原组、题、参考首次开放时间及作业。跨日保留原周期，原日项只读。采用前后分别核对真实进度、原任务状态和个人排期。下表累计数依次为已交答卷、不同有答情境、参考前用对情境。

| 规划场景 | 关联训练场景 | 操作和预期 |
| --- | --- | --- |
| PL10、PL57、PL58 | [TR09](training.md#drill-submission-paths)、TR55/56 | 原组 G 四天 2、1、1、1。第 3 天 4 / 2 / 0，R5 第 4 天首次达标，首次复习第 5 天。两题首答均错后次日 C 首答正确，累计 3 / 3 / 1。第 4 天仍重答 B 时当天不可再交，次日 R6 才达标，累计 6 / 3 / 1。 |
| PL38、PL59 | TR26/27/44、[TR82](training.md#drill-cases-112) | 第 1 天 T1 只准备 A，保留 G 和题号。次日余 4 分钟，T2 仍分配 2 单位。首次收下后 T1 保留零消费，T2 已用 1。首答未达标且已采用才可用原第二次。分别注入回滚、响应丢失、原键重发、换录音及分析失败。沿原号恢复不重复计次，第三次真实提交被拒。 |
| PL60（无已交答卷） | TR81/82 | 无组、前日已排未练、已准备首题未交分别测试余 2、3、4、6 分钟。分配依次为 0、0、2、2。已准备的题沿原题，参考仍隐藏。旧日项不接续额度。 |
| PL60（有已交答卷） | TR81/82 | 一份已采用但无法核实有答时为 1 / 0 / 0。余 1、2、4、6 分钟分别分配 0、1、1、1。次日重答 A 用对为 2 / 1 / 0，当天已用尽。再获分配后新题 B 参考前用对为 3 / 2 / 1。另测已有一或两题有答未达标，余 6 分钟也各分配一次。 |
| PL60（原答未采用） | TR81/82、TR62 | 按排队、处理中、失败及已达标分支核对，无新分配。将 R5 延至第 5 天，POST 首次读取时仍待采用，另有独立日项。无论采用先于或晚于发布，原合规草案均可发布，第 5 天首次到期，既有草案不追加。若读取前已采用，按到期资格和预算参与当日分配。 |
| PL67（独立任务及同条保护） | TR80 | 对同条单条、普通迁移、总结及仅观察项分别复核。本人可先练另一条或先做个人任务再准备基线。保护期间首页跳过同条强化，提醒和笔记本均提示等待。直接查组、题或朗读参考也被拒，仍可按原号回听。考察已采用或失效且无待采用原答时复核原项。 |
| PL68（重新强化） | TR83/84 | 第 7 天 C 正式错误或明确想不起。次日 20 分钟预算，已安排 C 单条和重新强化时共预留 4 分钟。若由迁移承担到期需求则共预留 12 分钟，无独立 C 单条。原考察先采用，重新强化仅用 1 单位。第 8 天单条流畅或再次用错，保留第 11 天或第 9 天复习日。 |

**分配竞争。** 同一天有 A、B、C 三个首次强化需求。A 最早收藏，已准备但未交；B 仅有一份已采用的答卷，未能核实有答；C 稍后收藏，尚未准备。初强分配前余 4 分钟时只给 B 一次，余 2 分钟不足以再排 A 或 C。余 6 分钟时给 B 一次、A 两次。若已有草案把 B 分配两次或把 A 分配一次，即使未超总预算，校验也应整份拒绝。

**原项接续。** 已排 C 单条和重新强化时，先提交 C 单条。单条收下后待分析时，重新强化仍保留 1 个未用单位。错误或遗忘采用后继续原周期，流畅、替代或待核实采用后也复查原强化。原题参考后重答正确仍未达标，下一次有分配时换新题参考前用对才结束。若 C 当天才首次触发重新强化，日项和预算均不追加。

<a id="pl07-19-50"></a>

#### PL07、PL19、PL50 · 实录、重开与逐条抵扣（OPEN-067）

**共同前提。** 取 [PL21](#pl21-allocation) 默认策略前六天的实际记录。第 7 天 t7 预留 10 分钟，P 首次迁移按充分基线确定原需求键，完整名单依次为 C、D、B。C 为 3 天档，D 首次到期，均承担第 7 天原到期需求。B 第 13 天到期，仅观察。首场原号 71，合法重开场 73。每组独立恢复前置事实。对照 [TR04、TR25、TR63～65](training.md#实施验收样例)、[TR66～69](training.md#transfer-supplement-cases)及 [TR75～79](training.md#roster-cases-112)。

**PL07 · 技术中断。** 有效场取 360 秒。以已核实的学习者发言为依据，给定 B 变体成立、D 独立流畅、C 缺证。分别给出达成、未达成或待核实的目标结果。空场样本设为断网时已核实无发言，或核验完成后仍无法确认发言。

两类空场分别输入，只用收束后原号、结束原因和原项资格判断重开。第 7 天的 71 使用 `interrupted`，可重开一次。若原场改为 `natural`、`user_end` 或 `time_limit`，仍为空场时原项结束。若 73 再次为空，原单位保持 1，两个原号均可查。

| 原场事实及操作 | 原项及执行入口 | 投入与采用结果 |
| --- | --- | --- |
| 71 尚未接通，或结果待核对 | 确认未接通后按原项重试。未决时只查原登记 | 确认未接通为零消费，未决时先核对原接通事实 |
| 71 已接通，媒体待核验或收束回滚 | 保持 `connected`，仅恢复原号。暂缓关闭及同专题总结接通 | 已用 1 单位，未核实前无有效投入、分析或抵扣 |
| 71 有效，已保存待分析或失败 | `awaiting_analysis` 或 `analysis_failed`。只查原场、回听或重试。拒绝 73 准备和接通 | 计一场、360 秒、唯一作业。未采用时无评价、活动或抵扣 |
| 71 有效，采用可判结果 | 原项 `done`，P 完成一次，锚点为 71。拒绝同日补 C | D 抵扣一次至第 10 天，C 保留第 7 天，B 保留第 13 天 |
| 71 有效，目标待核实 | 原项 `exhausted`。原目标键保留，拒绝只补目标或 C | 同样逐条采用，D 仍结算一次。P 计覆盖，完成次数为 0 |
| 71 首次技术中断确认空场 | 仍合法时显示 `reopen`，可重开一次。未重开时只留 71 的结束事实 | 已用 1 单位，无有效投入、作业、评价或抵扣，P、C、D 需求均保留 |
| 71 为空场，73 重开并保存 | 沿 t7、原目标、基线、方法版本和完整名单。新号 73 单独计时，拒绝第三次接通 | 单位仍为 1。仅 73 计一场、360 秒和一份作业。按 73 的证据核对目标及逐条结果 |
| 71 与 73 均确认空场 | 原项 `exhausted`，两次均保留原结束事实。拒绝第三次接通 | 已用 1 单位，无有效投入或抵扣。最近实际迁移为 73，P、C、D 均未满足 |

**身份与幂等。** 71 空场后，新准备沿原项填写 `reopenOfRecordId=71`。原卡同键回读，换新 Key 仍须核对资格。分别改动本人、原日项、目标、基线、方法版本、首场原号及名单顺序，删除 D、只留 C 或加入 E，均拒绝不符的准备或接通。准备失败、未接通或明确回滚仍可按当前资格再试。并发准备两张卡时只允许一次新接通。关闭先提交、业务日切换或原资格失效时拒绝旧卡。重开接通结果未知时先按 [PL51](#pl51-connect-check)核对原号。

**逐条交付。** 有效场完整交付 C、D、B。核对 `observedChunkIds`、`observationChunkIds`、`AttemptScope.eligibility` 与 `observations[].chunkId` 同序，只有 C、D 有原到期键。73 必须使用本场原话、机会与提示事实，不能借用 71 或其他场次。注入跨场引用、漏行、错序、重复、结束原因不符、身份不符或错误计数，事务二整体回退。局部缺证仍保留其他合格事实。重放同一评价不重复写活动、计次或改期。另测 C、D 均独立流畅，正式复习增加两次，C 至第 14 天、D 至第 10 天，仍只有一场有效实录。

**PL19 · 非技术中断。** 普通迁移分别自然结束、主动结束或到时。有效发言样本交叉使用三种目标结果及 C 的缺证、无机会、恰当替代。另用 TR04 仅含 C、D 的独立样本。每组核对原结束原因、真实目标判断、正式结算和后续需求。

| 条件 | 规划结果 |
| --- | --- |
| 有效发言，目标可判 | 原项 `done`，P 只完成一次。D 抵扣至第 10 天，C 保留第 7 天。 |
| 有效发言，目标待核实 | 原项 `exhausted`，原目标键保留。D 仍独立结算，C 保留第 7 天。 |
| 未开口，完整提问且正常收音持续至整场 480 秒到时 | 计一场、480 秒、唯一作业。T03 必需信息未给出时为 `unachieved`，判据不足时为 `unverified`。名单各条均无可核实用出，不抵扣。 |
| 确认无发言或核验后仍无法确认发言，未满足沉默到时条件 | 自然、主动或到时结束均为空场。原项结束，保留已用单位，无有效投入和分析。 |

以上各组均拒绝同日新接通或追加同条单条。另测有发言无转写、澄清请求及部分回答，保留有效实录，评价只按可核实证据判断。基线、日常和总结共用同一实录判据。基线不足不建基线，普通日常漏练不补账，总结可判时按结题条件处理，待核实留后续计划。

**PL50 · 接话截止。** 按 TR50 让甲乙并行。甲需要接话，设请求截止为第 12、481、480 秒。第 12 秒截止时另测第 11 秒获许可、到第 13 秒才有空槽。各组无更早终止事实。乙按自身许可继续。

- 第 11 秒获许可时甲沿原场继续，原计时零点及单位保持。第 12 秒请求截止仍无许可时按 `interrupted` 结束。若已有可核实发言，恢复后只计原场 12 秒，拒绝新场。若训练核验后交付任一类空场，则原项空场，在合法条件下可重开。重开 120 秒后保存时，只计 120 秒和一个单位。
- 第 481 秒或第 480 秒为请求截止时，整场先到或同时到期，按 `time_limit` 处理。核对 PL19 的有效发言、沉默到时和空场。分别注入收束回滚、原连接退出、响应丢失及重复采用，核对原号、原历时、唯一工作和逐条效果。只在存在合格 D 证据时正式抵扣一次。

**跨日接续。** 第 8 天 t7 只供回查及原答恢复。若有效场已采用，P 可判时原目标需求已满足，C 保留第 7 天原到期键。P 待核实时沿原目标键续评，D 已抵扣不再分配。若未重开空场或两次空场，P、C、D 均保留。未采用时保护本场完整名单和 P。新日项按 [PL21 跨日对照](#pl21-migration-need)分配。C 若在第 8 天单条独立流畅并正式结算，则下次为第 15 天。

<a id="pl62-answer-recovery"></a>

#### PL62～64 · 笔记本与历史的原答恢复

**PL62 前置。** 甲仅有一个个人语块 23，无活动专题。第 6 天两题首次强化达标，次日首次到期。第 7 天通过原任务 70 完成单条复习，组 60、题 61、原记录 77，录音 20 秒，原答独立流畅。事务一已提交，首次转写或评价时分别注入分析超时。第 8 天无其他可练项。手机退出，电脑以甲的新会话直接打开笔记本，不携带原提交 Key。

| 操作 | 核对 |
| --- | --- |
| 直接查语块详情及语块历史 | `GET /planning/chunks/23` 返回 `answerRecovery={"recordId":"77","jobState":"failed"}`，原日期第 7 天，`canReview=false`、`canDrill=false`。既有强化活动保留，`recent` 和语块历史均无记录 77。当天没有新计划。 |
| 查首页后再从 P07、P09 打开 | 首页 GET 返回 `unpublished`，自动 POST 返回 `waiting_analysis`，无新日项。P09 的全部及个人历史均能查到原记录 77、任务 70、真实日期和作业。两处沿原号读取同一答卷、原题及已开放参考，按原发言回听。 |
| 重试分析，模拟响应丢失、重复点击及重复采用 | 作业只在失败时重新入队，原录音、提交、单位和实际投入保持。成功后 `answerRecovery=null`，语块历史新增记录 77 一条，正式复习一次，从第 7 天加 3 天至第 10 天。无新日项或录音。 |
| PL63 同一提交分别停在排队、领取、失败及采用 | 排队或领取时原答可查，只显示等待。失败时可重试，已采用时回读原结果。旧详情仍指向失败状态但原答已采用时，重读原号并刷新详情，迟到重试返回 200 原结果。 |
| PL63 读取交错、错误及权限 | 在规划取原尝试后、训练读取前提交采用。重新组装详情，原答只在已采用历史出现一次。另测记录缺失、错组题、两份候选及不可读，返回 503。撤销会话返回 401，乙访问甲的语块、原记录、原声及重试均返回 404。 |
| PL64 强化重答与旧专题 | 独立样本按 PL59 同组同题两份答卷，首答 76 已采用且有答但错误，参考后重答 77 分析失败。仅 77 可重试，保留原参考开放时点，重试后仍为两次提交、一个已答情境、零次参考前用对。另测再强、旧专题关闭后按原归属回查以及其他个人任务已发布。原分配及固定报告保持。 |
| PL64 范围及负例 | 未交题、已采用的待核实结果、其他语块原答及迁移观察无本语块口答恢复引用。另测本人重复收藏返回原条目及当前恢复引用，迁移隐藏名单仍不可见。 |

<a id="pl65-transfer-recovery"></a>

#### PL65 · P09 定位失败迁移及原场重试

沿 [PL07](#pl07-19-50) 与 [PL21](#pl21-migration-need) 的第 7 天事实，按 `default_rules` 执行。以原计划、P 的基线记录和 t7 的目标需求键核对两组独立原场。甲的原任务 t7 已消费 1 个单位。手机退出，电脑以甲的新会话进入 P09，无原提交 Key。样本一为 71 收下 360 秒后分析失败。样本二为 71 技术中断确认空场，73 同日沿完整名单重开，收下 300 秒后分析失败。分别设定转写、评价或采用失败。每组对照第 8 天尚无新计划及已发布只含 S 的计划，另查原专题关闭后恢复。

| 操作 | 预期 |
| --- | --- |
| 查询全部及原专题记录，按第 7 天过滤，每页 1 条 | 样本一定位 71，样本二定位 73，均为 `saved/failed`。每例只有一条有效实录，时长分别为 360 秒和 300 秒。样本二的 71 只在原任务保留空场历史。纯个人范围和第 8 天均无这些记录。实际训练日和原号不随重试改变。 |
| P09 打开失败场次并回听 | P06 读取同一原号的记录与效果。失败行显示已保存、作业失败、无评价和逐条效果。回听只取本场可用发言，错配另一场发言时拒绝。原声暂不可读时可另行重试播放。 |
| 重试后丢失响应，按原号重查并重复点击 | 原失败作业只重新入队一次。排队或处理中重试返回 202，已采用回读 200。转写、评价及采用均沿原记录。回滚后原实录可查，未生效的逐条结果不可见。提交重试后退出并重登，按同一原号查当前状态。 |
| 采用后回查有效场 | 样本一采用 71，样本二采用 73。按各自完整名单核对活动，D 正式一次至第 10 天，C 缺证保留第 7 天，B 保留第 13 天。可判目标只计完成一次，锚点分别为 71 或 73。目标待核实时保留原需求。71 为空场时无评价和逐条结果。 |
| 读取期间完成采用，或旧历史行仍显示失败 | 历史页按原游标重读一次。P06 按原号重读记录与效果，已采用时显示原评价。关联缺失或重读仍不一致返回 503。重复采用不新增活动，原列表每场一行。 |
| 改用旧会话、乙、错误防伪值或不符来源，另查空场 | 旧会话 401，乙访问甲指定资源 404，自有历史只列本人记录。写入来源或防伪不符 403，会话存储异常 503。旧响应不得回填新账号。空场无作业，重试 409。 |
| 核对原任务、实录及当前计划 | 样本一只计 71，1 场、360 秒、1 个单位。样本二只计 73，1 场、300 秒、1 个单位。71 的空场仅保留接通及结束事实，重开沿用原单位。按 [PL48](#pl48-two-scenes)加上前六天的 2,060 秒，报告总量分别为 2,420 秒和 2,360 秒。无新计划时仍无计划，已有 S 计划保持原分配。旧项不能跨日新开场。原专题关闭后的迟到采用更新历史及个人状态，固定报告保持。 |

**PL65 · 换端回查空场。** 按 [TR67](training.md#checks) 和 [U29](user.md#checks)分别给定两类空场。甲在第 8 天经 P09 历史计划选第 7 天，查原任务 t7 的 `recordIds`。无新计划、已有新计划及原专题已关闭均可按原号回查。

| 实际接通 | 原任务及训练记录 | P09 训练历史 |
| --- | --- | --- |
| 只有 71，或 73 仅准备 | 只列 71，已用 1 单位。按原号显示 `interrupted` 及对应说明。跨日禁止重开 | 无本项实录 |
| 71、73 均为空场 | 列 71、73。按各自原号读取说明，仍为 1 单位，无第三次接通 | 无本项实录 |
| 71 为空场，73 已保存 300 秒 | 列 71、73。71 只查结束原因和空场说明，73 可回听并按作业状态重试 | 仅 73 一场、300 秒 |

空场说明分别为「本场没有学习者发言，未计入训练时长」和「未能确认有效发言，本场未计入训练时长」。检查 `GET /training/records/{recordId}` 与原提交 Key 回读结果一致，换端无需原 Key。空场无回听入口、作业或评价。旧会话、乙、会话存储异常分别返回 401、404、503。

<a id="pl48-report-cutoff"></a>

#### PL48 · 前置记录、原场增量及报告截止

**独立样本。** 以 [PL21](#pl21-allocation) 默认策略执行前六天，得到 17 个日项，预留 94 分钟、已用 86 分钟。每场有效对话 300 秒，每份有效口答 20 秒。第 5 天 P 日常在第 6 天计划发布后采用，第 6 天结束时全部前置评价已采用。第 4、5 天的 D 各预留 4 分钟，均未练，无实录、评价或投入。D 的投入只来自第 6 天新项的两份答卷。

| 实际训练日 | 对话 | 强化口答 | 有效单条 | 当日实录 |
| --- | --- | ---: | ---: | ---: |
| 1 | P 基线，随后收藏 A、B、C、D | 0 | 0 | 300 秒 |
| 2 | S 基线 | A、B 各 2 份 | 0 | 380 秒 |
| 3 | T 基线 | C 2 份 | A、B 各 1 次 | 380 秒 |
| 4 | F 基线 | 0 | C 1 次 | 320 秒 |
| 5 | P 日常 | 0 | 0 | 300 秒 |
| 6 | S 日常 | D 2 份 | A、B 各 1 次 | 380 秒 |
| 合计 | 4 场基线、2 场日常 | 8 份 | 5 次 | 2,060 秒 |

**第 7 天原场。** 原场取 71，任务为 t7。P 已有充分基线及后续合格日常，首次迁移名单依次为 C、D、B。B 未到期，C、D 均到期，D 首次到期。本例沿用 [T04](../../../docs/需求分析/MVP版核心验收场景.md#t04) 的断线条件，C 缺证。给定 B 合理变体、D 独立流畅且有充分原话，未先示范。对目标另给足够的可比前后证据，采用时本场达成、对照有进步。PL21 只提供前六天的记录。

**收束与截止。** 按 [TR46](training.md#checks) 冻结终止时长 300,000 毫秒，可信媒体至 298,000 毫秒，记录尾部缺口 2,000 毫秒。注入共同提交回滚并退出连接。在原场仍为 `active/connected` 时请求关闭，返回 `409 TRAINING_MUST_END` 和原记录号，专题仍进行中，无报告依据或报告工作。app 自动恢复原场。收下后本人重新确认关闭。分别控制关闭与评价采用的**成功提交顺序**，每组独立复现。

| 截止时事实 | 训练日 / 对话场次 / 实录 | 有效记录 / 强化口答 | 有效单条 / 迁移抵扣 / 正式复习 |
| --- | --- | --- | --- |
| 前六天 | 6 / 6 / 2,060 秒 | 19 / 8 | 5 / 0 / 5 |
| 原场收下，关闭先提交 | 7 / 7 / 2,360 秒 | 20 / 8 | 5 / 0 / 5 |
| 原场收下，采用先提交 | 7 / 7 / 2,360 秒 | 20 / 8 | 5 / 1 / 6 |
| 原场确认空场后关闭 | 6 / 6 / 2,060 秒 | 19 / 8 | 5 / 0 / 5 |

**原场增量。** 收下时增加 1 个有效训练日、1 场迁移、1 条有效记录及 300,000 毫秒。两种顺序均保留原单位 1 和唯一原答分析工作。报告对话明细为 4 场基线、2 场日常、1 场迁移。第 7 天的 `ReportDay` 仅含该原记录，正式复习数在关闭先提交时为 0，采用先提交时为 1。空场保留原接通单位，没有有效实录、分析工作或新增有效日期。原场跨至第 8 天才收束时，仍按原接通日归入第 7 天。

**关闭先提交。** 报告固定原场投入及最近迁移记录号 71。原场 `assessmentId`、`outcome` 为空，P 对照为证据不足。无本场逐条活动、抵扣或新评价引用。D 仍为初步理解、1 天档、第 7 天到期。报告等级分布为熟练调取 2 条、尝试调取 1 条、初步理解 1 条。晚到采用后，原专题历史进展以 71 首次满足 P 的迁移需求，本人及原专题真实历史可查 D 一次抵扣，个人状态变为尝试调取、3 天档、第 10 天到期。原报告的统计、等级、日期及证据保持关闭时的值。

**采用先提交。** 报告包含原场 71 的评价、P 的实际对照结论及已核实的逐条事实。原需求完成一次，锚点为 71。B 保留第 13 天，C 缺证保留第 7 天。D 抵扣一次，报告和个人状态均为尝试调取、3 天档、第 10 天到期。报告等级分布为熟练调取 2 条、尝试调取 2 条。两种顺序的阶段报告均标记主动关闭，无总结记录号。重复收束、重放采用、再次关闭和报告重试均核对同一原记录、唯一活动及固定 `ReportBasis`。报告明细按关闭时的固定依据回查，个人历史展示实际采用结果。

**空场与零投入。** 另在第 7 天分别给定确认无发言及核验完成后仍无法确认发言，均不符合沉默到时条件。最近迁移仍指向原空场，P 列证据不足，无原场评价，D、C 仍到期。报告保留前六天，空场不进入 `records` 或 `byDay`。用无历史、无语块的独立账号创建一日专题，首次准备成功起算，直接做总结，接通后确认空场。本人主动关闭生成唯一阶段报告，零有效日、零场、零时长、零正式复习。最近迁移指向该空场，无分析工作。

**独立单目标对照。** 另建 14 天单目标专题，预算 20 分钟。第 1 天充分基线后收藏 C、D，第 2～5 天缺席。第 6 天同目标合格日常及 C、D 各两题首次强化达标，均于第 7 天首次到期。沿同一实录时长，第 7 天前为 2 个有效日、2 场、4 份强化、680 秒、0 次正式复习。原场收下后为 3 个有效日、3 场、980 秒，关闭先提交或采用先提交分别为 0 或 1 次正式复习。空场保留 680 秒及原有记录。

<a id="pl48-two-scenes"></a>

#### PL48 · 空场重开与报告截止（OPEN-067、070）

沿用[前六天实际记录](#pl48-report-cutoff)，第 7 天 P 迁移 t7 的 71 首次技术中断确认空场。73 以新号重开，沿原目标、基线及 C、D、B 完整名单。原项预留 10 分钟、使用 1 单位。分别核对未重开、只准备、重开后仍未收束、再次空场和有效实录。空场无活动、评价或有效时长。两类空场各跑一次，双空场再交叉两种原因。

| 关闭时事实 | 最近实际迁移与实际投入 | 已采用结果及截止依据 |
| --- | --- | --- |
| 71 为空场，未重开或 73 只准备 | 取 71，证据不足。仍为 6 日、6 场、19 份记录、2,060 秒 | 无新抵扣，正式复习仍 5 次 |
| 73 仍未收束 | 关闭返回 `409 TRAINING_MUST_END` 与 73 | 先收束，未写报告工作 |
| 73 也为空场 | 取 73，证据不足。仍为 6 日、6 场、19 份、2,060 秒 | 无新增评价或抵扣，正式复习仍 5 次 |
| 73 已保存 300 秒，关闭先提交 | 取 73，证据不足。7 日、7 场、20 份、2,360 秒 | 正式复习仍 5 次。73 迟到采用只更新个人及历史 |
| 73 已采用，随后关闭 | 取 73 的本场对照依据。7 日、7 场、20 份、2,360 秒 | 给定目标可判、D 独立流畅、C 缺证，正式复习为 6 次，锚点 73 |

**原场增量核对。** 若仅将 73 的有效时长替换为 360 秒，报告总量为 2,420 秒。71 始终只保留结束事实。73 目标待核实时，独立证据充分的 D 仍可抵扣一次，P 原需求未满足。核对关闭与采用先后、报告重试和原记录回查，已固定报告保持截止事实，后续采用不补写。

**报告取证对照。** 两类空场只在训练原号的说明上有差异。固定报告均保留最近实际迁移原号、缺证结论及截止时的有效投入。用 PL46 复查 71 已采用且可判、后续 91 空场的样本，最近实际迁移为 91，进展锚点仍为 71。另用历史同日两次实际迁移的取数样本，让接通顺序与发号顺序不同。按实际接通时点选取，准备顺序、记录号大小及迟到采用均不改变最近场次。

**1.11 历史演算对照。** 以下两行仅供旧脚本与历史报告复读。旧版原场有效后追加补缺场的条件已由 [OPEN-067](#dialogue-eligibility-112)取代。本版原项最多一场有效实录，验收使用上表。

**时长对照。** 1.11 历史数据。

| 原场与补缺场 | 第 7 天实录增量 | 报告总时长 | 第 7 天正式复习 / 报告累计 |
| --- | ---: | ---: | --- |
| 71 为 300 秒，73 为 300 秒 | 600 秒 | 2,660 秒 | 先关闭为 1 次 / 6 次，先采用为 2 次 / 7 次 |
| 71 为 360 秒，73 为 300 秒 | 660 秒 | 2,720 秒 | 先关闭为 1 次 / 6 次，先采用为 2 次 / 7 次 |

**截止状态。** 历史输出沿 [1.11 复验记录](../verification.md#review-111-open066-report-checks)查阅。

<a id="pl51-connect-check"></a>

#### PL51 接通核对与启动恢复

沿用 [TR57～59](training.md#checks) 的原连接、身份及重启样本。每组独立记录原本人、记录号、任务、原采样、两侧状态、单位和分析作业数。额外核对首页、关闭及总结接通的可见结果。

| 注入点 | 预期 |
| --- | --- |
| 首场接通事务暂停，两次普通查询均见 `prepared`，WSS 退出 | 仍保留登记，首页不提供新接通按钮，按原号查询提示重查。重复 `ready`、旧卡、换端均不能发起第二次接通。 |
| 同一前置分别提交或回滚 | 提交后锁内读到 `active/connected`，沿原采样收束。核验完成且属任一类空场时 `empty`，单位 1、有效投入及分析作业均为 0。回滚后锁内双 `prepared`，释放本次登记，单位 0，无新收束。 |
| 改用首次中断空场后的重开卡，分别提交或回滚 | 两种结果单位都为 1。提交后以 73 原零点计时，用完重开机会。回滚时仅释放本次登记，在资格有效时可再次申请。71 只保留空场事实，无实录和抵扣。 |
| 原连接有效、原会话已撤销或核对时已过原截止 | 仅原连接及会话仍合法且未到时才沿原零点继续。失效即接管收束。原截止先到按到时结束，不重置计时。 |
| 锁等待超时、读失败、缺少共享 UoW、关联缺失，或注入身份、接通时点和单位不符 | 释放锁和连接，保留登记，禁止业务写入，退避再查。原采样与首次终止事实不变。 |
| 旧实例退出，分别在枚举前、枚举后或等锁期间提交或回滚 | 逐人锁定完成后由训练新事务扫描。已接通原场全部登记，回滚仅保留准备记录。重复准备卡只列本人一次。无准备记录也扫描，跨日原场一并登记。 |
| 启动枚举、逐人取锁、训练扫描或登记中途失败 | 新接通入口保持关闭。释放资源并重新核对，按原号去重。完整登记后才开放，不等待所有原场收束。 |
| 已确认接通后，两次普通收束回读之间发生提交 | 重读并核对 `saved/saved`、`saved/adopted` 或 `empty/empty`。只回读原结果，无重复消费、作业或采用。 |
| 原接通提交后未收束，分别尝试关闭、发起同专题总结和无关个人项 | 关闭与总结接通按 PL35、PL61 受阻。个人项按自身资格执行。确认空场或保存后再按当前资格处理。 |

**PL51、PL61 · 原场接管与解除限制（OPEN-070）。** 沿 [TR67](training.md#checks)、[U29](user.md#checks) 让甲在原场中断后退出。应用沿原号核验和提交，甲换端后按本人权限查询。PL51 在原日核对任务 t7，PL61 在次日核对同专题另一目标的总结。关闭与总结分别从同一前置状态独立执行。

| 训练原场与提交结果 | PL51 · 原号和额度 | PL61 · 关闭及总结 |
| --- | --- | --- |
| 卷不可读、已登记文件校验失败、核验未完成或共同提交回滚 | 保持 `active/connected` 和单位 1，沿原号恢复，禁止重开 | 关闭返回 409 及原号，无报告工作。总结暂缓接通，零消费 |
| 核验完成、确认无发言或发言证据不足，提交应答丢失 | 锁后重读双方，`empty/empty` 只回读，单位 1，无分析。仍为 `active/connected` 时继续恢复 | 共同提交后原场解除阻挡。本人可再确认关闭，或按当前资格开始总结 |
| 核验确认有发言但缺转写，或满足沉默到时条件 | `saved/saved` 或 `saved/adopted`，沿原号保存，唯一分析工作，拒绝重开 | 已收下即解除本场阻挡，仍按实际保护范围复核总结。报告计有效实录 |

两类空场分别核对首次技术中断、同日重开、主动结束、到时、次日及原专题已关闭。只有首次技术中断且原项仍合法时才允许当天重开一次。若第 8 天首次发布读取时空场已提交，P、C、D 原需求仍在，按 [PL21](#pl21-migration-need) 分配 P 迁移。若读入时仍待收束，按保护范围只分配 S，原草案符合硬条件时沿 DEC-012 发布。

<a id="规则自动路径与受控业务路径的复算"></a>

#### 默认规则与业务样本复算

**PL02 无语块竞争。** 在四目标同优先级、每日 20 分钟、无语块竞争、每场常规对话均充分且目标达成，迁移及总结均已采用且目标达成，所有日都训练、无待分析的独立样本，按 v1 候选和类内排序执行。P=项目经历，S=自我介绍，T=技术方案，F=临时追问。

| 日 | 默认策略实际任务（可复算输入） |
| --- | --- |
| 1–4 | P、S、T、F 的首次基线 |
| 5–6 | P 日常、P 首次迁移 |
| 7–8 | S 日常、S 首次迁移 |
| 9–10 | T 日常、T 首次迁移 |
| 11–12 | F 日常、F 首次迁移 |
| 13 | P 日常（覆盖量相同、最早训练日期） |
| 14 | P 总结（充分基线，四目标均已有达成迁移，P 最久未迁移），同日只一场 |

各场预留 10 分钟，截止日优先总结。此样本逐场及时采用，单独核对目标选择。 第 6 天 P 首次迁移以第 1 天基线为触发记录，第 5 天 P 日常为合格依据。第 13 天四目标各覆盖 3 场，均只有一次已满足迁移，无新合格日常，P 最早训练。第 14 天以最近实际迁移日期选 P 总结。

<a id="goal-scenarios-112"></a>

#### PL02、PL21、PL32 · 目标事实与候选选择（OPEN-069）

**输入核对。** 对照 [TR70～74](training.md#goal-cases-112)按本人、实际专题、固定目标及原日项读取原场。分别查看 `GoalProgress`、`PlanningBasis.goalFacts` 和 `candidateDecisions`。核对原记录号、实际训练日、覆盖数、最近结果、基线、合格日常、未满足需求、比较键及选择理由。比较按[本版顺序](#goal-ranking-112)逐项进行。除另列条件外，目标同优先级、预算充足、无其他竞争任务。

| 规划路径 | 给定事实及核对结果 |
| --- | --- |
| PL02、PL25 · TR70 | 常规对话充分达成或充分未达成均可首建基线。仅澄清、缺关键原声或转写且有有效实录时，已采用后计覆盖，目标待核实，继续基线候选。沉默到时且必需信息缺失时为未达成但不充分，仍只计覆盖。个别非关键维度缺证时按本场充分性判断。 |
| PL02、PL32 · TR71 | 第 1、2 天 P、S 分别已采用充分基线，均达成。第 3 天 P 日常已保存。第 4 天读取时按下表分别选择。P 基线不变。 |
| PL32（TR72） | 错原号、错固定目标、跨场引用、非学习者回答、无充分性依据或待核实却标充分时均拒绝矛盾结果。采用回滚无新增覆盖或基线。相同已采用事实重放只读原效果。跨日及关闭后迟到采用沿原日期、目标和实际专题生效。 |
| PL32（TR73） | 第 1 天 P 有充分基线，第 2 天有合格日常，第 3 天首次迁移已分配但未练，次日沿原键接续。第 4 天 P 原场目标可判，第 5 天日常充分且可判时，第 6 天才可再次迁移。第 5 天日常待核实则第 6 天仍排日常。 |
| PL32（TR73 迟到采用） | 第 4 天原场到第 6 天首次读取前才采用，第 5 天暂缓 P。第 6 天锚点取第 4 天实际日，先排日常。该日新日常充分可判后第 7 天可再次迁移。若第 4 天原迁移待核实，沿原需求键续评。 |
| PL21、PL32 · TR74 | 1.11 历史同项两场均有效且已采用，各计一场。普通迁移同键首次可判时只完成一次。1.12 计首次空场后重开的唯一有效场。总结只计一次覆盖，普通迁移完成次数不增加。无基线的一天专题直接总结，本场可判仍可结题，对照列证据不足。 |

**第 4 天分配对照。** P、S 各自只有前述基线及 P 第 3 天的日常。按实际采用事实读取，S 的合格日常始终为 0。

| 第 3 天 P 日常状态 | P/S 覆盖 | P 合格日常 | 第 4 天首选对话 |
| --- | ---: | ---: | --- |
| 待分析或分析失败 | 1 / 1 | 0 | S 日常，P 暂缓，原号可恢复 |
| 已采用，目标待核实 | 2 / 1 | 0 | S 日常，覆盖较少 |
| 充分达成或充分未达成 | 2 / 1 | 1 | P 首次迁移，沿 P 基线记录触发 |
| 沉默到时，未达成但无充分回答 | 2 / 1 | 0 | S 日常，覆盖较少 |

**同类比较。** 首先核对可练目标类别。低优先级的缺基线目标先于高优先级的普通迁移。以下比较在同类且前置条件相同的情况下独立执行，输入顺序调换后结果一致。

| 目标条件 | 优先目标及原因 |
| --- | --- |
| 基线或日常，P 覆盖较少，S 优先级更高 | S，优先级先比较 |
| 日常，P、S 覆盖相等，P 最近未达成，S 最近待核实或达成 | P，最近表现较弱 |
| 日常，覆盖及表现相同，S 实际训练日早于 P，但 S 评价晚到 | S，按实际日期 |
| 迁移，P 有未满足原键，S 为新迁移，优先级相同 | P，先续原需求 |
| 迁移，均为新需求，P 已完成一次，S 尚未迁移 | S，已完成次数少 |
| 迁移，完成次数相同，P 最近未达成，S 最近待核实 | 两者同档，继续比较最近实际迁移日期。若均为首次且其余条件相同，先选覆盖少的目标 |
| 首次总结，P、S 均有充分基线，P 已迁移且达成，S 尚未迁移 | S。若已有待续 P 总结则优先 P |
| 首次总结，目标优先级与基线条件相同，均有实际迁移 | 未达成先于缺证，缺证先于达成。空场有原号，归缺证。结果同档时选更早迁移的目标 |
| 所有比较键相同 | 取专题确认顺序靠前的目标 |

**起点与边界。** 首次迁移以充分基线记录为 `triggerRecordId`，再次迁移以最近满足的原需求首次可判记录为起点。合格日常在相应记录之后才有效。只发布未练、空场或待核实的原迁移需求直接沿原键续评。对已满足需求，日常不足或相隔不足两天时不生成新迁移。此处比较使用同一实际日期与记录顺序，首次建立基线的日常不能重复充当触发证据。

<a id="pl21-allocation"></a>

#### PL21 · 默认日计划与正式验收（R01-001、R12-002、OPEN-071）

**共同输入。** 从零记录创建 14 天专题，目标顺序 P、S、T、F，均为 normal，每日预算 20 分钟。第 1 天首次准备成功起算。每天从首页按[查询与首次发布流程](#today-entry-flow)先 GET，尚未发布时自动 POST，取得本人唯一正式计划，保留 `planId`、实际策略与版本、候选依据及每个 `taskId`。每场常规对话均有充分证据且目标达成，普通迁移和总结均已采用且目标达成。第 1 天对话后按 A、B、C、D 顺序确认收藏，除此之外没有其他语块需求。首次强化每组两题各交一次，至少一题参考前用对。单条复习均独立流畅。

**分析与名单。** 第 5 天 P 日常原答已保存，最终结果充分且达成，暂缓分析到第 6 天计划发布之后。此时 `PauseScope` 只保护 P。其他答卷在次日规划前均已采用。给定相关性输入，P 首次迁移时 B、C、D 为 `related`，P 总结时仅 B 为 `related`，其余均为 `unrelated`。程序按[名单规则](#transfer-selection)选条。沿用 [J04](../../../docs/需求分析/MVP版核心验收场景.md#j04) 与 [J06](../../../docs/需求分析/MVP版核心验收场景.md#j06) 的语块结果，按[首次迁移阈值](#calendar)确定实际对话日。

**正式装配。** 只注册 `default_rules`，策略版本与规则配置版本均为 1，专题参数为空对象。每次首次发布按[规则组件](#策略-spi-与规则组件)生成、筛选、排序、分配，并由 `DailyPlanValidator` 校验整份草案。核对 `PlanningBasis` 中的目标与语块事实、比较键、候选取舍、名单和版本。计划发布后按原项授权、接通或提交并采用。第 4、5 天 D 由程序正常分配，学习者在发布后选择不练。

**逐日分配和消费。** 每场对话预留 10 分钟，首次强化每组 4 分钟，单条复习每条 2 分钟。表中额外任务按相应类别列出，完整顺序沿原规则。日项数包括未执行项，各项预算以分钟计。`已用` 为当日结束时按真实消费单位折算的分钟数，已分配未用为预留减已用。原声时长另按提交事实汇总。

| 日 | 对话 | 额外分配 | 日项数 | 预留 | 已分配未用 | 已用 | 实际执行及采用 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | --- |
| 1 | P 基线 | 无 | 1 | 10 | 0 | 10 | 对话后确认收藏 A～D，当天不加任务。 |
| 2 | S 基线 | A、B 初强 | 3 | 18 | 0 | 18 | 两组各交 2 题，A/B 第 3 天到期。 |
| 3 | T 基线 | A、B 单条，C 初强 | 4 | 18 | 0 | 18 | 手机先做 B，电脑接续 A，再做 T 基线。A/B 移至第 6 天，C 首次到期第 4 天。 |
| 4 | F 基线 | C 单条，D 初强 | 3 | 16 | 4 | 12 | C 移至第 7 天。D 未练，无提交。 |
| 5 | P 日常 | D 初强 | 2 | 14 | 4 | 10 | P 已收下待分析，D 未练，无提交。 |
| 6 | S 日常 | A、B 单条，D 初强 | 4 | 18 | 0 | 18 | 发布后恢复第 5 天 P。A/B 熟练，移至第 13 天。D 两题达标，首次到期第 7 天。 |
| 7 | P 首次迁移 | 无 | 1 | 10 | 0 | 10 | 依次冻结 C、D、B。C/D 由迁移承担。D 抵扣至第 10 天，C 替代保留第 7 天，B 变体保留第 13 天。 |
| 8 | S 首次迁移 | C 单条 | 2 | 12 | 0 | 12 | C 沿原到期需求结算，熟练，移至第 15 天。 |
| 9 | T 日常 | 无 | 1 | 10 | 0 | 10 | 合格日常满足 T 的首次迁移条件。 |
| 10 | T 首次迁移 | D 单条 | 2 | 12 | 0 | 12 | D 熟练，移至第 17 天。 |
| 11 | F 日常 | 无 | 1 | 10 | 0 | 10 | 合格日常满足 F 的首次迁移条件。 |
| 12 | F 首次迁移 | 无 | 1 | 10 | 0 | 10 | 四个目标均已有首次迁移。 |
| 13 | P 日常 | A、B 单条 | 3 | 14 | 0 | 14 | A/B 移至第 27 天。 |
| 14 | P 总结 | 无 | 1 | 10 | 0 | 10 | 只观察 B，四个不同回合独立自然用出，正常结题并固定报告。 |
| 合计 | 14 场 |  | 29 | 182 | 8 | 174 | 每日预留最高 18 分钟。 |

**第 4～6 天的原项。** 默认路径第 4 天 C 单条后还余 8 分钟，第 5 天 P 日常后还余 10 分钟，D 两天均符合分配条件。分别记录 D 的三个不同日项 ID，均引用同一 `(chunkId, practiceCycleKey)`。第 4、5 天 `allocatedUnits=2`、`usedUnits=0`，无准备、无组、无答卷或分析任务。第 6 天新日项首次准备绑定组，实际消费 2 单位。回查前两天的任务保留原预留和零消费，过期后不可执行。

**首页与恢复。** 第 4 天默认 `plannedMinutes/usedMinutes/unconsumedMinutes/unallocatedMinutes` 为 `16/12/4/4`，第 5 天为 `14/10/4/6`。第 6 天为 `18/18/0/2`。第 6 天首次读取时 P 的原答尚未采用，P 覆盖 1、合格日常 0，S 可做日常，A/B 已到期，D 仍待首次强化。正式顺序为同组 A/B 单条、S 日常、D 初强。发布后采用 P 原答，P 覆盖 2、合格日常 1，重查同一计划，任务、顺序与预留保持原值。第 7 天 P、S 均满足首次迁移条件，两者均有基线且各覆盖 2 场，最近表现同为达成，均无先前迁移。按确认顺序选 P。第 7 天 P 迁移首次满足时，目标进展为 1 次，按实际训练日取第 7 天为锚点日期。另做时序对照，若第 5 天 P 原答在第 6 天 POST 读取规划输入前已采用，则第 6 天先选 P 迁移，另排 A 单条和 D 首次强化，预留 16 分钟。迁移承担 B，C、D 仅观察。D 须在迁移采用后才可强化。该分支独立推演。

**报告核对。** 默认样本有 14 个有效日、14 场对话（4 基线、5 日常、4 普通迁移、1 总结）、8 次强化口答、9 次单条和 1 次迁移抵扣，共 10 次正式复习。四个目标各完成 1 个普通迁移需求。第 13 天开始前各覆盖 3 场，P 以最早实际训练日优先排日常。第 14 天首选 P 总结，采用后 P/S/T/F 覆盖分别为 5/3/3/3。总结不增加普通迁移次数。新增 4 条，A/C/D 熟练调取，B 自然运用。B 累计实际 5 次、独立 2 场、迁移抵扣 0 次。期末 A/B 第 27 天、C 第 15 天、D 第 17 天到期。第 15 天无专题时个人复习 C 至第 29 天，旧报告仍保留第 15 天。

**总量核对。** 14 日预算合计 280 分钟。29 个日项预留 182 分钟、已用 174 分钟、已分配未用 8 分钟、未分配 98 分钟。14 场对话各 300 秒，17 份口答各 20 秒，共 31 份有效记录、4,540 秒。第 7 天的 D 抵扣只计一次正式复习，不另加时长或预算。

**历史对照。** [1.12 送审快照](../review-1.12-original.zip)中的 `pl21_controlled` 组合在第 4、5 天未分配 D，合计 27 个日项，预留及已用均为 174 分钟。仅供解释旧记录或可选回归。正式验收以本节默认样本独立判定。

<a id="pl21-migration-need"></a>

#### PL21 · 跨日迁移需求对照（OPEN-066、067、071）

从默认 PL21 第 6 天结束事实继续。第 7 天仍选 P 迁移，原日项 t7 的首次迁移键为 `(migration, 专题ID, P, P的基线记录号)`，同时承担 C、D 的第 7 天到期需求。以下分支独立复算，按 [TR63～65](training.md#实施验收样例)改用中断、空场重开和恢复事实。从第 7 天起按各分支实际结果重新计算分配和统计。

| 事实与采用时点 | P 目标进展与语块 | 第 8 天分配 |
| --- | --- | --- |
| 71 中断，目标可判、D 抵扣、C 缺证，已保存停止接通。读取前已采用 | 完成 1 次，锚点 71、第 7 天。B 第 13 天，D 第 10 天，C 保留第 7 天 | S 迁移和 C 单条，预留 12 分钟。新项承担 C 原到期需求，独立流畅后第 15 天再复习 |
| POST 读取规划输入时 71 仍待分析，之后在发布前或发布后采用 | 采用后以 71 完成 1 次，D 第 10 天，C 保留第 7 天 | 读取时只选 S 迁移，预留 10 分钟。按[发布顺序](../design.md#migration-publication-order)允许原合规草案发布。已发布计划原样保留，C 留后续日计划 |
| 71 目标待核实，D 抵扣、C 缺证，已保存停止接通。读取前已采用 | 完成 0 次，保留原目标键和 C 到期键 | P 迁移，预留 10 分钟。给定 C 仍相关，新日项沿用原目标键并承担 C，D 不再分配原需求 |
| 71 首次空场且未重开，或 71 和 73 均为空场 | 无完成记录，P、C、D 原需求未满足。最近实际迁移为最后一次空场，B 保留第 13 天 | P 迁移，预留 10 分钟。给定 C、D 仍相关，沿原目标键与两条原到期需求，另取新日项 |
| 71 首次空场，73 同日重开后有效，D 抵扣、C 缺证。读取前已采用，目标可判 | 完成 1 次，锚点 73、第 7 天。最近实际迁移为 73，D 第 10 天，C 保留第 7 天 | S 迁移和 C 单条，预留 12 分钟。C 独立流畅后到第 15 天 |
| 同一重开分支，73 已采用但目标待核实 | 完成 0 次，原目标键保留。D 第 10 天，C 原到期日不变 | P 迁移，预留 10 分钟，由新日项承担 C 原需求 |
| 73 尚未采用，或原场仍待收束 | 保护 P 及 C、D、B。读取时没有本场正式抵扣 | 只安排 S 迁移，预留 10 分钟。读取后采用仍按原草案发布条件处理 |

**再次迁移对照。** 独立样本中第 7 天以 71 或合法重开后的 73 首次满足 P。第 8 天若有 P 的新合格日常，仍需等到第 9 天才满足两天间隔。新的 `triggerRecordId` 取实际满足记录。没有新合格日常时，即使间隔足够也不产生新需求。未满足的原键在第 8 天由新日项首次满足时，锚点取第 8 天的实际记录。原场采用重试不重复计次。

<a id="pl66-today-publication"></a>

#### PL66 · 日计划查询、首次发布与跨日采用（OPEN-071）

按 [U24](user.md#today-session-boundary) 从手机和电脑分别进入首页，另从提醒、P07、P09 及原记录恢复入口查询。仅用 [PL21](#pl21-allocation) 的默认策略复算。GET、历史查询及已发布计划回读均不启动策略。首次 POST 发布核对计划所存策略、版本、候选依据及任务号。每次读取核对原计划、实际资格、作业状态和学习事实，检查是否产生草案、相关性调用、计划及日项。

| 操作 | 核对 |
| --- | --- |
| 尚无计划时截停首页自动 POST，只发 GET | 返回 `unpublished`，无正式日项、无预留及新调用。原场入口和待分析状态能查。重复 GET、提醒、历史和原答恢复仍不发布。 |
| 允许首页自动 POST，另测无可练需求、只有待分析原答、只有未收束原场 | 通过当次写入校验后才计算候选。无任务时分别核对 `empty`、`waiting_analysis`、`empty` 及原场入口。无空计划、无循环 POST。新建专题后回首页，未发布且有合法任务时可当日首次发布。 |
| GET 失败、账号切换、旧响应迟到、失效会话、来源或防伪不符、会话存储异常 | 查询失败与旧响应不自动触发 POST。旧会话 401，来源或防伪不符 403，身份存储异常 503。入口核验失败不计算候选、不新增计划。按 U27 在 POST 读入后、最终发布前撤销原会话，另测同账号重新登录和换号。旧请求不得提交，已发布计划只允许当前本人另行查询。请求冒用本人或指定日期等未定义字段时返回 422。 |
| 两端先读到 `unpublished`，先后提交或各自先形成草案；首次发布响应丢失后重开 | 只发布一份计划。后提交者读回先发布的原计划及当前资格。重查相同 `planId`、任务号、次序、方法版本、名单和预算。已有计划时无新草案。 |
| 有效 71 或重开后有效 73 的采用分别发生在 GET 前、GET 后、POST 到达后但输入读取前、读取后提交前、发布后 | 前三种按已采用事实编排。目标可判时选 S 与 C，预留 12 分钟。后两种只选 S，预留 10 分钟。前三种若目标待核实，沿 P 原键续评并承担 C，预留 10 分钟。后两种仍只安排 S。按 [PL21](#pl21-migration-need) 核对 71 或 73 的原任务、P 基线号和首次满足依据。 |
| 两端在 71 采用前后分别读入事实，各自提交草案 | 任一端先通过正式发布，另一端均返回该份计划。核对 `planning_basis` 及所有日项来自同一次选定草案，当前目标及语块状态按已采用事实更新。 |
| 个人预算 20 改为 15、T1 关闭改建 T2、日切、重复原到期键、超预算、方法版本失效及写入回滚 | 只允许合规且硬条件有效的草案发布。硬条件失效时释放锁重新读取，最多刷新一次。非法草案及失败写入无部分日项。个人预算变化先提交时旧预算草案被拒，计划先提交时原预算保留。 |
| 相关性不可用，另测已发布项后来失去资格 | 空名单仍走整份校验。已发布项按原分配显示当前资格，执行前重新校验，失效项不能新提交，新增需求留后续日计划。 |

**PL66 · 版本与发布核对。** 在第 6、7 天首次 POST 分别注入草案校验失败和写入回滚。失败时无正式计划和部分日项，重试仍按默认策略重读输入。验证两个设备回读同一份 `PlanningBasis` 对应的原计划及任务号，检查策略版本及配置版本均为 1。第 6 天迟到采用 P 时，已发布的 18 分钟分配保持原值。第 7 天按 P 原基线生成迁移需求，保留 C、D 的原到期键，B 仅观察。

<a id="allocation-checks-112"></a>

#### PL69～72 · 预算、名单与原到期需求

对照[分配规则](#allocation-planning-112)、[完整名单](training.md#roster-cases-112)和 [PL21](#pl21-allocation)核对 `PlanningBasis`、冻结日项、训练交付、实际采用和回查值。各行用独立数据，预算以分钟计。

| 路径 | 输入 | 核对结果 |
| --- | --- | --- |
| PL69 · PL05、PL06、PL17、PL31 / TR76 | 第 8 天，预算 15，A～D 按此顺序收藏，A 第 6 天到期，B/C/D 第 8 天到期。D 高相关，A/B/C 相关。交换输入顺序，分别测普通迁移和总结。另试 B/C/D 均为高相关、A 为普通相关，以及相关性失败。 | 固定 A、B、C，D 排单条，预留 12，未分配 3。相关性失败时名单为空，A、B 排单条，预留 14，未分配 1。两条路径都评目标。 |
| PL70 · PL17、PL23、PL67 / TR75～76 | A 为已达自然运用的到期项，B 未到期，C 尚未完成首次强化，D 未到期且已达自然运用。均在本专题确认新增且相关。另给旧专题到期项、同一表达的重复收藏、受保护条目和名单外同文。 | A、B、C 依次入选，仅 A 承担原到期键。旧专题项按个人资格和剩余预算另排单条，重复收藏不改顺序，受保护项暂缓。C 仅观察，若也分配初强，考察结束前暂缓。无关或名单外使用不产出观察行。 |
| PL71 · PL03、PL05、PL06、PL29、PL30、PL60 | 10 分钟迁移与六条到期竞争。另测无专题六条逾期。15 分钟日常与三条单条、两个初强新组竞争。另测同日触发的再强与日常竞争、20 分钟原专题关闭后个人任务仍可执行。 | 迁移占满时 D 若正式抵扣，实际第 8 天加 3 天至第 11 天，其余五条保留。无专题先排五条，末条保留。三条单条后余 9，跳过日常，两个新组共预留 8，合计 14。再强先于日常，按触发日及收藏顺序。A/B 入迁移、C 单条、D 初强共预留 16。开练前关闭专题后迁移失效，C/D 仍合法并完成，已用 6、已分配未用 10、未分配 4。 |
| PL72 · PL14～16、PL21、PL31、PL52～56 / TR75～79 | 以第 7 天 P 迁移 C、D、B 顺序分别走首次有效场和首次空场后重开。另测目标待核实、原键已结算、重复采用、错误顺序及越界名单。注入同键单条、错原日期、漏键及仅观察项带到期键。 | C、D 有原第 7 天到期键，B 仅观察。只取唯一有效场，D 独立流畅抵扣一次至第 10 天，C 替代保留第 7 天，B 保留第 13 天。目标待核实不阻止 D 逐条抵扣。已结算键不再推进。草案错误整份拒绝，授权或采用名单不符按原阶段拒绝或回滚。 |

**逐日复查。** 第 8 天新项沿 C 的原到期键单条结算后至第 15 天。第 14 天总结只观察 B，四个回合加第 7 天一次共 5 次、2 场、5 处自然证据、0 抵扣，B 升自然运用，日期仍为第 27 天。按实际发布值回查日项和原到期键，沿[逐次采用](#occurrence-adoption)及原记录核对证据。

<a id="history-plan-checks-112"></a>

#### PL73～75 · P09 历史计划与训练记录（OPEN-068）

沿[按业务日查计划](#plan-history-112)及[用户授权](user.md#plan-history-session-112)核对只读响应、实际记录和今日独立执行。分别统计查询前后的计划、日项、草案、作业、相关性调用及学习状态。

| 路径 | 操作 | 核对结果 |
| --- | --- | --- |
| PL73 · U25、PL06、PL27、PL66 | 甲无专题，手机第 7 天以个人预算 10 发布仅含 C 的单条，未练。第 8 天电脑登录，P09 先查第 7 天、未发布日及当日，再回首页。 | 原计划和任务号不变，预留 2、已用 0、已分配未用 2、未分配 8，旧项过期。训练历史无 C 原答。未发布日显示无计划，历史查询无发布和新工作。首页另行 POST 后新日项承接 C 原第 7 天到期键。执行新项后旧项仍零消费。 |
| PL74 · U26、PL63、PL65 | 甲、乙同一业务日各有不同计划，另测乙无计划。切换账号及选择日期，旧响应迟到。再试无效日期、额外账号、过期会话、身份存储失败、计划读取失败和他人指定任务号。 | 只返回当前本人所选日的原安排。丢弃旧响应。输入错误 422，旧会话 401，存储故障 503，他人指定任务 404。查询失败不转为无计划，不增加草案、模型调用或写入。 |
| PL75 · OPEN-071 / PL21、PL62～66 / U21～23、U25 | 回查默认 PL21 第 4～7 天，切换预算和专题后再查。另测已交失败原答、待采用原场及首次空场后重开，按原号恢复。 | 第 4、5 天 D 各预留 4 分钟、已用 0、状态过期，第 6 天仅新项已用 4 分钟。三项任务号不同，原需求键相同。回查保留原计划号、任务号、顺序、预算、消费和公开范围。旧日项不可新执行。失败原答沿训练历史独立回听或重试。空场重开同一原日项只消费 10 分钟，训练历史仅列有效场。 |

**PL75 · 历史只读。** 对比回查前后的原计划号、日项、单位和预算。第 4～7 天的预留、已用、已分配未用和未分配依次为 `16/12/4/4`、`14/10/4/6`、`18/18/0/2`、`10/10/0/10`。第 4、5 天未练 D 的旧项只显示通用标题，原任务号可查，拒绝再次执行。核对原日项和版本时读取已存事实，历史查询的草案生成、相关性调用和写入次数均为 0。

**三方联合验收 · OPEN-070、071。** 从 [PL21](#pl21-allocation) 默认前六天的 17 个日项和 19 份记录出发。甲在第 7 天用手机接通 t7 的 71，P 对应原基线，名单 C、D、B，C、D 承担第 7 天到期需求。断线后退出。按 [U29](user.md#checks) 和 [TR67](training.md#checks) 令原卷暂不可读，恢复后分别确认无发言或发言证据不足。两类均沿原号完成收束。电脑新会话查原任务和原记录，核对提示、单位和当前资格。分别从这一状态继续以下独立分支。

| 操作 | 联合核对 |
| --- | --- |
| 只查询，未重开 | 原项已用 1 单位，训练历史无 71。第 8 天原项只读，首次发布按 [PL21](#pl21-migration-need) 重新安排 P 迁移，沿原目标键和 C、D 到期键。若在第 7 天主动关闭，则按 [PL48](#pl48-two-scenes) 取 71，缺证，保留 2,060 秒与 5 次正式复习。 |
| 当天重开 73，再次空场 | 当前会话通过新准备和接通复核，沿原单位，第三次接通拒绝。原任务可查两个原号和对应说明，训练历史无本项实录。关闭时最近迁移为 73，投入与复习仍为前六天总量。 |
| 当天重开 73，保存 300 秒，分析失败 | 第 8 天按 [PL65](#pl65-transfer-recovery) 从 P09 定位唯一有效场 73。原任务保留 71 和 73。只重试原作业。若目标可判、D 独立流畅、C 缺证，则采用一次，原目标需求以 73 首次满足，D 到第 10 天，C 保留第 7 天。 |
| 73 采用与首次发布、关闭交错 | [PL66](#pl66-today-publication) 读取前采用时排 S 迁移和 C 单条，读取后才采用时原合规草案只排 S。以 [PL48](#pl48-two-scenes) 独立核对关闭先提交或采用先提交，均计 7 日、7 场、20 份、2,360 秒。正式复习分别为 5、6 次。迟到采用只更新历史与个人状态，原计划及固定报告保持各自截止值。 |

重开须由本人新会话明确发起。退出、查询和自动恢复均沿原身份处理，不能替本人发起新接通。所有分支沿 [PL75](#history-plan-checks-112) 回查原分配及零消费项。第 7 天后的分支各自复算，主线第 14 天报告只取本次完整主线记录。

### 实施与联调顺序

1. 实现 TopicDefinition / TopicGoal、活动专题状态、唯一日计划及规则策略。app 仅装配 `default_rules` 和 `DailyPlanValidator`。以可信用户及训练事实生成与校验草案，按 PL60 及 TR81 核对额度和违规草案。按 PL02、PL21、PL32 与 TR70～74 复算无语块竞争及默认完整分配，核对覆盖、基线、迁移锚点与比较键。按 PL66 与 U24、U27 联验只读 GET、首次发布 POST、两端竞争及迟到采用。按 PL69～72 与 TR75～79 核对到期顺序、完整名单、原需求去重和预算。按 PL73～75 与 U25～26 核对 P09 原分配、零消费、过期、权限及只读行为。
2. 实现 PersonalChunk、TrainingNeed、AttemptScope、两次提交、正式结算及等级规则，配合训练 Method SPI 和同一 UoW，验证旧记录与新日任务、错误及幂等返回。
3. 联调 App 首页与训练准备、实际接通和收束，固定个人任务入口、真实语音记录与任务状态，验证换端和原组接续。按 PL43、PL47～50 核对原记录查询、未收束保护、接话终止原因及首次空场重开。按 PL07、PL19、PL50 与 TR04、TR25、TR50、TR66～69 对照结束原因、原任务状态、同日授权、实际投入和原到期抵扣。另用 PL07、PL19、PL21 与 TR63～65 核对目标需求、首次满足记录、跨日恢复和逐条抵扣。按 PL51、PL61 与 TR57～59、TR67、U29 注入接通迟到提交、回滚、启动枚举失败、锁超时及核验恢复，核对同一 UoW、原单位、登记及解除限制的时点。按 PL62～64 与 TR60～62 联验语块详情、历史、原声及重试。用 PL65 对照 TR65、TR67、U21～23、U28、U29 核对原任务空场回查、P09 分页、P06 原场回听、重试、权限及迟到采用。按 PL10、PL38、PL57～60 及 TR09、TR55～56、TR81～82 核对强化每日单位、原组和参考开放、拒绝及首次排期。按 PL67～68 与 TR80、TR83～84 核对同条资格、直接读取、重新强化及独立执行。
4. 实现正常结题及主动关闭的短事务、固定 ReportBasis 和持久报告工作；用两进程/真实 PostgreSQL 控制先后提交及失败回退，验证旧报告与迟到评价，并正常处理普通锁外准备。按默认 PL21、PL46、PL48 对账前置记录、原场及空场重开后的投入增量、最近实际迁移、进展锚点、截止事实和报告明细。以 TR33、TR34、TR63～65 核对迟到采用、原记录恢复及固定证据。按 PL52～56 联调逐次活动、等级、原到期结算、固定报告和回听。
5. 用同一默认装配执行 PL21 全程。PL48、PL65、PL66 从前六天的事实独立重建各分支，PL75 回查第 4～7 天的原计划。核对已发布计划、已用额度、实际投入与固定报告。全系统结合批准的托管 API、NAS 及真实设备验证 NFR 与 J01～J07、T01～T09、C01～C06，使用实际回执校准策略配置及成本观测。完整验证与整体评审在第 6 阶段进行。
