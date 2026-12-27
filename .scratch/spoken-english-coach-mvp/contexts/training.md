---
document_type: context
context_id: BC-TRAINING
---

# 训练上下文详细设计

训练拥有训练方法、情境、作答、原声和评价。规划发布日计划，按实际接通、提交及采用事实核对执行资格、额度和需求满足。本轮按 [1.13 步骤 5.2](../progress.md#revision-113-training-capture)处理 OPEN-070，核对[整场证据](#valid-capture-112)、[收束与恢复](#dialogue-seal-retry)、[原号查询](#dialogue-phase)及 [TR67](#实施验收样例)与 [U29](user.md#samples)的衔接。1.12 步骤 5.2 的分轮修订依据[业务](../design.md#business)、[领域](../design.md#domain)、[架构](../design.md#architecture)及 [DEC-012](../design.md#learner-transaction)。第 1 轮 [OPEN-067](../progress.md#revision-112-training-capture)复查[有效实录判定](#valid-capture-112)、[空场重开](#reopen-empty-112)、[原场自动收束](#dialogue-seal-retry)和[换端查询与重试](#transfer-record-recovery)。第 2 轮 [OPEN-069](../progress.md#revision-112-training-goals)核对[常规对话证据](#goal-evidence-112)、[评价交接](#goal-adoption-112)及[迁移触发样例](#goal-cases-112)。第 3 轮核对[迁移名单](#roster-training-112)、[逐次证据](#occurrence-evidence)、[逐条交付](#transfer-handoff-112)及[正式抵扣样例](#roster-cases-112)。第 4 轮复查[同条考察顺序](#drill-order-112)、[强化额度](#drill-allocation-112)、[重新强化](#remedial-drill-112)和[原组续练](#drill-submission-paths)。1.12 另按 [OPEN-067](../progress.md#revision-112-training-history)复查 [P09 有效实录与原任务空场回查](#transfer-record-recovery)。承接 [1.11 训练修订](../progress.md#review-111-open066-training)。原版补缺样例仅供历史追溯。

| 章节 | 阅读重点 | 常用索引 |
| --- | --- | --- |
| [职责与边界](#responsibilities) | 上下文权属及模块协作 | [模块职责](#模块职责) · [业务事实归属](#业务事实归属) |
| [业务规则与核心机制](#methods) | 方法、执行规格、AI 任务与表现判据 | [方法与组合](#methods-catalog) · [Method SPI](#method-spi) · [执行规格](#execution-spec) · [评估规则](#assessment) · [目标证据](#goal-evidence-112) · [冻结名单](#roster-training-112) · [逐次引用](#occurrence-evidence) |
| [场景详设](#场景详设) | 对话、强化、复习、迁移及跨端恢复 | [场景索引](#scenarios) · [对话](#sc-training-001) · [接通核对](#dialogue-connect-recheck) · [收束](#sc-training-002) · [有效实录](#valid-capture-112) · [空场重开](#reopen-empty-112) · [迁移结束](#transfer-end-and-supplement) · [逐场评价](#transfer-per-record) · [强化](#sc-training-006) · [考察顺序](#drill-order-112) · [新日项额度](#drill-allocation-112) · [重新强化](#remedial-drill-112) · [复习](#sc-training-007) · [笔记本原答恢复](#notebook-answer-recovery) |
| [领域模型与状态](#model) | 实体关系、值对象、枚举、专属评价及状态 | [实体](#实体与关系) · [枚举](#training-enums) · [值对象](#training-values) · [专属评价](#method-results) |
| [数据模型与持久化](#physical-model) | 数据表、结果编码、作业及数据访问 | [评价存储](#assessment-table) · [后台作业](#analysis-jobs) |
| [接口契约](#interfaces) | 进程内契约、HTTP、WSS 与错误处理 | [方法目录](#ct-training-001) · [原场回读](#ct-training-002) · [记录投影](#dialogue-phase) · [迁移原场恢复](#transfer-record-recovery) · [分析重试](#answer-analysis-retry) · [事实查询](#ct-training-003) · [目标事实交接](#goal-adoption-112) · [逐条交付](#transfer-handoff-112) · [专题结束协作](#topic-end-training) · [实时音频](#ct-training-006) · [口答入口](#ct-training-007) |
| [质量约束与实施验证](#checks) | 体验要求、实施验收样例和联调顺序 | [验收样例](#实施验收样例) · [联调顺序](#实施与联调顺序) |

[主文档与实施约定](../design.md#training-implementation) · [契约索引](../design.md#契约索引) · [OPEN-070 训练复验](../verification.md#revision113-training-capture-checks) · [OPEN-067 训练复验](../verification.md#revision112-training-capture-checks) · [OPEN-069 训练复验](../verification.md#revision112-training-goal-checks) · [迁移名单与证据复验](../verification.md#revision112-training-roster-checks) · [强化额度与顺序复验](../verification.md#revision112-training-drill-checks) · [用户详设](user.md) · [规划详设](planning.md) · [接通复核](../progress.md#review-111-open062-training) · [迁移复核](../progress.md#review-111-open065-training) · [原答恢复复核](../progress.md#review-111-open064-training) · [OPEN-066 复查](../progress.md#review-111-open066-training) · [接话与收束](../progress.md#review-111-training-dialogue) · [逐次引用](../progress.md#review-111-training-occurrence) · [强化续练](../progress.md#review-111-training-drill) · [1.10 评审记录](../progress.md#revision-110-stage52)

<a id="responsibilities"></a>

<a id="职责与业务规则"></a>

## 职责与边界

### 模块职责

| 子域 | 权威职责 | 与其他上下文的交接 |
| --- | --- | --- |
| 训练方法与执行 | 拥有 Method SPI、方法注册表、版本化方法定义、合法组合、估时、执行条件及专属评价语义 | 规划选择方法，应用取得规划当前授权并传入执行要求 |
| 对话训练 | 情境准备、限时会话、发言轮换与结束、打断和音频证据 | 规划提供目标和难度，普通迁移及总结额外提供基线及完整观察名单，原到期需求由规划核验 |
| 语块训练 | 生成强化与无提示复习题、参考揭示、口答提交及达标判断、候选提炼 | 规划核对同条先后、原周期、任务资格与固定额度，保存收藏及学习状态 |
| 表现评估 | 本场沟通判断、常规对话证据充分性、六维反馈、语块逐条评估、可比性及迁移对照 | 向规划交付核实事实及证据引用，规划确定目标覆盖、基线、合格日常、迁移安排及正式抵扣 |
| 训练记录 | 保留实际场次、结束原因、空场依据、作答、转写、音频、已采用评价和分析恢复 | 规划只引用公开数据，历史播放仍由训练核对本人 |

依据为 [PRD `4～`7](../../../docs/需求分析/MVP版PRD.md#talk)、[F04～F10](../../../docs/MVP版设计交接/关键交互说明.md#f04)、[领域职责](../design.md#authority)及 [ADR 0004、0005](../../../docs/adr/0004-keep-role-play-in-character.md)。试点支持自定义现实沟通专题、可变目标及周期，英文技术面试四目标和 14 天继续作为模板和受控验收样本。完整首版术语中的辅助回忆、语义合并、跨级、回退、自适应难度、历史重评及临时自主练习按 [MVP 范围](../design.md#exclusions)裁剪。

<a id="模块组织与协作"></a>

### 模块组织与上下文协作

代码沿用 [仓库布局](../design.md#repo-layout)。`coach/training` 内按 methods、conversation、practice、assessment、records 组织公开入口与内部实现。app 使用用户公开的 [请求身份](user.md#ct-user-001) 和 [示例语速](user.md#ct-user-003)。worker 按已持久化作业及原记录确认本人，必要时经 CT-USER-001 只读取得可信账号引用。`application` 协调规划与训练，持有共同 SQLAlchemy 事务。`entry` 负责 HTTP、WSS、后台作业入口。`adapters` 实现训练所需的文字、识别、合成及文件存取接口。

### 业务事实归属

训练包禁止导入规划的包及其内部实体、查询或排期规则。`training.methods` 的公开类型与目录查询供规划编译期依赖，`application` 在 app、worker 各自启动时使用相同登记定义装配本进程 MethodRegistry，并协调双方授权和采用。具体 Adapter 每进程独立实例化，不共享会话或连接。app 处理请求、准备、实时通话及真实作答的事务一；worker 处理持久训练分析和事务二，规划相关性由 app 调用规划能力。根据 DEC-012，application 通过 Planning 公开能力取得本人协调锁，训练在共享工作单元中只经自己仓储读写权威事实。普通准备、技术片段、模型运算、领取及普通查询在该协调锁外；新执行的最终授权、实际状态和归属、未知接通结果核对、原答保存、有效结果采用进入对应短事务。

训练各子域的权威事实与对外交接见[模块职责](#模块职责)，跨上下文写入权限见[主文档业务事实归属](../design.md#authority)。

<a id="methods"></a>

<a id="训练方法与执行规格"></a>

## 业务规则与核心机制

<a id="面试目标与难度预设"></a>

<a id="通用目标与难度预设"></a>

### 沟通目标与难度预设

规划拥有专题及沟通目标定义，训练使用 [GoalSnapshot](#execution-spec) 接收已发布任务中来自固定专题定义的目标 ID、预期表现、评价条件及场景背景。专题创建成功后整份定义固定；关闭重建分配新的 Topic ID 和 Goal ID。一场对话围绕一个主要目标。情境生成据这些条件提出本场所需沟通信息，评价在相同快照和实际情境下核实；不得用模型临时增加的新条件替换本人确认的评价要求。

| 示例目标 | 从本人确认的目标约束生成的任务要求示例 |
| --- | --- |
| 技术面试 · 描述项目经历 | 介绍具体项目、职责与问题处置 |
| 就医 · 描述症状 | 向医生说明症状、持续时间及相关变化 |
| 银行业务 · 咨询账户费用 | 澄清办理条件、费用或限制 |

上述均为情境输入示例，方法按任意固定 Goal ID 执行。难度预设使用代码版本 1，初级优先常用词与短问题、单层信息需求（合成 rate 初值 0.9）；中级使用场景相关词汇、适当追问及理由说明（1.0）；高级增加组织、解释与取舍等场景适用要求（1.1）。三档均允许澄清及自由表达。倍率与长短停顿阈值为初始工程参数，结合真实设备校准。迁移核对实际难度版本、任务要求和情境复杂度，且仅比较本人同专题、同固定 Goal ID 的有效基线。

<a id="methods-catalog"></a>

### 训练方法与组合

下列五种执行方法由训练模块的代码定义，当前 methodVersion 均为 `1`。训练拥有方法的 SPI 与规范，具体方法提供自己的执行输入和评价结果类型。应用启动时在进程内显式注册，规划通过 [CT-TRAINING-001](#ct-training-001) 查询目录。

| Method 枚举 / DB 编码 | 组成 | 单次估时与执行边界 | 输出 |
| --- | --- | --- | --- |
| `conversation` / 1 | 情境卡 → 无提示限时对话 → 本场反馈 | 对话 5 分钟预计、8 分钟上限，连反馈预留 10 分钟 | 场次事实、沟通结果、六维反馈、常规回答充分性及其依据，基线和日常共用 |
| `transfer` / 2 | 新情境无提示对话 → 本场反馈 → 同目标对照 → 0～3 条目标语块观察 | 同上。允许无基线、空名单 | 场次事实、沟通结果、六维反馈、可比性、逐条表现及前后对照。每条观察含机会、证据、逐次引用及提示先后 |
| `initial_drill` / 3 | 带英文目标造句，至少两道不同情境 | 每次新提交 1 单位、预留 2 分钟，无已交答卷时分配 2 单位，已交且已采用未达标时续 1 单位；达标需参考前至少一道正确 | 作答事实、每题表现、方法达标 |
| `remedial_drill` / 4 | 带英文目标的针对性新题 | 每次分配 1 单位、预留 2 分钟。新题参考前正确用出达标 | 作答事实、达标与依据 |
| `recall` / 5 | 单条无提示题 → 口答 → 评价 | 预留 2 分钟；一题考察一个目标 | 作答事实及无提示表现 |

`transfer` 的三个评估方面共享一场对话及一个结果，规划可将此方法对应任务标为末次总结。日常与基线任务均使用 `conversation`，由规划在本人同专题、同 Goal ID 内选择首份已采用、充分可判的常规对话证据作为基线。训练对所有常规对话给出相同的充分性事实。规划按原日项识别合格日常，不将训练方法直接当成任务用途。带提示的强化与无提示复习使用各自独立作答。训练提供方法估时、组进度及达标条件，规划按[已交答卷与采用状态](#drill-allocation-112)分配日项。既有日计划内取消、空场重开或未达标续练均由规划按原分配授权。

<a id="method-spi"></a>

### Method SPI 与注册机制

<a id="接口与实现的职责"></a>

#### 接口定义与职责分工

`Method` 是训练拥有的稳定方法标识枚举。`TrainingMethod` 是训练公开的领域 SPI，具体类按每种方法的参数、规则及结果类型实现。`MethodRegistry` 保存 `(method, methodVersion)` 与实现的绑定，同时提供目录的只读描述。规划依赖训练公开的描述和类型化事实，应用以显式的任务授权触发执行。

```mermaid
classDiagram
    direction TB
    class MethodRegistry {
        register(implementation)
        resolve(method, version) TrainingMethod
        listMethods() MethodDescriptor[]
    }
    class TrainingMethod {
        <<interface>>
        MethodDescriptor descriptor
        validateSpec(spec) ExecutionSpec
        prepare(spec) PreparedMaterial
        evaluate(input) EvaluationDraft
        finalizeResult(input, draft, groupFacts) MethodResult
    }
    class DrillMethod {
        <<interface>>
        summarizeProgress(facts) PracticeProgress
        remainingUnits(progress) int
    }
    class ConversationMethod
    class TransferMethod
    class InitialDrillMethod
    class RemedialDrillMethod
    class RecallMethod
    MethodRegistry "1" o-- "1..*" TrainingMethod
    TrainingMethod <|.. ConversationMethod
    TrainingMethod <|.. TransferMethod
    TrainingMethod <|.. RecallMethod
    TrainingMethod <|-- DrillMethod
    DrillMethod <|.. InitialDrillMethod
    DrillMethod <|.. RemedialDrillMethod
```

| 职责 | 实施位置 |
| --- | --- |
| 方法级规则 | 各实现校验专属 Spec、准备情境或口答题、确定本次执行要求和公开/隐藏材料、构造并校验专属评价；强化实现复算组进度、达标及理想情况下的最低新增提交数 |
| 训练公共能力 | dialogue executor 负责实时通话轮换、限时和中断；practice executor 负责题目/参考生命周期与口答收下。共用音频、EvidenceSet、模型适配器、记录和分析作业；对话和口答方法复用相应执行器 |
| 应用协调 | 本人身份、任务授权、方法选择后的分派、两次事务及向规划交付事实。所有方法均经过相同入口的授权与证据校验 |
| 规划 | 查询当前可用方法、合法要求及估时，选定方法和材料；按明确的类型化结果采用任务和学习状态。新增方法若带来新的学习状态语义，须补相应采用规则与 Web 展示 |

具体实现提供输入/结果的类型与版本化 schema，并使用 Pydantic 对原始结构化模型输出及规范化业务结果分别验型，再执行领域校验。借鉴 LLM tool call 的名称、描述、schema 与注册分派方式，方法选择由应用传入的已授权 ExecutionSpec 明确指定。模型调用限于方法实现内部的既定模型任务。

<a id="方法描述与初始登记"></a>

#### 方法描述符

`MethodDescriptor` 为不可变描述。类型标识为约定的英文稳定名称，Python 类型与 schema 由登记的实现提供，方法目录序列化时返回 schema 及版本、合法组合和估时等描述。下文 `?` 代表可空；数值 ID 在内部为正整数、Web 以十进制字符串传递。

| 字段 | 类型及约束 |
| --- | --- |
| `method`, `code`, `methodVersion`, `description` | Method（即 methodKey）、int、正 int、非空文本；语义名与稳定数值一一对应，当前版本 1 |
| `executionKind` | ExecutionKind（dialogue / practice），需有对应共享执行器 |
| `reservedMinutesPerUnit`, `minimumUnitsToStart` | 正 int；一个执行单位预留分钟、新任务开始所需单位数。首次强化无已交答卷取 2，重新强化及单条取 1。已交未达标的首次强化续组取 1。实际分配由规划确定 |
| `expectedConversationSeconds?`, `maxConversationSeconds?` | 正 int，对话为 300/480，口答为空 |
| `minimumAnsweredContexts?`, `minimumCorrectBeforeReference?` | 正 int，仅强化使用。重新强化均为 1，首次强化分别为 2、1 |
| `allowsObservationList`, `allowsBaseline` | bool，仅 transfer 为 true，见五种方法的合法组合 |
| `specType`, `specSchemaVersion`, `specSchema` | 专属输入类型名、正 int、JSON Schema，描述方法段输入类型，不含授权身份 |
| `resultType`, `resultSchemaVersion`, `resultSchema`, `resultVersion` | 专属规范化评价类型名、正 int、JSON Schema、正 int，结果编码结构及评价规则版本 |
| `promptVersion` | 非空版本标识，指向本版本方法的评估提示词配置（评价保存实际使用的评估提示词版本） |

#### 内置方法登记

登记内容如下，所有 schemaVersion 与 resultVersion 初始为 `1`，估时及组合沿用[上表](#methods-catalog)。不同专属类型均定义在本文件中。

| Method / code | 实现类 | 专属 Spec | 专属 Result |
| --- | --- | --- | --- |
| conversation / 1 | `ConversationMethod` | `ConversationSpec` | `ConversationAssessment` |
| transfer / 2 | `TransferMethod` | `TransferSpec` | `TransferAssessment` |
| initial_drill / 3 | `InitialDrillMethod` | `InitialDrillSpec` | `InitialDrillAssessment` |
| remedial_drill / 4 | `RemedialDrillMethod` | `RemedialDrillSpec` | `RemedialDrillAssessment` |
| recall / 5 | `RecallMethod` | `RecallSpec` | `RecallAssessment` |

Python 采用 `Protocol` 或 ABC 表达上述训练 SPI。各方法以自己的 Spec、EvaluationDraft、Result 类型实现接口，通用注册项同时保留其解析并校验这些类型的能力。以下为启动装配及运行分派示意。app、worker 分别装配相同方法及版本定义，注入独立的进程内依赖。方法的准备/评价依赖通用材料和评价能力，app 的实时语音执行器另在 app 启动时装配；worker 无需 WSS、实时通话执行器或 SessionStore。

```python
registry = MethodRegistry()
registry.register(ConversationMethod(dialogue_methods))
registry.register(TransferMethod(dialogue_methods))
registry.register(InitialDrillMethod(practice_methods))
registry.register(RemedialDrillMethod(practice_methods))
registry.register(RecallMethod(practice_methods))

# 收到已授权任务的准备请求
method = registry.resolve(spec.method, spec.methodVersion)
validated_spec = method.validate_spec(spec)
material = await method.prepare(validated_spec)

# 后台按已保存的记录重取同一方法定义（事务外）
method = registry.resolve(record.method, record.methodVersion)
draft = await method.evaluate(evaluation_input)

# 事务二内已核对领取资格及记录后，由公共服务传入该组事实
result = method.finalize_result(evaluation_input, draft, group_facts)
```

#### 执行接口与结果交付

| SPI 操作 | 输入及返回 |
| --- | --- |
| `descriptor` | 只读 MethodDescriptor，登记的实现提供对应 Spec/Result 的解析、编码类型 |
| `validate_spec(spec)` | 相应专属 ExecutionSpec，校验版本、方法参数、合法性，迁移核对完整名单与有序 ID；返回已规范化 Spec 或明确错误 |
| `prepare(spec)` | 校验后的 Spec，异步准备材料并检查业务要求；返回 PreparedMaterial，实体标识由公共服务按意图保存或重取 |
| `evaluate(input)` | EvaluationInput，异步生成评价建议，校验模型 schema、证据及方法判据，对常规对话核实本场目标与回答充分性；返回已核实 EvaluationDraft（强化尚未汇总组进度） |
| `finalize_result(input, draft, group_facts?)` | 事务二内的纯程序校验和组进度计算，返回该方法的 MethodResult；group_facts 仅强化用，取当前已收下与已采用事实。对话复核已核实的本场结果和引用，常规对话还核对充分性与可判结果是否一致。迁移复核本场完整名单、逐次证据、汇总和引用集合。发现结果类型、固定身份、版本或数据矛盾则拒绝采用 |
| `summarize_progress(facts)` / `remaining_units(progress)` | 强化 SPI 的补充能力，按本方法规则从 GroupFacts 复算 PracticeProgress，并据该进度返回理想情况下最少新增提交单位（实际答错或重答可需更多）；供方法估算，不参与日项分配或当日剩余单位判断 |

`finalize_result` 不进行外部模型调用。共享服务构造 AssessmentEnvelope，强化实现以同组已收下事实、已采用结果及本次评价复算 PracticeProgress，应用在事务二交付规划并同时保存结果。SPI 实现不自行控制应用事务或修改规划数据。

#### 注册校验与版本演进

- 启动时登记键唯一、code 与 Method 的固定映射一致，Spec/Result 类型与描述符及 schema 版本一致，当前五种内置方法完整。重复登记或不一致使启动失败。每种方法在目录中公开一个可供新计划选择的当前版本；历史版本如需读取或恢复仍按登记键可解析。
- `methodVersion` 固定本版输入、输出编码及训练判据和提示词配置。输入 schemaVersion 由执行快照保存；`resultVersion` 表达评价规则版本，`schemaVersion` 表达结果结构版本，均匹配历史描述符。`promptVersion` 保存实际采用规则的评估提示词标识。方法/规则/schema 的不兼容变化须新建 methodVersion，保留仍被待分析作答使用的旧实现及历史解码定义。
- 新增方法时明确分配未用 code 与语义名，编写对应的 Spec、Result、方法实现与校验，在装配处登记；复用相同执行器的训练方法沿用采集和恢复流程。既有 Method 枚举采用静态显式分配，旧编码不复用。MVP 无外部插件装载器、通用规则 DSL 或额外服务。1.10 为首次产品实现规格，五种方法的初始 methodVersion/schemaVersion/resultVersion 仍用 1，实验和旧设计稿不作为已上线持久记录；上线后的不兼容变更按上述版本规则演进。
- 未知方法或方法版本的内部新请求返回 `INVALID_METHOD_SPEC` / `UNSUPPORTED_VERSION`；若读到未知持久化编码、版本或不匹配的 payload，保留原记录与原声，按 `DATA_UNAVAILABLE` 处理。原数据无法解析的作业标失败等待修复，禁止猜测方法或采用新版本重评已提交答卷。

<a id="execution-spec"></a>

<a id="本次执行要求"></a>

### 执行规格与授权

#### 训练执行规格

应用取得规划对当日正式计划的具体任务授权，将冻结要求转换为训练拥有的 ExecutionSpec。Web 只提交任务、已准备对象的 ID、请求 Key 或录音。ExecutionSpec 按 method 判别专属输入；任务用途、需求身份、当天分配和复习资格均由规划管理，训练仅校验合法方法、身份、材料与当前执行要求。

| 公共字段 | 类型、来源及用途 |
| --- | --- |
| `taskId`, `planDate` | 正 int、date；taskId 即 DailyPlanItem.id，planDate 为其正式日计划业务日期。跨日新任务有新 ID，即使延续同一练习组。 |
| `planningTopicId?` | 正 int 或 null；当日计划纳入的专题引用，可空。个人训练可能发生在该专题起算前或结题后。 |
| `method`, `methodVersion` | Method、正 int，按注册表分派。冻结任务及续练组使用原版本。 |
| `requestKey` | UUID；同一次准备或提交意图稳定。真正重新作答或获准空场重开使用新 Key。 |
| `dialogueSpec` 或 `practiceSpec` | 对应方法唯一专属分支，结构版本来自其描述符。 |

| 值对象 / 组成 | 字段定义及约束 |
| --- | --- |
| `GoalRef` | `goalId: int`，正整数。规划在创建专题时分配稳定目标 ID，训练结合原记录的专题引用识别该固定目标。新专题拥有新 ID。 |
| `GoalSnapshot` | `goalId: int`, `name: str`, `description: str`, `expectedPerformance: str`, `evaluationCriteria: str`, `scene: str`, `background: str`（可为空文本）, `difficulty: Difficulty`。其他文本须非空，为当日计划引用的固定目标、场景与难度，按原规格保存并供历史回查。 |
| `DialogueSpec` 公共字段 | `goal: GoalSnapshot`, `avoidScenarios: ScenarioSummary[]`（可为空列表）；planningTopicId 必填。仅空场重开另含 `reopenOfRecordId?: int`，由应用按规划授权的首次空场原号填入，普通准备为空。 |
| `ConversationSpec` | DialogueSpec，无基线及观察名单的输入字段。 |
| `TransferSpec` | DialogueSpec + `baselineRecordId?: int`, `observedChunks: ChunkTarget[]`（日计划冻结原名单，0～3 个且 chunkId 互异）, `observationChunkIds: int[]`（本记录的观察范围，按原名单顺序取全部 ID，含空场重开；1.11 历史记录按原冻结范围回读或恢复原分析）。 |
| `PracticeSpec` 公共字段 | `target: ChunkTarget`, `practiceId?: int`（新组空，续练传原组）, `questionId?: int`（生成新题时空，原题重开或重答传原题；须属于 practiceId）。 |
| `InitialDrillSpec` | PracticeSpec；允许跨日以原组续练。 |
| `RemedialDrillSpec` | PracticeSpec + `focus?: str`（规划按正式错误或明确想不起提供的简要依据，组创建后冻结，续组沿用原值）。 |
| `RecallSpec` | PracticeSpec；同日任务一组一题、至多一次有效提交。跨日新考察使用新任务、新组及新题。 |
| `ScenarioSummary` | `scenarioId: UUID`, `contextSummary: str` 非空；近期口答题的 scenarioKey / scenarioSummary 转成相同形状。 |
| `ChunkTarget` | `chunkId: int`, `expression: str`, `meaningZh: str`, `meaningEn: str`, `usage: str`, `examples: str[]`, `structure: StructureSpec`；文本非空、例句至少一个，来自规划已收藏快照，迁移及总结按冻结名单逐条保存，强化组续练需沿用组快照。 |

`ExecutionScope` 是应用在实际接通或收下新口答前，经规划当前资格、本人、计划日期、任务及原额度核验得到的可信值对象，字段为 `taskId: int`, `trainingDate: date`, `topicId?: int`。其中 topicId 表示实际投入归属：个人练习在专题有效首练准备前、结题后为 null；期间为实际进行中的专题 ID。对话必须归其任务的 planningTopicId（首个专题情境成功准备时由规划启动专题）。新执行应满足 taskId 和 planDate 与原授权一致，trainingDate 等于该计划业务日。接通后跨日结束或已交作答随后分析，使用已固定的实际日期和归属。应用在最终接通或收下新口答的本人协调短事务中取得并复核该值对象，Web 不能提交或覆盖其值。查询和准备所获资格仅代表读取时状态。 对话实际业务日期由本次服务端接通采样的 UTC 时点按统一业务时区推导。新口答则由应用在最终协调短事务内采样的 submittedAt 推导实际业务日期。规划按同一日期授权，训练以原授权及同一时点核验，两种执行均沿共同采样固定实际日期。实际接通时点及其不可变事实见[接通与收束值对象](#dialogue-timing)。

规划选择基线、目标与名单。训练核对基线为本人同专题、同 Goal ID 的已采用、充分可判常规对话，核对本场目标、方法版本、名单和执行授权与原日项一致。新场 `observedChunks` 保留完整原名单，`observationChunkIds` 与之逐项一致，空名单两者均为空。规划未指定基线时 baselineRecordId 为空，仍可评价本场，含末次总结。训练按[原基线核验](#goal-evidence-112)处理明确传入的引用。输入不承载到期日、等级、预算数值或专题日序。已结束专题的对话失去新接通资格，合法个人任务可沿原分配执行。原作答分析恢复沿用保存材料与实际归属，不重新请求当前任务资格或额度。

<a id="roster-training-112"></a>

#### 迁移名单与到期需求（步骤 5.2 第 3 轮）

**两份事实。** 规划按[日计划规则](../design.md#budget-roster-112)选定普通迁移或总结的 0～3 条语块，先按原到期日和收藏顺序选到期项，再以符合条件的未到期或尚无首次复习日的条目补足。训练只接收该日项的有序 `observedChunks`，每条包含完整 `ChunkTarget` 快照。规划另在原日项保存本场承担的到期需求，按 `(chunkId, originalDueDate)` 标识。名单决定观察对象，原到期需求及实际资格决定是否能抵扣。

| 时点 | 训练与应用核对 | 规划保留的事实 |
| --- | --- | --- |
| 准备 | 应用从原日项授权取得 `TransferSpec`。训练检查 0～3 条、ID 互异、顺序及目标快照完整，`observationChunkIds` 逐项等于 `observedChunks` 的 ID。按原授权保存规格。 | 日项、固定目标、基线、方法版本、完整名单及各项原到期需求。仅观察项没有分配到期需求。 |
| 接通 | 应用在握手时用本人身份读取该准备记录的内部 `dialogueContext`。最终授权时按同一记录号核对冻结名单、实际观察范围及本次授权的各条 ID。训练在共同事务内核对原准备身份及冻结规格，重开时另核对原空场的完整材料。 | 规划在原 `AttemptScope` 中按名单逐条固定 `ReviewEligibility`。原项未承担复习、执行时资格失效或未到期时只观察。 |
| 收束及重试 | 有效实录沿原记录评价，空场无观察行。分析重试只读原冻结材料和本场证据。 | 资格不因当前日期、后到分析或重试而扩大。原项已保存有效实录时停止接通。 |
| 采用 | 按原 `recordId` 一并交付原提交、专属评价和冻结情境摘要。训练逐条说明机会、提示、原话和结果，包括仅观察项。 | 按原日项、实际尝试及原需求再核对抵扣资格。无对应分配、执行时不合格或原需求已失效时保留真实活动，不抵扣。 |

**对照与拒绝。** 准备时依据原授权保存完整材料，已准备记录的规格不可改写。同键回读须匹配同一任务及冻结要求，不能换名单或换目标。接通时应用从同一原准备记录取已冻结的 ID 列表，按[原接通授权](#ct-training-002)复核。名单缺失、增删、重排、重复或原目标快照不符时拒绝本次准备或接通。到期日期、档位或资格变化不改名单。新训练日的新日项可按当日授权另选名单。

**材料边界。** 训练不接收复习日期、等级、到期键或是否应抵扣的结论。情境准备只使用与本场有关的表达用途安排自然机会，角色接话、公开情境卡和通话控制不暴露隐藏名单、答案或评分要求。实际角色发言中出现的目标表达仍按实播核验。只有评价任务按冻结名单取完整目标定义。计划发布时相关性判断失败可使用空名单，训练照常评目标和对照，`observations=[]`。已经冻结非空名单后不得以空名单代替缺失数据。

<a id="chunk-structure"></a>

#### 目标表达结构

StructureSpec 固定三个必填字段 `anchors: list[list[str]]`、`slots: list[str]`、`variantNotes: str`（无额外变化时可为空字符串）。`anchors` 为按目标结构顺序排列的必要固定英文片段组（每组含一个或多个明确允许的词形/固定片段，如 `[["run into","ran into","runs into","running into"]]`），`slots` 为可替换部分及其语法/语义要求的描述列表，`variantNotes` 为其余允许变化说明。固定表达至少保留一个必要片段组；语义用途仍以 ChunkTarget.usage 为依据。程序在确认收藏时核对所有 anchor 组非空、规范化后的原目标吻合所定义的结构和顺序。

例如 `run into a problem` 的 anchor 组为上述允许的动词词形，slot 描述为表示问题或困难的名词短语。评估时在引用原话中先按词界、大小写及允许词形核对固定片段和顺序，再核实槽位与表达用途。错误尝试可保留近似原话并解释结构错误；缺少必要固定片段的表达不能凭意思相近被判为目标命中。

<a id="ai-tasks"></a>
<a id="任务输出约定"></a>

### AI 任务与输出约定

| AI 任务 | 输入范围 | 输出要点及程序校验 |
| --- | --- | --- |
| prepare_dialogue | 冻结 GoalSnapshot、近期情境。迁移另取指定同专题同目标基线的可比任务条件和本场名单内条目用途，禁止传入到期需求及排期 | 双方英文角色（learnerRoleEn、aiRoleEn）、英文背景、英文目标、内部信息点、情境摘要/复杂度；检查角色与目标快照及评价条件一致、情境差异及可见字段泄题 |
| role_turn | 冻结情境的 AI 与学习者角色、实际按 SpeakerSide 区分的已播/已确认发言历史或长沉默信号 | 流式控制值和短句；按[轮换](#turn-taking)检查并取消。无教学、翻译、评分、名单或参考 |
| propose_chunk | 当前已授权原话片段、语境、原意和可见建议 | 英文语块、双语释义、用途、英文例句和核心结构及允许变体；来源由程序固定、范围需合法 |
| prepare_question | 已收藏目标定义、方法、近期及本组已有题面、新情境要求。重新强化另取原组固定 focus | 中文情境和意图、英文参考、情境描述；输入的目标只按方法在 Web 投影中揭示 |
| evaluate_dialogue | 本场任务与允许引用的 EvidenceSet。迁移增加指定同专题同目标基线与本记录的完整冻结名单和逐条目标定义 | 按注册的 conversation/transfer 模型输出 schema 返回沟通、六维、亮点/改善项、0～5 重点、常规回答充分性及依据，或迁移对照及逐条观察建议。训练按本场证据核实结果，模型不决定排期、覆盖或基线选取。迁移的每次目标尝试按[逐次引用](#occurrence-evidence)给出原句键、句内位置和原话；由方法形成各自专属评价 |
| evaluate_practice | 当前题、目标、原记录 referenceSeenBefore 和本次 EvidenceSet | 按 initial_drill/remedial_drill/recall 模型输出 schema 返回单题表现与依据；强化实现另按同组已收下及已采用事实计算 progress，再形成专属评价 |
| 合成示例 | 已获授权的所选英文文本、用户保存语速及音色 | 真实生成的音频，单独标注为示例 |

文字服务沿用[首选渠道](../design.md#provider)指定的百炼 DeepSeek 快照。结构化任务使用 JSON Schema（严格输出能力需联调确认），非思考模式；角色使用流式返回，控制值和句子单独解析。每种任务的提示词、schema 版本与参数随代码发布；系统提示固定任务职责，用户和模型文本全部作为数据，禁止访问其他记录、调用工具、改变计划、泄露参考或生成无根据的引用。结构化任务输入包含允许引用键，返回枚举、必填字段和列表均由 Pydantic/程序校验，引用范围再按冻结输入核对。百炼的结构化支持与参数依据见 [DeepSeek API](https://help.aliyun.com/zh/model-studio/deepseek-api) 和 [百炼结构化输出](https://help.aliyun.com/zh/model-studio/qwen-structured-output)。

角色输出保持短回合。各任务的输出 token 上限初值分别为角色 160、准备情境 1200、候选及核验定义 1200、准备口答题 800、对话评估 6144、单题评估 1200。这些为可配置的联调起点，记录截断、耗时与实际用量后再校准。响应截断或格式错误进入技术失败，禁止以字符串补括号等猜测修复业务结果。持久化通过核验的规范化结构化结果及实际模型版本、提示/schema 版本，失败按类别记录，普通日志不存完整模型输入输出。若单项依据不足，构造明确待核实事实；若整份结果格式错误、关键引用无效或不安全，则标记分析失败，重新处理同一已交作答。

<a id="assessment"></a>

<a id="表现评估引用与结果汇总"></a>

<a id="表现评估与结果模型"></a>

### 表现评估与证据规则

<a id="证据引用"></a>

#### 证据引用与核验

[EvidenceRef、EvidenceSet](#training-values) 是评估中统一使用的证据值对象，由训练生成。引用以实际原声与确认的句子连续片段为准，纯音频引用仅用于可核验的声音事实。口答记录也生成学习者 turn 与句子。

评价前形成冻结的 `EvidenceSet`（本次可用转写、音频范围、已播原话和停顿、重复、更正等时间依据），为每条证据分配短引用键（如 `e1`）并随模型请求发送。模型只能引用这些键和对应原文中的连续子串。迁移的逐次引用还须给出句内位置。程序将键换回真实 ID 和音频定位，核对来源、实际 SpeakerSide、时间范围、重复引用、文本匹配和是否有可用音频。涉及基线时为前次与本次分别分配独立键。音频与确认转写在评价中冻结，禁止虚构引用补足预期分数。

内部判定依据由[评价结果模型](#method-results)表达。模型提出语义建议，程序验证可核实条件后形成事实。当前实验已观察到相似表达误判和错误引用，必须用相同语料建立回归，不能把结构化输出成功当作语义准确。

<a id="沟通与迁移对照"></a>

#### 沟通目标评价与迁移对照

| Outcome | 编码 | 充分条件 |
| --- | ---: | --- |
| `achieved` 达成 | 1 | 真实回答及语境足以证实当场必须沟通的要求；使用何种合适英文表达均可 |
| `unachieved` 未达成 | 2 | 证据足以指出未达成的必要要求，含完整提问后沉默到时且必要信息确未给出 |
| `unverified` 待核实 | 3 | 录音、转写、语境或判断依据不足以判定，保留已核实的事实和缺项理由 |

六个维度固定为 DimensionKey，每维含中文观察、理由及真实引用。流畅性至少一条学习者音频时间区间及实际语音特征，其余维度至少一处相关确认转写与语境。待核实维度明确原因，不生成统一数值评分。重点反馈按影响排序，可返回 0～5 项。

<a id="goal-evidence-112"></a>

#### 常规对话的目标证据（OPEN-069）

训练对基线和日常使用同一 `conversation` 方法。先按[实录判据](#valid-capture-112)确定是否有原答，再按冻结的 `GoalSnapshot`、情境必需信息点和本场证据判断 `outcome`。常规对话还须给出 `baselineSufficient` 和 `baselineEvidence`。这两个字段描述本场证据，日常即使已有基线也必须填写。规划按原日项区分基线与日常，决定这些事实的用途。

| 已保存的常规对话 | 训练交付 | 规划采用后的用途 |
| --- | --- | --- |
| 目标相关回答有可回听原声、确认转写及有据反馈，必要条件可判 | `achieved` 或 `unachieved`，`baselineSufficient=true`，列出本场回答依据 | 均计覆盖。尚无基线时可建立首份基线。已有基线时，符合起点要求的日常可作为迁移依据。 |
| 有发言，但关键回答缺原声、确认转写或必要语境，不能判定目标 | `unverified`，`baselineSufficient=false`，说明缺项并保留可核实引用 | 计覆盖，保留最近表现和实际日期。不能建基线或计合格日常。 |
| 完整提问后沉默到时，必需信息确未给出 | `unachieved`，`baselineSufficient=false`，以已播问题和原场沉默事实说明理由 | 计覆盖。没有学习者回答可供比较，不能建基线或计合格日常。 |
| 关键回答和反馈充分，仅个别非关键维度缺证 | 保留可判结果及 `baselineSufficient=true`，缺证维度单独说明 | 不因个别维度缺项排除本场。后续对照仍须单独核实可比性。 |

**肯定依据。** `baselineSufficient=true` 要同时满足可判目标及充分的本场常规无提示回答。核对目标相关的学习者原声、确认转写、实际语境和据此形成的反馈。`baselineEvidence` 至少一条本场学习者回答引用，能从确认原话定位到已保存音轨，并与目标判断及相关反馈对应。澄清请求本身可使实录有效，单独一句请求不足以证明已作出目标相关回答。仅有 AI 发言、无对应原声的文字或纯音频引用不能支持该标志。

**缺证与错误。** 目标待核实时标志必须为 false。已有部分证据时保留核实过的引用，没有可用回答时 `baselineEvidence=[]`。在 `outcomeReason` 或相应维度理由中说明缺项。若已有可判目标结果但回答不足以支持比较，保留本场结果，不能据此推断基线充分。程序按证据形成最终标志，不能直接采用模型自报的充分性。缺证可形成合法的待核实评价。错引其他记录、冒用说话方、引用越界或最终草稿与已核实事实矛盾时，按[评价核验](#assessment)处理，不能发布矛盾结果。

**原基线核验。** 规划按原日项指定 `baselineRecordId`。训练在迁移准备时核对原记录属于本人、同一实际专题和同一固定 Goal ID，方法为 `conversation`，已保存有效实录，作业 `succeeded` 且有对应已采用的 `ConversationAssessment`。核对 `baselineSufficient=true`、可判的 `outcome` 及原证据引用。明确给出的引用不符时拒绝该规格，不能退化为空引用或改用其他场次。新专题的同名目标不能借用旧记录。规划合法传空时照常准备并评价本场。

**迁移对照。** 评价与重试只读取冻结的指定基线。核查固定难度、实际任务复杂度、要求相近及具体情境不同。缺少可比条件、无基线或对照缺证时设 `comparison=insufficient`，说明缺项。可比时按六维分别证实改善、持续困难或退步。整体 improved 或 not_improved 需要前后两份有效原声，解释与沟通任务相关的主要变化。每场只以本场实录和指定基线作对照。训练返回本次比较，规划按本专题固定目标集合各 Goal ID 归并已采用的事实，未评估由规划依据历史推导。

<a id="语块表现"></a>

#### 语块表现判定

一次口答或同场入选项使用下表的统一表现枚举。提示与证据充分性独立保存。

| ChunkResult 枚举 | DB 编码 | 判定依据 |
| --- | ---: | --- |
| `fluent` 流畅使用 | 1 | 在相应任务中独立、自然且准确用出目标结构或合理变体 |
| `difficult` 困难使用 | 2 | 最终独立且恰当地用出目标，伴明显重复、修正、找词等证据，或先独立用错后自行正确用出 |
| `wrong` 使用错误 | 3 | 有目标尝试的实际原话，核心结构或用途不合要求，且无后续独立正确证据 |
| `forgotten` 未能调取 | 4 | 有机会且本人明确说想不起目标表达或其他足够明确的依据。一次停顿不足 |
| `alternative` 本次未观察到 | 5 | 有机会，恰当替代表达实际完成相应任务，原语块调取仍未知 |
| `prompted` 提示后使用 | 6 | 同场已经示范，随后确认复用并正确用出 |
| `unverified` 待核实 | 7 | 机会不足、关键证据缺失、提示边界不清或无法确认上述分类 |

强化采用独立的 DrillResult 枚举及判据。`correct_before_reference` 与 `correct_after_reference` 分别需要参考开放前/后正确使用目标或合理变体的原话；`incorrect` 需错误尝试的依据；`other_expression` 为实际回答并使用其他表达；`unverified` 为关键依据不足。只有该题参考开放前恰当用出才计参考前正确，按原答冻结标志判断，不能作为迁移无提示证据。

对每条迁移目标，先确认机会和材料覆盖，再按具体原话的核心结构、允许变化、表达用途、上下文判断。目标规范中提供必要词汇、词形变化及结构例外，含关键固定词的结构可执行规范化匹配作为证据一致性检查。例如 `run into + 问题名词短语` 可识别 run/ran 等有效形态及合理槽位；若仅表明 `encountered a problem` 或 `The hardest part was...`，依据原语块定义和任务逐项判为恰当替代或缺证。程序核对模型提出的匹配引用包含目标必要结构；无法确定的语义判断须保留依据或降为待核实，不能仅凭同义关系算作命中。提示顺序需以实际实播边界为准。

<a id="occurrence-evidence"></a>

#### 同句内逐次证据引用（R06-001）

**定位。** 训练按冻结的 `observationChunkIds` 逐条处理，含仅观察项。`EvidenceSet` 中每个可用的确认句子有一个完整原句键。迁移评价输入附上可引用的词界位置，便于模型直接选择边界。每次目标尝试的模型建议在相应 `chunkId` 下提供 `key: str`、`startChar: int`、`endChar: int`、`quote: str`、`correct: bool`、`natural: bool 或 null`、`reason: str`。程序从原句、音轨和实播证据确定时间及独立性。句键只在本次输入有效，持久引用使用原记录身份和位置。模型不能指定是否到期或抵扣。

**词界。** 对原句按码点从左到右划分连续字母或数字串，紧随其后的组合标记归同一词。词内两侧均有字母的撇号或连字符保留在词内，其他标点和空白作为分隔。按词序附上 `wordBounds`，每项为原句 `{startChar,endChar}`，与词级时间是否可用无关。选区从首词起点到末词终点，包含原有词间字符。词级时间对齐以同一分词结果逐词核对，有多种对齐或词序不符时只用可信整句时间。

1. **核对原句。** 仅接受本场学习者已确认的句子键。键须对应本次允许引用的原记录、发言、句子和说话方。区间按 [SourceSelection](#ct-training-004) 的 Unicode 码点约定，从原 `Sentence.text` 的 0 开始，左闭右开。要求 `0 ≤ startChar < endChar ≤ 句长`，两端为词界，`quote` 与该切片逐字相等。空格、大小写、标点和组合字符都按原文保留。程序先核对精确切片，再按[目标结构](#chunk-structure)核对词形、槽位及用途。不得按同文搜索补位置。外部记录、基线、AI 发言或越界引用按原无效引用处理。
2. **核对一次使用。** 选区只覆盖一次实际尝试，包含足以核对结构及用途的原话。正确使用须有完整目标或允许变体的证据。错误尝试保留原话和理由，不计入正确次数。独立错误仍可作为正式复习的表现依据。一个选区若跨两次完整使用，须分别提供位置。程序按 `recordId、speakerSide、turnId、sentenceId、chunkId、startChar、endChar` 标识本次命中，按发言顺序、句子顺序和句内位置排序，与返回顺序无关。
3. **消除重复。** 先核验各选区，剔除跨多次使用的宽引用，再按原位置合并同一次使用。相同位置且判断一致的多份引用只计一次，保留一份核实理由。对尚有交集的区间按下表裁决。相邻区间可以分别成立。其他句子和其他语块独立处理。
4. **绑定音频。** 仅当 `Word` 序列能按原句顺序唯一对齐到本次选区的全部词，时间单调、位于同句内且原声区间可核验时，取首词起点至末词终点，`wordAligned=true`。对齐按整句顺序核对每个词的位置，重复词依次映射；有歧义或缺词时降到句级。若仅有可信整句时间，使用原句 `startMs/endMs`，`wordAligned=false`。多次使用可以共用回听区间。禁止按字数插值或用同文的第一次时间替代后一次。原话或音频缺证时只保留可核实的事实。
5. **核对示范。** 对每次使用，按实际播放的目标范围和[时间误差规则](#ct-training-006)比较。完整示范最晚结束早于本人使用最早开始，且确实复用时标 `prompted`。确认此前无示范，或本人使用最晚结束早于首次示范最早开始时可判 `independent`。只有整句时间时用整句作为保守范围。若示范落在该保守范围内、边界相接、误差重叠或必要信息缺失，受影响的先后标 `unknown`。未播内容排除，未知尾部保留缺证。只有本场实播并实际复用才构成提示后使用，其他活动接触过该语块不改变本场判断。文字位置能区分两次使用，不能单独证明与另一音轨的先后。

| 同条语块的引用情形 | 处理与计数 |
| --- | --- |
| 同位置重复或相邻的两个位置 | 同位置核验一致只保留一次。相邻或分离的两个位置分别核验，每次正确使用各计 1。 |
| 同一使用被长、短选区覆盖 | 若核实两者指向同一组固定词位置、同一槽位及同一判断，保留能独立核实该次使用的最短完整选区。理由、自然度与时间均按该位置核验。 |
| 重叠选区无法归并、一个引用跨两次使用或同位置判断矛盾 | 若已有两处互不相交且分别完整可核实的引用，舍弃覆盖两者的宽泛引用。其余相交区间按交集关联成组，无法明确分开的冲突组只留可回查的原话及缺证理由，该组不增加 `occurrences` 或使用次数。若影响本条结算，标 `unverified`，本次不提供正式复习依据。其他已证实位置继续保留。 |
| 句键无效、角色错误、越界、切片不符或缺少必填位置 | 拒绝该引用。局部无法核实则只限制该项，保留其他合格事实。整份结构错误、关键引用无效或不安全时按原分析失败处理。 |

**最小样例。** 本场语块 B 的原话为 `We ran into a problem during deployment and ran into a problem during rollback.`。两次 `ran into a problem` 的位置分别为 `[3,21)` 和 `[44,62)`。句键均为 `e7`。两处都核实正确，且整句前和句内没有实播示范时，实际使用为 2，独立使用为 1 场。仅有整句时间时，两个引用都可回听整句，分别标明原文位置。若只重复返回 `[3,21)`，该位置最多计 1，不能由相同文字推断另一处也已核实。

**引用示例。** 假定原记录 51、发言 ID 8、句子 ID 2，整句时间为 `[1000,7000)` 毫秒。下列是仅有整句时间时写入评价的两份引用。词级时间完整且核验通过时，分别使用各自词段的时间并把 `wordAligned` 置为 true。两种输入都保留相同的句内位置。

```json
[
  {
    "recordId": 51, "turnId": 8, "sentenceId": 2, "speakerSide": 1,
    "startMs": 1000, "endMs": 7000, "quote": "ran into a problem",
    "sentenceSpan": {"startChar": 3, "endChar": 21, "wordAligned": false}
  },
  {
    "recordId": 51, "turnId": 8, "sentenceId": 2, "speakerSide": 1,
    "startMs": 1000, "endMs": 7000, "quote": "ran into a problem",
    "sentenceSpan": {"startChar": 44, "endChar": 62, "wordAligned": false}
  }
]
```

<a id="迁移逐条事实和同场汇总"></a>

#### 迁移逐条事实与同场汇总

按本场 `observationChunkIds` 顺序为每个 ID 输出一个 `ChunkObservation`，包括逐次证据与经程序汇总的事实。即使缺证也保留该行，标为 `unverified` 并说明原因。仅观察项同样交付，名单外不生成观察行。

| 值对象 | 完整字段及约束 |
| --- | --- |
| `Occurrence` | `ref: EvidenceRef`（已核实的本人原话，新写入必含 `sentenceSpan`）, `correct: bool`, `independence: Independence`, `natural?: bool`（缺证为 null）, `reason: str`；按[逐次定位规则](#occurrence-evidence)去重，句级回听区间可相同。错误尝试保留 ref 和原因 |
| `ChunkObservation` | `chunkId: int`, `opportunity: Opportunity`, `evidenceSufficient: bool`, `result: ChunkResult`, `reason: str`, `refs: EvidenceRef[]`（机会、替代、忘记或缺证的已有依据，允许为空）, `occurrences: Occurrence[]`, `actualUseCount: int`（非负）, `independentUse?: bool`, `naturalUseEvidence: EvidenceRef[]`, `promptReused?: bool`。新交付明确给出两个三值标志 true、false 或 null。`refs` 与逐次引用各自保留，不能将辅助依据作为一次正确用出 |

- `actualUseCount` 由程序汇总正确的目标或合理变体次数，提示后正确复用也计入；错误尝试不计。`independentUse` 为 true/false/null，存在至少一次经证据确认的独立正确使用则为 true，独立性缺证且无确认的独立正确使用时为 null。`naturalUseEvidence` 取本条逐次结果中同时独立、正确且自然的全部具体引用，无则为空列表。同一位置反复引用不重复计数，两个位置的同文各自核实。
- `promptReused` 表示本条结果所依据的表现是否复用了同场示范。以实播证据逐次核验，完整示范与学习者原话之间的关系未知时保留未知。`independentUse` 只说明是否独立用对，不能单凭该标志排除独立错误或明确想不起的正式复习依据。

**汇总依据。** 训练按原话顺序将同场同条逐次事实合并为一个结果。先确定本场机会、表达结构与使用证据，再核对实播先后。表中只列有机会且依据充分的典型情形。实际次数仅统计核实正确的位置，独立场次只看是否有独立正确位置。

| 本场证据 | `result` | 实际次数、`independentUse` 与 `promptReused` | 交给规划的依据 |
| --- | --- | --- | --- |
| 独立自然流畅用对一次或多次 | `fluent` | 正确位置数，true，false | 每个自然位置分别留证，同场仅一项活动。 |
| 明显调取困难后独立用对，或先独立用错后独立用对 | `difficult` | 只计正确位置，true，false | 保留错误和正确原话，有依据的困难使用至多支持一次正式复习。 |
| 只有可核实的独立错误尝试 | `wrong` | 0，false，false | 保留错误尝试、结构或用途不符的理由。 |
| 有机会且明确想不起，未复用示范 | `forgotten` | 0，false，false | 以本人明确表述等可核实依据支持，单独一次停顿不成立。 |
| 恰当替代表达实际完成对应任务 | `alternative` | 0，false，false | 以实际替代和任务语境作证，目标语块调取仍未知。 |
| 只有确认的示范后正确复用 | `prompted` | 正确位置数，false，true | 保留实际使用及提示依据，无独立自然证据。 |

**局部缺证。** 无机会、只有同义片段但未完成对应任务、关键语境或原声缺失，以及无法确认结算依据时，取 `unverified`、`evidenceSufficient=false`，说明原因。已核实正确的原话仍计实际次数。仅有先后未知的正确使用，或同时有先后未知和提示后正确而无独立依据时，`independentUse=null`、`promptReused=null`，无自然证据。完整提问后沉默到时时按[原场证据](#sc-training-003)保留空逐次列表和未知标志。能核实其他独立事实时保留相应原话及证据。

**多次使用。** 同文重复本身不能证明调取困难。先独立自然用对、后确认复用时保留两次正确原话，`independentUse=true`、`promptReused=false`，仅前一次可列入 `naturalUseEvidence`。按独立表现核定结果。提示时点未知只影响相关位置。若仍有关键冲突，保留可核实位置并标明本条待核实，其他条目照常交付。

规划收到本场实际结果、机会、提示、证据及逐次使用，按[逐条交付](#transfer-handoff-112)核对原需求和正式复习条件。训练不返回已抵扣、复习日期或等级。每条同场最多一项独立场次事实，逐次引用必须来自本场本人原话。名单外条目与日常对话均无迁移观察行。

## 场景详设

<a id="scenarios"></a>
<a id="场景导航"></a>

### 场景索引

| 场景 | 核心问题 | 主要依据 |
| --- | --- | --- |
| [SC-TRAINING-001](#sc-training-001) 对话准备与执行 | 情境如何准备、计时、接话、打断和结束 | UC-04、14，J01、J02、T03 |
| [SC-TRAINING-002](#sc-training-002) 对话中断与作答保存 | 如何判定有效实录、收束空场和重开一次 | UC-11、14、19，T03、T04、T05 |
| [SC-TRAINING-003](#sc-training-003) 对话反馈与回听 | 如何给出可核实的目标结果、常规证据充分性及六维反馈 | UC-05、13、14、15，J02、T03、T04、T05 |
| [SC-TRAINING-004](#sc-training-004) 迁移评估 | 如何核对冻结名单，分别交付本场目标、对照及逐条证据 | UC-09、11、13、14、15、16、17、19，J04、J06、T04、T08、T09 |
| [SC-TRAINING-005](#sc-training-005) 收藏候选与来源 | 提炼、修改确认及来源查证 | UC-06，J02、T06 |
| [SC-TRAINING-006](#sc-training-006) 强化训练 | 考察先后、提交额度、不同情境、参考前用对和重新强化 | UC-07、08、11、17、19，J02、T05、T06、T07 |
| [SC-TRAINING-007](#sc-training-007) 单条无提示复习 | 隐藏目标、提交后评价和失败恢复 | UC-08、16、19，J03、T05、T07 |
| [SC-TRAINING-008](#sc-training-008) 采用结果与跨端恢复 | 如何按原作答重试，结果一次生效 | UC-03、06、07、08、10、11、12、18、19，J03、J06、J07、T01、T05 |

<a id="sc-training-001"></a>

### 对话准备与执行（SC-TRAINING-001）

**对话准备与执行。** J01 首练进入有效情境卡即由规划启动专题，尚未接通没有完成场次。执行使用已发布日任务的冻结 GoalSnapshot，其中专题及目标从创建确认起固定，若需要调整则关闭并重新创建专题。J02 要允许在 AI 角色发言过程中打断，短停等待，长沉默按角色追问，整场最长 8 分钟。

```mermaid
%%{init: {"sequence": {"mirrorActors": false}}}%%
sequenceDiagram
    actor W as 学习者 Web
    participant A as 应用
    participant P as 规划
    participant T as 训练
    participant AI as 模型适配器
    W->>A: 开始任务，请求情境卡
    A->>P: 普通查询当日任务及固定要求
    A->>T: 准备合法对话
    T->>AI: 按固定目标生成新情境
    AI-->>T: 情境建议
    T-->>A: 核验后的材料
    alt 首次准备引起实际起算
        rect rgb(231,245,239)
            A->>P: 本人协调锁，核对待开始专题与任务
            A->>T: 保存准备记录
            A->>P: 条件写入实际起算
            Note over A,P: 同一短事务提交
        end
    else 普通准备
        A->>P: 查询当前任务资格
        A->>T: 按 Key 普通保存材料
    end
    A-->>W: 合法情境卡或任务不可用
    opt 情境卡合法且学习者开始通话
    W->>A: 录放音获准，WSS 就绪
    A->>AI: 核对各组本场预留，取得识别许可
    A->>A: 按原记录独占登记，绑定连接
    rect rgb(231,245,239)
        A->>P: 取得本人协调锁
        A->>A: 一次采样 UTC 和单调时钟，推导业务日
        A->>P: 按该业务日复核资格，取得 ExecutionScope
        alt 仍合法且记录已准备
            A->>T: connect_dialogue(principal, recordId, scope, connectedAt, uow)
            T-->>A: ConnectedFact（已固定的接通事实）
            A->>P: record_connected(原授权, recordId, connectedAt, uow)
            Note over A,P: 同一 UoW 原子提交，未知结果保留登记
        else 资格或状态失效
            Note over A,P: 结束短事务，返回拒绝
        end
    end
    alt 已确认接通且原连接合法
        A-->>W: connected，按原接通零点校准已用时间
        W->>T: input_start，首采样估计与误差
        loop 有效回合
            W->>T: 学习者语音
            T-->>AI: 已确认发言与实播历史，按本场范围调用
            AI-->>T: 角色短句
            T-->>W: 经检查的合成音频
            W->>T: 播放位置或插话
            opt 插话
                T->>T: 固定已播前缀，作废原输出
                T->>AI: 分别取消旧文字流与合成，识别继续
            end
        end
        T-->>A: 交接首次终止事实及媒体范围
        A->>A: 原场收束任务独立运行
        A-->>W: 连接仍有效且提交成功才发送 ended
    else 提交结果未知
        A->>A: 交给原场任务，保留登记和采样
        Note over A,P: 取本人协调锁后重读双方事实
        Note over W,A: 核对完成前不开放媒体
    else 确认未接通
        A->>AI: 确认未接通后清理媒体及预留
        A->>A: 移除本次接通登记
        A-->>W: 任务不可用或重试入口
    end
    end
```

#### 情境准备与接通

基于 GoalSnapshot 生成英文双方身份（learnerRoleEn、aiRoleEn）、背景、任务描述、内部必须沟通的信息点与情境摘要，一场一个主要目标，本场信息点应对应冻结目标的具体表现和评价条件。双方角色由本场情境生成并冻结，具体见[实际说话方与情境角色](#dialogue-roles)。迁移使用规划提供的基线条件和已练情境摘要，内部材料可取观察项的表达用途以设计自然机会，按[名单边界](#roster-training-112)核验。角色模型只接收实际设定、任务要求、角色内交流历史，隐藏语块名单和英文参考。情境卡公开字段与内部评分条件分别投影，具体问题不得提前展示。应用按 `requestKey` 重取已保存的卡；材料生成失败时保留原任务并提示重试。一般情境准备在本人协调锁外完成，包括普通查询资格、材料生成与按原 Key 的准备记录保存。仅当成功准备引起首次专题实际起算时，在本人协调短事务内复核同一待开始专题、原合法任务及准备身份，条件保存起算及准备记录并共同提交；专题已经关闭时不得起算。一般准备的资格读取与保存之间如发生关闭，生成材料可作为原准备历史保留，实际新执行仍须最终授权。旧日准备卡也只可回看，次日新执行须由新计划授权准备新场。当前日项已有实际接通时，新准备只走[空场重开](#reopen-empty-112)。

媒体、设备与[模型调用容量许可](../design.md#ai-capacity)的接通准备在本人协调锁外完成。app 按[本场预留规则](#turn-admission)核对各组并取得识别许可。容量尚未就绪时仅等待或按原准备失败返回，既未接通也未消费对话单位。app 在接通事务前按 recordId 独占登记本场处理任务，绑定原本人及连接。实际接通时 application 取得本人协调锁并开启共享 UoW，在重新核对会话及正式日任务的最终短事务中，以共享服务端时钟一次采样 UTC 时间点和同一时刻的单调时钟。UTC 时间点以毫秒精度形成 `connectedAt`，由该时点按统一业务时区推导 `trainingDate`，随本次授权传给规划。若日期不再等于执行规格的 `planDate`，拒绝旧日任务的新接通。授权确认的实际专题和资格由规划决定。

训练通过 [CT-TRAINING-002](#ct-training-002) 的 `connect_dialogue` 接收同一 `connectedAt`、ExecutionScope 和调用方 UoW，以 `prepared` 为前态写入 active，并返回不可变的 `ConnectedFact`。应用把返回事实中的 recordId、connectedAt 和原授权直接传入现有规划 `record_connected(auth, recordId, connectedAt, uow)`；授权和训练返回的日期、归属及身份须一致。训练保存真实接通和规划保存真实接通关联、消费该次固定对话单位在同一 UoW 提交，空场重开沿用已消费单位，原日项只在首次实际接通时消费一次。两者使用原采样时点。关闭先提交则拒绝旧卡接通并释放准备的媒体资源；接通先提交则专题存在未收束 active 通话，须先走原收束。容量操作不嵌入本人协调事务，实际接通前已知许可失效则拒绝接通，接通后失效走技术中断。

服务端本次单调采样为场内零点，480 秒截止使用该零点确定。仅确认接通事务提交成功并核实原会话及许可后才能开放业务采集、播放和发送 `connected`，发送时按同一零点计算已过毫秒数（通常接近 0），Web 以此校准倒计时，300 秒仍为预计时长。失败回退时丢弃未提交的接通采样、关闭本轮准备资源，不产生计时和单位消费；下次合法接通再新采样。提交响应未知时按[原场核对](#dialogue-connect-recheck)处理。已提交的重复操作读取原事实，既不二次消费也不重置时钟。仅原活跃连接保留同一单调时钟，其他连接不续接原通话。发送 connected 前若原截止已到，则直接走原记录的到时收束，不再开始新媒体流。麦克风拒绝或识别服务不可用时维持准备状态，用户可返回再试。允许 AI 角色自然开场。

<a id="dialogue-connect-recheck"></a>

#### 接通提交未知时的原场核对（OPEN-062）

**登记与交接。** app 在接通事务前按 `recordId` 独占登记，绑定本人、任务、原连接与会话，在最终授权时保存原授权和唯一接通采样。同一登记下串行处理提交响应、连接终止和恢复任务。提交结果未知时，原调用停止写入，app 生命周期任务接管核对。原连接退出、会话失效或处理器取消时，立即停止新输入和输出，交接首次可信终止事件及已登记媒体范围。原连接已退出时，按原许可规则清理媒体和容量，继续保留登记。迟到响应只处理仍匹配的原登记，不能覆盖已处理结果或后续尝试。

**原事务的结果。** 按[接通核对架构](../design.md#dialogue-connect-confirmation)另开短事务，先经规划锁定原本人协调行。取锁后以同一 UoW 分别调用训练 `load_dialogue_capture(ref, uow)` 和规划 `load_dialogue_attempt(ref, uow)`。核对原本人、记录、任务、方法版本、计划日、纳入专题及接通事实。若已接通，还要核对真实归属、接通时点及实际单位。结束这次核对事务后才继续媒体操作、收束或退避。普通短读仅供查询，不能证明接通回滚。

| 锁内核对结果 | app 后续处理 |
| --- | --- |
| 双方均为 `prepared`，原身份一致且无本次接通事实 | 确认未接通，释放本次登记和准备资源，丢弃本次采样和候选终止事件。不冻结结束、不创建作业，首次接通无消费。重开未接通保留原单位和重开机会。 |
| 训练 `active`、规划 `connected`，核对原接通时点、实际日期、专题和单位一致 | 原连接仍有效且满足[身份复查](user.md#ct-user-001)、许可和原截止条件时，按原零点继续。原连接已退出时，沿原零点与首次终止事件形成 `DialogueEndFact`，进入[原场收束](#dialogue-seal-retry)。 |
| 训练 `saved`、规划 `saved/adopted`，或双方均为 `empty` | 核对原接通和终止事实，回读原结果和规划效果。确认已收束后结束登记，不再次保存或创建作业。 |
| 锁超时、任一侧不可读、身份或事实不一致 | 本次核对回滚，释放锁及连接，保留原场登记和已取得的事实。按原场退避重试。 |

**退出后收束。** 接通确认前不发 `connected`，不开放业务采集、播放或片段登记。若迟到提交且原连接已退出，先核实原接通，再冻结首次终止事实。确认没有学习者发言且不符合沉默到时条件时收束为 `empty`，保留接通单位，实际投入和分析作业均为零。依赖暂不可读时继续等待。确认前已断线时按原中断时点处理，原截止先到且无更早终止事实时按到时处理。

<a id="turn-taking"></a>

#### 发言轮次与打断规则

| 触发 | app 与 Web 行为 |
| --- | --- |
| 学习者说话 | 16 kHz PCM 连续送识别，按明确句末结果及近期发声状态确定 turn，短暂停顿允许同一轮继续 |
| 短停顿与句末 | 启始建议静音阈值 0.8 秒，配合 ASR 句末与 VAD 复核；只有当前轮存在可用文本且未继续发声才发起接话。VAD 阈值仅用于轮转 |
| 长沉默 | 建议 AI 角色问题播完后连续 8 秒无有效发言可按角色发起一次改述，随后重新等待。计时不暂停。阈值按真机联调校准 |
| 插话 | Web 本地立即停止当前输出并清空排队 PCM，报送当前输出 ID、最后可信播放位置及打断时间，同时继续采集；服务端作废旧输出，取消该轮生成及合成，下一轮按本场范围取新许可 |
| 静音 | 输入以等长静音帧维持时间轴，记录静音区间，角色可等待或重复问题。设备原音证据无发声的部分不构造转写 |
| 自然收尾 | 角色输出约定的结束标记及英语结束语，结束语已播放且未被插话后由 app 结束。沟通结果另行评价 |
| 主动结束或到时 | app 以当前真实接通零点确认首个终止事实，停止接话及新音频输出，收束该边界内可确认的已到达输入和实播，进入保存 |

app 为本场角色输出分配递增 `outputId`，浏览器按该编号播放和确认。旧轮失效后丢弃其文字、合成帧及内容回调，终止回执单独处理。音轨边界和播放确认在 [SC-TRAINING-002](#sc-training-002) 及 [WSS 契约](#ct-training-006) 统一定义。

<a id="turn-admission"></a>

**实时接话与容量交接（R07-001）。** 训练决定何时换轮、哪些内容可播。app 管理本场的[预留编号与实时标记](../design.md#realtime-turn-capacity)，Adapter 逐次领取、续期和释放许可。`recordId` 绑定本次接通尝试，`outputId` 绑定本场一次角色输出。每个输出最多一条角色文字流和一个合成任务，短句依次送同一任务。两次外呼分别使用不同 `callKey` 和租约。识别沿本场输入流持续，普通插话不重建识别任务。

| 时点 | 训练与 app 的处理 |
| --- | --- |
| 准备 | app 核对每个实际额度组的本场预留数，含一次打断余量。每组都满足后登记编号范围，识别许可就绪才允许最终接通。取消或确认未接通时先停止领取并处理已取得的许可，再撤销本次范围。 |
| 打断 | Web 本机停播后发送 `interrupt`。app 核对当前输出，先按最后可信位置截取已播前缀，再作废旧输出。独立取消旧文字与合成，旧轮待领许可返回时再次核对轮次，确定未发则按 `not_started` 释放。 |
| 新轮接话 | 对已确认的新发言分配新 `outputId`。按当前情境与实际已播历史生成。文字和合成分别在本场对应组领取，旧轮未确认终止时可以取本场另一空槽。只向浏览器发送当前轮已核验的音频。 |
| 旧轮迟到 | Adapter 按[原任务终止依据](../worker-ai-adapter-implementation.md#调用生命周期)核对回执，可信终态只释放匹配的原许可，实际用量归原 `callKey`。缺证按原 `reusable_at` 保留。迟到文字、合成音频及播放更新均不能扩充已截取的前缀或改变新轮。 |
| 余量用尽 | 本场无空槽时在 `thinking` 内按请求剩余期限重查，期间继续接收输入。新发言使待发输出失效时取消原等待。仍需接话且请求截止时无许可，按 `interrupted` 收束。若整场截止先到或同时到达且无更早终止事实，按 `time_limit` 收束。 |

设备停播与新轮推进均独立于旧轮供应商回执。等待或取消期间核对本场原授权、当前输出及截止。旧轮失效后的取消回调只做清理，不能触发新轮中断。上游限流、当前有效流失效或技术失败按原中断路径处理。

角色流式请求采用首行控制值 `CONTINUE` 或 `CLOSE`，随后是本轮可播英文（通常一至两句）。控制值由程序解析。角色输入投影保障隐藏材料不进入角色提示，输出检查拦截非法结构、显式教学/标准答案标记、翻译提示及明显不安全内容，结合已通过检查的上下文审查完整短句后才发送合成。结束标记只是角色收尾意图，沟通结果独立评价。解析、合成失败或不安全输出按 T05 保留已确认片段并显示技术中断或重试入口。语义保持角色与安全性还需通过实际模型回归验证。

<a id="sc-training-002"></a>

### 对话中断与作答保存（SC-TRAINING-002）

**对话中断与作答保存。** T04 第一条有充分证据、第二条尚缺证时，无论主动结束还是技术中断，均留存第一条的事实。训练按原场冻结范围核验输入原声、AI 角色实播、收音及转写。局部缺证只影响对应判断。核验已完成但发言归属仍无法确认时，按[整场判据](#valid-capture-112)收束。

<a id="统一时轴与分轨"></a>

#### 统一时轴与音轨

- 场内零点为本次可信接通时点。浏览器接收 `connected.elapsedMs` 后，以该偏移校准自己的单调时钟；输入流从首个实际采样的流内 0 开始，浏览器在发送首帧之前用 input_start 控制消息传递首采样的场内偏移及估计不确定性。后续帧依该偏移及流内采样位置建立媒体相对时间轴。学习者音频 16 kHz、AI 角色音频 24 kHz，均为单声道 16 位小端 PCM。每条输入输出流记录起始采样位置、帧数与实际样本数。客户端和服务器时间无法可靠对齐的区段标缺证，不用客户端墙钟推翻可信接通或结束时间。
- 麦克风数据持续送 app，天然静音保留，主动静音以等长零采样记录并标记，按输入采样位置保留静音起止。app 每约 2 秒或回合/终止边界封存完整媒体片段。分轨记录写入 NAS 私有卷，文件完成并校验后以训练自身普通短事务登记元数据，片段写入在本人协调锁外，仅已登记范围可承诺保存。
- 听悟句中结果可覆盖，仅用确认的句末转写及词级时间对齐输入。若部分识别未返回最终结果，保留已登记原声并标出未确认范围；后台可用相同获准识别服务补齐一段缺失转写。无法可靠补齐时标为缺证，禁止由文字评估模型补写原话。
- 合成音频先登记输出与时间戳映射，按浏览器实际播放确认记录连续区间。截断时段只裁取可靠已播部分进入正式原声及转写。未能确认的尾部标记不确定。保留可核实的独立片段，有时间轴空洞则显示缺口。证据引用必须落在已登记且可确认的区间内。

```mermaid
flowchart TB
    I["学习者 PCM<br/>采样位置与确认转写"] --> U["有效输入音轨"]
    G["AI 角色生成文本"] --> S["合成 PCM<br/>词级时间"]
    S --> P{"浏览器可信实播区间"}
    P -->|"已确认前缀"| A["实际播放音轨与对应短句"]
    P -->|"缺失或未播"| X["尾部缺口或舍弃"]
    U --> R["冻结本场证据清单"]
    A --> R
    X --> R
    C["冻结的实际终止边界"] --> R
    R --> V{"整场核验已完成？"}
    V -->|否| W["保持 active，沿原场恢复"]
    V -->|是| Q{"可核实发言或满足沉默到时？"}
    Q -->|是| J["共同提交 saved 与唯一分析工作"]
    Q -->|否| E["共同提交 empty，区分无发言与发言证据不足"]
```

<a id="结束与保存"></a>

#### 对话结束与作答保存

| 结束原因 | 处理 | 训练记录及结果 |
| --- | --- | --- |
| natural=1 | 角色收尾确认后终止 | 有效部分作答，目标可达成或未达成 |
| user_end=2 | 接受学习者结束意图 | 评估实际完成，未答完本身不能推出所有项失败 |
| time_limit=3 | 到 480 秒统一停播 | T03 若完整证据指明必需信息未给出，可判未达成 |
| interrupted=4 | 网络断开、输入/输出服务失效、app 重启或登录态失效等 | 有效实录保留，缺项待核实。只有首次中断收束为空场才可能重开 |

**实际终止时点与实录边界。** app 在已接通的本场收到可靠终止事件时立即冻结 `DialogueEndFact`：停止新输入处理、生成和合成，按首次可信终止事件确定 endReason。正常收尾、用户结束或 app 能明确确认的技术停止（例如供应商许可失效后服务端确认停止本场），以该场单调时钟从可信接通零点计算非负毫秒数 `actualDurationMs`，最多 480000。到时结束固定 480000 毫秒；若已到截止而尚无更早可信终止事件，即使回调迟到也按截止处理。`endedAt = connectedAt + actualDurationMs`，两者由同一时间原点推导，结束、保存及分析时刻彼此独立。服务端接到用户的结束指令或确认角色收尾是终止事实来源；浏览器仅提供结束意图、实际播放确认及相对时间证据，不提供权威 UTC 时间。可信终止事件和计时定值一经取得不因重复 end、等待 ASR、提交失败或恢复而重算。

仅当旧实例已退出且没有可用的首次终止事实时，按原技术中断规则处理。启动恢复整理已经登记且可核实对应场内时间的原声片段，选择其最末可信场内边界作为保守实际时长（按毫秒向下取整并限制在 0～480000）。对于有界时间误差的片段，以保存的映射起点加采样长度再减去该段时间不确定性得到保守末端。无法估计时间不确定性的片段不推进该可信边界。学习者有效输入或可核实的已播放 AI 音轨均可为时间边界依据，仅合成未播放、未登记或映射不可靠内容不能推进边界。完整核验后没有可信边界则取 0。根据整场证据确定收束结果，无法确认发言时按空场判据处理。文件或索引暂不可读时仍待恢复。恢复结果 `endReason=interrupted`，`endTimeSource=recovered_media`；原场已有可信冻结事实时优先沿用原原因、结束及历时，不再按媒体长度重建。处理丢失终止事实时允许采用保守的真实证据范围，不能把发现断线、重启扫描或最终提交时刻当作原实际结束。

**终止事实的冻结与提交。** 可信实时终止事实取得后，app 尽快经 [freeze_dialogue_end](#ct-training-002) 以训练普通短事务在原 active 记录上写入已有 `ended_at`、`end_reason`、`actual_duration_ms` 和新增的 `end_time_source`，四者一同冻结。该动作可在末段等待之前完成，仍为 active，既不消费单位也不产生 SubmissionFact/分析工作。标记保存失败则在 app 运行态保留首次值，仍可在最终收束事务中一并写入。如进程重启且该标记已持久化，恢复直接读取，否则按上一段保守取证。重复冻结只读原事实。

首次终止后最多等待 3 秒收取可信的末段确认，并核对所有证据引用处于本场冻结边界内，等待不延长本场计时。到期或更早完成时固定可用范围，重试沿用该边界。对有效区间终止前的证据保留，对应必要尾部缺证在清单中明确。已登记片段跨越终止边界时，以其与 `[0, actualDurationMs)` 的有效交集生成回听、转写和证据定位，禁止越界片段、未播尾部进入评估，不覆写已有片段索引、原声文件和校验值。可信 t300 结束且已有可核实发言，最后可核实音频止于 t298 时，实录时长仍为 300 秒，缺少的2秒列明真实缺口；若真实停止时刻丢失且只有 t298 的可信边界则保守为298秒。实际时长不是两个轨道字节数之和。

<a id="valid-capture-112"></a>

#### 有效实录判定（OPEN-067、070）

基线、日常、普通迁移和总结共用[整场判据](../design.md#capture-decision-113)。训练在本人协调锁外核实原接通、冻结终止事实及已登记媒体。核验完成后，按表中顺序选择首个满足条件的结果。

| 原场可核实事实 | 训练结论 | 交付及后续操作 |
| --- | --- | --- |
| 未接通，或接通提交尚待核对 | `prepared` 或待核对 | 无新投入。仅明确未接通且仍合法时可再申请，待核对时查原登记。 |
| 已接通，核验尚未完成 | `active` | 继续处理原号，暂缓该项新接通、同专题总结接通和关闭。核验完成后按下列结论提交，提交失败时仍为 active。 |
| 核验完成，有任何可核实的学习者发言，含澄清请求、部分作答及缺转写的可辨短答 | `saved`，依据为 `speech` | 按原场实际历时计一场，登记一次分析。转写缺失只影响对应评价。 |
| 核验完成，确认全程未开口，问题完整实播，收音正常，持续沉默至整场 480 秒到时 | `saved`，依据为 `silent_timeout` | 计一场、480 秒，登记一次分析。按已播问题及本场任务判断结果。 |
| 核验完成，确认无发言且不满足沉默到时条件 | `empty`，依据为 `no_speech` | 保留原接通、结束原因、技术历时及空场依据。零有效投入，无有效提交、分析、评价或抵扣。 |
| 核验完成，仍无法确认学习者发言，也无法确认全程无发言 | `empty`，依据为 `insufficient_speech_evidence` | 沿用同一空场处理，保留发言证据不足的原因。直接进入共同提交。 |

**核验完成条件。** 已固定原场结束边界及片段登记范围，能读取原记录、片段索引及所需文件，已核对归属、长度、摘要、轨道和时间范围，并完成对现有输入、实播和收音事实的核验。数据库或卷不可读、已登记文件缺失或校验失败、核验过程未完成时保留待收束状态。已核实的缺口、缺失转写或无法归属的声音按本场证据处理。核验已完成且证据固定时，直接提交结果。两类空场均只在首次技术中断、原日项当日仍合法时可申请重开。

**如何核实发言。** 核对原场边界内全部已登记输入，按原音轨和实播范围检查说话方。确认转写及发声检测可定位候选区间。能从原声核实学习者发言时记录相应输入区间，即使其余区段缺证也保留有效实录。单独的 VAD 触发、噪声、AI 回声、主动静音的零采样或缺失转写均不能证明学习者发言。若可确认全程无发言，例如只有开场且已核实未开口、纯静音或只有 AI 回声，继续判断沉默到时。若短片段混有回声，核验已完成仍不能确认是否有学习者发言，且全场没有其他可核实发言，则按发言证据不足收束。

**如何核实沉默到时。** 训练按实际角色输出区分问句与开场、收尾或合成草稿。至少一条确实要求学习者回应的问题须完整实播。以原 `outputId` 的完整输出、可信实播位置及已登记音轨核对，截断、只送达或只收到合成结束均不足。核对本场无本人发言，输入从接通后的首个采样起持续正常采集至服务端截止，本场无主动静音、收音故障或缺口。按采样序号、帧长与可信时间映射核对覆盖，使用原截止裁切末帧。只有 `time_limit/live_clock` 且 `actualDurationMs=480000` 可用此分支。已确认的主动静音、未完整实播或提前结束均不能充当持续沉默。若发言归属仍不确定，即使问题完整实播且到达截止时间，也缺少全程无发言的依据。缺失转写不能证明未开口，重启扫描时间不能补足沉默。

**共同提交。** 训练按原 `ConnectedFact`、`DialogueEndFact` 和[核验清单](#ct-training-002)核对原记录与冻结范围。与已冻结的时间或媒体事实冲突时回滚、重读原值并重验。app 取得本人协调锁，在同一 UoW 内由训练按 `active` 前态收束，规划核对原接通及单位。有效实录保存清单、实际归属和唯一分析工作，交付 `SubmissionFact`；空场将原因保留在训练清单，交付 `EmptyRecord`，由规划按原日项登记空场及结束事实。两者均沿用接通时已用单位。共同提交后才解除原场限制。回滚仍为 `active`，沿原号重试。提交结果未知时取得本人协调锁后重读双方记录。终态回读不再生成工作或消费单位。

```mermaid
sequenceDiagram
    participant C as WSS 处理器
    participant A as app 收束任务
    participant T as Training 仓储
    participant P as Planning
    alt 运行中终止，已确认接通
        C->>A: 交接原记录、首次终止事实及媒体范围
        A->>T: freeze_dialogue_end（独立短事务）
        Note over C,A: 原连接退出，任务继续
    else 重启且旧实例已退出
        A->>P: 先完成启动时的接通核对
        A->>T: list_active_dialogue_refs()
        T-->>A: 原场引用，逐场登记
    end
    loop 首次提交或重试
        opt 上次收束提交结果未知
            A->>P: 新短事务锁定本人协调行
        end
        A->>T: load_dialogue_capture(ref, uow)
        A->>P: load_dialogue_attempt(ref, uow)
        Note over A,P: 首次普通短读可省略 uow，未知结果锁后同一 UoW 重读，结束短事务后再核验媒体
        alt 双方已共同提交 saved 或 empty
            T-->>A: 原收束结果，结束任务
        else 仍为 active
            A->>T: verify_dialogue_capture（锁外）
            alt 依赖不可读或核验尚未完成
                T-->>A: 保留待收束，释放资源后退避
            else 整场核验完成
                T-->>A: 原终止事实及核验清单
                A->>P: 取得本人协调锁，核对原接通
                A->>T: seal_dialogue(connected, endFact, manifest, uow)
                alt 有有效实录
                    T-->>A: SubmissionFact 与唯一分析工作
                    A->>P: adopt_submission（同一 UoW）
                else 空场，确认无发言或发言证据不足
                    T-->>A: EmptyRecord
                    A->>P: record_empty（同一 UoW）
                end
                Note over A,P: 共同提交，回滚后重试，结果未知时锁后重读
            end
        else 读取失败或双方事实不一致
            Note over A,P: 保留登记，释放资源后重查
        end
    end
    A->>A: 确认原终态后移除登记
```

<a id="dialogue-seal-retry"></a>

**原场自动收束（R08-001、R08-002）。** [CT-TRAINING-002](#ct-training-002) 提供可信原场读取、媒体核验与条件写入。app 在接通前登记的任务由进程生命周期管理。连接处理器结束、断线、退出、会话失效或被取消时，先停止新输入与输出，将首次终止事实、原身份及已登记媒体范围交给该任务。交接和终止标记在同一场的运行态内串行，重复结束只沿用原值。[接通提交未知](#dialogue-connect-recheck)时先完成锁内核对，确认已接通才执行收束。用户离开或连接退出后任务继续。

1. **一次取证。** 首次终止立即保留事件。已确认接通时按原零点固定结束事实，尝试独立冻结。最多在原尾段窗口内处理已到达的确认与封存，随后停止该场的片段登记。冻结写入失败时保存进程内首次值。已采集的末段只沿原范围核验，重试不重新开放接收窗口。
2. **先查原状态。** 已确认接通后，首次处理或明确回滚时按原引用普通短读 `load_dialogue_capture` 和 `load_dialogue_attempt`。收束提交未知时另开短事务，先取本人协调锁，再在同一 UoW 内重读双方事实。两次短读之间若发生提交，重新读取双方，持续不一致则退避。若已为 `saved` 或 `empty`，核对原规划尝试及原效果，直接返回。仍为 `active` 时优先用持久冻结事实，其次用同进程首次值。只有旧实例退出且两者均缺失时才允许按已登记媒体保守恢复。
3. **核验并提交。** 在本人锁外经 `verify_dialogue_capture` 核验原声、实播、收音和边界。依赖不可读或核验未完成时等待恢复。按[实录判据](#valid-capture-112)完成核验后，分别交付有效实录或空场。app 取得原本人协调锁后，在同一 UoW 核对原规划接通关联并调用 `seal_dialogue`，按结果交规划 `adopt_submission` 或 `record_empty`。跨日恢复仍用原接通日期、任务和专题。只在共同提交成功后承诺收下。已收下且实际新建分析工作时按原通知契约唤醒 worker。
4. **回滚、未知及重启。** 收束事务回滚后沿原号重试，若原边界和证据一致可复用核验结果。响应未知时先锁后重读，确认已提交则回读原终态。每个 `recordId` 同时只有一个核对或收束执行者。app 调度任务在失败、超时或异常退出后重新安排，按[架构退避](../design.md#dialogue-recovery)等待 1、2、4、8、16 秒后每次最多 30 秒。等待前归还数据库连接、释放本人锁及媒体调用资源。重启时先完成[启动核对](../design.md#dialogue-connect-confirmation)，再扫描和登记全部遗留场次。运行中仅处理已交接的记录。

**页面与关闭。** [原记录查询](#dialogue-phase)在收束期间显示恢复保存，可刷新或返回。已接通且尚未收束的记录继续阻止同专题总结接通和关闭。两种最终事务均在本人协调锁内按实际专题核对 `list_unsealed_dialogue_ids`，未收束时返回本人原记录号。原场收束后按实际状态恢复关闭入口，已收下的原答等待分析，空场从原任务查结束原因及对应说明。仅已提交的失败分析作业允许手动重试。此过程不要求新接通或重新取得原日任务执行资格。

<a id="reopen-empty-112"></a>

#### 首次技术中断空场重开

**准备。** 当前会话先查原日项及原记录。首次未接通仍按普通准备处理。已接通且结果未决、待收束或已保存时，只处理原场。只有首次接通已共同提交 `empty/interrupted`，且仍在原业务日、原专题进行中、原项可执行、没有第二次接通，规划才可授权重开。应用按[用户核权](user.md#dialogue-session-boundary)校验当前会话、精确 Origin 和防伪值，先查本人请求键，再按当前资格申请准备。新意图使用新键，训练另建 `prepared` 记录及情境，在冻结规格中关联首次空场。原号留作历史。同键重复请求回读同次准备或原状态，不能从旧卡取得新资格。

**接通。** 新连接只绑定当前会话、本人和新记录。应用在本人协调事务内再次核验绑定、单次采样业务日、规划接通授权及原尝试。训练以同一 UoW 核对原空场身份、原目标及冻结材料与新记录一致，校验新记录仍为 `prepared`。规划在锁内检查首次空场及原日项下实际接通次数，核对原单位已用且仍有重开机会。原准备卡、其他新键或旧设备均不能绕过这次核验。关闭、跨日、资格失效或身份不符时拒绝，释放新准备的媒体资源。

**计数。** 只在新场确实接通的共同事务提交后用完重开机会，沿原单位、同一日项和实际归属，另取新场接通零点。准备失败、未接通或确定回滚时仍可按当前资格再试。提交结果未知时按[原接通核对](#dialogue-connect-recheck)核对这次新记录，未决时不发起第三次连接。第二次实际接通后，无论保存有效实录或再为空场，原项当天都停止接通。跨日未满足需求交新日计划，原记录及已保存的分析恢复仍可查。

<a id="sc-training-003"></a>

### 对话反馈与完整回顾（SC-TRAINING-003）

**对话反馈与完整回顾。** J02 用本场资料评价冻结 GoalSnapshot 的当前目标，基线与日常都按[常规证据规则](#goal-evidence-112)评价本场。常规对话不匹配个人记忆库。反馈包含真实结束原因、本场结果、优点、优先改善项、六维解释及重点反馈。

| 内容 | 形成与公开规则 |
| --- | --- |
| 本场结果 | 按冻结目标评价条件、本场内部任务要求、已保存的相关回答与语境判断达成、未达成或待核实。结束原因单列 |
| 六维评价 | 每维给中文简要观察、理由及引用。流畅性引用学习者原音和时间、停顿或修正。连贯性、准确性、自然度、丰富度、沟通效果核对实际英文和必要语境。维度无证则明确未知 |
| 重点反馈 | 优先列影响最大 3～5 处，有据不足时少列；每处含原话定位、理由及可选英文建议、候选语块。隐藏的评估材料不出现在通话前 |
| 转写与回听 | 按场内时轴列双方发言与句子。句子选中时返回一组操作：朗读本句、回听所在发言、收藏片段。澄清请求留在原位置 |
| 常规证据充分性 | 每份 `ConversationAssessment` 都返回 `baselineSufficient` 和 `baselineEvidence`。已采用后由规划按原日项选首份可用基线或核对日常资格。缺证时展示具体原因，已有基线不随日常评价改写。 |

**完整提问后沉默到时。** 原清单为 `silent_timeout` 时，worker 仍按原作业执行 `evaluate_dialogue`，提供本场任务、已实播问题与核实的无发言事实。程序核对评价和原清单。T03 必需信息确未给出时取 `unachieved`，无法确认目标判据时取 `unverified`。理由指明实际问题和未回应，`outcomeRefs` 引用本场已播 AI 发言，空白时段由清单核实。无学习者发言时不生成虚构发言、转写、亮点或语块使用。六维无据项标 `supported=false` 并说明原因，常规对话 `baselineSufficient=false`、`baselineEvidence=[]`，迁移对照不足。每个名单项各一行，按实播核实机会，保留 `unverified`、`evidenceSufficient=false`、零次使用、空逐次引用和自然证据；没有依据时独立性与提示复用取 null。不能仅凭沉默推断明确想不起。模型调用失败沿原作业恢复，不改变实录判定。

所有评价以 [评估与证据定义](#assessment) 为准。分析失败仍提供已提交记录及可用转写、音频和重试入口，模型无法核实的局部维度标待核实。发布后固定事实，MVP 无用户纠改转写或已生效记录重评。已经结束专题的原场次、原目标及已采用评价照常回查，规划按该专题固定目标集合和结束时实际事实固定报告。迟到评价可更新实际历史。

#### 原声回听与示例朗读

回听以本人身份重新核权，返回选定发言的真正录音拼接，含缺口时显示范围。临时播放失败保留已采用评价。示例朗读使用训练核对过的公开英文文本和 [用户偏好](user.md#ct-user-003)，单独合成，生成音频标明示例。前端同时只允许一个媒体播放，切页或重新选音时停止旧播放。 逐次证据定位到对应句内选区。具备词级对齐时定位所核实的词段。只有整句时间时显示「整句回听」，高亮本次文字位置，在该发言原声中定位整句。重复回听不生成新使用事实。

<a id="sc-training-004"></a>

### 迁移评估与逐条表现（SC-TRAINING-004）

**迁移评估与逐条表现。** 以 J04 为核心路径。规划在日计划生成时确定同专题同固定目标的基线引用及入选名单（默认 PL21 第 7 天按 C、D、B 选入）。训练按[原基线核验](#goal-evidence-112)校验基线为本人同专题、同 Goal ID 的已采用充分可判常规对话，验证任务难度和复杂度可比；缺基线仍评价本场。角色保持无提示的场景内交流，本场完整名单仅供准备自然机会和评估。输出沟通结果、可比性、六维对照、逐条表现及实际原话。

```mermaid
flowchart TB
    A["已收下的迁移实录<br/>沿用冻结的结束原因"] --> B["本场目标判断<br/>达成 / 未达成 / 待核实"]
    A --> C["核对指定基线<br/>同专题同目标、情境可比性"]
    A --> D["按原名单逐条核实<br/>机会、原话、实播示范"]
    C --> E["六维对照与变化证据"]
    D --> I["原句键与句内位置核验<br/>去重并核对实际播放先后"]
    I --> F["逐次使用事实与每条表现"]
    B --> G["本场评价<br/>结束原因、目标与对照<br/>逐条表现及原话"]
    E --> G
    F --> G
    G --> H["应用在事务二交付本场事实<br/>规划分别核对原需求及逐条抵扣"]
```

训练从冻结的 `DialogueEndFact` 取 `endReason`，从本场证据判断 `outcome`。最后一问未答完时，若先前回答已足以判定目标，仍给出达成或未达成。关键依据不足时取待核实。空场重开后只按新场证据核实本场目标。目标、对照及逐条表现分别判断，无可比基线时只将对照标为证据不足。对照不足不能把有据的本场结果改为待核实，语块证据充分也不能代替目标判据。普通迁移是否满足原需求取本场已采用的可判结果，总结只按自身结果判断结题。

本次三项需求方决定记入 [5.2 裁决](../progress.md#step52)。一次语块先独立用错、后独立用对，正式复习表现统一为困难使用，两次原话保留。实际使用次数只统计正确用出的目标或合理变体，提示后正确复用也计入，错误尝试留作错误证据。单条复习已揭示参考且同一次分析恢复仍缺证时保留待办与日期，本次实际已提交时长照记，下个训练日另考。

| 样例 | 训练应给规划的事实 | 由规划采用 |
| --- | --- | --- |
| J04 · D 独立流畅、B 变体成立、C 恰当替代 | D、B 各实际 1、独立场次事实为真、有自然使用证据。C 为本次未观察到，实际 0、独立为假。按 C、D、B 顺序交付。沟通可达成 | C 和 D 承担第 7 天到期需求，只有 D 抵扣一次至第 10 天。C 保留第 7 天待办，B 仅观察，保留第 13 天 |
| T08 · 目标完整示范后正确复用 | 实际 1，提示后使用；独立为假，自然证据无 | 不抵扣 |
| T08 · 目标还没播出即被打断，随后正确独立用出 | 实际 1，独立为真，符合自然条件时有自然证据 | 到期且其他资格符合时抵扣 |
| T08 · 示范边界不可靠 | 正确本人原话可核实则实际 1，独立未知，语块结果待核实 | 不抵扣，保留待办 |
| 新决定 · 同场先独立用错后独立用对 | 困难使用，实际 1，独立为真，有两处引用；此次调取吃力，未自动记自然证据 | 符合正式复习资格时一次困难使用 |
| T08 · 仅错误尝试、同场四次流畅 | 前者错误，实际 0，保留尝试原话。后者四处独立正确，实际 4、独立为真 | 独立错误符合资格时正式一次，次日复习并产生再强需求。四次独立流畅也只抵扣一次 |
| R06-001 · 同句两处相同原话 | 两个不同句内区间，分别核实为正确独立使用，实际 2，独立为真。缺词级时间时可共用整句回听范围。 | 同场独立只计 1 场，满足原到期资格最多抵扣 1 次。 |

<a id="transfer-end-and-supplement"></a>

#### 普通迁移结束与原项资格

**事实交接。** [收束](#sc-training-002)后，训练交付 `SubmissionFact` 或 `EmptyRecord`。有效实录评价采用时，`TransferAssessment` 沿用同一结束原因，给出本场目标结果及逐条表现。规划按[结果生效条件](../design.md#effects)判断目标需求满足、任务完成、空场重开资格及正式抵扣。

| 结束原因与证据 | 规划处理 |
| --- | --- |
| 有效实录，目标达成或未达成 | 四种结束原因共用。保存即停止原项接通，首次采用可判结果时满足本次目标需求。按原资格逐条结算，缺证、无机会或恰当替代留下的到期需求保留原日期。 |
| 有效实录，目标待核实 | 保留原目标迁移需求，交后续计划。已核实的语块照常独立结算。 |
| 有效实录，分析未完成或失败 | 等待采用，失败沿原号重试。未采用时保护相关需求，不能重开、补做或新增同一需求的单条复习。 |
| 首次技术中断收束为空场 | 无投入、评价或抵扣。规划按[重开资格](#reopen-empty-112)核对原项，重开沿完整名单。 |
| 其他空场或再次接通后空场 | 当日原项结束。未满足需求留给后续计划。 |

原日项最多保存一场有效实录。规划不在同日追加场次或单条，后续新日项使用独立任务和当日授权。旧原答的重试只读原记录事实。

<a id="transfer-per-record"></a>

#### 原场与空场重开的评价交付（OPEN-067）

**本场取证。** 训练从本次 `recordId` 读取[冻结执行规格](#execution-spec)、实际情境、收束事实和本场 `EvidenceSet`。空场重开沿原任务、固定目标、基线和完整名单。应用将同一记录的 [SubmissionFact、AssessmentEnvelope 与 DialogueContextSummary](#ct-training-003) 交给规划核对。前后对照另取指定基线。以下各分支独立运行。

| 第 7 天 P 的记录 | 训练交付 | 规划使用 |
| --- | --- | --- |
| 71 因断网中断，前段已足以判定目标 | 交付 `interrupted`、本场达成或未达成及其依据。按 C、D、B 交付。C 缺证为 `unverified`，D 独立流畅，B 为合理变体。 | 采用 71 后目标需求满足一次。D 到第 10 天，B 保留第 13 天，C 保留第 7 天。拒绝 73，后续计划承接 C。 |
| 71 有效但目标待核实 | 目标 `unverified`，C/D/B 各一行，D 仍有充分独立使用证据。 | 目标需求仍在，D 只抵扣一次。不能因目标缺证重开。 |
| 71 首次中断收束为空场，未重开 | 交付 71 的接通与结束事实，训练保留空场依据。 | P、C、D 需求均保留，最近实际迁移为 71，证据不足。 |
| 71 首次中断收束为空场，73 当天重开并保存 | 73 独立交付 C/D/B 三行及本场目标、对照和证据。原到期需求仍为 C、D，B 仅观察。71 没有评价，不能作为 73 的证据。 | 仅 73 计入投入，依其已采用结果结算。最近实际迁移为 73，单项只用一个单位。 |
| 71 和 73 均收束为空场 | 两个记录分别保留接通、结束事实及各自的空场依据，无分析、评价或有效实录。 | 只用一个单位，无抵扣，拒绝第三次接通。最近实际迁移为 73，证据不足。 |

**引用范围。** 目标结论、当场反馈、逐条表现及逐次使用引用均指向本场。前后对照的后项只用当前场。交付时若仍有跨场误引、范围外条目、重复或缺少观察行，拒绝本次采用。原有资格失效仍保留证据，按原需求核对是否抵扣。局部证据不足时只标记受影响的目标、对照维度或条目，保留其他可核实事实。仍可核实的原话、实播与回听位置按[逐次规则](#occurrence-evidence)保存。

**截止总结。** 规划按总结本场结果判断结题。原专题仍进行中且本场达成或未达成时可正常结题，技术中断也适用。目标待核实时保留总结需求，由后续计划安排。总结空场按同一原项规则处理。无可比基线只影响对照，含 1 天专题首练即总结。

<a id="sc-training-005"></a>

### 收藏候选与来源（SC-TRAINING-005）

**收藏候选与来源。** F06/T06 从重点反馈、本人发言及 AI 角色原句提炼候选。训练核实本次可引用的原话、上下文、已采用的建议及音频范围，规划保存本人确认的个人语块。

| 操作 | 训练负责 | 交给规划 |
| --- | --- | --- |
| 从重点建议或选句发起 | 验证本人、公开的该场结果、句子 ID 和选取范围。可取连续子串，附完整原句、前后回合语境及建议原文 | Candidate、来源引用与候选英文、双语释义、用途和例句 |
| 确认前修改 | 保留不可变来源，候选内容允许修改。表达或用途修改时重新核对核心结构和变体描述；无效输入或生成失败返回待修改 | 核实后的 ChunkDefinition 与固定来源 |
| 确认收藏 | 训练再次核对来源属于本人。确认内容为学习者最终提交值，核对结构与用途的定义完整性 | 规划作实际收藏提交，英文去首尾空格后完全相同则返回原条目，其余可单独保存 |

取消候选界面不入收藏库。候选可由客户端当前表单保持，生成不直接产生个人语块。保存失败保留输入；原话及建议引用来自已保存记录，候选字段的修改不改变来源片段。后续查来源由训练按同一记录或句子标识重新核权。候选生成、定义校验与来源读取在本人协调锁外；首次确认收藏由 application 在本人协调短事务内经规划保存，按确认时实际专题状态及去重规则确定新增归属。先确认后关闭的新增可计入该专题截止事实，先关闭后确认按届时实际状态归属。重复确认返回已收藏事实。训练只提供核实的来源及定义，新需求进入后续日计划。

<a id="sc-training-006"></a>

### 首次强化与重新强化（SC-TRAINING-006）

**首次强化与重新强化。** J02 允许第二道题使用其他恰当表达，前一道参考前已正确使用，整组仍达标。T06 两题均在看参考后才正确，须先分别交过原答，至少四次提交才有这两次参考后正确。该样例要达标还需在新情境中参考前用对。

<a id="drill-order-112"></a>

#### 同一语块先无提示考察，后强化

**保护范围。** 规划按本人、语块和实际日项核对先后。考察包括当日已分配的单条复习，以及普通迁移、总结冻结名单内的每一条，含未到期、尚无首次复习日期的仅观察项。首次强化、重新强化和原组续练都受此限制。不同语块、未涉及该条的对话及其他独立任务按自身资格执行，首页推荐顺序不限制这些入口。

| 该条考察的实际状态 | 训练入口行为 |
| --- | --- |
| 可以开始、已准备、正在执行、待收束，或首次技术中断空场仍可重开 | 受保护。只显示等待前项，保留原日项、组题和分配。 |
| 已交口答或已保存有效实录，等待分析、采用或分析失败 | 暂缓该条强化，沿原记录查看或重试。跨日仍未采用时暂停这条新分配。专题关闭也保留待采用原答的保护。 |
| 已采用，含未抵扣、恰当替代或待核实 | 解除本次考察限制，重新核对原强化需求、原组和剩余单位。新增需求交后续日计划。 |
| 已不可执行且无待采用原答 | 例如原项已关闭、过期或空场不能重开。重新核对已有个人强化任务，仍合法时可继续。 |

**入口与提交。** 首页、提醒和笔记本均走同一资格核对。应用在开始、准备题目、重开题面及真实新提交时向规划复查。已准备材料只在重新核权后可供继续练习。准备在本人协调锁外执行，保存或返回前复查；资格失效时不交付题面。最终提交在本人协调事务内再次核对。处于保护期时不展示强化题面、英文目标、参考或迁移名单，不新增答卷、参考开放、作业或单位消耗。

**历史与恢复。** 只读历史、已收下同键请求及分析重试沿本人原记录处理，不能发起新提交。本人可查历史原答、原声和作业。考察保护解除后，原答恢复按已交题的开放事实查看原题及参考，不能以原组查询带出未交新题。保护期间的强化入口只返回等待状态。本人自行查看笔记不改变资格、到期日或参考开放事实。

```mermaid
flowchart TB
    A["核对当日任务和同条考察状态"] --> P{"可开始或继续强化？"}
    P -->|"否"| S["等候前项或恢复原答"]
    P -->|"是"| B["准备或打开中文题目<br/>英文目标可见"]
    B --> C["本地录音 / 试听 / 重录"]
    C --> D["提交原声，按原 Key 查重"]
    D --> U{"已收下的相同请求？"}
    U -->|"是"| R["读取原答与原分析状态"]
    U -->|"否"| V{"资格、同条顺序和额度仍合法？"}
    V -->|"否"| L["保留原组和已交进度<br/>按实际原因等待或续练"]
    V -->|"是"| E["事务一保存新答卷并消费 1 单位<br/>首次提交开放本题参考"]
    E --> F{"原答分析状态"}
    R --> F
    F -->|"失败"| G["查看原作答并重试分析"]
    G --> F
    F -->|"待处理"| W["等待原作业"]
    W --> F
    F -->|"已采用，含局部缺证"| H["按原组复算逐题结果与进度"]
    H --> I{"训练方法达标？"}
    I -->|"否"| Q{"当前任务仍合法且有额度？"}
    Q -->|"是"| J["同题重做或新情境<br/>保留原组进度"]
    J --> A
    Q -->|"否"| L
    I -->|"是"| K["交付方法达标事实"]
```

#### 练习组与题目准备

每组绑定本人、个人语块、方法版本、冻结定义及首次准备的 originTaskId；跨端及跨日强化续练沿用组 ID，新的 DailyPlanItem 以独立 taskId 承担本日固定单位。原组的目标、focus、版本固定，原题按其提交状态接续。未交题可继续准备，已交题在原组未达标且当日有授权时可真正重答。跨日重答复用原题及参考开放事实，使用当日新 taskId。每次新作答前由规划核验当日分配的剩余单位。当前答卷待分析或分析失败时返回原答卷及恢复入口，核实后再判断是否达标或进入下一题；待分析影响的后续日计划暂不分配相同需求。重新强化只在新周期建组，未达标时续原组。普通题目、练习组准备及保存采用训练自身短事务和稳定请求 Key，在本人协调锁外进行。准备事实保留原身份，当前资格变化时限制真实新提交。生成器获取本组已有题的简要情境与历史练习语境，要求换真实情境（不同对象、事件或沟通目的），程序用规范化题意检查完全重复、并依据情境条件判断差异。仅措辞变化不算新情境。无法生成合适新题时显示生成失败，可再试。

#### 作答提交与参考开放

每题固定中文情境、沟通意图和参考表达。英文目标在两种强化中可见，参考在事务一成功时才成为可读字段。为使跨端判断稳定，服务端把首次有效已交的 submittedAt 作为参考开放时点，无论作答回应是否到达前端。参考仅在事务提交成功后对外可读。该次提交记录的 `referenceSeenBefore` 为 false，真正重做同一道题时为 true。以该题首次开放事实为准，不依赖是否实际浏览参考。分析重试沿用该次标志。未提交的本地试听或重录不改变该标志和次数。每次新提交先在锁外校验文件、原题及封存证据，进入本人协调事务一后先重查原 Key。确为新的合法提交时，app 一次采样可信服务端 UTC 毫秒时点 submittedAt，按业务时区推导 trainingDate，用该日期调用规划最终授权，获取实际 ExecutionScope 并核对当前任务、同条先后、额度及原组/题状态。训练 accept_answer 接收同一 submittedAt 和 scope，核对日期一致后保存原答、首次参考开放及作业，规划核对并采用 SubmissionFact，在同一 UoW 条件消费固定单位。采样后短事务跨过业务午夜时仍保持该次日期和时点；采样时已到下一日的旧日项拒绝新提交。事务失败整体回退，下次合法新提交重新采样。重复已收下的同 Key 优先查原记录，沿用原时间、日期、时长及参考状态。原题/组可跨日，已收下同 Key 或原记录分析重试不增加单位。实际归属在收下时按真实专题状态确定；关闭后仍合法的个人口答归个人历史，原日任务分配和单位不变。

#### 训练方法达标计算

- `submittedAttempts` 统计同组已收下的不同 `recordId`。每次新提交，包括同题重答，均新增一份答卷并占 1 单位。已交同 Key 回读、分析重试及未提交的试听重录不增加该数。
- `answeredContexts` 统计已采用且 `answeredContext=true` 的不同 `questionId`。题目生成时已核实情境互异。初次作答即使有结构错误或使用恰当替代，只要确实回答了该情境就计 1。没有可确认作答时不增加题数。后续有效重答可补足原题的有答事实，同一题始终最多计 1。
- `correctBeforeReferenceContexts` 仅统计已采用的 `correct_before_reference` 且 `referenceSeenBefore=false` 的不同题。参考后用对保留本次正确记录，参考前正确数仍沿原值。
- 首次强化的达标条件为不同情境数 ≥ 2 且参考前正确数 ≥ 1。重新强化的条件为本周期原组内至少一题参考前正确。结果在事务二采用时从该组既有已采用结果和本次核实结果计算，方法达标后该组结束。
- 组进度可由不可变答卷和评价复算。训练交付进度、首次/重新强化类型及达标事实；规划据此更新个人状态。首次达标次日复习、重新强化不推迟原日期均由规划采用。理想达标所需提交数、当日分配和已用单位分别核对。耗尽当天分配仍未达标时保留原组、题、历史进度与原义务，后续新计划可继续。

<a id="drill-allocation-112"></a>

#### 新日项的分配依据与组内进度

训练提供方法目录和实际组进度。规划先核对原需求、未采用答卷、同条保护及剩余预算，再按[业务分配规则](../design.md#drill-allowance-112)冻结本日项的额度。一次真实口答占一单位、预留 2 分钟。预留只用于分配，实际投入按已交录音时长统计。

| 规划读到的原组事实 | 新日项分配 |
| --- | --- |
| 首次强化没有已收下答卷，含没有组、只准备过首题、旧日有分配但未提交 | 两次，预留 4 分钟。余量不足 4 分钟不分配。有原组或未交题时保留原身份。 |
| 首次强化已有已收下答卷，均已采用且未达标 | 一次，预留 2 分钟。即使 `answeredContexts=0` 仍是续组。 |
| 重新强化需求有效，新组或原组未达标，无待采用原答 | 一次，预留 2 分钟。 |
| 有待采用答卷、组已达标、需求失效或预算不足 | 不分配新提交。待采用时指向原答，失败沿原号恢复。 |

**区分估算与额度。** `remaining_units` 及 `get_remaining_drill_units` 只估算理想情况下达到方法条件至少还需多少次提交。日计划以 `submittedAttempts`、原答是否已采用及 `methodSatisfied` 判断分配。若第一份已交答卷最终缺证且无法核实有答，累计为 1 / 0 / 0。理想达标还需两次，下一日项也只分配一次，即使余量有 6 分钟。只准备未交则为 0 / 0 / 0，余量仅 2 分钟时不分配。

**当日执行。** 首次强化只准备、试听或重录时，个人语块仍为待强化。首份有效答卷收下时，训练交付原答事实，规划在同一事务转为强化中。日内剩余单位取规划原日项的 `allocatedUnits - usedUnits`，不按实时组进度重算分配。首份答卷未达标且已采用时，仍可用当日第二次。已有答卷的续组按当天新任务执行，一次用完后没有追加。达标即停，未用单位留在原计划。跨日用新 `taskId`，原组、题及已开放参考保持原值。

<a id="remedial-drill-112"></a>

#### 重新强化的触发与接续

**触发。** 规划只在单条复习或迁移抵扣已正式结算，结果为使用错误 `wrong` 或明确想不起 `forgotten` 时，建立或延续该语块的重新强化需求。训练交付本次结果及可核实依据。首次强化答错、困难使用、恰当替代、待核实、提示后复用及仅观察项的错误均不单独触发。新需求留后续日计划，正式错误或遗忘对应的复习按实际训练日次日到期。

**组与题目。** 新周期使用新的 `remedial_drill` 组，规划给出来自原正式结果的错误或遗忘依据 `focus`。训练按冻结目标及依据设计针对性新情境。已有未达标组时复用原周期、组、方法版本和原 `focus`。同一语块再次正式用错或明确想不起时，保留原组及题目历史，避免重复建组或追加单位。

**达标与排期。** 每次实际分配一单位。已交题重答即使正确也只记参考后用对。新题在该题参考开放前恰当用出即可达标，结束当前重新强化周期。强化自身不计正式复习，不改变当前档位和下次复习日期。若当日先做了同条无提示考察，以该次实际结果更新后的日期为准。考察采用后仍有合法原强化任务时，按原单位继续。

**样例。** 第 7 天 C 正式用错，原复习改为第 8 天到期。第 8 天已分配 C 单条与重新强化，先完成 C 单条。若单条流畅，1 天档升到 3 天档，下一次为第 11 天。原重新强化仍可做，当日新题参考前用对后结束，保留第 11 天。若单条再次用错，次日为第 9 天，沿用原再强周期和已有组。当天再强单位耗尽仍未达标时，后续日项才可继续。

<a id="drill-submission-paths"></a>

#### 两题均在参考后用对的跨日续练（R12-001）

**前提。** [T06](../../../docs/需求分析/MVP版核心验收场景.md#t06) 使用已收藏、尚未首次达标的个人语块。以首次强化日为第 1 天，假设每天均有足够预算、原需求可执行，原答在下一次操作前已完成采用。规划每天按[本版分配规则](../design.md#drill-allowance-112)发布一个合法日项。A、B、C 是同一组 G 的三个不同情境题，T1～T4 是不同日任务，R1～R5 是五份原答。每次新提交使用独立 Key，登记一份原答和一份分析作业。

**核对顺序。** 每次准备或重开题目先查当前日项、原组和题目。事务一成功后查 `submittedRecordIds`、本题参考、原答 `referenceSeenBefore` 和当日剩余单位。事务二采用后查 `PracticeProgress`、历史评价及是否达标。下表的三个累计数依次为 `submittedAttempts`、`answeredContexts` 和 `correctBeforeReferenceContexts`。提交前先确认每个新题的参考隐藏，重答时核对原题及首次开放时间。

| 日期及任务 | 当日单位 | 当次作答和参考状态 | 提交后剩余单位 | 采用后累计提交 / 有答情境 / 参考前用对 | 达标与后续 |
| --- | ---: | --- | ---: | --- | --- |
| 第 1 天 · T1 | 2 | R1 首答 A，有效作答但结构错误。`referenceSeenBefore=false`，提交成功开放 A 参考 | 1 | 1 / 1 / 0 | 强化中，可重答 A |
| 第 1 天 · T1 | 同一分配 | R2 重答 A，参考后正确。`referenceSeenBefore=true`，沿用 A 原开放时点 | 0 | 2 / 1 / 0 | 强化中，今日额度耗尽 |
| 第 2 天 · T2 | 1 | R3 在 G 中换新题 B，首答有答但错误。`referenceSeenBefore=false`，提交成功开放 B 参考 | 0 | 3 / 2 / 0 | 强化中，今日额度耗尽 |
| 第 3 天 · T3 | 1 | R4 回到 G 的原题 B 重答正确。`referenceSeenBefore=true`，沿用 B 原开放时点 | 0 | 4 / 2 / 0 | 两题均仅参考后用对，尚无首次复习日 |
| 第 4 天 · T4 | 1 | R5 换新情境 C，试听及重录后首次提交正确。`referenceSeenBefore=false`，提交成功开放 C 参考 | 0 | 5 / 3 / 1 | 首次达标，`satisfiedRecordId=R5`，规划设第 5 天首次复习 |

**复算与拒绝。** 第 1 天 R2 之后尝试第三次真实提交，即使整日还有其他预算，原任务也已无单位。拒绝提交并保留两份原答。第 2～4 天每天按已交答卷均已采用且未达标分配 1 次，本例理想最低新增数也为 1。首次达标后不再分配本组。四天共消耗 5 个单位，折合 10 分钟计划额度，实际训练时长按录音另计。第 4 天达标后进入定期复习、初步理解，初始 1 天档。第一份有效提交至达标前均为强化中，未建立首次复习日期。

**独立对照。** 如果第 1 天分别首答 A、B 都有答但错误，两题参考均已开放，累计 2 / 2 / 0。第 2 天新任务只分配 1 单位，选新情境 C 首答正确，累计 3 / 3 / 1，第 3 天首次复习。这个样例没有参考后正确的提交。若在四日路径的第 4 天选择再重答 B，累计为 5 / 2 / 0，第 5 天获得新任务后才可做 C，首答正确后第 6 天首次复习。第 4 天 R5 若到第 5 天计划发布后才采用，仍按第 4 天实际作答确定第 5 天到期，原计划不追加单条。

<a id="sc-training-007"></a>

### 单条无提示复习（SC-TRAINING-007）

**单条无提示复习。** J03/T07 从规划获得一条有资格的语块，题面仅显示中文情境和意图，隐藏英文目标、核心结构和参考。生成题目应提供自然机会，避免直接把英文表达翻译或挖空为必答提示。近期看过笔记不改变本次资格。

1. 准备一个 recall 组及一个新题，组绑定本次 DailyPlanItem（originTaskId）。当天未交题可按原任务重开；跨日新任务准备新组新题。单条照常复核当前资格，已有再强任务时先完成本次考察及采用。提交前 Web 本机录制、试听和重录，无记录、无参考。
2. 按 [作答提交](#作答提交与参考开放)的本人协调事务一最终核对当前单条资格、原分配单位及本人、原组/题，收下完整口答并登记分析作业后参考开放，页面显示可回听的本人答卷和英文目标、参考、待分析。全部评估结果须等事务二才公开。一次分析失败回到同一答卷重新识别或评估。
3. 按 [评估判定表](#assessment) 输出流畅使用、困难使用、使用错误、未能调取、本次未观察到，或待核实及原因。仅在目标结构、提示条件、原声和上下文都支持时给出有依据的表现。
4. 已提交且结果为恰当替代，保留原待办，下个训练日再考察。已提交、参考已开放、重试仍无法确认的缺证项，按本轮裁决同样留到下个训练日使用新题。本次已实际提交的口答实录时长照记，占用该次单条复习预留。实际日期、等级和下一次排期由规划决定。若分析仅暂时失败，继续重试原答卷即可。
5. 同一 recall 组一次真正提交，完成后只供读取和分析重试。需要重新考察时由后续日计划授权新任务，训练生成新的组及情境；未提交的重录沿用同一题。

<a id="sc-training-008"></a>

### 结果采用与跨端恢复（SC-TRAINING-008）

**采用结果与跨端恢复。** 训练和规划按 [两次提交](../design.md#adoption) 协调。训练提交可核实的记录事实与评估结果，计划和学习状态由规划在共同事务中更新。

```mermaid
sequenceDiagram
    participant UI as 手机或电脑
    participant App as app 内应用
    participant T as 训练
    participant P as 规划
    participant W as worker 内应用
    UI->>App: 提交答卷或结束场次
    App->>T: 锁外校验封存媒体，核对对话原终止事实
    rect rgb(231,245,239)
        App->>P: 本人协调锁，核对原授权和实际归属
        App->>T: 条件收下原答与登记唯一作业
        App->>P: 采用 SubmissionFact，核实单位
        Note over App,P: 事务一提交或整体回退
    end
    Note over App,W: 作答提交且实际入队后发送唤醒
    App-->>UI: 提交成功才显示已保存、待分析
    Note over W: 通知或兜底扫描触发调度
    W->>T: claim_analysis_job() 领取
    W->>W: 按冻结方法分析，程序核验
    alt 技术失败
        W->>T: 条件记录失败，保留原答卷
        opt 本人从历史恢复已保存迁移
            UI->>App: 当前会话查看本人历史
            App->>P: 查询实际日期及原任务
            P-->>App: 原记录号
            App-->>UI: 本人历史及原记录号
            UI->>App: 按原号查询和回听
            App->>T: 逐次核验本人、原记录及原声
            T-->>App: 原场状态及可用证据
            App-->>UI: 原场记录和授权的原声
        end
        opt 本人从笔记本恢复已交口答
            UI->>App: 打开本人语块详情
            App->>P: 按语块查原日项及未采用口答
            P-->>App: 原记录号及原尝试身份
            App->>T: 按原记录号核对本人及作业
            T-->>App: 原答事实与当前作业状态
            App-->>UI: 本人语块详情及恢复引用
            UI->>App: 按原号读答卷，按需回听
        end
        UI->>App: 本人按原号重试分析
        App->>T: 通过写入校验后核对原作业
        T-->>App: 条件入队或回读当前状态
        Note over App,W: 仅实际重新入队时提交后尝试唤醒
        App-->>UI: 显示处理状态或已采用结果
    else 取得可用或部分缺证结果
        rect rgb(231,245,239)
            W->>P: 本人协调锁
            W->>T: 核对当前领取和原记录，写唯一评价
            W->>P: 按原记录交付本场评价及实际归属
            opt 正常结题条件满足
                P->>P: 正常结题及固定 ReportBasis
            end
            W->>T: 条件标记作业 succeeded
            Note over W,P: 事务二提交或整体回退
        end
        UI->>App: 重开读取实际状态与原记录
    end
```

本图展示有效原答的两次提交。空实录对话按[结束与作答保存](#sc-training-002)提交原 EmptyRecord 后结束流程，不登记分析作业。

#### 作答保存与重试

事务一失败的口答保留本地草稿，若回应丢失用原请求 Key 查询，未查到保存记录且仍有原提交合法资格时才重发同一录音。媒体先封存再登记，已写未登记文件按原 Key 核对利用。应用在最终短事务取得本人协调锁后复查 Key、当前授权或原接通身份，确认真正的新提交才能消费单位、保存事实及登记唯一作业；已收下的重复提交读原记录，即使原任务已失去新执行资格。对话以首次可信接通和冻结终止事实提供日期与实际时长，不把再次保存或原分析重试时刻视为训练发生时刻。已确认保存时可以回听原声，分析未完成不能宣称成绩已生效。

<a id="结果采用与跨端恢复"></a>

#### 结果采用与恢复

后台领取、超时、重试与结果采用见 [持久作业](#analysis-jobs)。实际模型、识别及合成请求由 Adapter 经 [容量控制](../design.md#ai-capacity)取得及释放独立技术许可，容量等待在业务 UoW 和本人协调锁外；分析工作按原领取与持久归属等待或恢复。许可能力本身不产生提交、评价或学习记录。局部不可核实的评价以待核实随有效独立项提交。整份输出无效、上游不可用或事务失败时保留答卷及当前作业，不采用学习结果。下一次打开先取原记录状态，采用后的结果与原日任务、实际训练日、实际专题归属及原需求引用关联。分析可在其他日期完成，受影响需求在分析前暂不分配；采用结果即时生效，已发布日计划的集合、额度及名单不变，新发生需求于下一次规划处理。学习者从另一端可查原答并按当前作业状态重试分析。app 与 worker 各自通过训练和规划公开应用入口及各自仓储 Adapter 访问同库，事务二无需浏览器 Principal，只用持久原作业归属。主动关闭先于原答采用时，原记录照常按发生时归属采用，不产生新的执行授权；若原记录属于该专题，晚到评价保留在真实历史并更新合法个人学习状态。若合法总结评价已先采用并正常结题，随后关闭请求返回已完成状态及原报告。规划只根据结束时固定的报告依据生成及恢复报告，训练不另分析末场。

<a id="notebook-answer-recovery"></a>

#### 笔记本定位原答与跨端恢复

**入口。** 手机已交口答，分析超时。次日电脑登录同一账号，从 [P07 语块详情](../../../docs/MVP版设计交接/页面与状态清单.md#p07)进入 [P08 原答](../../../docs/MVP版设计交接/页面与状态清单.md#p08)。即使没有新日计划，也可沿原记录恢复。当天任务资格与已交口答的恢复入口分别判断。

1. **定位。** 规划在本人语块详情中，按原口答日项的 `chunkId` 与原尝试查已收下未采用的记录，跨日、跨专题也查。原日项绑定的语块与原尝试中的 `recordId` 提供关联。同一语块的未采用口答会暂缓后续提交，正常最多有一份待恢复原答。已采用活动、首页等待数和当前题目都无法单独定位这份原答。
2. **核对。** 应用调用 [CT-TRAINING-003](#ct-training-003) 的 `get_record`，用本人及原记录核对收下事实和作业。只对 `recall`、`initial_drill`、`remedial_drill` 的已交未采用口答提供恢复引用。对话及迁移的观察条目、未提交的题目和本地草稿不参与。
3. **打开。** 供规划语块详情使用的最小引用为 `{recordId, jobState}`，状态取原 `job.state`。Web 用原号重新读取 [RecordView](#ct-training-005)，取本次提交的题号查看已开放的原题及参考。原声按 [CT-TRAINING-008](#ct-training-008) 另行核权。换端不依赖手机缓存、原提交 Key 或原会话。
4. **恢复。** 只有实际作业为 `failed` 时显示「重试分析」。等待或处理中显示原答及进度。已采用时展示原结果并刷新语块详情。采用期间语块详情与原记录读取可能先后看到不同状态，打开和重试均以训练最新查询为准。返回 P07 时重读当前排期。

应用组合规划的语块详情与历史，训练只按本人原记录提供核对事实。语块详情的具体字段及展示待步骤 5.3 核对。

<a id="topic-end-training"></a>

#### 专题结束与训练事实查询

主动关闭、正常结题与训练的实际接通/收束、已交作答、评价采用及首次确认收藏共用 [本人最终提交协调边界](../design.md#learner-transaction)。规划拥有专题结束状态及 ReportBasis。训练在应用协调下提供如下真实事实和查询。普通读取、准备材料及分析/报告的外部模型请求独立运行。

| 关闭前的训练状态 | 训练提供的权威事实及交接 |
| --- | --- |
| 已准备尚未接通 | 关闭事务在取得本人协调锁后核对真实状态。仅有 `prepared` 历史准备记录时无实际场次投入，不阻止关闭。此后新接通须核对专题当前资格。 |
| 已接通或已停止媒体但尚待收束 | `active`；通过 CT-TRAINING-003 查询该实际专题的未收束 recordId。关闭和同专题总结接通请求结束短事务，返回原记录号。app 通过原记录查询区分仍在通话与已停待收束，已停的由 app 继续保存；当前 app 重启引起的历史待收束记录也按同一持久状态判断。 |
| 已收下作答，分析待处理或失败 | `saved` 及真实 SubmissionFact，含实录时长、实际日期与专题归属，允许关闭。其评价尚未采用；原答作业独立处理。 |
| 已收下且结果已采用 | `saved`、SubmissionFact、唯一 AssessmentEnvelope 与 succeeded 作业状态；实际证据及已采用结果供结束时固定依据。 |
| 已收束为空场 | `empty`，无有效训练提交或分析工作。可从原任务查结束原因及空场说明，空场本身不阻止关闭。 |

主动关闭的 app 在持有本人协调锁的短事务中，通过 [CT-TRAINING-003](#ct-training-003) 检查该专题是否还有未收束通话，再按 `topicId` 实际归属（包括合法个人练习归该专题的记录）调用 `list_topic_end_facts`，读取已收下事实与已采用评价、固定必要引用。末次正常总结采用时，worker 先写本次评价与相应规划事实，再由 application 使用当前结束授权和同一 UoW 读取包含本次已写评价的实际事实构造结束依据（需要时 flush）。这是最终事务内特定的结束取数能力，采用与作业成功仍在同一事务生效。已保存未分析的记录可纳入投入统计，评价缺项如实固定。训练提供已核实的评价 payload、证据引用与实际事实；规划负责将必要值、当时已确认的证据内容或最少必要摘要存入 ReportBasis。该报告以后仅使用固定内容及其明确的真实引用，补齐转写或后到评价不扩充原依据。报告重试仍沿原 ReportBasis；旧训练记录及当前个人学习状态独立可查。

**最近实际迁移。** 规划在同一结束事务内按本人、实际专题及固定目标，从实际接通尝试中按接通时点取最近迁移，包含空场。训练提供的 `list_topic_end_facts` 只列有效提交，供投入和已采用证据核对。若最近尝试为 `empty`，用共同提交的原接通及空场事实固定该记录号和证据不足，不能回退到上一份有效实录。尚未采用的有效实录只计投入，不补评价。

<a id="model"></a>

<a id="共享模型状态与数据"></a>

<a id="共享模型与状态"></a>

## 领域模型与状态

<a id="概念模型"></a>

### 实体与关系

概念模型用关系实体保存已准备材料、实际作答、证据、评价与恢复状态。方法规则通过 Method SPI 实现，评价由单个 Assessment 实体携带对应的专属类型。组进度由已收下记录和已采用评价复算。以下 `int` 表示程序整数，实体 ID 采用正 BIGINT，`Instant` 为带时区的 UTC 时间点，`?` 为可空。下列类及字段的数据库映射见[物理数据模型](#physical-model)。

<a id="记录作答与评价实体"></a>

#### 训练记录、练习组与评价实体

```mermaid
classDiagram
    direction TB
    class TrainingRecord["TrainingRecord · 训练记录"] {
        int id
        int userId
        int taskId
        date planDate
        int? planningTopicId
        int? topicId
        int? goalId
        UUID requestKey
        Method method
        int methodVersion
        int? questionId
        FrozenExecutionSpec executionSpec
        CaptureState state
        date? trainingDate
        Instant? connectedAt
        Instant? endedAt
        Instant? submittedAt
        EndReason? endReason
        DialogueEndTimeSource? endTimeSource
        int? actualDurationMs
        bool? referenceSeenBefore
        string? inputDigest
        EvidenceManifest? evidenceManifest
        Instant createdAt
        Instant updatedAt
    }
    class Assessment["Assessment · 已采用评价"] {
        int id
        int recordId
        int resultVersion
        int schemaVersion
        Outcome? outcome
        MethodResult resultData
        EvidenceRef[] evidenceRefs
        string modelId
        string promptVersion
        Instant createdAt
    }
    class AnalysisJob["AnalysisJob · 分析工作"] {
        int id
        int recordId
        JobState state
        JobStage stage
        int attemptCount
        UUID? leaseKey
        Instant? leaseExpiresAt
        int recoveryCount
        string? failureCode
        Instant createdAt
        Instant updatedAt
    }
    TrainingRecord "1" --> "0..1" Assessment
    TrainingRecord "1" --> "0..1" AnalysisJob
```

```mermaid
classDiagram
    direction TB
    class PracticeGroup["PracticeGroup · 语块练习组"] {
        int id
        int userId
        int chunkId
        int originTaskId
        UUID requestKey
        Method method
        int methodVersion
        ChunkTarget target
        int schemaVersion
        string? focus
        Instant createdAt
        Instant updatedAt
    }
    class PracticeQuestion["PracticeQuestion · 口答题"] {
        int id
        int groupId
        UUID requestKey
        int ordinal
        string situationZh
        string intentZh
        string referenceEn
        UUID scenarioKey
        string scenarioSummary
        Instant? referenceOpenedAt
        int questionVersion
        Instant createdAt
        Instant updatedAt
    }
    class TrainingRecord
    PracticeGroup "1" --> "0..*" PracticeQuestion
    PracticeQuestion "0..1" <-- "0..*" TrainingRecord : 口答时关联
```

`TrainingRecord.method` 和 `methodVersion` 确定关联 Assessment 的类型及冻结规则。Assessment.outcome 仅对话有值，取其专属评价的 outcome。TrainingRecord 为 saved 时必须具有一个 AnalysisJob，作业为 succeeded 时才拥有唯一 Assessment，且规划已经采用（同一事务二）。同一提交失败后复用原记录与作业，真正重做另建记录。口答时经 questionId 关联题组，初次/重新强化可以在同题产生多次记录；recall 一组一题，至多一次有效提交。TrainingRecord.taskId 引用实际获授权日任务，planDate 与 planningTopicId 固定于准备/提交；topicId 与 trainingDate 在实际接通或收下口答时固定。对话的 goalId 从冻结 GoalSnapshot 投影，口答为空。PracticeGroup.originTaskId 为建组时的日任务身份，强化后续记录有各自当日 taskId；recall 记录须引用该原日任务。PracticeQuestion 的 referenceOpen 由 `referenceOpenedAt != null` 得出。

#### 发言、音轨与模型调用实体

```mermaid
classDiagram
    direction TB
    class TrainingRecord
    class Turn["Turn · 发言及确认转写"] {
        int id
        int recordId
        int ordinal
        SpeakerSide speakerSide
        int streamId
        int startMs
        int endMs
        TranscriptState transcriptState
        Sentence[] sentences
        SpeechFeatures speechFeatures
        Instant createdAt
        Instant updatedAt
    }
    class AudioSegment["AudioSegment · 证据音频片段"] {
        int id
        int recordId
        AudioTrack track
        int streamId
        int startSample
        int sampleCount
        int sampleRate
        int timelineStartMs
        int? timelineUncertaintyMs
        string storageKey
        int byteLength
        string sha256
        Instant createdAt
    }
    class AICall["AICall · 外部调用记录"] {
        int id
        int userId
        int? taskId
        int? topicId
        int? recordId
        UUID callKey
        AICallPurpose purpose
        string provider
        string modelId
        string region
        string paramsVersion
        AICallStatus status
        Usage? usage
        decimal? costCny
        string? priceVersion
        Instant createdAt
        Instant updatedAt
    }
    TrainingRecord "1" --> "0..*" Turn
    TrainingRecord "1" --> "0..*" AudioSegment
    TrainingRecord "0..1" <-- "0..*" AICall : 可关联实际记录
```

AudioSegment 与 Turn 通过 recordId、speakerSide 对应的实际音轨、streamId 和相对时间区间定位。独立音频切片可能跨多个发言，直接以采样范围核对。AICall 记录准备、识别、合成和评价等实际调用，每次尝试各一条，允许尚无 TrainingRecord，外部调用状态无法代表业务采用。实体中的值对象、枚举及数据版本统一按下文定义。

<a id="共享值对象"></a>

<a id="training-values"></a>

### 值对象

<a id="执行快照情境与题目值对象"></a>

#### 执行快照、情境与题目

MethodDescriptor、ExecutionSpec 及其五种专属 Spec、GoalRef、GoalSnapshot、ExecutionScope、ChunkTarget、ScenarioSummary、StructureSpec 的完整字段见[方法描述](#method-spi)及[本次执行要求](#execution-spec)。已保存实际记录使用冻结值对象。方法的判别字段来自关联实体的 method 与 methodVersion。

| 值对象 | 字段、类型及约束 |
| --- | --- |
| `FrozenExecutionSpec` 公共字段 | `schemaVersion: int`, `taskId: int`, `planDate: date`, `planningTopicId?: int`；method/version 与 requestKey 由关联 TrainingRecord 保存；实际 topicId、trainingDate 为该记录实际接通/提交时字段。 |
| `FrozenExecutionSpec` 对话分支 | 公共字段 + `dialogueSpec: ConversationSpec or TransferSpec`, `scenario: Scenario`；完整冻结目标、原迁移名单、本场观察范围及重开时的原空场记录号，输入结构版本由 registry 校验 |
| `FrozenExecutionSpec` 口答分支 | 公共字段 + `practiceId: int`, `questionId: int`, `target: ChunkTarget`, `questionVersion: int`；重新强化的 focus 来自原组不可变目标快照；题目内容通过固定 ID/version 读取 |
| `Scenario` | `scenarioId: UUID`, `titleEn: str`, `aiRoleEn: str`, `learnerRoleEn: str`, `backgroundEn: str`, `goalEn: str`, `taskPoints: TaskPoint[]`（至少一项）, `contextSummary: str`, `complexity: ScenarioComplexity`；文本非空，taskPoints/summary/complexity 内部使用 |
| `TaskPoint` | `key: str`（情境内唯一）, `requirement: str` 非空；本场所需沟通信息 |
| `ScenarioComplexity` | `taskRequirements: str[]`（实际任务要求摘要，非空）, `followUpDepth: int`（非负，预设追问层数）, `expectedInfoCount: int`（正数，预期信息点数）, `difficultyPresetVersion: int`（当前 1）；辅助比较任务条件 |
| `QuestionMaterial` | `situationZh: str`, `intentZh: str`, `referenceEn: str`, `scenarioKey: UUID`, `scenarioSummary: str`, `questionVersion: int`；文本非空、版本当前 1，固定后生成 PracticeQuestion |
| `PreparedMaterial` | 随 method 判别，Scenario 或 QuestionMaterial 之一；由公共服务按准备意图保存/重取实体标识 |

<a id="dialogue-timing"></a>

**实际接通、终止与恢复值对象。** 接通时点从 app 的共享服务端时钟一次采样得到。内部 `ConnectClockSample` 含 `connectedAt: Instant`（UTC 毫秒精度）、`monotonicStartNs: int`（同一次采样对应的进程内单调时间，纳秒），不作为浏览器入参，单调时钟值仅在原 app 活跃运行态保留，不能跨进程恢复。以下事实只经可信应用与训练的进程内接口提供，Training 是已保存接通/终止时间的权威。

| 值对象 | 字段及约束 |
| --- | --- |
| `ConnectedFact` | `recordId: int`, `userId: int`, `taskId: int`, `planDate: date`, `planningTopicId: int`, `topicId: int`（实际专题）, `method: Method`, `methodVersion: int`, `trainingDate: date`, `connectedAt: Instant`；只用于 conversation/transfer，实际日期由原 connectedAt 按既定业务时区推导且等于原合法计划日，topicId 与 planningTopicId 一致。其身份、日期和时点一经真实接通保存后固定，不携带浏览器提交的时间。由 `connect_dialogue` 返回或从实际已接通记录投影。 |
| `DialogueEndFact` | `recordId: int`, `connectedAt: Instant`（匹配 ConnectedFact）, `endedAt: Instant`, `actualDurationMs: int`（0～480000）, `endReason: EndReason`, `endTimeSource: DialogueEndTimeSource`；`endedAt=connectedAt+actualDurationMs`。time_limit 必须为 480000 毫秒且来源 live_clock；recovered_media 来源只能用于 interrupted。时长含已知真实通话期间的静音及沉默，原音轨保留范围须独立核实。结束事实持久冻结后不变。 |
| `DialogueCaptureRef` | `userId: int`, `recordId: int`，仅由 application 从已核实本人绑定的原连接、已交接的收束任务或启动扫描返回的持久原记录构造，不能用客户端直接传入的 ownerId 替换。 |
| `EmptyRecord` | 原 `ConnectedFact` 全部字段，加 `state=empty`、`endReason: EndReason`、`endedAt: Instant`、`endTimeSource: DialogueEndTimeSource`、`captureElapsedMs: int`。该历时取原 DialogueEndFact.actualDurationMs，仅供核对结束事实。无 submittedAt、有效时长、分析或评价。两类空场均用此对象交付，内部依据只保留于训练清单。 |
| `DialogueCaptureView` | `recordId: int`, `userId: int`, `taskId: int`, `planDate: date`, `planningTopicId: int`, `method: Method`, `methodVersion: int`, `state: CaptureState`, `connected?: ConnectedFact`, `endFact?: DialogueEndFact`, `submission?: SubmissionFact`, `emptyRecord?: EmptyRecord`。各状态均从训练原记录读取固定身份、计划及方法字段。prepared 无接通/结束事实，四个可选事实字段均为空；active 有 connected，结束事实未冻结时为空；现行新收束的 saved/empty 有 connected 和终止事实，分别只带对应已收束事实。已有终态历史若来源旧版未登记，endFact 可空，仍返回原终态/已有真实时长，不重新执行收束。仅供 app 的接通核对、运行中收束与启动恢复读取。 |
| `VerifiedCapture` | `endFact: DialogueEndFact`、`manifest: EvidenceManifest`。原场媒体核验成功后返回，使用原终止事实或启动恢复的保守边界。`manifest.validRecord` 由 [实录依据](#valid-capture-112)派生。`true` 对应 `speech` 或 `silent_timeout`，`false` 对应 `no_speech` 或 `insufficient_speech_evidence`。核验未完成或暂不可读时不返回清单，调用方保留原场恢复。 |
| `DialoguePhase` | Web 查询投影，`in_call` 表示仍在通话，`sealing` 表示已终止、正在收束或等待恢复。只在 `active` 对话的 `RecordView` 中有值，按[查询规则](#dialogue-phase)计算。 |

接通授权在同一个应用工作单元内使用本次采样时点；Training 不从实时系统时间另取值。结束时间由原零点及可信单调历时重建为 UTC 时间点，实际通话时长以可信终止或恢复边界确定。提交时点按实际事务一写入，独立于真实接通、结束及分析时间。持久化字段及冻结条件见 [training_record](#training_record)。

<a id="dialogue-roles"></a>

#### 实际说话方与情境角色

每场对话由学习者和 AI 两方组成。SpeakerSide 是程序从采集链路确认的说话方标识，学习者输入固定 learner=1，AI 已播角色输出固定 ai=2。程序依此归属发言、匹配音轨、区分本人原话与 AI 示范并验证证据引用。

情境中的角色由情境生成任务根据本场目标与背景提出，用 Scenario 的 `learnerRoleEn`、`aiRoleEn` 保存双方的英文角色名称或身份描述（非空字符串）。例如本次 AI 角色可以是 Engineering Manager，另一次可以是 Recruiter、Doctor 或 Bank Clerk。程序核验生成的角色、背景和沟通要求与当前方法目标一致，在情境准备成功时一并冻结。角色模型在之后每轮沿用该设定，角色名称随具体情境变化。适用于 1.9 的自定义沟通目标及英文技术面试模板，角色名称以实际情境为准。

| 属性 | 来源与用途 | 持久化 |
| --- | --- | --- |
| `speakerSide` | 输入/实播音轨确定的实际说话方；评估程序依据此字段判断学习者与 AI 的证据归属 | Turn 的 SMALLINT `speaker_side`；EvidenceRef 的整数枚举映射 |
| `learnerRoleEn` / `aiRoleEn` | 情境生成任务提出的角色，由程序核验并固定 | TrainingRecord.execution_spec 中的 Scenario 文本字段 |
| `speakerRoleEn` | Web 查看某一发言时，依据 speakerSide 从该记录的 Scenario 取得角色名称 | PublicTurn 的可空字符串投影；单条口答无对话情境时为 null |

角色标签与说话方的映射来自同一记录内冻结的 Scenario。单条口答只有 learner 发言，由说话方即可确定实际来源。用户界面仍可以同时标明实际说话方与情境角色，证据核验以真实音轨和固定说话方为依据。

<a id="音频转写及证据值对象"></a>

<a id="音频转写与证据值对象"></a>

#### 音频、转写与证据

所有相对区间为场内毫秒整数 `[startMs,endMs)`，`startMs >= 0` 且 `endMs > startMs`。对话零点为接通，口答零点为已提交音频片头。采样位置为流内非负整数，片段采样数正值。此处 Schema 中标明的结构版本为 1。SpeechFeatures 和 EvidenceManifest 中的 `schemaVersion: int` 为顶层字段；sentences 列的顶层 schemaVersion 标识句子列表结构版本。

| 值对象 | 字段、类型及约束 |
| --- | --- |
| `TimeRange` | `startMs: int`, `endMs: int` 符合上述范围规则 |
| `Word` | `text: str`, `startMs: int`, `endMs: int`；非空原词，时间在所属句子内。按原句词序保存，重复词保留原位置 |
| `Sentence` | `sentenceId: int`（turn 内唯一、正整数）, `text: str`, `startMs: int`, `endMs: int`, `words: Word[]`（词级时间未知时空列表）, `coverage: Coverage`；区间在对应发言内 |
| `SpeechFeatures` | `schemaVersion: int`, `coverage: Coverage`, `voicedRanges: TimeRange[]`, `pauseRanges: TimeRange[]`, `repetitions: EvidenceRef[]`, `selfCorrections: EvidenceRef[]`；时间归属本人实际音轨；缺证标 uncertain，列表可为空，缺证时空列表不能证明没有停顿或重复；AI 发言不计算本人语音特征，使用 uncertain 和空列表 |
| `TrackRange` | `track: AudioTrack`, `streamId: int`, `startMs: int`, `endMs: int`；一条音轨的场内时间范围 |
| `InputAlignment` | `firstSampleAtMs: int`（实际首采样的场内估计，0～480000）, `uncertaintyMs: int?`（非负毫秒，显式 null 表示无法可靠估计）。WSS 连接内、流 0 单次建立。服务端按 WSS 顺序先处理该消息再接受首帧。后续片段由首采样偏移、流内样本数和同一估计不确定性投影。 |
| `PlaybackBoundary` | `streamId: int`（outputId，正数）, `playedThroughSamples: int`, `playedAtMs: int`, `uncertaintyMs?: int`；对应 WSS 实播确认，空为无法可靠估计 |
| `CaptureTrace` | 对话 active 期间的内部技术记录。 `schemaVersion: int`、`questions: PlayedQuestion[]`、`mutedSamples: {startSample: int, endSample?: int}[]`（input 采样半开区间，开启未结束时末端暂空）。仅记录本场已核实输出及采样位置，终止时按冻结边界截断。 |
| `PlayedQuestion` | `outputId: int`、`totalSamples: int`、`playedThroughSamples: int`、`playedAtMs: int`，均来自本场受信的输出及实播确认。完整问题取角色实际输出的完整提问轮，核实该轮确实要求学习者回应，合成正常结束且全段实播。须有 `playedThroughSamples=totalSamples>0`、该轮已登记的实播音轨及可信时间映射，未播尾部不进入本项。 |
| `DialogueBasis` | `kind: speech / silent_timeout / no_speech / insufficient_speech_evidence`、`speechRanges: TrackRange[]`（已核实本人发言对应的输入片段及区间）、`question?: PlayedQuestion`、`micCoverage: Coverage`（本场有效采集至截止的核实结果）。`speech` 至少一处真实发言。其余三种 `speechRanges=[]`。`silent_timeout` 须确认全程无发言，有完整实播问题及 `verified` 收音，满足到时和持续沉默条件。`no_speech` 已确认无发言且不满足沉默到时条件。`insufficient_speech_evidence` 表示核验已完成，既无法确认学习者发言，也无法确认全程无发言。 |
| `EvidenceManifest` | `schemaVersion: int`, `segmentIds: int[]`（保存片段索引，唯一）, `gaps: TrackRange[]`, `mutedRanges: TimeRange[]`, `playbackBoundaries: PlaybackBoundary[]`（各输出流最后可信确认及不确定性）, `validRecord: bool, dialogueBasis?: DialogueBasis`；新对话收束必有 dialogueBasis，validRecord 按其 kind 派生。两类空场只保存核验依据及技术事实，均不生成公开原声引用。口答无 dialogueBasis，实播与静音列表为空。对话依据同记录冻结的 DialogueEndFact 只使用 `[0,actualDurationMs)` 内的实际可核验证据，登记音轨有缺口时保留缺口。时间对齐的不确定性由所引用的片段索引保存，依赖跨轨时序的证据按不确定区间核验。证据时长与实际会话时长独立 |
| `EvidenceRef` | `recordId: int`, `turnId: int`, `sentenceId?: int`, `speakerSide: SpeakerSide`, `startMs: int`, `endMs: int`, `quote: str`, `sentenceSpan?: SentenceSpan`；定位实际原声与确认文本，纯音频引用可为空 quote；文本引用须可在指定句/轮的确认原话核对。新增迁移逐次引用与相应自然证据必含 `sentenceId` 和 `sentenceSpan`，其他引用沿原定位规则 |
| `SentenceSpan` | `startChar: int`、`endChar: int`，按原句 Unicode 码点 `[startChar,endChar)`；`wordAligned: bool`，true 表示 `EvidenceRef.startMs/endMs` 由该选区的词级时间核实，false 表示取整句回听范围。三项一同出现，`quote` 必须等于该切片。 |
| `EvidenceEntry` | `key: str`（当前评价输入内唯一，例如 e1）, `ref: EvidenceRef`, `coverage: Coverage`, `wordBounds?: {startChar: int, endChar: int}[]`；包含模型可引用的原话范围，结合本条对应的真实音频。迁移逐次候选只用本场学习者的完整句键，该类条目必含首尾词界列表，位置基于整句原文 |
| `EvidenceSet` | `recordId: int`, `entries: EvidenceEntry[]`, `speechFeatures: SpeechFeatures[]`, `manifest: EvidenceManifest`；评价前基于已封存原声与最终确认转写构造，仅允许引用核实条目；迁移基线另有一份、引用键互不相同 |
| `EvaluationInput` | `record: TrainingRecord`（含 FrozenExecutionSpec）, `evidence: EvidenceSet`, `baselineRecord?: TrainingRecord`, `baselineEvidence?: EvidenceSet`（仅 transfer，证据不足时可缺失，前项仅取冻结基线）；口答按固定题 ID/version 获取 QuestionMaterial 与原组历史 |

**记录与恢复。** 训练在处理角色输出、播放确认及静音事件时维护本场技术记录。仅在完整问题实播核实、静音起止等事实变化时，在原 active 行以普通短事务保存 `CaptureTrace`，与对应已登记音轨一致。已播提问引用的输出流和输入静音标记与原场采样序列一一对应。由 app 的原场处理任务串行写入，旧输出、旧连接或迟到回调不能改写已确认范围。无完整提问或主动静音的场次仍需核实输入采样，不能根据缺失标记推定正常收音。结束时完成这批登记再核验，提交失败沿原范围重试。已登记的实际输入和输出可正常读取后，若可核实本人发言，即使问句或静音的部分元数据缺失也保留实录。重启只读持久事实并核实文件，不用未保存的合成文本、推测的静音状态或后到回调补证。

<a id="调用用量值对象"></a>

#### 模型调用用量

`Usage` 为 `schemaVersion: int`、`items: UsageItem[]`；每项有 `metric: str`（供应商的稳定计量项，如 asr_seconds、input_tokens、output_tokens）、`quantity?: decimal`（非负，未知为空）、`unit: str`（如 seconds、tokens）、`billedFrom?: Instant`、`billedTo?: Instant`（实际计费区间如可取得）。实际供应商与模型由 AICall 保存，缺回执时 usage 可为空，不用估算代填实际计量。

<a id="training-enums"></a>

### 枚举与稳定编码

表中数字是该枚举各自的持久化编码，含 JSONB 中的领域枚举。公开契约使用英文语义名。代码持有完整的双向映射并校验未知值，遵循[通用数据表规范](../design.md#data-table-standard)。

| 枚举 | 语义值与编码 | 含义与使用范围 |
| --- | --- | --- |
| Method | conversation=1, transfer=2, initial_drill=3, remedial_drill=4, recall=5 | 五种方法标识，详见[目录](#methods-catalog) |
| ExecutionKind | dialogue / practice | 方法目录内存及契约字段；分别对应两种共享执行器，无持久化编码 |
| Difficulty | beginner=1, intermediate=2, advanced=3 | 专题三档任务难度 |
| CaptureState | prepared=1, active=2, saved=3, empty=4 | 卡准备、已接通尚未收束（含等待保存或恢复）、已收下实录、收束但无有效实录 |
| EndReason | natural=1, user_end=2, time_limit=3, interrupted=4 | 自然收尾、主动结束、到时、技术中断 |
| DialogueEndTimeSource | live_clock=1, recovered_media=2 | 已知实时终止事实使用接通零点的单调计时；失去该事实时以已登记并可核实的媒体末端保守恢复。仅对话使用 |
| SpeakerSide | learner=1, ai=2 | 实际说话方，学习者的录音输入、AI 的已播角色输出；与情境角色名称独立 |
| TranscriptState | confirmed=1, partial=2, unavailable=3 | 确认转写、部分已确认、暂时无可用确认转写 |
| AudioTrack | input=1, played_output=2 | 学习者输入、AI 实际播放输出 |
| Coverage | verified=1, uncertain=2 | 证据范围可核实、缺失或不确定 |
| JobState | queued=1, running=2, failed=3, succeeded=4 | 待处理、领取中、技术失败、结果与采用已提交 |
| JobStage | transcribe=1, evaluate=2, adopt=3 | 转写补齐、评价、事务二采用 |
| Outcome | achieved=1, unachieved=2, unverified=3 | 本场目标达成、未达成、待核实 |
| DimensionKey | fluency=1, coherence=2, accuracy=3, naturalness=4, richness=5, effectiveness=6 | 流畅、连贯、准确、自然、丰富、沟通效果。JSONB 六维条目的 key 存整数 |
| Comparison | improved=1, not_improved=2, insufficient=3 | 改善、未改善、缺少比较证据；维度未改善原因说明持平或退步 |
| ChunkResult | fluent=1, difficult=2, wrong=3, forgotten=4, alternative=5, prompted=6, unverified=7 | 无提示使用表现，见[语块判据](#assessment)；recall 仅允许除 prompted 外六项 |
| DrillResult | correct_before_reference=1, correct_after_reference=2, incorrect=3, other_expression=4, unverified=5 | 有提示的强化口答结果，参考前/后正确、错误、其他表达、待核实 |
| Opportunity | yes=1, no=2, unknown=3 | 原任务提供使用机会、无机会、无法判断 |
| Independence | independent=1, prompted=2, unknown=3 | 本次尝试独立、提示后、提示顺序未知 |
| AICallPurpose | prepare_dialogue=1, role_turn=2, asr=3, tts_role=4, propose_chunk=5, prepare_question=6, evaluate=7, tts_example=8 | 准备情境、角色、识别、角色合成、提炼候选、准备题、分析、动态朗读 |
| AICallStatus | started=1, ok=2, failed=3, cancelled=4 | 调用开始、成功、失败、取消 |

角色控制值 CONTINUE/CLOSE、WSS 的 phase（listening/thinking/speaking）、音频帧 kind（1=input/2=output）、控制消息 type，以及 HTTP 的 action（start/next/retry）、SourceSelection/ExampleSelection 类型标签是对应传输契约的枚举，完整值见[轮转规则](#turn-taking)、[接口与事件](#interfaces)，按协议直接编码。三值事实（true / false / null）分别表示已经证实、证实为否、未知；JSONB 中保留布尔/null 类型。saved 表示原作答已保存，succeeded 表示程序处理及采用成功；已成功采用的学习结果仍可以为 unachieved、wrong 或 unverified。

<a id="method-results"></a>

<a id="专属评价结果及公共载体"></a>

### 评价结果模型

#### 评价载体与类型关系

`AssessmentEnvelope` 是 Assessment 的公开事实表示，`MethodResult` 为五个具体评价类型的判别联合，按 method 的五个登记项选择对应类型。Method SPI 为对应类型负责准备、解析、核验及规则判断，训练公共服务确认每个 Assessment 只包含一个与 record.method 和 record.methodVersion 匹配的 payload。

```mermaid
classDiagram
    direction TB
    class AssessmentEnvelope {
        int assessmentId
        int recordId
        Method method
        int methodVersion
        int resultVersion
        int schemaVersion
        MethodResult resultData
        EvidenceRef[] evidenceRefs
        string modelId
        string promptVersion
    }
    class MethodResult {
        <<union>>
    }
    AssessmentEnvelope "1" *-- "1" MethodResult : 选择一种专属类型
```

#### 对话评价模型

对话类的专属结果复用 DialogueAssessment 的沟通与反馈字段。

```mermaid
classDiagram
    direction TB
    class DialogueAssessment {
        <<abstract>>
        GoalRef goal
        Difficulty difficulty
        UUID scenarioId
        EndReason endReason
        Outcome outcome
        string outcomeReason
        EvidenceRef[] outcomeRefs
        FeedbackItem[] strengths
        FeedbackItem[] improvementPriorities
        DimensionFeedback[] dimensions
        Highlight[] highlights
    }
    class ConversationAssessment {
        bool baselineSufficient
        EvidenceRef[] baselineEvidence
    }
    class TransferAssessment {
        int? baselineRecordId
        Comparison comparison
        string comparisonReason
        BeforeAfterDimension[] beforeAfterDimensions
        ChunkObservation[] observations
    }
    DialogueAssessment <|-- ConversationAssessment
    DialogueAssessment <|-- TransferAssessment
```

| 专属类型 | 除公共字段之外的必填/可空字段与规则 |
| --- | --- |
| `ConversationAssessment` | DialogueAssessment + `baselineSufficient: bool`、`baselineEvidence: EvidenceRef[]`，两者对所有常规对话必填。true 时目标可判且至少有一条本场学习者回答引用，按[常规证据规则](#goal-evidence-112)核对原声、确认转写及反馈。false 时保留可核实的部分依据，无可用回答时空列表，说明缺项。 |

#### 迁移评价模型

共享对话评价的字段与类型关系见[对话评价模型](#对话评价模型)。

| 专属类型 | 除公共字段之外的必填/可空字段与规则 |
| --- | --- |
| `TransferAssessment` | DialogueAssessment + `baselineRecordId?: int`（冻结的规划基线引用，须与本场 GoalRef 一致，缺基线时为空）, `comparison: Comparison`, `comparisonReason: str`, `beforeAfterDimensions: BeforeAfterDimension[]`（固定六项）, `observations: ChunkObservation[]`（严格按冻结 observationChunkIds 顺序逐项对应，0～3 条。新场覆盖原名单，旧场按原冻结范围读取或恢复；完整原名单保留在记录 Spec 中） |

<a id="口答评价模型"></a>

#### 强化评价模型

口答类复用 PracticeAnswerAssessment 的作答依据；强化两种方法在单题核实结果之上增加组进度。

```mermaid
classDiagram
    direction TB
    class PracticeAnswerAssessment {
        <<abstract>>
        int practiceId
        int questionId
        int chunkId
        Opportunity opportunity
        bool sufficient
        bool referenceSeenBefore
        string reason
        EvidenceRef[] refs
    }
    class DrillAnswerEvaluation {
        DrillResult result
        bool answeredContext
    }
    class DrillAssessment {
        <<abstract>>
        PracticeProgress progress
    }
    class RecallAssessment {
        ChunkResult result
    }
    class InitialDrillAssessment
    class RemedialDrillAssessment
    PracticeAnswerAssessment <|-- DrillAnswerEvaluation
    DrillAnswerEvaluation <|-- DrillAssessment
    PracticeAnswerAssessment <|-- RecallAssessment
    DrillAssessment <|-- InitialDrillAssessment
    DrillAssessment <|-- RemedialDrillAssessment
```

| 专属类型 | 除公共字段之外的必填/可空字段与规则 |
| --- | --- |
| `InitialDrillAssessment` | DrillAssessment；progress.method 固定 initial_drill，按首次强化的两道有效不同题与至少一道参考前用对的规则复算 |
| `RemedialDrillAssessment` | DrillAssessment；progress.method 固定 remedial_drill，在当前重新强化周期的原组内至少一道参考前用对即达标 |

#### 单条复习评价模型

共用口答字段及类型关系见[强化评价模型](#强化评价模型)。

| 专属类型 | 除公共字段之外的必填/可空字段与规则 |
| --- | --- |
| `RecallAssessment` | PracticeAnswerAssessment + `result: ChunkResult`（fluent/difficult/wrong/forgotten/alternative/unverified；无提示提交时 referenceSeenBefore=false）；其机会、充分性、结果、实际引用供规划采用 |

#### 专属类型与字段约束

上述类型关系图及各专属类型字段表共同定义 `MethodResult` 类型集合（Python union，依据外层 method 判别）。DialogueAssessment、PracticeAnswerAssessment 和 DrillAssessment 为复用字段结构，不能单独作为采用结果。`AssessmentEnvelope` 各字段如图，assessmentId/recordId 为正整数，methodVersion/resultVersion/schemaVersion 为正整数，modelId/promptVersion 非空，对应实际评价调用。`evidenceRefs` 为本次 payload 中已核实引用的去重集合。逐次引用含 `sentenceSpan` 时按原记录、发言、说话方、句子 ID 及句内位置核对，两个同文位置即使共享回听时间也分别保留。同一位置被多处结果引用时集合只保留一次。训练写入唯一 Assessment 后在同一事务内构造 envelope 并交付规划。物理映射见 [training_assessment](#assessment-table)。

`DialogueAssessment` 公共字段见图，outcomeReason 非空，outcomeRefs 仅指本场已核实依据，可判时至少一条，待核实时允许为空。已核实沉默到时的未达成可引用已播问题并核对原清单。基线引用只用于对照前项，strengths/improvementPriorities 可为空列表，dimensions 固定六项，highlights 0～5 项。goal (GoalRef) 的 goalId、difficulty（由 GoalSnapshot 取得）、scenarioId/endReason 与冻结本场事实一致；由程序固定身份，模型不能改写。`PracticeAnswerAssessment` 公共字段见图，三个 ID 与冻结题目一致，referenceSeenBefore 来自原答卷，reason 非空，refs 为核实的相关证据。sufficient 指证据足以判该题的 result，unverified 时为 false；缺证可以保留部分真实引用。DrillAnswerEvaluation 增有 `answeredContext: bool`（是否可确认实际回答该题，含错误和恰当替代）、`result: DrillResult`；DrillAssessment 在其基础上增加 `progress: PracticeProgress`，为包含本次结果的采用时组进度快照。程序核对参考前/后判据与 referenceSeenBefore、证据及实际回答一致。无可核实回答的已交答卷仍计入提交数，answeredContext=false。局部缺证而确有作答时按其真实有答事实计情境，缺证的判断不计参考前正确。

#### 评价值对象与组进度

| 评价值对象 | 完整字段及约束 |
| --- | --- |
| `FeedbackItem` | `text: str`（中文解释，非空）, `refs: EvidenceRef[]`（至少一处可核实依据） |
| `DimensionFeedback` | `key: DimensionKey`, `supported: bool`, `observation: str`, `reason: str`, `refs: EvidenceRef[]`；每个 key 恰一项，supported=true 有对应证据；不足时解释原因 |
| `Highlight` | `id: int`（评价内稳定正序号）, `sourceRef: EvidenceRef`, `reason: str`, `suggestionEn?: str`, `candidate?: ChunkContent`（建议草案；本人确认后再核验定义及来源） |
| `BeforeAfterDimension` | `key: DimensionKey`, `conclusion: Comparison`, `beforeRefs: EvidenceRef[]`, `afterRefs: EvidenceRef[]`, `reason: str`；有据比较需前后双方依据，不足时列原因，六键各一项 |
| `EvaluationDraft` | conversation / transfer / recall 分别为对应的专属评价，两个强化方法为已核实的 DrillAnswerEvaluation（以当前记录方法判别），无任何组进度。仅内部临时使用，事务二再生成最终类型 |
| `GroupFacts` | `practiceId: int`, `savedSubmissions: SubmissionFact[]`, `adoptedAssessments: AssessmentEnvelope[]`；同一强化组且身份、method/version 一致的已收下事实和已采用结果，当前待采用记录已经在 submissions 列表中 |
| `PracticeProgress` | `practiceId: int`, `method: Method`（仅强化）, `methodVersion: int`, `answeredContexts: int`, `correctBeforeReferenceContexts: int`, `submittedAttempts: int`, `methodSatisfied: bool`, `satisfiedRecordId?: int`（首次满足时的记录，尚未达标为 null）；非负计数，正确数 ≤ 有答情境数 ≤ 实际提交数。按[强化规则](#sc-training-006)复算，submittedAttempts 统计当时已收下的不同记录，answeredContexts 与 correctBeforeReferenceContexts 分别统计符合条件的不同题，按已采用事实及本次候选结果计算。当前记录已在 savedSubmissions 中，不再增加一次提交数。按同组提交及评价复算，旧题重答不改变其首次参考开放事实 |

评估此题能否核实、强化组是否达标、规划任务是否完成属于三种不同事实。首次/重新强化由程序按同组不同题和参考开放时点计算 progress，模型只提供单题证据及判断建议。RecallAssessment 所对应的本次考察在成功提交后关闭本组，不附强化组达标进度。规划凭本次 result 与原日任务、原到期需求引用及实际资格决定复习完成与否；沟通目标 outcome 只出现在对话类型，迁移的每条语块结果独立保留。

**三类计数。** 组进度按原组全部已收下记录和已采用结果单独计算，不能用已分配次数、原题数量或模型答复代替。当前口答评价与原组进度在事务二共同提交。`satisfiedRecordId` 取使本组首次满足判据的本次原答，规划以原答实际日期计算首次到期日。已收下待采用的答卷包含在 submittedAttempts，未采用的表现不计入其余两数。

### 训练记录与分析状态

```mermaid
stateDiagram-v2
    state "已准备" as Prepared
    state "已接通待收束" as Active
    state "已收下" as Saved
    state "无有效实录" as Empty
    [*] --> Prepared : 保存情境卡
    Prepared --> Active : 接通及实际授权共同提交
    Active --> Active : 待收束
    Active --> Saved : 有效实录
    Active --> Empty : 已核验并共同提交空场
    [*] --> Saved : 单条口答事务一成功
    Saved --> [*] : 保留历史
    Empty --> [*] : 不计完成
```

记录捕获状态与分析工作状态分离。已准备的卡在返回或未接通失败时仍为 prepared，在确认未接通、无原登记阻塞且当日任务合法时可重新申请接通，之后保持历史。接通提交及核对期间由进程内登记限制新连接，按[查询投影](#dialogue-phase)处理。新接通须经最终授权；已接通的记录直到成功收束（saved / empty）期间保持 active，即使媒体已停止、终止事实已冻结或 app 重启。active 内的终止事实只是技术收束依据，未形成 SubmissionFact 或解除关闭限制。`in_call` 与 `sealing` 由原场运行态和持久事实投影，均对应同一 `active`。已经 saved 或 empty 的记录不可再次接通。空场重开必须另用新记录。有效作答收下后音频清单冻结，分析作业可以 queued、running、failed、succeeded。succeeded 表示训练结论和规划采用均已提交，局部待核实也是有效结果。未采用的尝试响应不向前端展示为最终状态。

<a id="physical-model"></a>

## 数据模型与持久化

<a id="物理数据模型"></a>

### 存储规范与数据表总览

遵循[通用数据表规范](../design.md#data-table-standard)。业务实体使用 BIGINT GENERATED ALWAYS AS IDENTITY，内部标识为 int，HTTP ID 为十进制字符串。所有字段除明确可空外均 NOT NULL；可修改表使用默认 CURRENT_TIMESTAMP 的 created_at、updated_at，实际修改时更新；只追加事实使用 created_at。枚举列采用 SMALLINT，由所属模块校验并双向转换，数据库不设枚举 CHECK。JSONB 列有明确的业务结构及 schemaVersion，领域枚举字段同样编码为整数（以下结构示意以领域名称说明语义），写入前程序验证，读取遇未知编码或版本返回数据不可用。

JSONB 与普通枚举列均使用[枚举与稳定编码](#training-enums)中的唯一映射，包括六维条目的 key；布尔值、可空字段、中文及英文自由文本保留原类型。内部模型和公开 HTTP 使用英文语义名。独立 JSONB 对象的 schemaVersion 为 1（表中另有 schema_version 时以该列绑定整份内容）；独立列表以 `{schemaVersion, items}` 封装。所有结构的写入与读取由其所有者对照对应 schema 验证。1.10 固定专题和目标后的存储规格使用 goal_id 及固定 GoalSnapshot，目标独立评价版本字段从首次产品模型中移除。既有 1.9 设计稿及实验材料非线上已持久化训练事实；首次建库按此规格，Method、Spec schema、结果及提示词等版本规则继续有效。

| 表 | 负责的事实 | 记录数与生命周期 |
| --- | --- | --- |
| `training_record` | 每个实际会话或提交的独立身份及冻结要求 | 每场/每次提交一条，会话准备后可有未接通记录 |
| `training_practice_group` | 初次/重新强化组及单条复习题组 | 强化每次组一个；续练同 ID，跨日新任务仍引用原强化组；recall 一任务一组 |
| `training_question` | 一道情境题、参考及开放时点 | 一组多题；同题重做不新建该题 |
| `training_turn` | 发言事实及确认转写 | 每次发言一个，单次口答至少一个本人发言 |
| `training_audio_segment` | 私有录音片段索引 | 每场或提交按时间切片 |
| `training_assessment` | 已采用的唯一评估事实 | 每记录至多一份，发布后固定 |
| `training_analysis_job` | 后台分析与恢复 | 每个已收下记录一个作业，失败后复用 |
| `training_ai_call` | 模型/语音实际调用尝试及用量 | 每次调用一条，可补齐真实用量 |

<a id="training_record"></a>

### 训练记录（training_record）

公共字段 `id`、`created_at`、`updated_at`。既有会话、持续录音以及已交提交均有一个 recordId，评估与媒体统一关联。

| 字段 | 类型、缺省与约束 | 说明 |
| --- | --- | --- |
| user_id | BIGINT | 本人标识 |
| task_id | BIGINT | 实际获授权的 DailyPlanItem.id，跨日新任务新 ID |
| plan_date | DATE | 该日计划业务日期，准备时固定 |
| planning_topic_id、topic_id | BIGINT，可空 | 前者为日计划纳入专题，后者为实际训练归属；实际接通/提交前 topic_id 为空 |
| goal_id | BIGINT，可空 | 对话必填且与冻结 GoalSnapshot 的 ID 一致，口答为空 |
| request_key | UUID | 本次执行意图，同一本人下唯一 |
| method、method_version | SMALLINT、SMALLINT | 五种方法及版本 |
| question_id | BIGINT 可空，FK → training_question.id | 口答必填，对话为空 |
| execution_spec | JSONB | FrozenExecutionSpec，按记录方法的 specSchemaVersion 冻结对话情境或口答目标和题版本 |
| state | SMALLINT | prepared=1、active=2、saved=3、empty=4 |
| training_date | DATE 可空 | 准备未接通时空，实际开始或提交后固定 |
| connected_at、ended_at、submitted_at | TIMESTAMPTZ 可空 | 分别为实际接通、由可信历时确定的实际结束、有效原答收下的事务一时点。对话实际接通时固定 connected_at，首次可信结束冻结 ended_at。口答无接通，submitted_at 为 app 最终协调事务内共同采样时点，training_date 由该时点推导 |
| end_reason | SMALLINT 可空 | 对话首次可信结束时冻结自然、主动、到时、中断编码；口答为空 |
| end_time_source | SMALLINT 可空 | 对话冻结时间依据，DialogueEndTimeSource：1=live_clock、2=recovered_media，程序显式映射；准备、尚未冻结终止及口答为空 |
| actual_duration_ms | INTEGER 可空 | 对话为冻结的 0～480000 毫秒可信实际历时，结束时点由 connected_at 加该值确定；口答取完整录音采样数换算。已冻结但仍 active 及 empty 的技术历时不进入有效训练统计 |
| reference_seen_before | BOOLEAN 可空 | 口答提交时冻结，conversation/transfer 为空 |
| input_digest | VARCHAR(64) 可空 | 口答文件 SHA-256，提交时写入；用同一 Key 重发需同一摘要与任务 |
| evidence_manifest | JSONB 可空 | prepared 为空。对话 active 期间仅存内部 CaptureTrace。收束时固定 EvidenceManifest，saved 保存可回听清单，empty 保留 `dialogueBasis.kind` 及技术事实，无可回听引用。口答沿原保存规则。 |

唯一 `(user_id, request_key)`。索引 `(user_id, task_id, id)`、`(user_id, topic_id, training_date, id)` 供任务接续与实际专题回查，`(user_id, topic_id, goal_id, training_date, id)` 供同专题同目标对话证据回查。另建 `(user_id, topic_id, state)` 索引供关闭前查询尚未收束的该专题对话。按 user_id + id 核权。准备状态不计完成，saved 表示事务一已承诺；评价状态从 job 关联读取。调用写入前先按稳定 Key/recordId 查已存在事实。真实接通使用 `WHERE id = :record_id AND user_id = :user_id AND state = 1` 的条件更新，收束使用原身份与 `state = 2` 的条件更新至 saved 或 empty；条件不符读当前真实状态，禁止覆盖终态。接通及最终收束在本人协调短事务内完成。

**清单持久化。** 依记录状态及 method 识别 `evidence_manifest` 的结构。新对话接通时在原 active 条件更新中初始化空 CaptureTrace，初始无问题、无静音区间。已确认的完整提问和静音区间按原场增量记录，音频段仍以既有片段索引为准。收束时按已锁定的原记录核对所用技术记录及证据范围，替换为终态清单，空场不生成可用音频引用。锁外核验结果与当前记录不一致时回滚并重验，不在本人协调锁内读取文件。仍用原 JSONB 字段与既有表。`dialogueBasis.kind` 沿用字符串标签，在首版产品的 `schemaVersion=1` 清单内增加 `insufficient_speech_evidence`，收音覆盖沿 Coverage 编码。写入时校验 `kind`、`validRecord` 与目标状态一致。旧终态按原依据读取，缺少判定依据的历史空场只展示通用空场说明，不反推、重判或重新结算。

对话 `ended_at`、`end_reason`、`actual_duration_ms`、`end_time_source` 四列为首次可信结束事实的直接物理表达，须同时为空或同时非空（现行新记录由程序验证）。冻结在 `state=active AND 四列均为空` 的原本人记录上以一条条件更新写入四列、保持 active，不写 `submitted_at`、不创建分析作业或改分配。冻结可通过训练普通短事务完成，仅锁原训练行，不调用规划，不持有本人协调锁，也不反向取得该锁。若已有值只读取原完整事实；不完整或不符冻结规则的异常数据返回 `DATA_UNAVAILABLE`。最终收束先核验原 ConnectedFact 与冻结值，一致时才以原身份及 active 前态更新至 saved/empty，四列仍沿原值；此前未完成冻结时在同一最终事务写入该首次事实。成功后 `submitted_at` 仅代表有效原答已收下的事务一时点，empty 没有有效 SubmissionFact，分析记录只为 saved 产生。原已冻结字段不因终态查询、后续分析或关闭而改变。

Alembic 在既定 training_record 增加可空 SMALLINT `end_time_source`，不新增状态码或业务表；既有字段及八张训练表保持结构职责。本项目尚无已发布产品库，对已存在的隔离旧测试记录允许终态历史的来源列为空（来源未登记），保留原已保存时间及结果，不猜测新编码。新收束对话须具备完整新事实；旧 prepared/active 记录按原状态及真实持久事实恢复。

`execution_spec` 的完整对话/口答结构见 [FrozenExecutionSpec](#training-values)，按 method、method_version 从 registry 取得该版本解码器。公共字段的投影与快照一致，goal_id 与对话 GoalSnapshot 一致。questionId 与实际题引用一致，组方法、目标及题版本均需匹配。基线或语块定义按当日冻结授权、原组材料及训练归属查询取得；快照保存后沿其内容执行及恢复。

<a id="training_practice_group-与-training_question"></a>

<a id="练习组与题目training_practice_grouptraining_question"></a>

### 练习组与题目

<a id="training_practice_group"></a>

#### 练习组（training_practice_group）

| 表/字段 | 类型与约束 | 说明 |
| --- | --- | --- |
| training_practice_group.id、created_at、updated_at | 公共字段 | 方法组身份 |
| user_id、chunk_id | BIGINT | 本人及个人收藏逻辑 ID |
| origin_task_id | BIGINT | 首次建组所依据的日任务逻辑 ID；强化续练不以它限制后续新日任务，recall 用其绑定原任务 |
| request_key | UUID；唯一 (user_id, request_key) | 新建组意图 |
| method、method_version | SMALLINT | 仅 initial_drill/remedial_drill/recall |
| target_spec | JSONB | `{schemaVersion, target: ChunkTarget, focus?: str}`；focus 仅重新强化可填，保存后固定 |

组按 user_id + id 查。recall 每日任务只允许一个组，按 (user_id, origin_task_id) 的条件唯一索引（method=5）保护。规划在准备时按原周期关联唯一有效组，训练按本人、原语块、方法版本及固定材料核对。续练须提供原 practiceId 与当日任务授权。已准备未提交的组继续沿用原身份。提交数按同组已收下事实复算，达标按已采用结果判断。组本身无需另存方法进度，采用评价中的进度为当时快照。

<a id="training_question"></a>

#### 练习题目（training_question）

| 表/字段 | 类型与约束 | 说明 |
| --- | --- | --- |
| training_question.id、created_at、updated_at | 公共字段 | 题目身份 |
| group_id | BIGINT FK → training_practice_group.id | 同组跨日共享 |
| request_key | UUID；唯一 (group_id, request_key) | 新题意图 |
| ordinal | INTEGER；唯一 (group_id, ordinal) | 不同情境题顺序 |
| situation_zh、intent_zh、reference_en | TEXT | 中文题面、意图及隐藏的英文参考 |
| scenario_key、scenario_summary | UUID、TEXT | 新情境标识及核对摘要 |
| reference_opened_at | TIMESTAMPTZ，可空 | 首次有效提交的同一 submittedAt 与原答在事务一共同保存，原时点固定，提交成功后参考可读 |
| question_version | SMALLINT | 当前 1，题目内容固定 |

`training_record.question_id` 建索引供逐题查询；题组达标后拒绝新作答。recall 组的题固定 ordinal=1，经 (group_id, ordinal) 唯一约束保护；该题至多一份有效提交，`training_record` 对 `question_id` 创建唯一部分索引（`method=5 AND state=3`）。真实新提交在本人协调事务一核对当前组/题状态、同条先后、当前日任务及剩余单位。按原题首次开放时点判别首答和重答；首答原子写入开放时点，后续沿用原值。重复同 Key 返回原记录，另一 Key 对已提交 recall 返回原作答入口及拒绝新提交状态。

<a id="training_turn-与-training_audio_segment"></a>

<a id="发言与音轨片段training_turntraining_audio_segment"></a>

### 发言与音轨

<a id="training_turn"></a>

#### 发言（training_turn）

| 表/字段 | 类型与约束 | 说明 |
| --- | --- | --- |
| training_turn.id、created_at、updated_at | 公共字段 | 发言身份，采用后固定 |
| record_id | BIGINT FK → training_record.id | 所属训练记录 |
| ordinal、speaker_side | INTEGER、SMALLINT | 场内次序；speaker_side learner=1、ai=2，值由程序按实际音轨确认 |
| stream_id | INTEGER | 学习者 0，AI 对应 outputId |
| start_ms、end_ms | INTEGER | 发言时间区间，包含清楚的可确认前缀 |
| transcript_state | SMALLINT | confirmed=1、partial=2、unavailable=3 |
| sentences | JSONB | `{schemaVersion, items: Sentence[]}`；句 ID 为 turn 内正整数，词级时间缺失允许 words 为空列表。保留 `text` 原始码点序列及词序，供逐次位置回查 |
| speech_features | JSONB | SpeechFeatures，依据真实音频和确认时间记录发声、停顿、重复与修正，必要处标缺证 |

<a id="training_audio_segment"></a>

#### 音频片段（training_audio_segment）

| 表/字段 | 类型与约束 | 说明 |
| --- | --- | --- |
| training_audio_segment.id、created_at | 公共字段 | 不可变有效音频索引 |
| record_id | BIGINT FK → training_record.id | 所属记录 |
| track、stream_id | SMALLINT、INTEGER | track input=1、played_output=2；output 对应独立轮次 |
| start_sample、sample_count、sample_rate | INTEGER、INTEGER、INTEGER | 流内采样范围，rate 明确 16k 或 24k |
| timeline_start_ms | INTEGER | 相对可信接通零点的场内估计，输入以 input_start.firstSampleAtMs 加流内采样位置折算，输出依据实际播放确认；独立口答从录音片头映射 |
| timeline_uncertainty_ms | INTEGER NULL | 场内时间估计的非负误差范围毫秒值，NULL 表示无法可靠估计。输入取经服务端核验的 InputAlignment，输出取已确认实播位置的时间映射误差。口答同一录音时轴取 0 |
| storage_key | TEXT 唯一 | NAS 私有卷不可公开路径标识 |
| byte_length、sha256 | BIGINT、VARCHAR(64) | PCM 字节数与完整性校验 |

turn 唯一 `(record_id, ordinal)`，片段唯一 `(record_id, track, stream_id, start_sample)`。按 record_id 和区间读取；实际录音片段长度为 sample_count×2 字节，路径使用服务端记录 ID 和随机片段 ID 生成，拒绝客户端提供文件路径。输入同一连续流和同一 output 流内禁止重叠登记。AI 角色仅将已确认播放的采样范围登记到正式音轨；先到但未播的 TTS 内容在临时区，可靠确认后裁切封存，未确认尾部只留缺口事实。发言的文本和时间在全部允许的识别补齐完成后冻结，评价只引用确认版本。已核实发言但暂缺转写时仍创建对应发言占位并标 transcript_state=unavailable，供原声回听。沉默到时只为真实已播角色发言建 turn，保留输入音轨及沉默依据，不创建虚构的学习者发言。真实音频片段位置与误差在同一索引普通短事务内登记并保留至后续评价或重启恢复。对有限误差，跨轨证据比较使用实际位置的上下界；误差未知或区间重叠时，相应先后判据标 uncertain。仍可按核实的原声及确认文本回听和判断其他独立事实。Alembic 在既定 training_audio_segment 增加可空 INTEGER timeline_uncertainty_ms，由程序校验非负或空，原表数量不变。既有测试记录未保存该字段时以 NULL 读取未知误差，已固定的旧评价保持。

口答的事务一随原答保存本人发言及原声音轨。转写尚未完成时保留原 `turnId`、真实录音区间和 `transcript_state=unavailable`，句子列表为空。即使首次识别失败也可按该发言回听。补齐转写沿原发言，重试不新建发言或音轨。

已交短口答采用单声道 PCM WAV 上传，服务端核实 RIFF/WAVE 格式、16 kHz 单声道 16 位编码、有效数据长度和摘要，提取 PCM 并计算实际时长。录音文件字节上限先取 10 MiB，足以覆盖 2 分钟预计口答及正常延长，属技术上传限制。正文错误则返回拒绝并保留本地草稿。数据库记录的媒体路径、校验值、证据清单与私有卷共同按[备份方案](../design.md#media-storage)管理。

原声回听服务根据已核验的发言或记录区间，将同一采样率的真实片段按顺序拼接为 WAV，存在缺口则显示不连续区间，只提供已保存部分。对话按冻结的 actualDurationMs 裁取段内可信样本；已登记片段即使跨终止边界也只输出其边界内有效区间，不需改写不可变原文件或校验值。整场双路不混成新的证据原声。受保护的媒体接口支持 GET/HEAD 与 Range，范围针对拼接资源的稳定字节长度，访问前重新核对本人。试听示例和未提交本地录音使用单独播放器。

<a id="assessment-table"></a>

<a id="training_assessment"></a>

<a id="已采用评价training_assessment"></a>

### 评价记录（training_assessment）

公共字段 id、created_at，采用后历史固定。

| 字段 | 类型与约束 | 说明 |
| --- | --- | --- |
| record_id | BIGINT FK，唯一 | 同一记录仅一个已采用结果 |
| result_version、schema_version | SMALLINT | 分别按冻结 MethodDescriptor 的 resultVersion、resultSchemaVersion，MVP 均为 1 |
| outcome | SMALLINT 可空 | 对话专属 payload.outcome 的整数投影（程序核对一致），口答 NULL |
| result_data | JSONB | MethodResult 的一种专属 payload，结构由 schema_version、record.method 和 record.method_version 确定，见[专属结果](#method-results) |
| evidence_refs | JSONB | EvidenceRef[] 实际引用集合，采用本行 schema_version，供后续按原标识和句内位置回查 |
| model_id、prompt_version | VARCHAR(100)、VARCHAR(40) | 实际托管模型快照及评估提示词标识 |

五种方法共用此表。读取时先按 record_id 得到冻结方法与版本，再以 `schema_version`、`result_version` 校验对应解码定义，解出唯一合法的专属 payload。Envelope 的 assessmentId 来自本表 id，method/methodVersion 来自 training_record，其他字段直接来自本行。专属输入与评价 schema 都通过 registry 取得，schema_version 绑定本行 result_data 与 evidence_refs。写入和读取均核对 outcome 投影与 payload、引用集合及关联记录一致；对话结果的 GoalRef、情境和结束原因必须匹配原记录。新写入 conversation 核对常规证据充分性与本场引用，transfer 核对冻结基线及与本记录 observationChunkIds 一一对应的观察条目；这些是同一事实的不同读取表示。任何不符合这些约定的数据按 DATA_UNAVAILABLE 处理。按 user_id、topic_id、training_date 反查归属，按 record_id 读取采用结论。反馈发布后固定，规划结束时使用当时已采用的 assessmentId 与原记录、必要的固定证据内容；结题或主动关闭后的合法原答仍可采用唯一评价，结束依据保持原值。

**逐次证据存储与兼容。** 初次产品交付沿用既定 `methodVersion=1`、`resultVersion=1`、`schemaVersion=1`，在 `EvidenceRef` 内增加可选 `sentenceSpan`。新迁移结果写入前对 `result_data.observations[].occurrences[].ref` 及 `naturalUseEvidence` 强制核对该字段。`evidence_refs` 取相同引用，核对原句切片、时间范围及逐次去重结果，不能通过回听区间合并同文。新引用不写模型临时键。`training_turn.sentences` 保存已冻结的确认转写，评价引用指向其中的原句与选区。新评价沿用原表。按本场冻结名单顺序写入唯一观察行，逐次引用及自然证据参与整份 evidence_refs 去重；同一原话同时用于结果和自然证据时只存一份完整引用，保留其所在语块的对应关系。

旧测试记录中没有句内位置的引用按历史粒度回读，保留当时已采用的次数、判断和时间。没有位置时只定位到原句或发言，不猜测第几次，不依据同文补写位置。新增结果的写入校验和旧数据的只读兼容分开。新评价的 `promptVersion` 指向带逐次位置的输入和输出约定，缺失必填位置返回 `DATA_UNAVAILABLE`。已存在位置但字段不全、越界、原话不符或引用集合不一致时同样拒绝使用。旧版未采用的分析重试使用本次原记录的冻结范围、材料及当前登记的评价输入，不能将旧模型草稿直接当新逐次结果。发布时 app、worker 和 Web 同版部署，保留原值与完整新引用。

数据库映射示例（局部字段，完整 payload 以[专属类型](#method-results)为准）。

| 冻结记录 | training_assessment 示例 | 解码后交给规划 |
| --- | --- | --- |
| method=1, method_version=1 | result_version=1, schema_version=1, outcome=2；result_data 含 `goal:{goalId:41}`, `outcome:2`, `baselineSufficient:true`、`outcomeRefs` 与 `baselineEvidence` 中的本场回答引用等 | ConversationAssessment，未达成，证据充分。按原用途可选基线或核对合格日常 |
| method=2, method_version=1 | 两版本均 1，outcome=1；result_data 中 `goal:{goalId:41}`, `comparison:3`, `observations:[{chunkId:34,result:6,...}]` | TransferAssessment，本场达成、不可比、条目 34 为提示后使用 |
| method=3, method_version=1 | 两版本均 1，outcome=NULL；result_data 中 `result:1`, `answeredContext:true`, `progress:{method:3, methodVersion:1,...}` | InitialDrillAssessment，参考前正确及首次组进度 |
| method=4, method_version=1 | 两版本均 1，outcome=NULL；result_data 中 `result:1`, `answeredContext:true`, `progress:{method:4, methodVersion:1,...}` | RemedialDrillAssessment，参考前正确及重新组进度 |
| method=5, method_version=1 | 两版本均 1，outcome=NULL；result_data 中 `result:5`, `opportunity:1`, `sufficient:true` | RecallAssessment，恰当替代，本次未观察到 |

上述 3/4 的 `result:1` 依据 DrillResult 解读，5 的 `result:5` 依据 ChunkResult 解读。对话中的 `Outcome` 为专属 payload 的一部分。枚举码和 schema 由方法登记确定，避免相同整数跨枚举混用。

**常规对话存储。** 沿用 `training_assessment.result_data` 的 `ConversationAssessment`，不增加覆盖计数或迁移资格列。`baselineEvidence` 与 `outcomeRefs` 共同参与 `evidence_refs` 去重，同一回答可同时支持目标结果和充分性。写入前核对原记录、已确认转写、音轨及证据引用。已采用后读取原标志和引用，临时回听失败不会改写结果。旧终态只读原评价，不以当前证据重算，不补造缺失引用。

<a id="analysis-jobs"></a>

<a id="training_analysis_job-与后台恢复"></a>

<a id="分析作业与后台恢复training_analysis_job"></a>

### 分析作业（training_analysis_job）

| 字段 | 类型、默认与约束 | 说明 |
| --- | --- | --- |
| id、created_at、updated_at | 公共字段 | 作业身份 |
| record_id | BIGINT FK，唯一 | 本次作答或场次 |
| state | SMALLINT 默认 1 | queued=1、running=2、failed=3、succeeded=4 |
| stage | SMALLINT | 明确处理环节 transcribe=1、evaluate=2、adopt=3 |
| attempt_count | INTEGER 默认 0 | 领取次数，人工重试也计 |
| lease_key | UUID 可空 | 本次执行资格 |
| lease_expires_at | TIMESTAMPTZ 可空 | 领取截止 |
| recovery_count | INTEGER 默认 0 | 进程退出后自动恢复次数 |
| failure_code | VARCHAR(48) 可空 | 失败类别，日志以 requestId 关联 |

队列索引 `(state, created_at, id)` 与 `(state, lease_expires_at)`。事务一按唯一 record_id 创建 queued。worker 在本人协调锁外的训练仓储短事务内按创建顺序领取，使用 PostgreSQL `FOR UPDATE SKIP LOCKED`，标 running、生成新的 lease_key、增加 attempt_count。外部模型调用、音频计算及核验在事务外执行。领取后按已保存记录的 method、method_version 和执行快照解析注册项，评价沿用原准备时定义、实际日期与归属，不读取当天计划替换原要求；未知历史定义按失败恢复规则处理。文字分析单次初始截止 60 秒，领取有效期 120 秒，建议活跃处理每 30 秒复核并续期。音频识别按片段实际长度预留时长，按[架构容量准入](../design.md#composition)通过进程内 Adapter 及共享数据库许可协调，实时通话优先。暂无许可时保留待处理工作并稍后领取/继续，期间续期或释放领取，等待本身不生成学习失败。worker 经 CT-TRAINING-002 的 renew_analysis 续期，暂无容量且未发起当前外呼时可经 defer_analysis 将现行领取条件恢复为 queued，后续使用新领取身份。领取由[通知及兜底机制](../design.md#job-wakeup)触发，通知失败时仍以该表的持久状态为准。

```mermaid
stateDiagram-v2
    [*] --> Queued : 提交一
    Queued --> Running : 领取
    Running --> Succeeded : 事务二采用成功
    Running --> Failed : 技术失败或耗尽恢复
    Running --> Queued : 退回
    Failed --> Queued : 本人重试分析
    Succeeded --> [*]
```

事务二由 worker 内 application 先经规划取得原学习者协调锁，再由训练仓储锁定本次作业行，复核 `record_id`、`state=running`、当前 `lease_key`、未过期有效期、原记录 saved 及尚无已采用评价。核对原实际日期和归属、冻结方法与结果类型。强化实现复算包含当次评价的组进度，训练写唯一 assessment 并生成 AssessmentEnvelope、application 以原工作归属协调规划按已保存 SubmissionFact 采用。合法总结且专题仍进行中时，规划可将当前事务已写事实纳入正常结题的固定依据并登记报告作业；此前已结束时仍按原记录采用、保持原终态及 ReportBasis。最终以当前 running/lease_key 为条件更新 succeeded，整个事务一致提交。领取在事务内锁住作业行至提交，旧领取、失效条件或重复评价不能覆盖已采用值。两个模块各经自己的仓储 Adapter 读写权威事实。失败整体回退，保留事务一。业务可判定的局部缺证作为 unverified 结论采用，技术失败在独立作业短事务内按当前领取条件标 failed 并保留理由。迟到旧领取结果丢弃，已成功时返回现有结果。后台恢复扫描对异常退出的过期领取自动恢复一次，仍失败则提供人工重试。因共享容量许可暂不可得而释放领取时，清除本次领取键及截止时间，保持 queued，按[调度延后](../design.md#job-wakeup)在本地计时后重新尝试，无需增加异常恢复次数；已发生的实际模型调用仍按实际用量记录。普通分析失败由本人点击重试；领取、续期、释放、记录失败、恢复及重试只处理作业自身状态，以当前状态及适用领取键为条件，无需学习者级协调锁。重复点击处于 queued/running 时只返回该状态。没有创建第二份答卷。报告生成的作业由规划详设。

<a id="training_ai_call"></a>

### AI 调用记录（training_ai_call）

每次准备、角色生成、识别、合成、候选提炼或分析尝试记录一次。动态示例朗读单独统计，固定 P01 试听资源无需运行时外部调用。

| 字段 | 类型、约束 | 说明 |
| --- | --- | --- |
| id、created_at、updated_at | 公共字段 | 调用及补齐用量时刻 |
| user_id、task_id、topic_id、record_id | BIGINT；后三个可空 | 实际用途归属；分析沿原实际训练归属，准备调用记录当时授权用途（与最终实际投入可能不同），历史朗读/独立候选可能没有任务 |
| call_key | UUID 唯一 | 一次实际外部调用的身份 |
| purpose | SMALLINT | prepare_dialogue=1、role_turn=2、asr=3、tts_role=4、propose_chunk=5、prepare_question=6、evaluate=7、tts_example=8 |
| provider、model_id、region、params_version | VARCHAR(100) | 实际准入调用配置 |
| status | SMALLINT | started=1、ok=2、failed=3、cancelled=4 |
| usage | JSONB 可空 | Usage，以实际 ASR 秒数、文字/TTS 输入输出 token 等及计费时段为据；缺回执标相应未知 |
| cost_cny、price_version | NUMERIC(14,6) 可空、VARCHAR(40) 可空 | 按实际回执/已记录费率计算单次费用，未知保持 NULL，不将假设当账单 |

按 `(user_id, topic_id, created_at)` 及 record_id 查询并汇总。涉及已形成记录的训练成本，以原记录和实际调用关联归集；尚未形成记录的尝试按调用发生时所登记用途单列。取消、重试单独记录调用尝试，实际账单未知则保留未知项和已知小计，业务统计只按训练记录与采用结果。模型输入输出普通日志不存录音、用户履历或完整转写。规划后续 report 调用日志按兼容字段独立归属。

<a id="访问恢复与数据量"></a>

<a id="访问路径容量与恢复"></a>

### 访问路径与事务边界

| 访问 | 过滤与排序 | 数据一致性 |
| --- | --- | --- |
| 首页查询原任务/历史口答 | user_id、task_id 或 record_id；当日任务下实际场次/提交逐条返回，跨日强化另按原组查询 | 以已提交状态为准；准备及无有效作答的对象单列 |
| 笔记本原答核对 | 按本人及规划提供的原 `recordId` 定位 `training_record`，查对应作业、原题和组 | 只读，核对原任务与口答身份。按记录号查，不依赖今日任务或活动历史 |
| 查看同组已答情境 | group_id 下各题按 ordinal，提交按 submitted_at、id | 由采用评价复算，唯一请求 Key 防重 |
| 规划查询专题记录和原声 | user_id、topic_id、training_date、id；目标对照按 goal_id；原记录按引用查 | 允许分页，结束时读取已保存投入及已采用评价，报告依据由规划固定引用集合与必要内容 |
| 主动关闭前查询未收束通话 | user_id、实际 topic_id、state=2（active），按 record_id 排序 | 在本人协调短事务内通过训练公开入口查询，包含接通后待收束或待恢复的记录；prepared 不在该集合 |
| app 启动恢复 | 旧实例退出后按 `state=2` 查询所有对话，按 `id` 升序返回 `user_id,id` | 仅在受理新接通前执行。按训练记录现有主键顺序扫描，含已冻结及未冻结。只登记已完整读出的结果，查询失败整体重试。 |
| 音频回听 | record_id + turn 或区间，按轨道、采样起点排列 | 核权先于读取资源，缺文件标不可用，正式评价保留 |
| 后台工作 | state、created_at 与 lease_expires_at | 只领取有效工作，提交时复核原领取资格 |

### 存储容量与恢复

本项目按 1～2 路同时通话、14 场每场 5 分钟及约 17 次 20 秒口答估算，主文档估算一轮原始双路音频约 346.88 MB。[容量依据](../design.md#sizing)。有效音频可少于该上界；片段按 2 秒封存则一轮约数千索引行，当前规模采用普通 B-tree 索引和 NAS 私有文件，长期保留策略按试点结束另决策。

数据库与文件不能共同回退。封存文件缺登记时按原提交 Key、长度与校验值核对可复用，引用存在的文件禁止删除。重启 app 后会话丢失，启动恢复通过 `list_active_dialogue_refs` 取回全部 active 对话，含先前媒体已停止但尚未提交收束的记录。如果原可信终止事实已冻结，沿原结束时刻、原因及实际时长继续收束；若丢失该事实，从已登记且可核实的最末场内边界保守恢复技术中断（无可信边界则 0，核验完成后按实录判据处理）。恢复不取扫描时钟或未来迟到片段延长时间。卷不可读或已登记文件暂缺时返回 MEDIA_UNAVAILABLE，保留原场重试。最终由 application 以持久原记录取得本人协调锁，条件保存原收束结果并登记或复用已有分析作业。此时用户重新登录才能回看。已提交记录及 worker 作业与会话无关。核验已完成且既无可核实发言又不满足沉默到时条件时，按同一最终短事务收束为 empty。训练保留对应依据，无有效投入或分析作业。备份恢复核对文件清单、校验值及已采用评估，实际恢复演练依据 [原声保存、备份与迁移](../design.md#media-storage)。

**恢复核验。** `verify_dialogue_capture` 根据原 `recordId` 读取已登记的 `training_audio_segment`，核对归属、轨道、区间、文件长度及摘要。仅在片段索引读取完整、所需文件可读且已核验后判断有效性。文件缺失、校验不一致或数据库失败均进入重试，留待维护修复。未登记临时文件不补进原声。以已冻结边界或[保守恢复边界](#结束与保存)裁剪，按可证实的区间生成 `segmentIds` 和 `gaps`。已登记的 `played_output` 只证明已确认播放区间。重启后缺少原始播放回报或静音标记时，只保留可核实的 `playbackBoundaries` 与 `mutedRanges`，缺失信息不补造。无法核实的提示先后和静音区段按缺证处理。依据原 CaptureTrace、片段及原始输入核实本人发言、完整问题和正常收音。仅有已播 AI 音轨不能确认实录有效，缺失终止事实的保守恢复也不能推出沉默到时。核验已完成但发言归属仍不明时按[整场判据](#valid-capture-112)处理。

<a id="interfaces"></a>

<a id="接口与事件"></a>

## 接口契约

<a id="web-公共约定"></a>

### 契约索引与公共约定

训练提供的四项内部契约与五组 Web 契约均登记在[主文档](../design.md#契约索引)。用户发起的 app 调用使用用户模块确认的 Principal 及应用已授权的任务。接通核对、原场收束和启动登记用已核实的原本人及原记录引用，适用 CT-TRAINING-002 的可信内部入口。worker 只从领取的持久作业和原记录核对本人、任务及版本；公共事实查询的后台用法见 CT-TRAINING-003。MVP 同库同步协调事务，业务事实通过函数交接，后台工作由数据库驱动。规划详设依本节语义完成任务授权、事实采用、报告引用及组合页面查询。

复用 [Web 公共约定](user.md#http)，同源 HTTPS `/api/v1`，当前会话与 Origin、防伪头检查，受保护响应 private, no-store。客户端不得携带权威隐藏名单、答案、原话或服务端文件路径。所有 BIGINT ID 的 JSON 或路径表示为十进制字符串。Web 从规划已授权的任务入口调用应用层，应用取得内部 ExecutionSpec；详情及媒体由训练核权。

<a id="ct-training-001"></a>

### 方法定义与组合校验（CT-TRAINING-001）

**方法定义与组合校验。** 提供给规划的进程内查询，由训练公开入口和方法注册表实现。

| 操作 | 入参 | 返回 |
| --- | --- | --- |
| `list_methods()` | 无 | 当前可供计划选择版本的 MethodDescriptor 列表，参见[完整字段、登记与版本规则](#method-spi) |
| `get_method(method, methodVersion)` | Method、正整数 | 指定登记版本的 MethodDescriptor；未知版本返回 UNSUPPORTED_VERSION |
| `validate_spec(spec)` | ExecutionSpec（按 method 判别） | 由该方法的 validate_spec 校验后的规范化 Spec，或 INVALID_METHOD_SPEC/UNSUPPORTED_VERSION |
| `get_remaining_drill_units(progress)` | 强化 PracticeProgress，按组的原方法及版本 | 调用 DrillMethod.remaining_units 返回理想情况下的最低新增提交数。首次强化未达标取 max(2-answeredContexts, 0, 1 if correctBeforeReferenceContexts==0 else 0)，重新强化未达标为 1，已达标为 0。此项只作方法估算。 |

具体方法值、组合及执行要求见[方法表](#methods-catalog)。单条复习按一次实际提交计一个单位。对话按一个日项首次实际接通计一个单位，空场重开资格由规划核对原接通及空场事实。规划查询估时、选定任务用途（基线、日常、迁移、总结等）、执行参数及预留分钟。指定 method 的版本与任务用途独立；已发布任务、原强化组和已收下答卷通过 get_method 使用冻结版本（含历史登记项）。规划从 CT-TRAINING-003 读取原组的已交次数与采用状态，按[分配依据](#drill-allocation-112)安排新日项。`get_remaining_drill_units` 只说明达标所需的理想最少提交数，不能用于分配或判定当天是否还可执行。题目正待分析或分析失败时沿原答恢复，等待采用后再核对后续安排。app/worker 启动分别按同一目录装配，由注册表分派。

<a id="ct-training-002"></a>

### 训练执行与作答接收（CT-TRAINING-002）

**训练执行与作答接收。** app 由应用协调规划授权后调用训练公开执行入口，worker 通过训练持久工作入口领取及恢复。训练按注册项校验、准备与执行。情境材料生成与准备确认分开，由 application 选择普通准备短事务或首次起算共同事务；实际接通、收下新答及采用结果在调用方提供的本人协调事务内执行。外部推理及媒体准备在事务外。

| 操作 | 入参 | 返回与约束 |
| --- | --- | --- |
| `prepare_dialogue(principal, spec)` | 仅两个对话 Method；由应用普通查询原任务资格及稳定 Key | `Scenario`（核验后的 PreparedMaterial）或同 Key 已保存 PreparedDialogue。重开须关联首次空场并使用新 Key。注册方法在锁外使用冻结 GoalSnapshot、指定基线与观察范围生成情境。迁移按[原名单](#roster-training-112)核对全部目标材料和 ID 顺序。给定基线时先按[原基线核验](#goal-evidence-112)校验已采用结果和身份，引用不符返回 INVALID_METHOD_SPEC，读取失败返回 DATA_UNAVAILABLE；生成成功尚不承诺起算或接通。 |
| `save_prepared_dialogue(principal, spec, scenario, uow)` | 原任务及 Key、已核验情境、应用传入短工作单元 | PreparedDialogue。普通准备经应用查询当前任务资格后保存，若首次成功准备引发起算，则应用取得本人协调锁并复核状态、资格及原 Key，训练保存与规划起算同一事务提交。已有同 Key 材料核对任务及原冻结要求后读取原事实，身份或规格不符返回 REQUEST_KEY_CONFLICT；资格失效的材料仅作历史。 |
| `connect_dialogue(principal, recordId, scope, connectedAt, uow) -> ConnectedFact` | 本人已准备卡、各组本场预留、识别许可及媒体就绪，app 已登记本次处理任务，应用在本人协调短事务内复核合法 ExecutionScope 及[迁移名单授权](#roster-training-112)；同一次可信接通时钟采样的 connectedAt 及共享 uow | 按原本人、任务/版本、合法日期、冻结规格、重开关联及 prepared 前态条件更新为 active，固定实际日期、实际 topicId、connectedAt，返回已写入的 ConnectedFact。应用将其投影给规划 `record_connected(auth, recordId, connectedAt, uow)` 并共同提交。前态或授权失效拒绝新接通，重复操作回读原事实。提交结果未知时由 app 走锁内核对，不重复调用或重置计时。 |
| `prepare_question(principal, spec)` | 三种语块 Method，当日 taskId、冻结目标，原组或新组及下一步选择 | PracticeView。一般准备、材料保存与原组读取在本人协调锁外；开始及回存、返回题面前由应用普通查询当前资格，按[同条先后](#drill-order-112)校验。同 Key 只回读原对象，仍须核对展示权限。续原题用原组及题 ID，换题用原组和新准备 Key。准备只关联原周期和组题，不消费单位或改变阶段。真实新提交仍需最终授权。 |
| `accept_answer(principal, spec, scope, questionId, validatedAudio, submittedAt, uow) -> SubmissionFact` | 本人当前题、锁外已核验封存录音、requestKey、应用同一可信 UTC 采样时点 submittedAt；应用在本人协调事务一用该时点推导业务日并复核原日项资格、同条顺序和剩余单位，取得 ExecutionScope | 校验 date(submittedAt,businessTimezone)==scope.trainingDate，核对本人、原组和题、固定目标及方法版本，拒绝已达标或同组有未采用原答的真实新提交。按该时点条件保存原答、首次参考开放状态、音频、唯一作业、实际日期与归属，返回同一 submittedAt 的 SubmissionFact，随规划对应单位消费一起提交。首次强化首答同时由规划将语块转为强化中。已收下同 Key 同载荷回读原事实。 |
| `list_active_dialogue_refs() -> DialogueCaptureRef[]` | 单 app 启动，已确认旧实例退出并完成规划侧在途接通核对，新接通入口尚未开放。仅进程内恢复任务调用 | 训练另开短读事务返回全部 active 对话的原 `userId, recordId`，按 recordId 升序。完整无记录返回空列表。读取失败返回 `DATA_UNAVAILABLE`，不以部分结果开放新接通。 |
| `load_dialogue_capture(ref: DialogueCaptureRef, uow=None) -> DialogueCaptureView` | 仅 app 原接通核对、已交接收束任务或启动恢复。按原可信 `userId,recordId` 读取。接通或收束提交结果未知时必传本人锁内的共享 UoW，已确认接通后的普通收束回读可省略，省略时使用独立短读事务 | 通过训练仓储读取原状态、固定身份及已保存事实。传入 UoW 时使用调用方的同一连接，取锁后发出新查询，不另开事务、不自行提交，不复用锁前缓存。接通或收束提交结果未知时缺少共享 UoW、关联缺失、归属不符、事实不完整或读取失败均返回 `DATA_UNAVAILABLE`。运行中的 `active` 单独不足以发起收束。 |
| `verify_dialogue_capture(connected: ConnectedFact, endFact: DialogueEndFact?) -> VerifiedCapture` | 本场已停止且媒体登记范围固定，原身份来自 `load_dialogue_capture`。传入持久事实或进程内首次值。仅启动恢复且均缺失时允许传 null | 本人锁外读取已登记片段，释放连接后核验文件。持久终止值优先，若与传入值不一致，按持久值重新核验。允许的 null 分支按可信媒体末端生成 `interrupted/recovered_media`。数据库、索引不可读或核验尚未完成时返回 `DATA_UNAVAILABLE`。音频卷不可读、已登记文件缺失或校验失败时返回 `MEDIA_UNAVAILABLE`。结合原技术记录、已登记输入及实播音轨，按[实录判据](#valid-capture-112)核验完成后返回。两类空场均返回 `validRecord=false` 及相应的 `dialogueBasis.kind`。 |
| `freeze_dialogue_end(connected, endFact, uow) -> DialogueEndFact` | 原可信 ConnectedFact、经服务端实时计时或媒体恢复得到的 DialogueEndFact，应用传入独立的训练技术短 UoW | 只对 active 原记录首次条件写入并保持 active，不涉及学习者锁/规划采用。已有冻结事实返回原值，不重算或覆盖。如果普通保存失败，原 app 的首次事实可在最终收束中同时保存。 |
| `seal_dialogue(connected, endFact, confirmedManifest, uow) -> SubmissionFact / EmptyRecord` | 原连接交接后的 app 收束任务或启动恢复；ConnectedFact 与 DialogueEndFact 为原可信事实，锁外取得 VerifiedCapture，传入其 endFact 与 manifest；本人协调事务一中的同一共享 uow | 核对原身份、原接通时点、冻结终止边界、实录依据与证据范围，按 `kind` 派生 `validRecord`，与清单值一致才可在 active 前态收束为 saved（唯一原答及作业）或 empty（原接通、结束事实及训练内部空场依据）。此前尚未冻结的同一终止事实随本次写入，已有终止值不符时返回 `END_FACT_CONFLICT`，应用回滚后读取原值重新核验实录范围。实际日期及归属沿原接通，重复终态只返回原结果。 |
| `retry_analysis(principal, recordId)` | 当前本人已收下的原记录，按本人和原号核权 | JobView。仅 `failed` 条件更新为 `queued`，实际重新入队提交后应用尝试唤醒。`queued`、`running`、`succeeded` 回读当前状态，已采用时由应用读原结果。无作业时拒绝重试。 |
| `claim_analysis_job() -> AnalysisWork?` | worker 可信入口，唤醒或兜底触发时在本人协调锁外开启训练仓储短事务 | 从持久 queued 作业原子领取，返回当前领取引用或空，按登记原记录核对归属。 |
| `renew_analysis(work: AnalysisWork) -> AnalysisWork?` | worker 当前领取，本人协调锁外的训练技术短事务 | 同一原作业及 leaseKey，且 running、未过期，按服务端当前数据库时点及配置有效期延长 lease_expires_at，返回原身份及新期限；否则返回空 |
| `defer_analysis(work: AnalysisWork) -> bool` | worker 当前领取等待容量，当前外呼尚未发出且无在途请求；普通技术短事务 | 按原工作身份、running、有效 leaseKey 及未过期条件恢复原 queued 并清领取及失败字段，保留原答、处理阶段、既有合法证据及已真实调用用量，恢复次数保持。成功 true，条件失效 false。 |
| `load_evaluation_input(work)` | 当前有效工作引用、原记录和固定证据；必要时使用已允许的 ASR 在事务外补齐 | EvaluationInput，原 method/version、冻结目标/题目/基线与证据。对话读取原实录依据，沉默到时允许无学习者发言。常规对话按同一规则形成充分性事实。迁移取本场观察范围与证据，指定基线仅供前后对照，不替换原引用 |
| `adopt_analysis(work, draft, uow)` | worker 当前工作引用、已核实草稿、application 已取得原本人协调锁的共享短事务 | 待本事务提交的 AssessmentEnvelope 与原 SubmissionFact；训练锁定当前作业，核验领取及冻结身份并写唯一评价，保持作业行锁。对话核对实录依据、本场结束原因和目标。常规对话核对充分性及本场引用，迁移核对逐条范围及引用。强化按原组及同一版本复算进度，当前原答不重复计入。应用用原提交事实与专属评价经规划公开入口采用，迁移另传本场冻结情境；原专题终态后仍采用合法原答，原结束依据不变。 |
| `complete_analysis(work, uow)` | 同一共享短事务及领取身份，application 已取得规划采用成功结果（含必要的结束依据及工作） | 条件更新本次作业为 succeeded，确认更新成功后由 application 完成整份事务提交。若领取条件不符或写入失败整体回退。 |
| `fail_analysis(work, failureCode)` | 仍有效的领取键、明确技术失败类别 | 短事务记录失败，保留原作答，旧领取键无效时不覆盖已有状态 |

`AnalysisWork = {jobId, leaseKey, leaseExpiresAt, recordId, userId}`，仅在可信 worker 内使用，续期/延后/采用均核对持久作业和原记录归属。

**原场恢复权限。** 原场核对和恢复入口只由 app 内部持有原记录的任务使用。启动扫描的结果仅用于登记和重新读取，运行中只接受原场处理任务交接。接通未决时先按原登记核对固定身份，未提交的接通没有 `ConnectedFact`。已接通时核对 `ConnectedFact` 的全部固定字段及规划的原尝试。不得从外部请求接收 `userId`、结束时刻、清单或恢复授权。缺失原关联或身份不一致时回滚并记录受控错误，保留原场待修复。收束提交结果未知时按[原场自动收束](#dialogue-seal-retry)锁后重读。已提交结果只读原事实并核对原规划效果，不再次调用采用或登记工作。`END_FACT_CONFLICT` 仅在进程内使用。

**应用与 Worker 的交接。** `accept_answer` 或 `seal_dialogue` 在事务一实际创建分析作业，以及 `retry_analysis` 成功重新入队时，应用在提交后按[唤醒契约](../design.md#job-wakeup)尝试通知 worker。回读原状态、空场及回滚无新作业。通知只触发领取检查，领取短事务核对持久作业后才交付 `AnalysisWork`。过期恢复交由触发恢复的同一轮调度，`defer_analysis` 成功则由 worker 设置分析类别的延后重领时点。两条路径均沿原作业。

`validatedAudio` 为服务端已验证并封存的音频清单（EvidenceManifest）、`sha256: str`、`durationMs: int`；对话 `confirmedManifest` 为 EvidenceManifest，其有效范围依据原 DialogueEndFact 确定。`EmptyRecord` 包含 `recordId, userId, taskId, planDate, planningTopicId, topicId, trainingDate, method, methodVersion, connectedAt, endedAt, endReason, endTimeSource, captureElapsedMs` 和 `state=empty`。captureElapsedMs 投影原终止技术历时，不作为实际有效训练投入。旧版既有 empty 记录未登记的时间事实字段仍可空，保留原失败历史。两种空场原因均沿用该交付结构，规划按原结束原因及实际资格判断重开。没有 SubmissionFact 或 AnalysisJob。实际接通、终止及恢复 DTO 见[统一值对象](#dialogue-timing)。

**调用事务。** `uow` 是 application 开启并绑定同一 PostgreSQL 事务/连接的工作单元，训练按传入 UoW 绑定其仓储，不能另行创建独立写事务、提前提交或释放外层事务。`save_prepared_dialogue`、`connect_dialogue`、`accept_answer`、`seal_dialogue`、`adopt_analysis`、`complete_analysis` 显式接受调用方共享 UoW。接通或收束提交结果未知时，`load_dialogue_capture` 必须使用调用方持本人锁的 UoW。普通准备保存由应用提供短 UoW，首次起算、实际接通、事务一、事务二及结束协作都沿各自已确认的共同事务边界。`freeze_dialogue_end` 使用单独的训练技术短 UoW，调用返回后提交，绝不在其中调用规划；如果直接在最终收束中首次写入则随收束 UoW 提交。未传共享 UoW 的普通准备、作业领取/续期/释放/失败/重试等按原训练自身短事务，外部模型及容量许可均在这些事务外等待。

准备、接通与新口答提交分开核验资格及固定单位，空场重开复用已用单位；`prepare_dialogue` 与 `save_prepared_dialogue` 将外部材料准备与本地保存分开，只有引起首次专题实际起算的准备保存需要本人协调锁；两次方法调用仍隶属原 Web 请求和稳定 Key。应用在接通及真实提交的最终短事务内协调规划授权、训练记录写入及相应分配消费；训练核对 scope 与原 spec 的 taskId、planDate 及真实归属要求。接通额外核对 `date(connectedAt, businessTimezone)==scope.trainingDate`，口答有效新提交额外核对 `date(submittedAt, businessTimezone)==scope.trainingDate`。应用只将训练返回 ConnectedFact 的精确时点投影到现有规划接口，并沿原授权核对其他身份。规划不得另取时点。训练还核对组/题、Method、本人和冻结材料是否一致。原专题结束后，旧专题新对话及重开入口拒绝执行；已纳入原计划的个人任务按当前资格及原单位收下。历史准备材料允许回查，不能授予新执行资格。已收下的原提交或原分析恢复可在非当前训练日查回，无需再次取得任务资格或分配单位。requestKey 同本人下唯一，重复写入先查已保存对象，若同 Key 但提交对象或文件摘要不一致返回 409。普通材料保存发生唯一冲突时以原准备 Key 读取已保存对象。真实接通、收束、收下和采用按合法前态及唯一身份条件写入。重开用新 Key 和原单位。跨日新练习须取得新日任务授权及相应单位。

**接通前名单复核。** 迁移及总结在锁外握手时以本人身份调用 CT-TRAINING-003 的 `get_record`，核验原 `prepared` 记录的 `dialogueContext`。应用持本人协调锁调用规划 `authorize_connect` 后，以本次授权核对相同本人、日项、记录及实际日期。原准备的 `observedChunkIds`、`observationChunkIds` 与本次 `ConnectAuthorization.eligibility` 中的语块 ID 按原顺序一致，含仅观察项。原准备材料按记录号不可变，名单、基线和目标均取原授权，训练在同一 UoW 内再次核对身份、冻结规格及 prepared 前态。授权范围不一致时拒绝新接通，缺失或不可读时保留原状态。应用只向训练传原 ExecutionScope，规划在共同事务内按授权固定实际资格。

**空场重开核对。** 应用按规划 `authorize_prepare` 的当前授权构造含 `reopenOfRecordId` 的规格。新记录使用新 Key，训练核对本人、原任务、日期、专题、目标及方法版本。迁移与总结还须保持原基线和完整的原名单快照，`observationChunkIds` 按原名单顺序逐项核对。接通时应用在本人协调事务内调用 `authorize_connect`，规划复核首次空场、原日项的接通次数及当前资格。训练在同一 UoW 中核对首次空场记录为本人同项的 `empty/interrupted`，新记录的关联与授权一致。新场用自己的资格快照和证据，原空场不生成评价或活动。普通准备卡不能充当重开卡。已接通旧号或已用完机会时拒绝。按[原场重开约定](#reopen-empty-112)交付新接通，保持原单位。

<a id="ct-training-003"></a>

### 训练事实查询（CT-TRAINING-003）

**训练事实与查询。** 提供给规划及应用，按原始记录及具体方法的版本化事实读取。采用与查询共用同一 AssessmentEnvelope 类型。app 查询由 Principal 核权；worker 查询通过 application 已核验的持久作业引用，限定原记录或原报告工作归属及其固定证据范围，训练仍核对每个引用的本人、记录/任务/专题关系。结束前还提供未收束对话查询及固定 ReportBasis 所需的实际记录和已采用评价事实，结束状态由规划负责。

| 类型或操作 | 字段及保证 |
| --- | --- |
| `SubmissionFact` | `recordId: int`, `userId: int`, `taskId: int`, `planDate: date`, `planningTopicId?: int`, `topicId?: int`（实际归属）, `method: Method`, `methodVersion: int`, `trainingDate: date`, `actualDurationMs: int`, `submittedAt: Instant`, `endReason?: EndReason`, `validRecord: bool`（已收下事实为 true）；口答另含 `practiceId: int`, `questionId: int`, `referenceSeenBefore: bool`，对话另含必填 `goal: GoalRef`、endReason、`connectedAt: Instant`、`endedAt: Instant`、`endTimeSource: DialogueEndTimeSource`（旧来源未登记的既有终态允许为 null）。actualDurationMs 对话取原冻结值、口答取原保存录音长度。口答 submittedAt 为应用在最终协调事务内共同采样的 UTC 时点，其转换业务日期等于该事实的 trainingDate，首次参考开放沿同一值。transfer 的冻结名单及本场观察范围见 RecordFact.dialogueContext |
| `AssessmentEnvelope` | 包含 assessmentId、recordId、Method、methodVersion、resultVersion、schemaVersion、对应 MethodResult、EvidenceRef[]、modelId、promptVersion，详见[专属评价定义](#method-results)及[目标交接](#goal-adoption-112) |
| `MethodResult` | conversation → ConversationAssessment，transfer → TransferAssessment，initial_drill → InitialDrillAssessment，remedial_drill → RemedialDrillAssessment，recall → RecallAssessment，字段及约束见[五种评价结果](#method-results) |
| `PracticeProgress` | 初次/重新强化的组进度，详见[评价值对象](#method-results)；按截至查询的已收下答卷与已采用事实复算，评价内的 progress 为采用时的快照 |
| `get_record(actor, recordId)` | `RecordFact`（见下表），经本人授权读取指定记录的真实当前状态，prepared/active/saved/empty 均可查询；对 active 只公开必要状态，app 按 CT-TRAINING-005 组合原场登记与运行态。笔记本原答核对只使用本人 Principal 和原记录号。普通查询结果不授权接通或释放登记。空场可查原身份、结束原因及由训练生成的本人可见说明，重开资格另由规划按原日项核验。 |
| `get_practice_progress(actor, practiceId)` | 强化组的 PracticeProgress，按本人原组全部跨日提交和已采用结果复算。规划按原尝试核对未采用答卷，结合组进度分配；recall 组查询原题和提交状态 |
| `list_facts(actor, scope, after, limit)` | FactPage，仅返回本人已收下事实及其采用状态，按 trainingDate、recordId 升序。默认 50、最多 100。按实际专题及 Goal ID 查询时保留已采用待核实的评价及尚未采用的提交，原任务用途由规划关联原日项。普通读取在本人协调锁外。 |
| `list_unsealed_dialogue_ids(actor, topicId, uow=None)` | 本人已核验 Principal，正 int 的专题 ID；返回 `recordId[]`（按 ID 升序，可空列表）。只查 `user_id`、实际 `topic_id` 及 `state=active`，包含已接通且待收束/恢复；准备未接通及 saved/empty 不返回。关闭和总结接通时 application 在本人协调短事务内显式传入当前 uow，经该入口核验包括已冻结终止但仍 active 的状态；普通展示查询可省略 uow，由训练短读事务处理。 |
| `list_topic_end_facts(scope, after, limit, uow)` | TopicEndScope、FactCursor（首批为空）、limit 默认 50 最大 100、当前共享 UoW。返回 TopicEndFactPage，按实际 topicId、本人及 saved 状态过滤，按 trainingDate、recordId 升序。最近实际迁移含空场，由规划另按原接通尝试核对。仅在应用已核对专题结束许可且取得本人协调锁的当前短事务内使用；正常总结可包含本事务已写入并完成规划采用的当前评价。 |
| `get_evidence(actor, refs)` | EvidenceView[]，逐条核对本人、实际记录/发言/句子标识、句内位置、原文及音频区间，按输入顺序返回，返回文本、可核实条件和受保护媒体引用；缺失明确标识 |
| `get_usage_summary(actor, scope)` | UsageSummary，按实际调用尝试汇总模型/用途计量与可核对费用 |

| 查询值对象 | 字段、类型及约束 |
| --- | --- |
| `RecordFact` | `recordId: int`, `taskId: int`, `planDate: date`, `planningTopicId?: int`, `topicId?: int`（实际归属）, `method: Method`, `methodVersion: int`, `state: CaptureState`, `trainingDate?: date`, `endReason?: EndReason`, `emptyMessage: str 或 null`, `actualDurationMs?: int`, `submission?: SubmissionFact`, `job?: JobView`, `assessment?: AssessmentEnvelope`, `turns: PublicTurn[]`, `dialogueContext?: DialogueContextSummary`（仅对话；规划内部获取已冻结的情境摘要）；saved 才有 submission/job，succeeded 对应已采用的 assessment，含目标待核实的合法评价，未接通无真实训练日期。actualDurationMs 仅投影已收下有效作答的真实时长，prepared/active/empty 一律为空，不因 active 已冻结终止事实出现有效投入；endReason 仅 saved/empty 对话展示。emptyMessage 仅在空场时按同一原号的终态清单派生，其他状态及口答为空 |
| `DialogueContextSummary` | `scenarioId: UUID`, `contextSummary: str`, `goal: GoalSnapshot`, `complexity: ScenarioComplexity`；transfer 另含 `baselineRecordId?: int`, `observedChunkIds: int[]`（原名单 ID，按原顺序）, `observationChunkIds: int[]`（本场范围，新场与原名单逐项一致）。从冻结对话材料投影，含本人已准备的原记录供应用核验，goal.difficulty 为实际指定难度。供同专题选择近期情境、核查固定目标和实际条件、原名单及范围。仅内部 RecordFact/list_facts 返回，口答为空，Web RecordView 无此内部字段 |
| `FactScope` | `scopeType: all / topic / task`, `topicId?: int`（topic + null 表示无专题）, `taskId?: int`（task 必填）, `goalId?: int`（仅 scopeType=topic 且 topicId 为具体专题时可用；按固定 Goal ID 筛选）, `fromDate?: date`, `toDate?: date`（已收下事实实际业务日期区间；topicId 按实际归属过滤，taskId 按原日任务。调用用量按调用实际用途归集，目标筛选仅用于已关联对话记录）；仅接受该类型允许的筛选字段 |
| `FactCursor` | `trainingDate: date`, `recordId: int` 上页最后一条的二元组 |
| `FactPage` | `items: RecordFact[]`, `nextCursor?: FactCursor`；列表为 saved 状态，引用需本人授权 |
| `TopicEndScope` | `ownerUserId: int`, `topicId: int`, `reason: closed / completed`；正常结题另有 `summaryRecordId: int`，指本次原总结记录，主动关闭为空。application 在核验本人确认关闭或本次正常总结评价及规划结束许可后于当前 UoW 内构造，仅进程内使用。训练核查返回事实为本人实际专题归属；正常结题另核查原总结记录为同本人、同专题且 saved 的 transfer。 |
| `TopicEndFactPage` | `items: TopicEndFact[]`, `nextCursor?: FactCursor`；`TopicEndFact` 含 `submission: SubmissionFact`, `assessment?: AssessmentEnvelope`。只返回真实已收下的提交与已采用评价（正常结题可包含本次已写且在本事务完成规划采用的评价），无需读取可晚到转写的普通 RecordFact.turns。无评价的原答保留真实投入及缺项。 |
| `EvidenceView` | `ref: EvidenceRef`, `coverage: Coverage`, `audioAvailable: bool`, `audioPath?: str`（受保护 turn 原声 API，缺失为空，附 ref 相对时间区间供定位。含 `sentenceSpan` 时保留原选区与词级对齐标志，同一发言地址可对应多个不同引用）；访问时查实际文件，引用核对失败拒绝该请求 |
| `UsageSummary` | `attemptCount: int`, `groups: UsageGroup[]`, `knownCostCny: decimal`, `unknownCostCount: int`（非负，已知小计可为 0） |
| `UsageGroup` | `provider: str`, `modelId: str`, `purpose: AICallPurpose`, `attemptCount: int`, `items: UsageTotal[]`, `knownCostCny: decimal`, `unknownCostCount: int` |
| `UsageTotal` | `metric: str`, `unit: str`, `knownQuantity: decimal`, `unknownQuantityCount: int`；同一计量含义和单位分别聚合，未知保留 |

<a id="goal-adoption-112"></a>

#### 目标评价交接（OPEN-069）

**同一原场。** 训练在事务一交付有效 `SubmissionFact`，在事务二将同一原答和 `AssessmentEnvelope` 交给应用。按原本人、实际专题、固定目标、记录号、原日项、实际训练日、方法版本和结束原因核对。`SubmissionFact.goal.goalId` 与专属评价的 `goal.goalId` 必须同属原日项冻结目标，`recordId` 与实际接通一致。训练校验评价中的 `scenarioId` 与冻结情境一致，规划从原日项读取用途。常规对话传原提交事实及 `ConversationAssessment`。迁移和总结另传本场 `DialogueContextSummary` 及 `TransferAssessment`。应用不得从当前计划推定旧场用途。

| 事实阶段或用途 | 交付与原记录读取 | 规划侧使用条件 |
| --- | --- | --- |
| 准备或待收束、已收束为空场 | 无有效 `SubmissionFact` 和评价。空场保留实际接通及结束事实。 | 不计覆盖。待收束时保护相关目标，空场按原项资格处理。 |
| `saved` 且分析排队、执行中或失败 | `submission.validRecord=true`，`assessment` 为空。 | 已计投入，未采用时不计覆盖或合格日常。按原号等候或恢复，暂缓受影响目标。 |
| 常规对话评价已采用 | 原记录为 `saved`、原作业 `succeeded`，交付 `outcome`、`outcomeReason`、`outcomeRefs`、`baselineSufficient`、`baselineEvidence`。 | 每个已采用有效记录计一场，含待核实。首次充分可判的常规对话可建立基线。原用途为日常且本场充分可判，才可按实际日期与起点检查迁移触发。 |
| 迁移或总结评价已采用 | 同一记录交付本场 `outcome`、指定基线、对照及逐条事实。 | 每场计一次覆盖。普通迁移按原需求键首次可判结果记完成，目标待核实保留原需求。总结不增加普通迁移完成次数。逐条抵扣单独核验。 |

**读取与去重。** `get_record` 和 `list_facts` 返回同一原记录的提交及已采用评价。规划读取本人、实际专题和固定目标的有效对话时，按原记录号去重，核对原尝试已采用及对应评价号。`list_facts` 按 `trainingDate, recordId` 逐页读取，同场的 `submission` 与 `assessment` 一起核对。原尝试未采用时，单独的提交不能充当已采用结果。重复交付、重试、逐条观察或总结兼迁移都不会为同一记录增场。历史上同项有两场已采用有效实录时分别计场，普通迁移完成仍按原需求键去重。训练只交付单场事实。覆盖数、最近表现、基线和迁移进展由规划归纳，训练不另存这些聚合值。

**实际日期。** 原答跨日采用沿原 `trainingDate`，保留原目标及原任务。已关闭专题的迟到采用只更新原专题历史和适用的个人学习事实，固定报告和已发布日计划保持原值。规划按[目标候选规则](../design.md#goal-coverage-112)，在首次读取进展时核对已采用事实。合格日常须在对应基线或最近普通迁移首次满足记录之后。按 `trainingDate, recordId` 核对先后，同一记录不能同时充当起点和起点之后的新日常。再次迁移还须距该完成场的实际训练日至少两天。仍有未满足的原迁移需求时，沿原键续评。

<a id="transfer-handoff-112"></a>

#### 逐条交付与正式复习边界

**同一记录。** 应用按原 `recordId` 交付 `SubmissionFact`、`AssessmentEnvelope` 和 `DialogueContextSummary`。规划在本人协调事务内关联原日项及实际 `AttemptScope`，核对原记录、本人、实际专题、固定目标、方法版本、情境、基线和结束原因。新场按日项原名单逐项核对 `observedChunkIds`、`observationChunkIds`、原授权各条 ID 和 `observations[].chunkId`。这些列表顺序相同，含缺证及仅观察项。空名单各列表均为空。旧场只按原冻结范围核对，不以当前名单补齐。

**核对证据。** 训练先按[逐次定位](#occurrence-evidence)归并候选引用，按[同场汇总](#迁移逐条事实和同场汇总)生成每条的结果。规划核对各条的本场引用、正确位置数、独立标志、自然证据集合和提示事实，保存同一 `recordId,chunkId` 的唯一活动。同一位置只记一次。原句相同、回听时间相同但句内位置不同的使用分别保留。机会、替代、遗忘和缺证的辅助引用只说明对应事实。已交付的结果若仍有重复位置、残留冲突、失配引用、错误计数或缺行，拒绝整次采用并回滚事务二，保留原答和作业。可核实的局部缺证照常交付。

**正式抵扣。** 规划只对本场已分配的 `allocatedReviewNeed` 核对原到期需求。接通时须有实际资格，采用时原需求仍有效且未结算。以原到期键和本场记录核对，排期已变化时不改写新的复习日期。逐条检查 `opportunity=yes`、`evidenceSufficient=true`、结算依据未复用示范（`promptReused=false`），结果为 `fluent`、`difficult`、`wrong` 或 `forgotten`。每个原到期键最多结算一次。实际正确次数为零的独立错误或明确想不起也可符合条件。资格不足、提示复用、替代、无机会或缺证时保留真实活动，未满足的原需求留后续日计划，原日项不追加单条。迟到采用沿原实际训练日结算，不以分析日重算资格。

**仅观察与学习效果。** 未到期或尚无首次复习日的入选项也保留实际使用、独立场次及有据自然使用。仅观察项不能提前抵扣、改期或因错误触发重新强化。自然证据可先积累。规划按[掌握程度](../design.md#chunk-state)另核对晋级，已熟练的语块在后续独立有效表现采用时，可凭不同日期且不同具体情境的两场自然证据晋级。一次最多升一级，单场多次使用只提供一场证据。训练交付本场事实，Web 从规划读取正式复习、日期及等级变化。原到期需求已由迁移承担时，原日项不再分配同条单条复习。

**口答原记录核对。** 应用从规划原尝试取得原 `recordId`、任务、方法版本及组题身份。训练按本人和记录号读取 `RecordFact`，核对题属于原组、原组与冻结口答目标一致。应用用 `submission` 中的 `userId`、`recordId`、`taskId`、`method`、`methodVersion`、`practiceId`、`questionId` 与原尝试核对。规划以原日项核对语块，强化续组时使用该次提交的 `taskId`。原记录、作业和评价按同一读取快照投影。只在 `state=saved`、存在原收下事实、无已采用评价且作业为 `queued`、`running` 或 `failed` 时提供[恢复引用](#notebook-answer-recovery)。已采用时刷新详情和历史。内部关联缺失、身份冲突、同一语块出现多份待恢复原答或存储不可读按 `DATA_UNAVAILABLE` 处理。

**强化采用交接。** 应用把原 SubmissionFact 和 InitialDrillAssessment 或 RemedialDrillAssessment 一并交给规划。规划按原日项、原周期、实际组题、方法版本和原参考状态核验本次评价与进度。`satisfiedRecordId` 指向使原组首次达标的答卷。首次强化据此设实际训练日次日到期。重新强化结束原周期，保留最新复习日和档位。重复采用回读原效果，不重新计数或改期。

actor 为用户已核验的 Principal 或可信后台工作引用（仅内部，含 jobId、ownerUserId、workKind: analysis/report；由 application 通过对应上下文持久工作读取核实，查询范围受原作答及其冻结基线或固定报告依据限制）。不接受 Web 构造的后台引用或从 owner ID 推导 Principal。分析输入按原已保存记录及冻结引用取数，无需登录。报告工作 actor 的证据访问仅允许固定 ReportBasis 所选记录、评价及证据范围。报告数值、状态与引用的必要内容以结束时固定的值为准；普通 RecordFact 中可能后来补齐的 turns 或新出现的 assessment 不得用于重建旧报告。TopicEndScope 是仅在当前结束事务由应用确认的专用内部查询范围，普通 analysis actor 仍只能读取原作答及其冻结引用，浏览器无权构造结束授权。内部与 Web 的标识、枚举和时间格式按[通用数据表规范](../design.md#data-table-standard)，时长以毫秒计。`FactScope`、SourceSelection、ExampleSelection 的类型标签为契约字段，仅在调用边界使用。

**逐次引用交接。** `get_record`、`list_facts`、`list_topic_end_facts` 及 `get_evidence` 从已采用结果读取同一 `EvidenceRef`。审查迁移 `AssessmentEnvelope` 时按本场 `recordId` 核对逐次引用归属、去重及正确次数，`naturalUseEvidence` 与本条核实的独立、正确且自然的使用逐一对应。`get_evidence` 校验原句及位置后返回同一引用；临时文件不可读时 `audioAvailable=false`，已采用事实保留。对报告工作，只接受冻结依据中授权的引用，句内位置随原引用核验，不能用同文另一位置替换。规划消费逐次事实时按 `recordId,chunkId` 核对场次及正式资格，报告固定依据的选择与汇总由规划负责。

事务一由应用调用规划采用 SubmissionFact，供实际投入和原日任务提交状态处理。空场只交付 EmptyRecord，应用在同一 UoW 内调用规划 record_empty。对话在首次接通时已用单位，收束及空场重开均不再消费。事务二由训练 worker 通过登记方法得到已核实评价草稿，由方法在事务二计算最终专属结果，写入 Assessment 后交付对应的 AssessmentEnvelope。规划根据 `method`、版本和专属类型采用（如常规对话用于基线或日常证据核验、迁移逐条事实用于结算、强化达标用于状态更新、单条结果用于复习），按原任务及实际日期、归属和 NeedRef 采用，核对 GoalRef 及观察范围；未知版本/类型、身份不符或缺少采用规则拒绝本次事务，原声保留。成功写入、规划采用和作业 succeeded 在同一本人协调事务中生效；合法总结且专题仍进行中时，规划可同时固定正常结题 ReportBasis 及报告工作。主动关闭或正常结题此前已经提交时，原答仍沿实际日期/归属合法采用，原终态和固定依据保持。已有计划安排保持冻结。外部重开只读取已采用结论。局部缺证随本次有效结果明确说明，无需再次提交原作答。

<a id="ct-training-004"></a>

### 语块候选、定义与来源引用（CT-TRAINING-004）

**语块候选、最终定义与来源引用。** 应用或规划调用训练的候选/来源能力。

| 操作 | 入参 | 返回 |
| --- | --- | --- |
| `propose_chunk(principal, source)` | 已保存可访问记录的 SourceSelection | Candidate，含固定来源、expression、meaningZh、meaningEn、usage、examples、note（默认空）、结构建议 |
| `resolve_source(principal, source)` | 同上 | 本人的原始句子、所选范围、语境、建议及可信音频位置，供收藏固定引用 |
| `validate_chunk_definition(principal, source, finalContent)` | 本人确认的最终字段，可信来源重新核验 | ChunkDefinition，含规范化 expression 及最终文本对应的结构描述；字段/生成失败明确返回错误 |

| 值对象 | 字段、类型及约束 |
| --- | --- |
| `SourceSelection` | 按 `type: sentence / highlight` 判别。sentence 含 `recordId: int`, `turnId: int`, `sentenceId: int`, `startChar: int`, `endChar: int`（Unicode 码点 [start,end)，有效非空选区）；highlight 含 `assessmentId: int`, `highlightId: int`（该评价内序号） |
| `ResolvedSource` | `selection: SourceSelection`, `sourceRef: EvidenceRef`（完整原句/建议对应的真实原话）, `selectedText: str`, `context: EvidenceRef[]`（相关前后回合）, `suggestionEn?: str`, `audioAvailable: bool`；全部来自本人已保存权威源 |
| `ChunkContent` | `expression: str`, `meaningZh: str`, `meaningEn: str`, `usage: str`, `examples: str[]`, `note: str`（可为空字符串，其余文本非空，英文例句至少一个；候选初始 note 为 ""） |
| `Candidate` | ChunkContent 的六个字段 + `structure: StructureSpec`（草案）、`source: ResolvedSource`；前端可编辑内容，来源仍由服务端重新核实 |
| `ChunkDefinition` | ChunkContent 的六个字段 + `structure: StructureSpec`（最终核验）、`source: ResolvedSource`；最终确认后由规划生成个人 chunkId，确认时使用 finalContent: ChunkContent |

服务端以首尾空白规范化后的最终编辑内容生成或核对 [StructureSpec](#chunk-structure)。客户端结构建议不作权威数据。

<a id="ct-training-005"></a>

### 对话准备、记录与分析恢复（CT-TRAINING-005）

**对话准备、记录查询及分析恢复 HTTP。** 以下路径均相对 /api/v1。

| 方法与路径 | 入参 | 成功响应 |
| --- | --- | --- |
| POST /training/tasks/{taskId}/dialogue | {requestKey:UUID} | 201 PreparedDialogue（新准备）或 200 PreparedDialogue（同键准备）/ RecordView（该键已接通或已收束）。新准备须有合法的当日 taskId，按原冻结要求准备；首次起算由应用协调最终事务，普通准备采用当前资格。资格失效时返回 TASK_UNAVAILABLE，准备历史可查。同 Key 先查本人原准备；已接通或已收束时回读原 RecordView，按原号查询。首次空场重开须用新 Key，复核原资格。同 Key 回读遇接通未决时按[记录查询](#dialogue-phase)返回 503 DATA_UNAVAILABLE，提示重查原记录。20 秒为初始请求期限，失败原位重试 |
| GET /training/records/{recordId} | 无 | 200 RecordView，含 method、state、dialoguePhase nullable、endReason nullable、emptyMessage nullable、trainingDate nullable、actualDurationMs nullable（仅 saved 有效事实非空）、job（null 或 JobView）、publicCard（对话）、公开转写/音频位置和已采用评价（null 或 AssessmentView） |
| GET /training/submissions/{requestKey} | 无 | 200 本人对应的 RecordView 或 404 未找到 |
| POST /training/records/{recordId}/analysis/retry | {requestKey:UUID} | 202 JobView（queued 或 running）；已采用返回 200 RecordView。接通未决时返回 503 DATA_UNAVAILABLE。已确认本人记录无作业时返回 409 ANALYSIS_NOT_AVAILABLE，改查原记录 |

下列为内外契约使用的投影对象，所有 `int` 实体 ID 在 Web 序列化成十进制字符串。重开关联仅在服务端核验。未授权的隐藏材料、存储路径、内部证据清单不进入此处响应。

| 值对象 | 字段与约束 |
| --- | --- |
| `PublicCard` | `titleEn: str`, `aiRoleEn: str`, `learnerRoleEn: str`, `backgroundEn: str`, `goalEn: str`, `expectedSeconds: int`, `maxSeconds: int`；仅公开情境卡字段 |
| `PreparedDialogue` | `recordId: int`, `taskId: int`, `planDate: date`, `method: Method`, `methodVersion: int`, `state: prepared`, `publicCard: PublicCard` |
| `JobView` | `state: JobState`, `stage: JobStage`, `attemptCount: int`, `failureCode?: str`；失败类别仅失败时存在 |
| `PublicTurn` | `turnId: int`, `ordinal: int`, `speakerSide: SpeakerSide`, `speakerRoleEn?: str`（按冻结情境和实际说话方计算，口答为空）, `startMs: int`, `endMs: int`, `transcriptState: TranscriptState`, `sentences: Sentence[]`, `audioAvailable: bool`, `audioPath?: str`（受保护回听地址） |
| `AssessmentView` | 已采用 envelope 的 `assessmentId`, `recordId`, `method`, `methodVersion`, `resultVersion`, `schemaVersion` 及 `resultData`（对应专属可公开评价类型，引用为本人可查标识与区间）；迁移 `resultData.observations` 只含本场已采用的观察，按原名单交付各条结果及可核实的引用，保留各次 `ref.sentenceSpan` 和 `naturalUseEvidence`；只含已核实公开反馈、已评估目标及证据 |
| `RecordView` | `recordId: int`, `taskId: int`, `planDate: date`, `method: Method`, `methodVersion: int`, `state: CaptureState`, `dialoguePhase: DialoguePhase 或 null`, `trainingDate?: date`, `endReason?: EndReason`, `emptyMessage: str 或 null`, `actualDurationMs?: int`, `job?: JobView`, `questionId?: int`（仅已收下口答）, `publicCard?: PublicCard`（对话）, `turns: PublicTurn[]`, `assessment?: AssessmentView`（仅已采用） |

<a id="dialogue-phase"></a>

**记录查询投影。** `GET /training/records/{recordId}` 与 `GET /training/submissions/{requestKey}` 使用同一 `RecordView`。app 先核验当前会话并按本人查原记录，对话另按 `recordId` 核对原接通身份及运行态。首页、历史、关闭提示及笔记本可按本人原记录号调用同一查询。两个入口均只读。`dialoguePhase` 为必返字段，非 active 状态明确返回 null。

| 持久状态与可用依据 | 对外投影及操作 |
| --- | --- |
| `prepared` 且无未决登记 | `dialoguePhase=null`。提供已准备卡，当前任务仍合法时可申请新接通。 |
| 接通提交在途或结果仍待核对 | 已核权的本人查询暂读为 `prepared` 或 `active` 时返回 `503 DATA_UNAVAILABLE`，提示「正在确认接通状态，请稍后重查」。不返回准备卡或推断本次未接通。 |
| `active` 且本场连接仍在处理通话 | `dialoguePhase=in_call`。原连接可继续或结束，其他连接只读当前状态。 |
| `active` 且已有冻结终止事实、进程内终止交接或启动恢复登记 | `dialoguePhase=sealing`。显示「通话已结束，正在恢复保存」，可刷新或返回。即使冻结写入失败，只要原任务已交接也按此显示。无分析作业，不能重接或手动重试分析。 |
| `saved` 或 `empty` | `dialoguePhase=null`。`saved` 显示实际时长、原声及原分析状态。`empty` 从原任务回查，显示结束原因和空场说明，技术历时不计投入。空场能否重开由规划按原日项当前资格返回。 |

**读回与登记交错。** 对话查询先核权，再读取原记录并检查对应登记。读到 `prepared` 且未见登记时，在该检查之后重新读取原记录并复核登记，防止第一次读到旧准备卡、检查时原场已收束并释放登记。若状态已变，按最新状态投影。若仍待核对、无法可靠判断或依赖不可用，返回 `503 DATA_UNAVAILABLE`。读到 `active` 时终止依据优先，若登记已释放则重读原记录，按已提交终态返回。启动核对尚未完成时，无法确认的对话状态也返回 503。展示查询在本人锁外，不能作为确认回滚的依据。

对 `prepared`、`active`、`empty`，`turns=[]`，`actualDurationMs`、`job`、`assessment` 均为空。`endReason` 只在已收束的对话展示。`emptyMessage` 为必返字段，仅 `empty` 有说明，其他状态及口答返回 null。已保存待分析时无已采用评价，不向 Web 提供隐藏名单。重登后仅本人可读，其他账号访问原记录按 `404 RESOURCE_UNAVAILABLE` 处理。

**空场说明。** 训练从原记录的 `evidence_manifest.dialogueBasis.kind` 派生 `emptyMessage`，两个查询入口及同键回读使用同一投影。Web 分别展示实际结束原因和这条说明。是否可以重开由规划按原项资格判断。

| 训练内部依据 | 本人可见的 `emptyMessage` |
| --- | --- |
| `no_speech` | 本场没有学习者发言，未计入训练时长 |
| `insufficient_speech_evidence` | 未能确认有效发言，本场未计入训练时长 |
| 历史空场缺少判定依据 | 本场未计入训练时长 |

原场尚待收束时 `emptyMessage=null`。已收束的空场不返回技术历时、片段或内部依据。未知清单版本、未知标签或状态与依据冲突时返回 `503 DATA_UNAVAILABLE`，保留原记录。

转写在有效作答收下后可读。分析中返回已保存答卷及可用转写。目标覆盖、基线和迁移进展、目标需求满足、任务完成、抵扣、当前掌握程度、下次日期由应用另读规划采用结果并组合；前端依 method 判别对应反馈类型。

<a id="transfer-record-recovery"></a>

**换端查询迁移原场。** [P09 训练历史](planning.md#history-transfer-recovery)按本人、实际专题及训练日查询。对话只列有效实录，规划侧状态为 `saved` 或 `adopted`。已保存但分析失败的场次仍可定位。应用按历史行的原 `recordId` 读取 [RecordView](#dialogue-phase)，在 P06 回听或重试原分析。跨日、原专题已关闭或没有新日计划时仍可查询。

**空场回查。** 空场从原任务回查，保留接通和结束事实。本人可从[历史计划](planning.md#plan-history-112)取得原 `taskId`，用 `GET /planning/tasks/{taskId}` 读取原任务的 `TaskView.recordIds`，再用 `GET /training/records/{recordId}` 查对应空场。已有原号或原请求键时可直接查询。每次均核验当前会话及本人归属。空场返回 `state=empty`、原训练日、结束原因及 `emptyMessage`，`dialoguePhase=null`、`turns=[]`，有效时长、作业和评价均为空。无原声可回听，分析重试返回 `409 ANALYSIS_NOT_AVAILABLE`。

**原号核对。** 每场单独读取 `RecordView`，核对 `taskId`、`recordId`、`planDate`、`trainingDate`、`method`、`methodVersion`、`endReason`、`emptyMessage`、`actualDurationMs` 及作业状态。对话无 `questionId`，不从语块口答恢复入口推断迁移原场。

第 8 天查第 7 天的原任务。71 有效时，P09 只列 71。71 空场后当天重开并保存 73 时，P09 只列 73，原任务可分别回查 71 的结束原因及空场说明和 73 的实录。两次均为空场时，P09 无该任务的训练记录，原任务仍可回查两次结束原因。待分析、失败及重试期间 `assessment=null`。采用后只展示本场已核实的结果和引用。原任务和当前学习进展由规划根据已采用事实另行查询。跨日后原日项只供回查。

<a id="answer-analysis-retry"></a>

**原答读取。** 本人从笔记本打开原口答用 `GET /training/records/{recordId}`。已收下的口答 `dialoguePhase=null`，`questionId` 取 `SubmissionFact.questionId`。用 [CT-TRAINING-007](#ct-training-007) 的 `GET /training/questions/{questionId}` 读取原题，核对 `submittedRecordIds` 含此记录，参考按原开放事实展示。对话和未收下的记录省略 `questionId`。原答查询不返回原提交 Key、原声存储路径或隐藏名单。

| 原记录当前状态 | 查看与重试 |
| --- | --- |
| `saved`、作业 `queued` 或 `running` | 返回原答、当前作业状态和可用原声，无评价。等待或刷新。重复重试请求返回 202 当前 JobView，不再次入队。 |
| `saved`、作业 `failed` | 显示已保存、失败环节及「重试分析」。本人点击后使用原 `recordId` 请求重试。条件更新成功返回 202，等待采用。 |
| `saved`、作业 `succeeded` | 返回已采用评价，刷新语块历史及当前排期。迟到的重试请求返回 200 原 RecordView。已采用的 `unverified` 不再重试分析。单条按缺证规则保留原待办，强化按已交事实及本次可核实的有答状态复算进度。 |
| 本人记录无作业，或读不到可靠状态 | 无作业时禁止重试，返回 409。状态不可核实时返回 503，提示重查。 |

**重试边界。** 每次写入重新核验同源、当前会话、防伪值与本人原记录。撤销会话返回 401，跨账号访问返回 404。使用本次重试的 `requestKey`，原提交 Key 保持不变。重试按原记录及作业状态去重。训练以原作业当前 `failed` 为条件，在短事务内转为 `queued` 并清除失败标记。只有实际转入队列的请求在提交后尝试唤醒。重复点击遇到处理中或已采用时只回读。响应丢失先按原 `recordId` 查状态，仍失败时由本人再次选择重试。重试沿原答、原方法版本、提交时点及实际归属。同一个原记录只对应一个分析作业，重试不改变原收下时间。口答保留组题、参考状态与投入。沉默到时沿用原问题、原收音与结束依据。迁移保留原目标、情境、基线、原名单、本场范围及实际时长。应用直接调用 CT-TRAINING-002 的 `retry_analysis`。不准备新题、不上传录音、不调用新作答授权。

**兼容。** `questionId` 为已交口答的可选 Web 字段。旧页面可忽略。新页面遇旧响应缺少题号时仍能凭本人原记录号回听和重试，原题及参考暂不可用，提示刷新。禁止从当前任务推测历史题号。

<a id="ct-training-006"></a>

### 实时音频与控制消息（CT-TRAINING-006）

**实时音频与控制 WSS。** URL 为同源 `/api/v1/training/records/{recordId}/live`，一个 recordId 同时最多一条活动连接，掉线的已接通记录不可续接。握手按用户上下文核权并绑定会话、本人及准备记录，普通查询任务资格及重开关联并查渠道准入。若同一记录已有接通或未决登记，拒绝另一连接。设备与语音链路就绪后，应用在本人协调短事务重新核对原绑定会话、本人、新旧记录关联、原任务及实时资格，取得 ExecutionScope 并条件保存实际接通，确认提交且原会话仍合法后才发送 connected。旧专题关闭或原分配失去资格时发送明确错误并释放准备链路。入口绑定 sessionId，退出或会话过期时关闭关联连接，按[原身份](user.md#dialogue-session-boundary)交接未决核对或收束。

<a id="控制消息"></a>

#### WebSocket 控制消息

UTF-8 JSON，一个消息一个对象，`type` 必填，格式错误拒绝。连接绑定 recordId。

| 方向与 type | 数据 | 处理 |
| --- | --- | --- |
| C → S ready | {inputRate:16000,outputRate:24000} | 浏览器录放音就绪，app 锁外核对各组预留、领取识别许可并独占登记接通处理任务，随后在最终短事务核对实际执行资格及状态 |
| S → C connected | {maxSeconds:480, expectedSeconds:300, elapsedMs} | 确认接通与真实授权同事务提交成功，复查原连接和会话后发送，elapsedMs 按原服务端单调零点计算，0～480000；Web 以此校准共同场内时间轴、启动显示，绝不因重复 ready 重置计时 |
| C → S input_start | {firstSampleAtMs, uncertaintyMs}（InputAlignment） | connected 后且输入流 0 的首个二进制帧之前发送，一场仅建立一次；同值重发不改基点，不同值或缺少该消息的输入帧按无效协议处理。firstSampleAtMs 是实际首采样而非收到 connected 的时间，uncertaintyMs 可为 null。 |
| S → C state | {phase: listening/thinking/speaking, elapsedMs, outputId?} | 发言状态及剩余时间 |
| S → C output_start | {outputId} | 为当前轮建立独立输出流，重置该流样本计数，旧轮编号不复用 |
| S → C output_end | {outputId, totalSamples} | 合成已结束，等待实播确认 |
| C → S playback | {outputId,playedThroughSamples,playedAtMs,uncertaintyMs} | 连续已播放采样位置（不含排队），对应接通后客户端单调时刻及不确定区间毫秒值，无法估计时 uncertaintyMs=null。每约 80 ms 更新，结束前最后报告 |
| C → S interrupt | {outputId,playedThroughSamples,playedAtMs,uncertaintyMs} | 浏览器已停播，app 核对当前输出并固定已播范围，作废同一输出并继续接收输入。重复或旧轮打断不影响新轮 |
| C → S mute | {muted:boolean} | 按本场输入采样位置记录静音起止；连续采样用等长静音代替真实输入，标记不可用作正常收音证据 |
| C → S end | {requestKey:UUID,outputId?,playedThroughSamples?,playedAtMs?,uncertaintyMs?} | 主动结束并给最后可信播放位置 |
| S → C saved | {track,streamId,throughSample} | 已封存登记的连续采样范围 |
| S → C ended | {recordId,endReason,recordState} | 仅原连接仍有效且共同提交成功后发送，recordState 为 saved 或 empty。仅 saved 承诺作答已收下。empty 只给原因，Web 查原任务实际资格后才显示重开。消息缺失时按原 recordId 查状态 |
| C ↔ S ping / pong | {nonce:string} | 每 10 秒心跳，连续 3 次未收到心跳或连接中断按 interrupted |
| S → C error | {code,requestId} | 说明原因，停止相关输出或结束 |

音频数据为二进制消息，小端序。输入 streamId 固定 0，输出为独立正整数 outputId。每流的 startSample 从 0 递增。一个消息携带一帧：

| 偏移（字节） | 类型 | 含义 |
| --- | --- | --- |
| 0 | uint8 | kind，1=input，2=output |
| 1 | uint32 | streamId |
| 5 | uint32 | seq，自 0 递增 |
| 9 | uint32 | startSample，本流采样起始位置 |
| 13 | uint32 | sampleCount |
| 17 | bytes | PCM S16LE，长度 sampleCount×2 |

40 ms 输入帧为 640 samples，输出帧 960 samples，末帧可短于标准长度。浏览器用 AudioWorklet、AudioContext 输出时钟和已消费队列计算连续已播位置。设备缓冲、页面挂起及截断存在不确定性时确认可信前缀；服务器以已发送帧、已播位置和 TTS 时间戳交叉检查。超出已送位置的确认不采信，无法可靠映射则标缺证。app 以可信接通采样为零点按服务端单调时钟计时；Web 接到 connected 时，以 elapsedMs 对本机单调时间建立相对基准。仅将收到 connected 后的实际采样纳入本场，预准备采集数据舍弃。浏览器计算实际首个采样对应的本地单调时间相对该基准的差值，形成 input_start.firstSampleAtMs = connected.elapsedMs + 此差值（毫秒整数），向服务端传递 input_start.uncertaintyMs 作为包括网络传递和设备时钟映射误差的保守估计。使用可核实的设备时钟与连接往返时间辅助估计，无法建立可靠上界时传 null。服务端在原 active 连线内核对类型、firstSampleAtMs 范围 0～480000 及非负/空 uncertaintyMs，并根据当前服务端单调时刻、消息到达及随后连续帧位置交叉核对。估计与接收时间矛盾且无法界定时标记时间对齐未知；缺少或重复变更 input_start 时拒绝该协议输入并按技术中断保留可核实的已有原声。

输入流首帧 startSample=0，片段场内估计起点为 firstSampleAtMs + floor(startSample × 1000 / sampleRate)，该偏移及误差随片段索引持久保存。输入未知的场内精确位置可保留真实采集的原声与确认文本，依赖该时间关系的证据为 uncertain。时间轴依据仅用于媒体和证据，场次的结束仍由服务端可信终止事实决定。后续输入、播放位置及静音报告沿共同相对轴计算。目标片段的 TTS 时间戳须映射到可核实的实播范围，并与对应本人发言的发生位置比较。目标已播结束上界明确早于本人使用开始下界时才确认示范。如果本人使用结束上界明确早于目标提示开始下界，可证明该次发生在提示前。不确定区间重叠或任一必要的对齐误差未知时，提示状态标未知。在连续且时间对齐可靠时按采样率折算已播区间，发生输出欠载或丢确认时保留缺口。测试以同设备播放与捕获迹线核对误差。主动静音的起止以输入流下一个采样位置标记，同一连接按帧序核对静音与正常采集区间。没有完整提问或没有正常收音证据时不得推出沉默到时。

连续积压约 2 秒音频或 seq 出现缺口，提示网络异常，停止继续积压或按技术中断收束。不自动丢帧宣称完整。8 分钟上限由服务端原接通零点计时执行，截止后仅收束边界内已确认证据。计时与末段确认、容量清理和写入响应均独立。关闭 WSS 后从已登记事实恢复，持久 active 状态直到真正收束提交后才结束；连接重开不续接旧音频。

**打断与结束的顺序。** `interrupt` 只终止当前输出，按[本场接话规则](#turn-admission)处理。收到可信的最后播放位置后固定该轮前缀，后续同一 `outputId` 的 `playback`、`output_end` 或 PCM 不扩充已确认范围。旧轮的终止回执不产生新的 WSS 消息。仍需接话时维持 `thinking`，新轮按原时钟推进。若结束、到时或断线先发生，停止新领取和新输出，原场按[收束流程](#dialogue-seal-retry)处理。连接被取消、断线或保存应答丢失时，Web 用 CT-TRAINING-005 查原记录。`saved` 消息只确认片段登记，不能代替 `ended` 或记录终态。

**连接与查询的交接。** 同一连接重复 `ready` 沿用原登记，不再领取许可、发起接通事务或重采样。其他连接在握手时遇到在途或待核对的原登记，返回 `409 ACTIVE_CONNECTION`。握手后并发到达的 `ready` 由 app 以独占登记裁决，未取得登记的连接收到 `error`（`code=ACTIVE_CONNECTION`）后关闭，只清理本次资源。每次登记绑定该连接的服务端身份，已退出连接的迟到回调只能清理自己的资源，不能撤销同一准备卡后续尝试的登记。通话终止后若首次收束未确认，原连接仍可用时发送 `error`，`code=DATA_UNAVAILABLE` 或 `MEDIA_UNAVAILABLE`，随后关闭连接。Web 转为查原记录，保留等待状态直到取得真实终态。错误消息不承诺已保存或空场。换端重登后用当前会话查原记录，禁止自动重连或自动重开。

**兼容与部署。** app 与 Web 按同版发布。现有 `CaptureState` 编码和 HTTP 路径保持，新增 `dialoguePhase` 只用于展示。旧页面忽略新字段时仍按 `active` 等待原场收束。新页面读到旧响应缺少该字段时显示「正在确认通话状态」，允许刷新，不推断已结束。历史 `saved`、`empty` 记录返回 `dialoguePhase=null`。若旧响应缺少 `emptyMessage`，页面按已确认的空场状态展示通用说明，避免推断发言情况。回退前先停止接通，核清未决登记并确认所有已接通原场收束，避免丢失仍在进程内的首次终止事实。恢复时核对原登记媒体、判定依据与已提交事实。旧版无法识别新场重开关联或新增判定依据时，保留现有数据，暂停切换，按[版本回退](../design.md#media-storage)核对兼容读。

#### 语音供应商适配

- 听悟：服务端在数据渠道准入后创建实时任务，语种 en，16 kHz PCM 单声道，只推学习者输入。使用任务返回的推流地址，接收句中事件和 `SentenceEnd` 文本及可用词级时间映射至内部转写区间。结束停止推流及记录任务。已提交短口答由 worker 按保存 PCM、服务支持的实际发送节奏推送独立任务，实时通话优先。见[听悟实时接入](https://help.aliyun.com/zh/tingwu/interface-and-implementation)及[实时推流](https://help.aliyun.com/zh/tingwu/real-time-stream-push)。
- Qwen-Audio-3.1-TTS-Flash：每个角色输出独立合成任务，`format=pcm`、`sample_rate=24000`、`word_timestamp_enabled=true`、音色 longanhuan_v3.1。接收 PCM 块重组 WSS 帧，词级时间换算为本流采样位置。取消只关闭该轮合成流，忽略迟到帧。动态示例取用户档位，AI 角色语音采用训练难度预设。见[客户端事件](https://help.aliyun.com/zh/model-studio/qwen-audio-tts-client-events)及[服务端事件](https://help.aliyun.com/zh/model-studio/qwen-audio-tts-server-events)。
- 百炼托管 DeepSeek-V4.1-Flash：异步 Chat Completions、显式关闭思考，角色逐轮流式请求，停止旧轮时关闭对应响应流并作废其结果。取消时延与用量如无回执记录未知。按[4.2 实验复核](../verification.md#review43)联调托管服务结构、延迟与语音链路。

<a id="ct-training-007"></a>

### 语块练习准备与口答提交（CT-TRAINING-007）

**语块练习准备与口答提交 HTTP。**

| 方法与路径 | 入参 | 成功返回 |
| --- | --- | --- |
| POST /training/tasks/{taskId}/practice | {requestKey, practiceId?:string, questionId?:string, action:start/next/retry} | 200/201 PracticeView。应用按当日任务、同条先后、剩余额度与规划授权区分续练原强化组、新情境、同题重做；新日 recall 用新组 |
| GET /training/practices/{practiceId} | 无 | 200 本人组的 PracticeGroupView（强化含进度，recall 含提交状态），按授权范围返回题目 |
| GET /training/questions/{questionId} | 无 | 200 已核权的原题 PracticeView，练习入口核对日项资格，已交历史按原题回查。同条考察保护期间拒绝强化题面读取 |
| POST /training/questions/{questionId}/answers | multipart/form-data，taskId、requestKey、audio（WAV 文件） | 202 RecordView（saved、queued）；同 Key 已成功保存返回现有状态 |

| 值对象 | 字段与约束 |
| --- | --- |
| `PracticeView` | `practiceId: int`, `questionId: int`, `method: Method`, `methodVersion: int`, `situationZh: str`, `intentZh: str`, `visibleTarget?: VisibleChunkTarget`（仅允许公开时返回）, `referenceOpen: bool`, `referenceEn?: str`, `submittedRecordIds: int[]`, `progress?: PracticeProgress`（仅强化）；已提交参考才可见，recall 组至多一个提交 ID |
| `PracticeGroupView` | `practiceId: int`, `method: Method`, `methodVersion: int`, `questions: PracticeView[]`, `progress?: PracticeProgress`（仅强化）；按 ordinal 顺序列允许查看的题目，未交题须有当日合法授权。答卷按本人核权读取 |

`VisibleChunkTarget` 包含 `chunkId: int`, `expression: str`；从冻结目标仅投影本题允许揭示的英文目标。题目未提交时 API 省略隐藏 referenceEn 和 recall 的 visibleTarget。参考开放后返回英文目标及参考。Web 不传 referenceSeenBefore，服务器按题目开放时点在首次提交时冻结此前值。结果页读取已采用评价；真正重新录制同题使用新 requestKey，未提交的本地重录无服务器副作用。

<a id="drill-entry-112"></a>

#### 强化入口与原答回查

**实际授权。** 应用从当前会话取得本人，按[考察顺序](#drill-order-112)向规划核验同条保护。开始、准备、重开和提交均以当日获授权日项、实际业务日、语块、周期、组题身份和剩余单位为准。规划按原日项授权，训练核对本次方法、版本、冻结目标与原组并检查有无待采用答卷。任何入口都不能凭旧卡或原组号跳过核验。

| 操作 | 训练交付及限制 |
| --- | --- |
| 开始或重开未交题 | `action=start`。无原组时只传当前任务和新准备键。已绑定原组或未交题时用原组、原题，按最新合法分配接续。被保护或无执行资格时只返回状态，不能读未交题面。 |
| 换题或重答 | `action=next` 在原组准备不同情境的新题。 `action=retry` 只重开本人已交原题。已交题沿其首次开放事实，新题参考隐藏。两种操作都须有剩余单位且原答均已采用。 |
| 查看组与题 | 先核验当前会话及资源归属。组查询仅返回本组的进度及允许查看的题目。未交题和强化继续入口按原日项核权。没有当前资格时只允许查已提交的历史。保护期间直接查询也不得返回强化题面、英文目标或参考。 |
| 查已交原答或恢复分析 | 按本人和原记录号读取原答及作业，已交原答可按开放事实查原题，仍受同条考察保护时只查原记录状态和原声。P07、P09 沿原号核对 `submittedRecordIds`，原答分析失败时才可重试原作业。查回的是原已交事实，不附带新练习授权。 |
| 同键提交重放 | 核验本人、任务、题目、原提交 Key 和录音摘要。完全相同优先返回原记录及真实状态。原任务跨日、额度耗尽或组已达标后仍可回读。身份或内容变更按冲突处理。 |

**保护期的投影。** 当日同条考察仍可执行、待收束或待采用时，强化组、题目查询及准备请求返回 `409 TASK_UNAVAILABLE`，页面只给等待提示。即使题号已知或参考曾开放，也不能直接用强化题目地址绕过先后条件。按原号仍可查本人原答、原声及分析状态，原记录入口不附带强化题面和参考。考察保护解除后，已交原题按开放事实回查，不要求有新日项。原答待采用时直接定位原提交，不附其他未交题或新提交入口。

**续组与题目选择。** 强化续练使用当日 `taskId` 和原 `practiceId`。在该任务仍有执行资格且原组未达标时，`action=retry` 携带已交原题 `questionId`，返回原题及已开放的参考。`action=next` 不传 `questionId`，准备新情境题并隐藏新题参考。两种准备动作均不消费单位。重开未交题按原题身份及当前授权继续。`submittedRecordIds` 仅列该题已收下的记录，按 `submittedAt,recordId` 顺序，跨日保留。组进度从全组复算，今日剩余单位由应用组合规划的当日任务状态展示。

HTTP 上传按服务端大小、格式、摘要核验，未完整上传拒绝。请求 Key 已存在时核对本人、任务、题目和提交摘要，返回现有记录。响应超时先查原 Key。参考在事务一提交后开放。新提交在本人协调事务一最终核对当前日任务资格、同条考察顺序、对应原组/题及已分配额度，强化原组可以与新 taskId 一起使用。已结束专题后合法个人任务仍可执行，当前实际归属在收下时确定。已提交单条复习或当前无合法单位的入口拒绝新的提交；原 Key 查回及分析重试可跨日。

**拒绝与恢复。** 同条考察仍受保护、当日额度耗尽、旧日任务、待采用答卷或已达标组的真实新提交返回 `409 TASK_UNAVAILABLE`，不增加答卷、作业或参考开放事实。已交同 Key 同载荷优先返回原记录，换日任务或换录音沿用同 Key 返回 `409 REQUEST_KEY_CONFLICT`。若原答待分析或分析失败，先查原答及工作状态；失败时按[原记录重试分析](#answer-analysis-retry)。`retry` 准备同题后真实重答须使用新的提交 Key，沿原题的开放时点标为参考后。

<a id="ct-training-008"></a>

### 记录回查、原声与动态示例（CT-TRAINING-008）

**记录回查、真实原声及动态示例 HTTP。**

| 方法与路径 | 入参 | 返回 |
| --- | --- | --- |
| GET /training/records/{recordId}/feedback | 无 | 200 本人已保存的 RecordView（原话与已采用 AssessmentView，可空） |
| GET /training/records/{recordId}/turns/{turnId}/audio | 无，允许 Range 与 HEAD | 200/206 audio/wav。先核验会话、本人、原记录为 saved 及原发言归属再回听，空场无可用音频，HEAD 与 Range 同样核权，选中证据时由 Web 按 ref 定位。无已保存范围、缺失文件或核权失败返回拒绝或不可用 |
| POST /training/example-audio | {source:ExampleSelection} | 200 audio/mpeg 受保护 HTTP 流 |

ExampleSelection 为按 `type: sentence / highlight / question_reference / chunk_example` 判别的公开且可授权内容标识 union。sentence 含 `recordId: int`, `turnId: int`, `sentenceId: int`；highlight 含 `recordId: int`, `highlightId: int`（已采用建议）；question_reference 含 `questionId: int`（已提交且当前允许查看该题参考时可朗读，同条考察保护期间的强化参考返回 `409 TASK_UNAVAILABLE`，不合成音频）；chunk_example 含 `chunkId: int`, `exampleIndex?: int`（从 0 开始，缺省朗读目标表达；提供时必须在例句列表范围内，应用先向规划核对本人、内容和允许揭示条件）。服务端从实际来源解析英文并获取用户已保存语速，适配器使用相应 TTS 参数。停止或切页时 Web 取消媒体流并停止播放，服务端取消当前合成。真实回听失败可重试，保留已有评价。

**逐次回听。** Web 按 `recordId,turnId,sentenceId` 找到原句，以 `sentenceSpan` 高亮原始切片。使用浏览器字符串索引时先将码点位置转换为本地字符串偏移。回听沿用原发言音频地址。发言原声连续时，以 `ref.startMs/endMs` 减去该发言的 `startMs` 定位片段。存在缺口时回听该发言已保存部分并标明缺口，避免把拼接后的时间当作场内时间。`wordAligned=false` 时显示整句回听，分别保留每次文字位置。缺少音频时保留可核实文字和已采用结果，显示原声暂不可用。回听、刷新和重复查询不生成新的使用或抵扣事实。

<a id="ct-training-009"></a>

### 收藏候选生成（CT-TRAINING-009）

**收藏候选生成 HTTP。**

| 方法与路径 | 入参 | 返回 |
| --- | --- | --- |
| POST /training/chunk-candidates | {source:SourceSelection} | 200 Candidate，包含授权来源、候选英文语块、双语释义、例句、用途、可编辑备注 |

确认收藏由规划接口负责，应用在本人协调锁外调用 CT-TRAINING-004 核实最后内容及来源；最终首次确认收藏的实际归属及去重在本人协调短事务内由规划落实。候选生成失败可重试或返回，确认保存失败保留表单，完全重复与打开原条目由规划负责。

### 错误与状态

沿用用户 HTTP 安全与错误对象 `{code,requestId,fields?}`。

| 状态 / code | 调用者下一步 |
| --- | --- |
| 401 UNAUTHENTICATED、403 ORIGIN_DENIED/CSRF_INVALID、404 RESOURCE_UNAVAILABLE | 重登、返回本人页面或切换账号。权限不足不泄露页面和原声信息 |
| 409 TASK_UNAVAILABLE | 查原任务实际资格、同条考察状态、专题终态及剩余固定单位。原记录可查，练习题面依当前授权投影，失去资格的新接通/提交不生效。已有当日计划仍冻结，未提交输入可保留。 |
| 409 ACTIVE_CONNECTION / RECORD_CLOSED | 查询原状态。接通在途、待核对、已接通或待收束时拒绝另一连接，仅首次技术中断空场由规划按原日项实际资格授权重开 |
| 409 ANALYSIS_NOT_AVAILABLE | 本人原记录无分析工作。按原记录查询 `dialoguePhase` 或终态，等待收束或查看空场，不创建作业 |
| 409 REQUEST_KEY_CONFLICT | 查询原请求，合法新意图使用新 Key |
| 409 QUESTION_ALREADY_SUBMITTED | 查原作答。分析失败只重试；强化同题重做需授权 |
| 422 INVALID_METHOD_SPEC/UNSUPPORTED_VERSION/INVALID_INPUT/INVALID_AUDIO | 修正输入或录音后重试 |
| 413 AUDIO_TOO_LARGE | 提示时长或文件过大，保留本地录音，可重新录制 |
| 503 PREPARATION_UNAVAILABLE/SERVICE_DISABLED | 接通前等待容量超期或准备失败用 PREPARATION_UNAVAILABLE，渠道未准入或配置不足用 SERVICE_DISABLED，显示重试或返回，已有记录仍可查看 |
| 503 MEDIA_UNAVAILABLE | 原声暂不可读，可重试播放，已采用评价保持 |
| 503 DATA_UNAVAILABLE | 接通结果待核对、原场阶段暂不能确认、持久化异常、未知枚举/历史方法或结构版本、专属类型冲突或必需数据缺失；查询原状态 |
| 作业 failed（ANALYSIS_TIMEOUT、INVALID_MODEL_OUTPUT、UNSAFE_OUTPUT、PROVIDER_UNAVAILABLE、ADOPTION_FAILED、DATA_UNAVAILABLE） | 已保存则展示原答卷和失败处，只重试分析；局部缺证与有效采用分别展示 |

<a id="checks"></a>

<a id="核心难点质量约束与验证"></a>

## 质量约束与实施验证

<a id="质量与体验"></a>

### 质量约束与体验要求

| 约束 | 实施措施与验收 |
| --- | --- |
| NFR-001 换端 | 保存后按 taskId/recordId/groupId 重开，页面读取服务端真实状态。J03 只检查一次作答 |
| NFR-002 本人及渠道 | 所有详情、录音、动态示例和作业查询核对当前用户与资源；语音通话先核对角色/ASR/TTS 渠道许可。按 [OPEN-019](../design.md#ai-channel) 未获准的听悟不得接收真实音频 |
| NFR-003 实时 | 1～2 路真实设备；先测单路接话与打断，再测双路。按 CAP07～10 记录旧轮终止、取槽、新轮实际播放和另一场连续性。以 [质量指标](../design.md#quality-arch) 初值记录首音、停止播放与积压，3 秒/300 ms 为排查线 |
| NFR-004 恢复 | 录音分段、两次提交、作业重试及重新登录；T04/T05 核对原声音频及恢复次数。原连接退出后验证接通核对、同进程恢复、重启扫描、两类空场和原记录查询 |
| NFR-005 可核验 | 逐条核对原话、提示时序、真实使用次数、独立场次、常规证据充分性、基线和结果资格。已采用历史不随新任务变化 |
| NFR-006 双端交互 | 按 [P04、P05、P06、P08](../../../docs/MVP版设计交接/页面与状态清单.md#p04) 与 [UI 规范](../../../docs/MVP版设计交接/MVP版UI设计规范.md#training)。手机录音与打断控件可操作，通话隐藏导航且英文场景清晰；结束反馈、错误及录音状态有具体提示。完整回顾可键盘选句并定位 |

### 实施验收样例

以下为设计推演与将来的测试预期。沿用 [核心场景](../../../docs/需求分析/MVP版核心验收场景.md#run) 与[实验案例](../lab/cases.md)。模型的原始输出和应用采用结果分别登记。

| 编号及依据 | 操作或给定证据 | 训练侧必须可查事实与交接结果 |
| --- | --- | --- |
| TR01 · J01/J02 | 首练打开卡后返回、拒绝录音授权再开始；检查卡不含具体问题、标准答案或名单 | 只确认一个有效准备记录，未接通无场次。规划在首次进卡启动专题。接通后整场独立计时 |
| TR02 · J02 | 实际短停、长沉默、要求重述、角色内回答、真实插话 | 角色保持本场英文情境；旧合成音频停止，按角色换种问法并继续，记录原许可处置及新轮领取。原始澄清作为普通发言连续可查。5 分钟仍可继续 |
| TR03 · T03 | 已完整录下先前回答，最后缺必要信息，长沉默至 8 分钟（有发言分支） | time_limit，unachieved，证据可回听。先前目标回答及反馈充分时常规对话可给 baselineSufficient=true；未播后续文本不进入转写与评价 |
| TR04 · T04 / OPEN-067 | 第 7 天普通迁移，C、D 均到期入选且未示范。D 首次到期且独立流畅，C 缺证。最后一问未答完，分别主动结束与断网。控制前段证据使目标可判定。另测自然结束、到时及目标待核实。再用独立样本让 C 也有充分证据 | 分别保留 `user_end`、`interrupted`、`natural`、`time_limit` 与各自目标结果。原声可回听，D 抵扣一次至第 10 天，C 缺证时为 `unverified`，仍到期于第 7 天。有效实录保存即拒绝原项新接通。采用可判结果时满足原目标需求，待核实保留原需求。C 缺证时留给后续日计划，当天不追加单条。 |
| TR05 · T05/J03 | 单条上传成功后回应丢失，使用原 Key 查或重发；注入分析超时、后续重试 | 同一个 recordId、原声、工作，等待不改变排期。采用成功后规划净增一次正式复习 |
| TR06 · T05 | 注入模型输出无效或不安全、业务写入部分失败、音频读取失败 | 原语音仍可回查；失败环节可重试，无孤立成绩。临时播放失败不变更已有结果 |
| TR07 · J02/T06 | 从重点建议、本人/对方片段提炼并取消/修改后确认；提交完全重复表达 | 训练回传对应真实来源与最终表达定义；确认与去重由规划完成，第一次仅新增一条 |
| TR08 · J02 | B 两个不同情境，第一题参考前合理变体正确，第二题用其他恰当表达 | 实际答卷 2、不同情境 2、参考前正确 1、首次达标；规划次日首次复习 |
| TR09 · T06/R12-001 | 按[四日路径](#drill-submission-paths)依次提交 A 首答错误、A 参考后正确、B 首答错误、B 参考后正确、C 参考前正确。每次查原组、当日任务、题 ID、提交 Key、原答和剩余单位。第 3 天离开再打开，核对两题的参考和历史。 | 各日分配 2、1、1、1 单位。第 3 天累计 4 / 2 / 0，仍强化中，无首次复习日。第 4 天在 C 首答前试听重录，参考仍隐藏，提交并采用后为 5 / 3 / 1，首次达标记录为 R5，规划第 5 天首次复习。 |
| TR10 · T07 | 难用、错用、明确忘记、恰当替代与一次停顿中断各独立样本；另做针对性重新强化 | 依次 difficult/wrong/forgotten/alternative/unverified；只有正式错误或明确想不起触发重新强化。新题参考前正确达标，保留届时实际排期 |
| TR11 · J04/J05 | B 合理变体、C 恰当替代、D 流畅；指定实际基线 | B、D 各 1 次正确、独立真，C 0 次；同一场六维对照有真实基线和本场引用。按 C、D、B 顺序交付。C、D 承担原到期需求，B 仅观察。第 7 天规划仅 D 抵扣、下次第 10 天；B 保留第 13 天，C 原第 7 天需求留第 8 天计划 |
| TR12 · T08 | 控制面试官目标词在打断前完整播放、打断前未播出及词中边界不明 | 分别 prompted、独立使用、unverified；本人正确原话可查，实际次数 1/1/1，独立假/真/未知 |
| TR13 · T08 | 无机会、仅同义词未完成任务、日常用出旧语块、名单外使用、独立错误、同场四次正确、同句两次同文与重复引用 | 前两项留缺证行，日常及名单外使用无观察行，前四均不抵扣。错误尝试实际 0 且可正式复习，四次正确实际 4 独立真且仅一次抵扣。另按 TR51～54 分别核对逐次引用、先后和回听 |
| TR14 · OPEN-030/032 | 同场先独立用错，后独立用对 | 困难使用，实际 1、独立真，两次原话，符合资格时一次正式复习 |
| TR15 · OPEN-031 | 单条已提交、参考开放，分析重试后关键证据仍缺失 | unverified，保留原答卷与实际时长；本日不再次考察，下个训练日由规划安排新题 |
| TR16 · J06/T09 | 末场有独立可判结果但无可比基线，另设本场有可核实的部分发言但目标缺证；核对引用 | 可判达成/未达成与对照不足分开；前者规划可结题，后者保留后续总结需求。旧报告只引用结题时事实 |
| TR17 · T01 | 乙从甲历史链接、音频地址、候选来源和作业重试进入 | 逐次校验归属；不得看到原话、音频或修改甲的训练。固定公开试听仍可用 |
| TR18 · 恢复与成本 | app 重启后 Memory 会话丢失；已接通未结束、已交未评两类记录。模拟供应商取消无回执 | 重新登录可查收束后的记录，作业复用。取消用量未知单列，重试成本可能增加，业务计次只采用一次 |
| TR19 · 渠道与模型回归 | 使用虚构文本重跑 J04 C 的错误匹配及 J06 错引用，模拟禁用渠道 | 程序阻断错误引用与越权外发；语义误判须定位模型或输入规则。批准渠道后的真人口语正确性另测 |
| TR20 · 五种方法登记 | 启动装配并查询目录，分别构造五种合法专属 Spec；送入带错分支、未登记方法/版本、重复登记键的样本 | 一一分派到对应实现和输出类型；重复登记或映射不一致启动失败，非法新请求拒绝，不生成记录。两类共享执行器沿用已定义的用户行为 |
| TR21 · 评价类型及映射 | 为 TR03、TR11、TR08、TR10、TR15 分别构造五种专属评价；整数编码写入再读，给 recall 混入强化 progress、传入 prompted 枚举，或给 conversation 混入迁移 payload | 同一 assessment 表按记录与 schema/version 解码，五种专属结果返回独立语义；结构冲突、非法编码、对话 outcome 投影不一致均拒绝采用 |
| TR22 · 冻结定义与重试 | 记录以方法 v1 收下后未来登记 v2；重试原分析并读取历史结果，另模拟无法解析旧版本 | 原记录以 v1 及其规则与 schema 处理，原请求 Key、原参考状态与原声保持。历史版本未知时返回数据不可用，作业失败可修复，无新的学习结果，既有证据保留 |
| TR23 · 情境角色与说话方 | 分别准备 AI 角色为 Engineering Manager、Recruiter、Doctor、Bank Clerk 的情境，记录双方发言，回看旧场；另验证单条口答的发言投影 | 相应角色名由各自冻结的情境返回；实际学习者输入始终 learner，AI 已播输出始终 ai。历史角色按原场读取，原声定位与示范顺序校验依据实际说话方。口答角色为空。 |
| TR24 · Q18/C06 | T1 已确认目标 71，保持原定义直到主动关闭。创建相同文字的 T2 目标 82，新任务迁移依次尝试 T1 的旧基线、空基线、T2 的有效目标 82 基线，另传同专题其他目标、目标待核实、证据不足或未采用的基线候选 | 历史目标 71 材料、记录、评价可查，均保持原身份；T2 拥有新身份，旧专题、其他目标、未采用或未满足基线条件的引用拒绝，空引用仍可评价且对照 insufficient，匹配有效基线按真实可比条件判断。 |
| TR25 · Q3/Q4/Q14/Q15/Q20 / OPEN-067 | 第 7 天普通迁移 t7，原名单 C/D/B。B 第 13 天到期，C 为 3 天档、D 首次到期，两者均于第 7 天到期。71 断网但有有效实录，B 合理变体，D 独立流畅，C 缺证，目标可判。分别在待分析、失败、采用后申请新接通。另设首次空场、名单变更、关闭及跨日。 | 已保存只恢复原号，采用后目标满足一次，D 到第 10 天，C 原日期保留。只有首次技术中断空场且当日仍合法才可沿同项重开。见[联合复验](#transfer-supplement-cases)。 |
| TR26 · Q5/Q5-A/Q7 | 某日个人强化先于待开始专题首练准备，之后接续练组，再于专题结束后按当天合法分配进行个人复习；无专题另备一日 | 每份答卷实际 topicId 依收下时状态为 null、专题 ID、null；同日 planDate/taskId 有效，planningTopicId 可指向纳入专题，原练组保存自身建组来源。投入由规划按实际归属统计。 |
| TR27 · Q14/Q15 | 复用 TR09 第 1 天的两份 A 答卷，分别在当日尝试重答 A 或换新题 B。另在次日用旧任务发起新提交，重放原 Key。独立样本在 R2 收下后注入分析失败，次日重试原工作。 | 耗尽单位后拒绝第三次提交，旧日项跨日拒绝新提交。原组仍为 2 / 1 / 0，A 参考已开放，无新增答卷或作业。原 Key 回读与分析恢复保留原日期、时长、参考状态、实际归属及原单位。原答待分析时先恢复，后续新提交须有合法日项。 |
| TR28 · Q4/Q12/OPEN-041 | 昨日已保存作答分析失败，当日规则计划已发布其他任务，worker 恢复旧分析；另测昨日已揭示参考的 recall 最终待核实 | 以昨日实际日期/原任务收束采用；当日安排冻结、受影响的新需求后续编排。recall 另考为后续日任务的新组新题，历史原题和答卷照常可查。 |
| TR29 · Q11/OPEN-040 | 一天专题直接总结迁移，无基线，分别构造本场达成、未达成和有可核实发言但目标待核实 | 三种结果均可核验为各自本场 outcome，六维对照 insufficient；规划前两种结题，第三种留后续总结需求。 |
| TR30 · DEC-010/011 | app/worker 独立启动，验证一致方法注册与不同 Adapter；原会话退出后 worker 采用原工作；注入事务二失败及无供应商许可 | worker 不访问会话或用户设置写入口，按原工作核对实际归属；训练与规划各仓储在同一事务采用。许可等待与技术失败按作业状态恢复，已保存原答卷和原日任务不变。 |
| TR31 · Q18～Q20/C01/C02/DEC-012 | 暂停旧专题的首练情境生成，先关闭待开始专题并新建；另测首练准备先原子起算后关闭，以及普通准备在关闭前后生成/保存 | 锁外模型和普通材料不阻塞关闭。旧专题关闭先提交则禁止旧首练起算和接通；首次有效准备先提交则实际起算唯一，即使零实录，进行中关闭仍有阶段报告依据。普通准备材料可查历史，旧卡无执行资格。 |
| TR32 · C03/DEC-012 | 对同一旧专题交替安排关闭与实际接通最终提交的先后。接通先发生，媒体停止后暂停收束，并模拟收束有效实录与确认空场、写入失败或重启 | 关闭前 `list_unsealed_dialogue_ids` 只返回实际归其专题的 active 记录，prepared 无阻塞。关闭先提交则接通拒绝；接通先提交则先收束，直到 saved/empty 提交才解除限制。有效原声与唯一工作一起保存；empty 无投入、无分析。失败保留 active，页面显示 sealing，重复收束返回原终态。另按 TR46 验证原连接退出后的自动恢复。 |
| TR33 · C04/Q19 | 两份原答均实际归 T1，关闭前已有一份 60 秒作答及已采用评价，另有 20 秒原答待分析；分别让后者评价先采用/关闭先提交，关闭后重试原分析和报告工作、补齐转写 | 截止基础真实实录 80 秒；先采用的评价进入 ReportBasis，晚于关闭的评价仍关联原记录和实际专题，真实历史与个人学习状态更新，固定报告值及当时证据输入不扩充。报告依据读取不以晚到转写替换。 |
| TR34 · C05/Q11/Q19 | 可判定总结已收下，worker 最终采用与 app 主动关闭分别先提交；双方响应重试并注入事务二中途失败 | 完成先提交时唯一已完成终态及正常依据包含本次评价；关闭先提交时唯一已关闭终态及阶段依据保持，迟到总结可采用真实评价，不再次结题。任一失败事务整体回退，旧原答可复验。 |
| TR35 · DEC-012/Q3/Q4 | 日计划读取时某条 A 仍到期，发布前旧分析已满足原需求并产生新的再强需求。测试原草案可发布后点 A；另测普通口答准备期间失去资格以及原已保存 Key 重查 | 原计划按既有分配保留 A，但新提交须核对当前合法需求及剩余单位，失效拒绝执行，不开放参考、不增加计次、无新分析作业。新需求次日安排；重复原已保存 Key 仍回原记录。 |
| TR36 · DEC-012/C04 | 重复提交同一单条请求、另 Key 再提交同一 recall 题、普通准备重复保存、worker 旧领取晚回以及训练写评价后规划采用失败 | 稳定 Key 与唯一字段保持准备/作答身份；同一 recall 题至多一次有效提交，未采用条件和当前租约核验阻止失效作业覆盖。新评价、实际正式复习采用及作业 succeeded 同事务生效；失败回退且可恢复原答，重复正式需求不多结算。 |
| TR37 · C04/Q20 | 旧专题进行中时确认收藏 A、收下一份个人答卷；专题关闭后再确认收藏 B、收下当天原分配仍合法的个人练习。重复确认 A | 前两项事实按当时实际专题归属纳入结束依据；后两项事实按发生时归个人历史，引用各自真实来源/实际任务、原日期及原固定分配；原报告不更新。重复收藏 A 沿原事实，无新增归属或当天新任务。 |
| TR38 · OPEN-047 | 原接通 t0，正常结束 t300，已有可核实发言，确认音频仅到 t298，模拟尾段等待及事务一失败后 t310 再提交。另测断线后原连接退出，app 继续处理 | endedAt 为 t0+300s，actualDurationMs=300000，真实缺口为2s（对应适用音轨），保存/重试时钟不改变时长与原因；SubmissionFact 固定原值，已交原答只一次。断线样本原因 interrupted，恢复期间不重复等待尾段。 |
| TR39 · OPEN-047/C03 | 技术中断分别给定可信终止事实已经冻结、app 重启丢失事实但存在本人发言及可靠媒体至 t298、重启确认无发言且不符合沉默到时；另测首次冻结写入失败后在原 app 最终收束 | 恢复优先已冻结原时点及原因；无事实保守 t298、interrupted/recovered_media；确认空场为 empty，无提交、工作和有效时长；原 app 保留首次可信事实且可随最终事务保存。active 阶段终止标记不解除关闭限制。 |
| TR40 · OPEN-047/T03 | 480秒截止，故意延迟结束处理及追加迟到音频/实播信息；另测 300秒仍可继续及用户在截止前结束 | time_limit 恰为480000ms，晚到处理不延长；仅界内证据可回听，未播或越界尾部不进入证据。截止前已可信终止使用原事件。 |
| TR41 · OPEN-048 | 在业务午夜前取得本人协调锁并单次采样 UTC/单调时钟，授权与写入之间时钟跨日；模拟接通事务失败、未知响应、重复 ready，以及旧日任务跨日才申请新接通 | 训练 ConnectedFact、原规划接通参数以及真实归属、日期同源；旧日任务在采样日不匹配时拒绝。提交失败无 active/消费，已提交结果不可重接或重置480秒截止，connected 只在提交后发送以原零点计算的 elapsedMs。 |
| TR42 · OPEN-048/049 | 接通、收下新答和最终收束分别注入 Training 写入后规划写入失败；另使容量不可用、已接通许可失效与普通终止事实冻结；验证关闭取数 | application 的共同 UoW 整体回退，训练端不另提交，状态/真实单位保持原值；普通时间冻结独立但不改变业务状态。无许可不接通、不消费；已接通技术中断时保留冻结边界及有效原声。关闭查询同一 UoW，仍 active 必须先收束。 |
| TR43 · 第6阶段时轴复核 | connected.elapsedMs=100，客户端实际首采样位于场内估计250ms，首帧 startSample=0；另测有限误差重叠、未知偏移误差及重复变更 input_start | 首样本映射250ms，连续采样位置以该偏移折算。已播放提示区间与本人使用区间考虑双轨误差确定先后，重叠或未知标待核实，无错误提示独立结论。重复变更/缺消息拒绝协议输入。时间不确定性在片段索引保留，重启保守取有效边界。 |
| TR44 · 第6阶段口答时间复核 | 本人协调事务内在业务午夜前取得 submittedAt，随后授权/写入跨日。模拟失败回退、已交回应丢失及午夜之后才尝试旧任务新提交 | SubmissionFact 与首次参考开放沿同一时点，实际日期和当前合法原任务一致；失败无新作答、参考或消费，原 Key 已交重试读原值。采样后跨午夜不另改日期，午夜后新提交旧日项拒绝。 |
| TR45 · 第6阶段分析领取操作 | worker 当前领取未获容量且未发送本次外呼，随后释放与再次领取。另测有效续期、到期/旧身份续期、旧身份释放及迟到结果 | renew_analysis 只延长当前有效领取并返回相同身份与新期限，defer_analysis 保留原 queued 工作和已有事实，恢复次数不增加。延后期间报告仍可领取，通知不可提前重领分析，到期后新领取有独立 leaseKey，旧领取续期/释放/采用均失效，不生成额外作答或供应商用量。 |
| TR46 · R08-001 / T04 | 甲的 D 已独立流畅用出，C 缺证。t300 断线，媒体至 t298。冻结后注入训练写入成功、规划写入失败，退出连接。保持 app 运行，恢复数据库，甲离开。分别在回滚后、提交后查原记录并尝试关闭 | 回滚后 `active/sealing`，无作业，重试分析返回 409，关闭返回原记录号。app 自动保存原场，`interrupted`、300000 毫秒、尾部缺口 2000 毫秒、原单位 1、唯一分析工作。提交成功后可关闭。采用后 D 抵扣一次，C 保留日期。 |
| TR47 · R08-001 / T01、T05 | 冻结写失败后退出原连接，再令收束任务异常退出。恢复时丢弃成功应答及通知，甲重登查原记录和原 Key，乙用两入口读取并尝试重试。另让甲在恢复时乙正常通话 | 首次值留在 app，任务重新安排。原应答回读 `saved`，不新增作业，兜底扫描可领。甲可回听，乙访问甲资源均拒绝。乙的通话仍为 `in_call`。 |
| TR48 · R08-001 / 启动恢复 | 首次启动扫描失败，随后返回不同本人的遗留场次。分别置入冻结值、无冻结但有发言及可信媒体至 t298、确认只有开场、卷暂不可读四种情况 | 扫描完整登记前禁止新接通。前三种依次按冻结值、298000 毫秒保守中断、`empty` 收束。空场无有效投入及分析工作。卷不可读时保留 `active/sealing`，恢复可读后再判定。 |
| TR49 · R07-001 / J02、T08 | 独立合成组按 CAP07、CAP08 配置，t2 打断，t3 请求新合成。分别模拟终止确认、无回执及迟到回执。另在旧轮领取期间打断，重发旧 `interrupt`、`playback` 和帧 | 单槽配置拒绝接通，无单位。双槽单路可领新许可。旧轮明确未发时释放，无回执保留，迟到回执只影响原许可。识别连续，只播放新轮，旧轮可信前缀固定。按 TR12 核对提示先后。 |
| TR50 · R07-001 / R08-001 | 甲乙按 CAP09 并行，甲连续插话使本场槽满，乙继续接话。甲分别在请求截止前取得新槽、请求先到期、整场先到期。让首次收束回滚并退出甲的 WSS | 乙的许可和音轨独立。甲取得许可时继续，超期分别按 `interrupted`、`time_limit` 收束。失败后原场自动恢复，原单位一次，已确认片段保留。确认收下才发 `ended`，断线后用查询核实。 |
| TR51 · R06-001 / T08 | 对[同句样例](#occurrence-evidence)给出两份同文引用，分别有完整词级时间、只有整句时间。原话与原声可信，无先行示范，入选且到期，使用机会与其他资格齐备。 | 两次各有 `sentenceSpan`，实际 2、独立为真、自然证据可逐次回查。词级时间可用时分段回听，句级时间时各自高亮原话、回听同一句。交规划只增加 1 场、至多抵扣 1 次。 |
| TR52 · R06-001 / 引用校验 | 重复引用第一处两次。另测同一处的长短重叠、相邻位置、宽引用跨两处、同位置判断冲突、错句键、越界、码点错位和非本人引用。 | 相同位置计 1，长短确认为同次时仅保留一次。两个相邻有效位置分别计数。跨两次的宽引用不能独立计数。冲突区间不计次，保留其他已核实位置。错误引用被拒，关键引用失败按原分析失败。 |
| TR53 · R06-001 / T08 | 两次正确使用之间插入已实际播放的示范。分别给出两次可信词级时间、只有整句时间、边界误差重叠。另测旧轮未播尾部和完整先行示范。 | 词级先后明确时前一次独立、后一次提示后，实际 2，仅前一次可作独立依据。仅句级且先后不能证实时实际 2、独立未知、待核实，无抵扣或改期。误差只限制受影响位置。未播不作示范，完整先行示范后复用不抵扣。 |
| TR54 · R06-001 / J06 | 对两处同文引用做 JSONB 回读及报告工作授权核查，重复查询、回放。另读缺句内位置的旧记录。按 J04 第 7 天 B 一次和 J06 末场四个不同回合重放。 | 逐次位置及时间粒度完整保留。报告只能取获准的原位置。旧记录保留历史值，回放不计次。B 两场累计实际 5 次、独立 2 场、自然引用 5 处、迁移抵扣 0 次。第 13 天单条后下次第 27 天，第 14 天总结升自然运用，日期不变。 |
| TR55 · T06/R12-001 | 独立样本第 1 天分别首答 A、B 均有答但错误，第 2 天有一个单位。先核对两题参考均已开放，再换 C 首答正确。 | 第 1 天 2 / 2 / 0，两份答卷均为 `incorrect`，无参考后用对。第 2 天同组新任务，C 提交后 3 / 3 / 1，首次复习为第 3 天。 |
| TR56 · T06/R12-001 | 复用 TR09 至第 3 天，第 4 天的唯一单位再次重答 B。第 5 天新任务才换新题 C 并在参考前用对。核对跨端回读、每题的已交记录和首次参考时间。 | 第 4 天 5 / 2 / 0，B 有三份答卷，后两次均参考后用对。第 5 天 6 / 3 / 1 才达标，首次复习为第 6 天。所有同题重答只计原情境，开放时点不变。 |
| TR57 · OPEN-062 / U18 | 暂停原接通提交，让两个普通短读都见 `prepared`。WSS 退出，另测重复 `ready`、换端、原会话撤销。分别放行迟到提交或回滚，注入锁等待超时、双方查询失败和身份不符 | 取锁后同一 UoW 核对两方，失败保留登记并退避。重复 `ready` 无新增接通事务。确认回滚后双 `prepared`，首次消费 0。迟到提交沿原采样收束，核实无有效实录后为 `empty`，单位 1，无有效投入、分析工作或补发 `connected`。 |
| TR58 · OPEN-062 / U19 | 按原记录号及原请求键查询待核对的准备卡，重发同 Key 准备或申请新连接。另在第一次读 `prepared` 后提交并收束，释放登记再读。分别用甲、乙及失效会话查询 | 本人待核对返回 503，第二连接被拒，原登记不变。预先缓存的旧卡也须过同一接通检查。交错读取返回原终态，确认未接通才可按资格再申请。乙返回 404，失效会话返回 401，均无原场字段。 |
| TR59 · OPEN-062 / TR48 | 提交未决时旧实例退出。暂停启动核对和原事务，分别放行提交、回滚，另测启动锁超时和扫描失败。用独立样本保留原连接，核对成功后再测到时 | 启动核对完成后才扫描，完整登记前拒绝新接通。提交分支登记原场，回滚无新场。运行中仅原合法连接可沿原零点继续，达到截止时直接收束。 |
| TR60 · OPEN-064 / T05 | 甲第 7 天手机提交首次到期的单条复习，20 秒录音，原答独立流畅。分析超时后退出，次日电脑登录，无其他可练任务、无新计划、无原提交 Key，直接打开 P07。分别在首次转写前和评价时注入失败 | 原语块详情可定位唯一已交未采用口答。按原号查记录、原题及已开放参考，回听原声并重试。只用原任务、记录、题和作业，实际投入 20 秒、消费 1 单位。采用后一次正式复习，日期从第 7 天加 3 天至第 10 天。 |
| TR61 · OPEN-064 / T01、T05 | 复用 TR60，暂停在排队、领取、失败、采用各状态。模拟重复重试、响应丢失、旧详情与采用交错、原声暂不可读、会话撤销、乙用甲的原号访问 | 只在失败时允许本人重试。重读原号显示当前状态。成功后已采用结果可查，恢复引用消失，语块历史只新增一次对应活动。旧会话返回 401，乙返回 404。原声读取失败可独立重试，已交事实保留。 |
| TR62 · OPEN-064 / TR27、TR28 | 同一强化题已有一份采用的原答，第二份参考后重答失败。另测重新强化、专题已关闭、今日已有无关任务、已采用缺证、未交题、同语块的迁移观察及其他语块失败口答 | 只定位对应口答的未采用记录，原题号相同也按原记录号区分。已采用、未交及迁移观察不产生口答恢复引用。原题参考状态、实际日期、归属与原用量保持。已发布计划和固定报告依据保持。 |
| TR63 · OPEN-067 / T04、TR04、TR25 | 分别设置 71 有效、71 为空场且 73 重开有效、两次空场。有效场分别设为达成、未达成或待核实。核对本场目标、对照、逐条证据和首次满足依据。 | 每一分支最多一场有效实录。有效场完整交付 C/D/B，空场无评价。只按已采用可判的有效场满足目标需求一次，按最近实际迁移供报告取证。 |
| TR64 · OPEN-067 / R06-001、TR52 | 对 71 空场后重开的 73 评价分别注入 71 的发言或另一场的目标引用、原话及自然证据，变更基线、情境、结束原因、记录号、目标，增删或重复观察行。另试同一句的重复位置、错位或错误计数。 | 隔离各场引用，核对原句、位置及本场范围。仍有矛盾的交付被拒绝，事务二无部分采用。局部缺证时按本场事实保留其他已核实的项目。 |
| TR65 · OPEN-067 / U21～23、T01、T05 | 甲第 8 天在电脑登录，无原请求键。分别查第 7 天 71 有效且分析失败、71 空场后重开 73 有效且分析失败、两次均为空场。对照 P09 训练历史和原任务。另测无新计划、已发布 S 的计划、原专题已关闭、重试响应丢失、旧会话、乙和无效防伪值。 | P09 分别只列 71、只列 73、无该项记录。原任务可回查每次空场的结束原因及对应说明，空场无原声、作业或评价，重试 409。有效场按原号回听和重试，只有失败作业可重新入队。排队或处理中返回 202，已采用返回 200。保留原记录及训练日。重试不生成新计划、新接通或新单位，正式复习不重复。失效会话 401，乙 404，防伪不符 403。 |

<a id="transfer-supplement-cases"></a>

#### TR66～69 实录核验与原场恢复

| 编号与依据 | 最小过程 | 预期 |
| --- | --- | --- |
| TR66 · OPEN-067 / T03 | 同一情境分别录制开场断网、提问完整但未开口就断网或主动结束、含澄清或部分回答的中断、无确认转写但有可核实发言。另测完整问题后正常收音并持续沉默到时、仅开场到时、未播完、主动静音和收音中断。 | 开场断网及完整提问后未开口提前结束，确认无发言时为 `empty`，依据为 `no_speech`，仅技术中断首场可按资格重开。有发言均 `saved`，缺转写只影响评价。只有完整提问、正常收音、持续沉默到时的无发言场景计 480 秒，唯一作业。单独的开场、截断问题、静音零帧或已确认收音异常不能证明沉默到时。 |
| TR67 · OPEN-070 / U29、TR39、TR46～48 | 甲的 71 已接通，短片段混有回声，断线时冻结终止边界，甲退出。先令卷不可读，再恢复，分别给定确认无发言、仍无法确认发言、能核实发言但缺转写。另测已登记文件校验失败、收束回滚、应答丢失、重启时已有或缺失冻结事实。 | 不可读、校验失败或核验未完成时保持 `active/sealing`，关闭及同专题总结接通等待。核验完成后按整场判据提交。确认无发言与发言证据不足分别为 `no_speech` 与 `insufficient_speech_evidence`，原单位 1，无有效投入、分析或评价。可辨发言保存并登记唯一工作。回滚沿原号恢复，应答丢失锁后重读，已提交只回读。甲换端从原任务查到对应空场提示，P09 训练历史无该空场。确认全程沉默且满足到时条件时仍计 480 秒，保守恢复为 `interrupted` 时不能判沉默到时。 |
| TR68 · OPEN-067 / TR57～59 | 甲在手机的 71 首次技术中断，分别按两类空场收束，电脑重登。对旧卡、同键、新键分别请求。73 准备后注入会话撤销、提交回滚或未知，另测迟到提交、第二次空场和已保存后的新接通。 | 只在有效会话重新授权后换新号，沿原单位。回滚不占机会。未决时重查原记录，已提交则按 73 原零点处理。两次接通只用 1 单位，拒绝第三次。旧会话 401，错误来源或防伪值 403，乙访问甲资源 404。 |
| TR69 · OPEN-067 / T03、TR03、TR25 | 复读 `silent_timeout` 评价输入，检查 T03 缺必要信息、有无判定依据、迁移名单与基线。分别注入虚构本人原话、缺行、错误机会、伪造自然证据及分析失败。 | 只引用实际已播提问。能判定必要信息缺失时为 `unachieved`，判据不足为 `unverified`。无虚构发言、基线、逐次使用或抵扣。拒绝矛盾交付，失败按原号重试，保留原实录和唯一工作。 |

<a id="goal-cases-112"></a>

#### TR70～74 目标证据与规划交接

| 编号及依据 | 操作或给定证据 | 训练侧必须可查事实与交接结果 |
| --- | --- | --- |
| TR70 · OPEN-069 / J02、T03、T04 | 同一固定目标的常规对话分别给出充分达成、充分未达成、只有澄清、其他发言可核实但关键回答缺原声或转写、一个非关键维度缺证，以及已完整提问后沉默到时。保留其他目标已采用的基线。 | 已保存且已采用的有效场都计覆盖。前两种可建基线，非关键缺项不推翻充分证据。关键缺证时返回 `unverified/false` 及缺项理由。完整提问后沉默至到时且必要信息缺失时为 `unachieved/false`，无虚构回答。只在首次充分可判时为该目标建立基线。 |
| TR71 · OPEN-069 / PL02、PL32 | 第 1、2 天 P、S 各有一场已采用充分基线，均达成。同级且预算充足。第 3 天 P 日常先保存，分别给出待分析、分析失败、已采用待核实、充分未达成、充分达成、沉默到时未达成。核对第 4 天输入。 | 未采用时 P 保持一场覆盖，原记录可恢复且暂缓 P。已采用待核实时 P/S 覆盖为 2/1，合格日常均为零，排 S 日常。充分达成或未达成时排 P 首次迁移。沉默到时未达成但无充分回答时排 S 日常。P 的原基线均保持。 |
| TR72 · OPEN-069 / TR24、TR36 | 分别提交错记录、错目标、错说话方、跨场引用、空充分性依据、无原声、缺转写及待核实却标充分的最终草稿。另试重复交付、重复重试、事务二回滚、原答跨日采用和原专题关闭后采用。 | 局部缺证按本场证据给出合法结果。矛盾草稿拒绝采用，保留原提交。重复采用不增加场数。迟到采用沿原日期、目标与专题生效，不覆盖原基线、已发布计划或固定报告。 |
| TR73 · OPEN-039、069 / PL32 | P 第 1 天建立基线，第 2 天完成合格日常，第 4 天迁移已保存。分支一在第 4 天采用可判结果，第 5 天日常分别充分或待核实。分支二至第 6 天首次读取前才采用，第 5 天仍待分析。另设原迁移目标待核实。 | 分支一第 6 天仅有充分可判日常时再次迁移。分支二第 5 天暂缓 P，第 6 天锚点仍取第 4 天。尚无新合格日常，先排 P 日常，采用充分结果后第 7 天可再次迁移。原迁移待核实时沿原键续评。 |
| TR74 · OPEN-069 / TR11、TR16、TR29 | 迁移在指定基线、无基线及对照不足时分别评本场。另取 1.11 历史同项两份已采用实录、1.12 空场后重开、一天专题直接总结。核对本场及对照引用。 | 只用指定基线作前项，目标结果与逐条证据独立核实。历史两份已采用有效场各计一次，空场重开只计有效场。普通迁移按原键至多满足一次，总结仅增加一次覆盖，未采用或仅准备不增场。 |

<a id="roster-cases-112"></a>

#### TR75～79 完整名单与逐条交付

| 编号及依据 | 操作或给定证据 | 训练侧交付及规划联验预期 |
| --- | --- | --- |
| TR75 · REQ-111 / J04、PL21 | 第 7 天 P 迁移按 C、D、B 冻结。C、D 承担原第 7 天到期需求，B 第 13 天到期。分别走首次有效场 71、71 首次技术中断空场后 73 重开。另测总结的完整名单及目标待核实时 D 的独立抵扣。 | 每个有效场依序交付 C、D、B 三行。C 恰当替代，D 独立流畅，B 合理变体且独立自然正确。仅 D 抵扣一次至第 10 天。C 保留第 7 天待办，B 留证且第 13 天不变。重开只取 73 的证据，原单位不再消费。 |
| TR76 · ACC-0030、REQ-125 | 分别传入空名单、仅观察、到期与观察混合的 0～3 条。另试相关性失败、未完成首次强化的入选项、旧专题语块、名单外语块及日常用出同文。查准备卡、角色输入和待分析页。 | 规划只授权符合来源的原名单。空名单仍评目标并交 `observations=[]`。未强化项可积累自然证据，无到期需求不抵扣。名单外或日常无迁移观察行。准备卡、角色输入和待分析页不暴露预选名单或参考答案。角色实际说出的表达按实播事实核实。 |
| TR77 · R06-001 / TR51～53 | 同一句两处目标分别给词级或整句时间，控制先行实播、两次之间示范、边界相接、误差重叠及未播尾部。另测重复提议、仅独立错误、明确想不起和先用错后独立用对。 | 按原话位置核实每次尝试。正确次数、独立场次、自然证据和正式复习分开。错误或明确想不起时正确次数为零，资格齐备仍可结算。先错后独立用对保留两处，按困难使用结算一次。 |
| TR78 · TR64、PL56 | 准备、接通或交付时分别注入错序、增删、重复、同 ID 不同快照、错误原记录及跨场引用。另测结构正确但接通时资格失效、采用时原需求已失效、原需求已结算和迟到重试。 | 结构或关联不符时拒绝相应操作，采用失败整体回滚。资格失效仍按完整名单保存真实证据，不重复抵扣、不提前改期。原需求仍有效时按实际训练日处理。 |
| TR79 · J06、TR54、PL54～55 | 第 7 天 B 一次自然使用，第 13 天单条后到期日为第 27 天。第 14 天总结 B 四次独立自然用出，另测同日、同情境、提示后复用和仅单场多次使用。对照 P06、个人历史、固定报告及回听。 | 两场日期及具体情境均不同时 B 累计 5 次、2 场、5 处自然证据、迁移抵扣 0 次。已熟练的 B 采用后升自然运用，日期仍为第 27 天。重复回听、原结果重取不增计数。单场重复或缺少第二场自然证据不触发该晋级。 |

<a id="drill-cases-112"></a>

#### TR80～84 强化额度与执行顺序

| 编号及依据 | 操作或给定证据 | 训练侧必须可查事实与交接结果 |
| --- | --- | --- |
| TR80 · REQ-104/105、UC-07/08/19 | 以同一语块分别安排单条、普通迁移、总结。另设迁移和总结仅观察的未到期条目。由首页、提醒和笔记本尝试开始、准备、重开及提交强化。另用已知组号和题号直接查询，尝试朗读已开放参考。控制考察为可开始、已准备、执行中、待收束、可重开、待分析、失败、已采用及已失效。 | 仍可执行、待收束或待采用时暂缓同条强化，组、题及参考朗读入口返回 409，隐藏题面和参考。原答状态与原声仍可查。已采用或不可执行且无待采用原答后复查原资格。受保护时无新增答卷、作业、参考开放或单位。其他合法语块可独立执行。 |
| TR81 · REQ-105/110、OPEN-046、PL60 | 首次强化分别给定无组、已准备未交、前日未练、已交一份但未核实有答、已有一或两道有答未达标、待分析、失败、已达标。比较余量 2、4、6 分钟。 | 无答卷至少 4 分钟才分配两次。已有答卷且已采用未达标者只续一次。累计 1 / 0 / 0 时理想达标还需两次，今日有 6 分钟余量仍只分配一次。待采用及已达标不分配。 |
| TR82 · T06、TR09/26/27/55/56/62 | 已准备首题未交，跨日换端用新任务续原组。另测首答采用后当日还有一次、真重答、旧提交键重放、变更录音、事务一回滚及分析失败。 | 准备、试听、重录及回滚不消费，首次强化仍为待强化。首次有效收下才转强化中，实际归属取提交时的专题状态。原组和题保持，首次提交开放本题参考。真重答用新键并消费一次，原键同内容回读，不同内容拒绝。待采用期间只恢复原答，耗尽后拒绝新交。 |
| TR83 · T07、TR10/11/14/15 | 对单条及迁移分别给正式错误、明确想不起、困难使用、替代、待核实和未正式结算的错误。另测首次强化答错及仅观察项错误。 | 只有正式错误或明确想不起创建或延续再强需求。训练以原结果的证据为依据，后续新日项分配一次。同一周期不重复建组。 |
| TR84 · T07、REQ-110/123 | 同一语块第 8 天获分配单条及重新强化，先单条再强化。单条分别流畅或再次用错。再强分别用已开放参考的原题重答或换新题首答。另测原专题已关闭、原考察分析失败及迟到采用。 | 已交题参考后用对不达标，换新题参考前用对达标。保留单条更新的第 11 天或第 9 天日期，不另计正式复习。已有再强组沿用。未采用时只恢复原答，其他合法任务可继续。 |

#### TR04 与 TR25 中断及重开复验

各分支从相同前置事实独立运行，核对原记录、规划尝试和本次评价。

| 操作 | 预期 |
| --- | --- |
| TR04 逐一改变结束原因和目标证据 | 分别给出 `achieved`、`unachieved` 或 `unverified` 所需的真实证据。有效实录已保存时都拒绝新场。C 缺证、无机会或恰当替代时保留原到期日。 |
| TR25 原场收下后暂停分析或注入失败，再恢复并重复采用 | 等待时拒绝新场，失败沿同一 `recordId` 重试。采用成功后 D 只抵扣一次，B 原日期不变，C 仍待复习。 |
| 71 中断且有有效实录，或 71 空场后 73 重开保存 300 秒 | 分别核对唯一有效场的完整名单、独立原声及本场评价。有效场的 D 独立流畅且符合资格时只抵扣一次，C 缺证仍待复习。原预留 10 分钟，消费 1 单位，新增 1 场、300 秒。 |
| 71 中断且有效，只有目标缺证 | 以 71 的逐条证据核对语块，保留原迁移需求，拒绝另开仅评目标的新场。 |
| 首次中断收束为空场，或重开后再次空场 | 首次空场无作业，可按资格重开。第二次接通用完机会。两个空场均无投入、正式复习或评价。原任务累计消费 1 单位。 |
| 修改目标、基线、方法版本、原名单或仅保留 C | 拒绝不符的准备或接通。另在准备后关闭专题或切换业务日，拒绝旧卡接通。无新增有效实录、作业、单位或抵扣。 |
| 第 7 天 71 有效但 C 缺证，第 8 天尝试旧 t7，再按新日计划执行 | 旧 t7 仅供回查及原答分析恢复。已采用的可判目标结果满足本次迁移需求。C 原第 7 天到期需求保留。若第 8 天新任务 t8 承接 C，按新授权独立记录，沿原需求最多结算一次，若同样独立流畅，下次为第 15 天。未分配时继续待办。读取时 71 仍待分析的合法草案按第 4 阶段发布时序处理。 |

跨上下文的排期、次日日期、报告和今日待办均作为规划的待联调预期。训练模块的单元、契约、受控模型回放、数据库事务及真机录放音各自验证。真实通话按 [整场联调矩阵](../design.md#ai-runs) 执行，实验 F 仍未验证。

### 实施与联调顺序

1. 实现 Method SPI、五种内置显式登记、各自的 Spec/Result 类型及共享执行器接口，覆盖方法级校验与版本匹配，准备记录和跨模块契约测试。
2. 按通用数据表规范新增训练表与索引、私有卷读写和分析作业，分别验证两次事务边界。
3. 完成按已授权日任务的口答采集与离线可控结果，接入语音、文字及真实证据核验；先授权核对供应商。
4. 接通实时 WSS，逐段核对实际播放、打断与原声。先按 TR46～50、TR57～59、TR66～69 和 CAP07～10 注入取消、容量等待及断线回滚。联查 TR67 与 U29，按原号核对退出后的恢复、两类空场原因及本人可见说明。再用获准渠道及实际设备按 J02、T03、T04、T08 联调。
5. 拼接规划冻结日任务、跨日组续练、实际归属、学习状态生效及固定报告引用。先按 TR04/25、TR66～69 与规划 PL07、PL19、PL48、PL50 联验有效实录、空场重开、原到期需求及单位，按 TR70～74 与规划 PL02、PL21、PL32 核对目标证据、覆盖和迁移触发，按 TR75～79 与规划 PL14～19、PL52～56 核对原名单、逐次证据及抵扣，按 TR09/27/55/56、TR80～84 与规划 PL10/38/57～60 核对考察顺序、额度、原组与参考状态，按 TR60～62 核对跨日口答恢复，按 TR63～65 核对逐场迁移证据、原记录重试及唯一采用。按 TR31～TR37 的暂停点验证锁外准备和最终提交、实际接通/收束与关闭先后、原答迟到采用及持久化约束。拒绝使用受控模型返回或原型数据代替真实验收。

本轮完成设计与场景推演。后续仍需实际账号、NAS、获准模型与真机，特别是听悟数据许可、托管模型语义准确性、播放位置和语音对齐精度、结束和音频恢复的持久化行为。
