# 英语口语教练 MVP 技术规格入口

本次交付面向受邀学习者，在手机和电脑上依据个人目标和每日正式计划开展真实口语训练。技术面试四目标、14 天作为可选模板及验收样本。

**1.13 · 可实施。** [需求基线](design.md#review-decisions-113) · [原场收束](design.md#capture-decision-113) · [默认策略验收](design.md#acceptance-strategy-113) · [第 1 阶段进度与指纹](progress.md#revision-113-stage1) · [影响分析](progress.md#revision-113-impact) · [需求复验](verification.md#revision113-requirements) · [第 2 阶段业务进度与指纹](progress.md#revision-113-business) · [业务复验](verification.md#revision113-business-checks) · [第 3 阶段领域进度与指纹](progress.md#revision-113-domain) · [领域复验](verification.md#revision113-domain-checks) · [第 4 阶段架构进度与指纹](progress.md#revision-113-architecture) · [架构复验](verification.md#revision113-architecture-checks) · [步骤 5.1 用户进度与指纹](progress.md#revision-113-user) · [用户复验](verification.md#revision113-user-checks) · [步骤 5.2 训练收束复查与指纹](progress.md#revision-113-training-capture) · [训练复验](verification.md#revision113-training-capture-checks) · [步骤 5.3 第 1 轮规划复查与指纹](progress.md#revision-113-planning-capture) · [规划复验](verification.md#revision113-planning-capture-checks) · [步骤 5.3 第 2 轮默认策略复查与指纹](progress.md#revision-113-planning-strategy) · [默认策略复验](verification.md#revision113-planning-strategy-checks) · [第 5 阶段整体复查与指纹](progress.md#revision-113-stage5) · [三方联合复验](verification.md#revision113-stage5-checks) · [独立评审](reviews/1.12-01.md) · [1.12 快照](review-1.12-original.zip)。第 5 阶段已确认。[第 6 阶段进度与指纹](progress.md#revision-113-stage6) · [整体验证](verification.md#revision113-stage6-overall) · [V01～V12](verification.md#revision113-stage6-v) · [场景与脚本](verification.md#revision113-stage6-runs) · [独立实施复读](verification.md#revision113-stage6-readback)。第 6 阶段已确认。[重新送审记录](progress.md#revision-113-resubmission) · [送审凭据](verification.md#自动化结构校验)。 [人工评审记录](verification.md#技术评审记录) · [实施交付与跟进](progress.md#delivery-113)。

**1.12 · 历史送审记录。** [送审快照](review-1.12-original.zip) · [重新送审记录](progress.md#revision-112-resubmission) · [送审凭据](verification.md#自动化结构校验) · [第 6 阶段整体验证与指纹](progress.md#revision-112-stage6-recheck) · [VT-011/012 联合复验](verification.md#revision112-stage6-overall) · [原评审与后续问题](verification.md#revision112-stage6-findings) · [V01～V12](verification.md#revision112-stage6-v) · [现场条件](verification.md#风险与遗留问题) · [第 5 阶段整体确认及指纹](progress.md#revision-112-stage5-recheck) · [三方联合验收](verification.md#revision112-stage5-recheck) · [用户换端核权](contexts/user.md#migration-session-boundary) · [规划历史查询](contexts/planning.md#history-answer-recovery) · [步骤 5.3 PL65 统计确认及指纹](progress.md#revision-112-planning-pl65) · [PL65 重开样本](contexts/planning.md#pl65-transfer-recovery) · [PL48 报告截止](contexts/planning.md#pl48-two-scenes) · [PL65 复验](verification.md#revision112-planning-pl65-checks) · [步骤 5.2 空场查询确认及指纹](progress.md#revision-112-training-history) · [训练历史与原任务回查](contexts/training.md#transfer-record-recovery) · [TR65 复验](verification.md#revision112-training-history-checks) · [第 6 阶段第 5 轮确认与指纹](progress.md#revision-112-stage6-recovery) · [VT-012 迁移原场恢复](design.md#vt-012-transfer-recovery) · [原场收束](design.md#vt-012-dialogue-recovery) · [接通核对](design.md#vt-012-connect-check) · [第 5 轮复验](verification.md#revision112-stage6-recovery-checks) · [详设差异记录](verification.md#revision112-stage6-recovery-differences) · [第 6 阶段第 4 轮确认与指纹](progress.md#revision-112-stage6-report) · [VT-010 默认报告](design.md#vt-010-pl21) · [逐次证据](design.md#vt-010-occurrence-report) · [VT-011 原场统计](design.md#vt-011-pl48) · [空场重开与截止](design.md#vt-011-pl48-two-scenes) · [第 4 轮复验](verification.md#revision112-stage6-report-checks) · [第 6 阶段第 3 轮确认与指纹](progress.md#revision-112-stage6-drill) · [VT-007 四日提交](design.md#vt-007-drill-path) · [强化分配](design.md#vt-007-allocation-112) · [同条考察先后](design.md#vt-007-order-112) · [重新强化](design.md#vt-007-remedial-112) · [第 3 轮复验](verification.md#revision112-stage6-drill-checks) · [第 6 阶段第 2 轮确认与指纹](progress.md#revision-112-stage6-transfer) · [VT-005 实录判定](design.md#vt-005-capture-112) · [结束与接话截止](design.md#vt-005-transfer-end) · [VT-009 空场重开](design.md#vt-009-transfer-supplement) · [目标与逐条抵扣](design.md#vt-009-migration-need) · [第 2 轮复验](verification.md#revision112-stage6-transfer-checks) · [第 6 阶段第 1 轮确认与指纹](progress.md#revision-112-stage6-plan) · [VT-003 默认 PL21](design.md#vt-003-pl21) · [跨日采用](design.md#vt-003-cross-day) · [VT-004 换端](design.md#vt-004-pl21) · [按日回查](design.md#vt-004-history-112) · [第 1 轮复验](verification.md#revision112-stage6-plan-checks) · [第 5 阶段确认与指纹](progress.md#revision-112-stage5) · [三上下文联合复验及默认 PL21](verification.md#revision112-stage5-checks) · [步骤 5.3 第 4 轮确认](progress.md#revision-112-planning-allocation) · [预算分配](contexts/planning.md#allocation-planning-112) · [迁移名单](contexts/planning.md#transfer-selection) · [P09 历史计划](contexts/planning.md#plan-history-112) · [PL69～72](contexts/planning.md#allocation-checks-112) · [PL73～75](contexts/planning.md#history-plan-checks-112) · [预算、名单和历史计划复验](verification.md#revision112-planning-allocation-checks) · [步骤 5.3 第 3 轮确认](progress.md#revision-112-planning-goals) · [目标进展](contexts/planning.md#goal-progress-112) · [目标顺序](contexts/planning.md#goal-ranking-112) · [PL02、PL21、PL32](contexts/planning.md#goal-scenarios-112) · [规划侧 OPEN-069 复验](verification.md#revision112-planning-goal-checks) · [步骤 5.3 第 2 轮确认](progress.md#revision-112-planning-capture) · [原项与重开资格](contexts/planning.md#dialogue-eligibility-112) · [迁移逐条抵扣](contexts/planning.md#transfer-completion) · [PL07、PL19、PL50](contexts/planning.md#pl07-19-50) · [规划侧 OPEN-067 复验](verification.md#revision112-planning-capture-checks) · [步骤 5.3 第 1 轮确认](progress.md#revision-112-planning-drill) · [规划强化额度](contexts/planning.md#drill-allocation-planning-112) · [同条执行资格](contexts/planning.md#drill-order-planning-112) · [规划与训练联验](contexts/planning.md#drill-checks-planning-112) · [规划复验](verification.md#revision112-planning-drill-checks) · [步骤 5.2 第 4 轮确认](progress.md#revision-112-training-drill) · [同条考察顺序](contexts/training.md#drill-order-112) · [强化额度](contexts/training.md#drill-allocation-112) · [重新强化](contexts/training.md#remedial-drill-112) · [训练入口](contexts/training.md#drill-entry-112) · [复验样例](contexts/training.md#drill-cases-112) · [训练复验](verification.md#revision112-training-drill-checks) · [步骤 5.2 第 3 轮确认与指纹](progress.md#revision-112-training-roster) · [冻结名单](contexts/training.md#roster-training-112) · [逐次引用](contexts/training.md#occurrence-evidence) · [逐条交付](contexts/training.md#transfer-handoff-112) · [抵扣样例](contexts/training.md#roster-cases-112) · [本轮复验](verification.md#revision112-training-roster-checks) · [步骤 5.2 第 2 轮确认与指纹](progress.md#revision-112-training-goals) · [目标证据](contexts/training.md#goal-evidence-112) · [评价交接](contexts/training.md#goal-adoption-112) · [迁移触发样例](contexts/training.md#goal-cases-112) · [目标复验](verification.md#revision112-training-goal-checks) · [步骤 5.2 第 1 轮确认与指纹](progress.md#revision-112-training-capture) · [训练实录判据](contexts/training.md#valid-capture-112) · [原项重开](contexts/training.md#reopen-empty-112) · [原场恢复](contexts/training.md#dialogue-seal-retry) · [训练复验](verification.md#revision112-training-capture-checks) · [步骤 5.1 确认与指纹](progress.md#revision-112-user) · [用户详设](contexts/user.md) · [P09 历史计划](contexts/user.md#plan-history-session-112) · [首页首次发布](contexts/user.md#today-session-boundary) · [空场重开](contexts/user.md#reopen-session-boundary-112) · [原场恢复](contexts/user.md#dialogue-session-boundary) · [用户复验](verification.md#revision112-user-checks) · [第 4 阶段确认](progress.md#revision-112-architecture) · [计划发布](design.md#plan-publication) · [接通与单位](design.md#dialogue-connect-units-112) · [原场恢复](design.md#dialogue-recovery) · [采用](design.md#adoption) · [报告截止](design.md#topic-close-transaction) · [事务复验](verification.md#revision112-architecture-checks) · [第 3 阶段确认](progress.md#revision-112-domain) · [事实归属](design.md#authority) · [结果生效](design.md#effects) · [历史查询职责](design.md#history-ownership-112) · [逐用例复验](verification.md#revision112-domain-checks) · [规划与编排评审稿](planning-simplification-proposal.md) · [第 1 阶段确认依据](design.md#planning-simplification-112) · [需求复核](verification.md#revision112-requirements) · [第 2 阶段整体确认](progress.md#revision-112-business) · [默认 PL21](design.md#default-pl21-112) · [逐日对账与联合复验](verification.md#revision112-business-checks) · [历史计划](design.md#personal-plan-history-112) · [第 4 轮确认](progress.md#revision-112-drill) · [独立任务顺序](design.md#task-order-112) · [强化与续组](design.md#drill-allowance-112) · [第 4 轮复验](verification.md#revision112-drill-checks) · [第 3 轮确认](progress.md#revision-112-budget) · [预算与迁移名单](design.md#budget-roster-112) · [逐条抵扣](design.md#transfer) · [预算复验](verification.md#revision112-budget-checks) · [第 2 轮确认](progress.md#revision-112-goals) · [目标覆盖与排序](design.md#goal-coverage-112) · [OPEN-069 复验](verification.md#revision112-goal-checks) · [第 1 轮确认](progress.md#revision-112-capture) · [有效实录与重开](design.md#valid-dialogue-112) · [跨日补缺](design.md#transfer-need-completion) · [报告统计](design.md#capture-report-112) · [OPEN-067 复验](verification.md#revision112-capture-checks) · [1.11 快照](review-1.11-original.zip)。下方为历史入口。

**1.11 历史记录。** [第 6 阶段复查结论与授权](progress.md#review-111-stage6-overall) · [OPEN-062～065 影响范围](progress.md#review-111-followup) · [步骤 5.1 确认](progress.md#review-111-open062-user) · [步骤 5.2 第 1 轮接通核对](contexts/training.md#dialogue-connect-recheck) · [步骤 5.2 第 2 轮迁移结束与补缺](contexts/training.md#transfer-end-and-supplement) · [步骤 5.2 第 3 轮原答恢复](contexts/training.md#notebook-answer-recovery) · [步骤 5.3 第 1 轮原尝试与启动核对](contexts/planning.md#dialogue-attempt-recovery) · [步骤 5.3 第 2 轮 PL48 报告统计](contexts/planning.md#pl48-report-cutoff) · [步骤 5.3 第 3 轮语块详情与历史恢复](contexts/planning.md#chunk-answer-recovery) · [步骤 5.3 第 4 轮迁移补缺](contexts/planning.md#pl07-19-50) · [第 5 阶段整体复查](verification.md#review-111-stage5-followup-checks) · [第 6 阶段第 1 轮 OPEN-062](design.md#vt-012-connect-check) · [接通核对与联查](verification.md#review-111-stage6-open062-checks) · [第 6 阶段第 2 轮 OPEN-063](design.md#vt-011-pl48) · [报告统计复核](verification.md#review-111-stage6-open063-checks) · [第 6 阶段第 3 轮 OPEN-064](design.md#vt-012-answer-recovery) · [原答恢复复核](verification.md#review-111-stage6-open064-checks) · [第 6 阶段第 4 轮 OPEN-065](design.md#vt-009-transfer-supplement) · [迁移结束与补缺复核](verification.md#review-111-stage6-open065-checks) · [整体验证复查](verification.md#review-111-stage6-followup) · [OPEN-066 跨日迁移需求](verification.md#review-111-stage6-need) · [第 2 阶段业务规则](design.md#transfer-need-completion) · [业务复验](verification.md#review-111-open066-business-checks) · [第 3 阶段职责边界](design.md#migration-adoption-boundary) · [领域复验](verification.md#review-111-open066-domain-checks) · [第 4 阶段发布时序](design.md#migration-publication-order) · [第 4 阶段采用与重试](design.md#migration-adoption-transaction) · [架构复验](verification.md#review-111-open066-architecture-checks) · [步骤 5.1 跨日换端与重试](contexts/user.md#migration-session-boundary) · [身份及会话复验](verification.md#review-111-open066-user-checks) · [步骤 5.2 逐场交付](contexts/training.md#transfer-per-record) · [迁移原场恢复](contexts/training.md#transfer-record-recovery) · [训练复验](verification.md#review-111-open066-training-checks) · [步骤 5.3 第 1 轮迁移进展](contexts/planning.md#migration-need-progress) · [规划复验](verification.md#review-111-open066-planning-checks) · [步骤 5.3 第 2 轮 P09 原场恢复](contexts/planning.md#history-transfer-recovery) · [PL65](contexts/planning.md#pl65-transfer-recovery) · [历史恢复复验](verification.md#review-111-open066-history-checks) · [步骤 5.3 第 3 轮日计划入口](contexts/planning.md#today-entry-flow) · [跨日采用顺序](contexts/planning.md#plan-read-order) · [PL66](contexts/planning.md#pl66-today-publication) · [发布复验](verification.md#review-111-open066-today-checks) · [步骤 5.3 第 4 轮报告取证](contexts/planning.md#report-transfer-selection) · [PL48 双场对照](contexts/planning.md#pl48-two-scenes) · [报告复验](verification.md#review-111-open066-report-checks) · [第 5 阶段整体复查](verification.md#review-111-open066-stage5-checks) · [第 6 阶段第 1 轮 VT-003](design.md#vt-003-today) · [跨日采用与发布](design.md#vt-003-cross-day) · [日计划复验](verification.md#review-111-stage6-open066-today-checks) · [第 6 阶段第 2 轮 VT-005](design.md#vt-005-transfer-end) · [VT-009 补缺与抵扣](design.md#vt-009-transfer-supplement) · [首次满足及跨日分配](design.md#vt-009-migration-need) · [迁移复验](verification.md#review-111-stage6-open066-transfer-checks) · [第 6 阶段第 3 轮 VT-011](design.md#vt-011-pl48-two-scenes) · [双场报告复验](verification.md#review-111-stage6-open066-report-checks) · [第 6 阶段第 4 轮 VT-012](design.md#vt-012-transfer-recovery) · [原场恢复复验](verification.md#review-111-stage6-open066-recovery-checks) · [第 6 阶段整体验证](verification.md#review-111-stage6-closure) · [本轮 V01～V12](verification.md#review-111-stage6-all-v) · [进度与指纹](progress.md#review-111-stage6-final-check)。

**1.11 评审修改中。** [1.10 第 1 轮独立评审](reviews/1.10-01.md) · [五项影响分析](progress.md#review-111-impact) · [R08-001 通话收束恢复](design.md#dialogue-recovery) · [首轮复核](verification.md#review-111-r08-checks) · [R07-001 实时接话](design.md#realtime-turn-capacity) · [第 2 轮复核](verification.md#review-111-r07-checks)。

**步骤 5.2 第 1 轮。** [训练对话契约修订](progress.md#review-111-training-dialogue) · [自动收束](contexts/training.md#dialogue-seal-retry) · [记录查询](contexts/training.md#dialogue-phase) · [打断与接话](contexts/training.md#turn-admission) · [局部复核](verification.md#review-111-training-dialogue-checks)。

**步骤 5.2 第 2 轮。** [同句逐次引用](contexts/training.md#occurrence-evidence) · [修订记录](progress.md#review-111-training-occurrence) · [局部复核](verification.md#review-111-training-occurrence-checks)。

**步骤 5.2 第 3 轮。** [首次强化跨日续练](contexts/training.md#drill-submission-paths) · [修订记录](progress.md#review-111-training-drill) · [局部复核](verification.md#review-111-training-drill-checks)。

**步骤 5.3 第 1 轮。** [原尝试与收束](contexts/planning.md#dialogue-attempt-recovery) · [首页和关闭提示](contexts/planning.md#unsealed-dialogue-entry) · [接话与补缺资格](contexts/planning.md#dialogue-capacity-effects) · [修订记录](progress.md#review-111-planning-dialogue) · [局部复核](verification.md#review-111-planning-dialogue-checks)。

**步骤 5.3 第 2 轮。** [逐次采用](contexts/planning.md#occurrence-adoption) · [自然运用晋级](contexts/planning.md#mastery-rule) · [报告原话定位](contexts/planning.md#report-occurrences) · [修订记录](progress.md#review-111-planning-occurrence) · [局部复核](verification.md#review-111-planning-occurrence-checks)。

**步骤 5.3 第 3 轮。** [首次强化分配](contexts/planning.md#daily-budget) · [PL10 四日续练](contexts/planning.md#initial-drill-continuation) · [训练提交契约](contexts/training.md#drill-submission-paths) · [修订记录](progress.md#review-111-planning-drill) · [局部复核](verification.md#review-111-planning-drill-checks)。

**步骤 5.3 第 4 轮。** [PL21 默认及受控分配](contexts/planning.md#pl21-allocation) · [首页与任务状态](contexts/planning.md#ct-planning-004) · [修订记录](progress.md#review-111-planning-allocation) · [局部复核](verification.md#review-111-planning-allocation-checks)。

**第 5 阶段整体设计已确认。** [实施约定与契约索引](design.md#契约索引) · [总结接通条件](contexts/planning.md#summary-connect-after-seal) · [阶段记录](progress.md#review-111-stage5) · [跨上下文复核](verification.md#review-111-stage5-checks) · [PL61 跨日原场与正常结题](verification.md#review-111-summary-connect)。

**第 6 阶段第 1 轮已确认。** [R08-001 原场收束](design.md#vt-012-dialogue-recovery) · [关闭与跨日总结](design.md#vt-011-unsealed-dialogue) · [R07-001 打断与接话](design.md#vt-005-turn-recovery) · [CAP07～10](design.md#vt-013-turn-capacity) · [发布与回退](design.md#试点发布与回滚) · [系统复核](verification.md#review-111-stage6-dialogue-checks) · [演算脚本](stage6-dialogue-simulation.py) · [进度与指纹](progress.md#review-111-stage6-dialogue)。

**第 6 阶段第 2 轮已确认。** [R06-001 同句证据与晋级](design.md#vt-009-occurrences) · [逐次引用与报告](design.md#vt-010-occurrence-report) · [系统复核](verification.md#review-111-stage6-occurrence-checks) · [同句演算脚本](stage6-occurrence-simulation.py) · [进度与指纹](progress.md#review-111-stage6-occurrence)。

**第 6 阶段第 3 轮已确认。** [R12-001 四日五次](design.md#vt-007-drill-path) · [分配与拒绝](design.md#vt-007-drill-branches) · [系统复核](verification.md#review-111-stage6-drill-checks) · [强化演算](stage6-drill-simulation.py) · [进度与指纹](progress.md#review-111-stage6-drill)。

**第 6 阶段第 4 轮已确认。** [R01-001 两条分配路径](design.md#vt-003-pl21) · [首页与跨日恢复](design.md#vt-004-pl21) · [报告对账](design.md#vt-010-pl21) · [系统复核](verification.md#review-111-stage6-allocation-checks) · [逐日演算](stage6-pl21-simulation.py) · [进度与指纹](progress.md#review-111-stage6-allocation)。

**第 6 阶段整体复查。** [五项意见的处理结果](verification.md#review-111-stage6-overall) · [V01～V12](verification.md#review-111-stage6-v) · [联合复算](verification.md#review-111-stage6-integrated-runs) · [独立实施复读及待处理问题](verification.md#review-111-stage6-readback) · [进度与指纹](progress.md#review-111-stage6-overall)。

**历史送审。** [1.10 重新送审记录](progress.md#worker-stage6-resubmission) · [送审凭据](verification.md#自动化结构校验) · [原稿快照](review-1.10-original.zip) · [前次送审记录](progress.md#110--正式送审)。

- [技术设计主文档](design.md)按六个阶段统一分章。[1.10 统一重排说明](progress.md#reformat-110)记录组织方式及当时的确认状态。
- [设计进度与人工确认](progress.md)记录当前阶段、待决事项和确认依据。
- [验证报告](verification.md)记录对照依据、检查结果和评审记录。
- [Worker 与 AI Adapter 实施说明](worker-ai-adapter-implementation.md)汇总调度、停机、协议转换及外呼生命周期，供整体技术评审对照。

## 1.10 第 6 阶段 · Worker 调度后的整体验证复核（已确认）

本轮复核覆盖需求追溯、系统验收、调度回退及两项实施跟进。评审入口为[交付与验证](design.md#交付与验证)、[作业恢复验收](design.md#vt-012)、[独立实施复读](verification.md#worker-implementation-readback)及[本轮验证结论](verification.md#验证结论)。

## 1.10 第6阶段 · 整体验证复核及最小契约回补（已确认）

第1～4阶段保持原确认，第5阶段原增补稿已获人工确认。本轮独立复核 V01～V12、OPEN-047～050 后，经需求方授权同步补齐 OPEN-051～054 的实现契约精度，第 5、6 阶段本轮确认已按顺序登记，最终校验通过。

| 评审内容 | 入口 |
| --- | --- |
| 需求追溯与内容复核 | [202 行需求追溯](verification.md#需求追溯) · [V01～V12](verification.md#内容校验) |
| 原问题及独立实施的新反例回补 | [最新闭环复核](verification.md#stage6-recheck-findings) · [进度及确认依据](progress.md#stage6-110-recheck) |
| 首采样时间轴、共同口答时点及作业释放 | [实时音频](contexts/training.md#ct-training-006) · [执行契约](contexts/training.md#ct-training-002) |
| 规划事实消费及报告缺证、容量 | [任务授权](contexts/planning.md#ct-planning-001) · [报告与采用](contexts/planning.md#ct-planning-002) |
| 系统级14场景、发布回滚与实现测试 | [交付与验证](design.md#交付与验证) · [场景推演与复算](verification.md#场景推演) |

[人工确认与最终校验](progress.md#本轮人工确认与最终校验)记录阶段确认与校验结果。

## 1.10 步骤 5.3 第二轮 · OPEN-050 收藏幂等简化（已确认）

第4阶段 OPEN-049 以及步骤 5.2 OPEN-047/048 已获人工确认。第一轮已展示训练事实采用及共享容量协作复查，本轮按需求方确认进一步简化收藏确认，以本人精确表达判定实际新增或既有收藏。

| 评审内容 | 入口 |
| --- | --- |
| 精确表达去重、实际新增与重复响应 | [收藏场景](contexts/planning.md#sc-planning-004) · [收藏契约](contexts/planning.md#chunk-confirm-idempotency) · [语块数据表](contexts/planning.md#个人收藏与学习状态planning_chunk) |
| 接通时间、日期、实际归属与单位 | [任务授权](contexts/planning.md#task-authorization) · [消费衔接](contexts/planning.md#ct-planning-001) |
| 原收束、分析、专题结束及模型容量 | [训练事实采用](contexts/planning.md#adoption) · [结束与报告](contexts/planning.md#ct-planning-002) |
| 第二轮局部复验及停点 | [PL40～44 验证](verification.md#open050-planning-r2-checks) · [第二轮修订记录](progress.md#open050-stage53-r2) · [第一轮历史校验](verification.md#open050-planning-checks) |

第二轮局部设计及当时第5阶段增补设计已获确认。第 6 阶段发现的最小契约回补随后已获人工确认。

## 1.10 步骤 5.2 · OPEN-047/048 局部增量修订（已确认）

第4阶段 OPEN-049 局部修订已确认。本轮补足训练端可信接通、结束时间和两个上下文的最终共同提交规格。

| 评审内容 | 入口 |
| --- | --- |
| 实际接通与共同日期、调用事务 | [接通场景](contexts/training.md#sc-training-001) · [训练执行契约](contexts/training.md#ct-training-002) |
| 真实结束、实录证据缺口与恢复 | [时间和收束事实](contexts/training.md#dialogue-timing) · [收束场景](contexts/training.md#sc-training-002) · [训练记录存储](contexts/training.md#physical-model) |
| 复查范围及独立五组演算 | [本轮验证](verification.md#open047048-training-checks) · [修订记录](progress.md#open047048-stage52) |

步骤 5.2 局部修订已获人工确认。

## 1.10 第4阶段 · OPEN-049 局部修订（已确认）

第6阶段独立验证及问题清单经需求方确认，该轮回补第4阶段的[共享供应商容量](design.md#ai-capacity)，包含 PostgreSQL 固定槽位、租约、跨进程实时优先、异常回收及联调。见[局部复核](verification.md#open049-checks)与[修订记录](progress.md#open049-stage4)。训练与规划接口和系统级整体验证留待对应阶段。

## 1.10 第6阶段 · 交付与验证（独立结果已确认）

第1～5阶段及统一重排已通过人工确认。目前完成第6阶段的独立设计验证与问题清单，待第4、5阶段局部回补并重新评审。

- [14个系统级验收场景](design.md#系统级验收场景)及[试点发布与回滚](design.md#试点发布与回滚)
- [202行需求双向追溯](verification.md#需求追溯)及[V01～V12内容复核](verification.md#内容校验)
- [14日组合路径和独立复算](verification.md#stage6-journey)
- [独立实施模拟与问题清单](verification.md#stage6-findings)、[第6阶段进度](progress.md#stage6-110)

## 1.10 版修订 · 步骤 5.3 规划上下文及第 5 阶段评审（已确认）

第 1～4 阶段与步骤 5.1、5.2 已由需求方确认。规划上下文落实 Q1～Q20、DEC-012，以及本轮明确的迁移阈值/排序（OPEN-039）和首次真实提交的强化阶段生效点（OPEN-046）。

| 评审内容 | 入口 |
| --- | --- |
| 固定专题定义、目标身份、创建与关闭重建 | [专题配置](contexts/planning.md#topic-config) · [场景](contexts/planning.md#sc-planning-001) |
| 跨日训练需求、规则策略与固定日计划 | [候选与策略](contexts/planning.md#calendar) · [预算](contexts/planning.md#daily-budget) · [原子发布](contexts/planning.md#publication) |
| 今日资格、授权与训练采用 | [任务授权](contexts/planning.md#task-authorization) · [采用](contexts/planning.md#adoption) · [复习及档位](contexts/planning.md#review-rule) · [阶段/等级](contexts/planning.md#mastery-rule) |
| 迁移名单、正式复习及专题结束报告 | [迁移选择](contexts/planning.md#transfer-selection) · [正常/主动结束](contexts/planning.md#sc-planning-009) · [报告工作](contexts/planning.md#report-job) |
| 模型、物理表及七项契约 | [概念模型](contexts/planning.md#model) · [数据表](contexts/planning.md#tables) · [接口](contexts/planning.md#interfaces) · [验收样例](contexts/planning.md#samples) |
| 阶段验证与人工评审 | [本轮规划复核](verification.md#revision110-planning) · [步骤 5.3](progress.md#revision-110-stage53) · [三个上下文实施约定](design.md#data-table-standard) |

该轮步骤 5.3、第 5 阶段及统一重排已获人工确认，当前第6阶段完成独立核验与问题清单。

### 1.10 版修订 · 步骤 5.2 训练上下文（已确认）

前四阶段及步骤 5.1 已获确认。按 Q18～Q20 及 DEC-012 简化结果复查训练详设，以固定 Topic ID 和 Goal ID 识别历史目标与基线，保留 Method、Spec/Result Schema 及评估提示词版本和实际证据。明确一般准备、实际接通、原答两次提交、结束前事实查询及迟到分析的边界。

| 评审内容 | 入口 |
| --- | --- |
| 方法 SPI、固定目标与专属执行规格 | [方法登记](contexts/training.md#method-spi) · [执行规格](contexts/training.md#execution-spec) · [专属评价](contexts/training.md#method-results) |
| 对话准备、实际接通及收束 | [对话场景](contexts/training.md#sc-training-001) · [作答保存](contexts/training.md#sc-training-002) · [实时 WSS](contexts/training.md#ct-training-006) |
| 训练结果采用、专题结束、晚到评价 | [跨端恢复](contexts/training.md#sc-training-008) · [专题结束协作](contexts/training.md#topic-end-training) · [作业恢复](contexts/training.md#analysis-jobs) |
| 共享模型、物理字段及跨上下文契约 | [概念模型](contexts/training.md#model) · [物理数据](contexts/training.md#physical-model) · [执行与提交](contexts/training.md#ct-training-002) · [事实查询](contexts/training.md#ct-training-003) |
| 增量复核及进度 | [验收样例](contexts/training.md#checks) · [本轮验证](verification.md#revision110-training) · [步骤 5.2](progress.md#revision-110-stage52) |

步骤 5.2 已经需求方确认。

### 1.10 版修订 · 步骤 5.1 用户上下文（已确认）

第 1～4 阶段已获确认。本轮依据 Q18～Q20 及 DEC-012 第二轮确认，增量复查用户上下文的个人默认设置、专题创建和关闭重建的衔接、日计划预算与发布事务、受邀会话及后台原工作归属。沿用原用户表结构和六项契约。

| 评审内容 | 入口 |
| --- | --- |
| 用户职责、设置与固定专题定义 | [详细设计](contexts/user.md#scenarios) · [个人背景](contexts/user.md#sc-user-003) |
| 默认预算、关闭重建及正式日计划 | [预算场景](contexts/user.md#sc-user-006) · [预算契约](contexts/user.md#ct-user-006) |
| app 与 worker 身份、账号表及会话 | [数据模型](contexts/user.md#model) · [SessionStore](contexts/user.md#session-store) · [账户引用](contexts/user.md#ct-user-001) |
| 用户公共契约、提交边界及验收 | [接口与事件](contexts/user.md#interfaces) · [实施样例](contexts/user.md#samples) · [用户实施约定](design.md#user-implementation) |
| 增量复核及进度 | [验证报告](verification.md#revision110-user) · [步骤 5.1](progress.md#revision-110-stage51) |

步骤 5.1 增量修订已经需求方确认。

### 1.10 版修订 · 第 4 阶段第二轮 DEC-012 协调锁（已确认）

第 1～3 阶段已经确认。本轮沿用已确定的技术栈及 NAS 部署、AI 服务优先组合、Python 直调和 app/worker 分工，按 Side Chat 评审确认缩小 DEC-012 本人协调锁范围。首次规划读取、候选计算、一般材料准备及普通查询在锁外，关键事实在最终提交处协调。允许日计划依据有限滞后，最终核对活动专题身份/状态及必要硬约束，原真实提交与报告截止依据保持一致。

| 评审内容 | 入口 |
| --- | --- |
| 已确认的锁范围、条件更新和幂等约束 | [DEC-012](design.md#decisions) · [本人短事务协调](design.md#learner-transaction) · [Side Chat 决定](progress.md#revision-110-stage4-lock) |
| 主动关闭与正常结题、报告依据原子保存 | [专题结束事务](design.md#topic-close-transaction) · [两次提交](design.md#adoption) |
| 日计划允许的滞后、最终发布与实际执行资格 | [原子发布](design.md#plan-publication) · [普通请求](design.md#requests) |
| app/worker 装配、原分析及报告恢复 | [进程装配](design.md#composition) · [后台作业](design.md#work-recovery) · [数据库权属](design.md#data-ownership) |
| 固定报告材料与业务验证 | [AI 数据材料](design.md#ai-data) · [实施验证矩阵](design.md#ai-runs) · [本轮技术架构复核](verification.md#revision110-architecture) · [第二轮进度](progress.md#revision-110-stage4-lock) |

第 4 阶段第二轮已经需求方确认，三个限界上下文按 5.1～5.3 依次复查。

### 1.10 版 · 第 3 阶段领域与系统上下文（已确认）

第 1、2 阶段已获确认。本轮收敛固定专题定义与目标模型，补充主动关闭、固定报告依据及原答迟到采用的领域职责。

| 评审内容 | 入口 |
| --- | --- |
| 三个上下文及新增结束行为的权属 | [限界上下文](design.md#contexts) · [事实归属](design.md#authority) |
| 目标模型简化及结束报告 | [专题、固定目标与报告](design.md#topic-model) |
| 日任务、个人需求与训练规格 | [每日计划与实际执行](design.md#plan-model) · [训练方法与评价](design.md#training-model) |
| 专题主动关闭及原答迟到恢复的领域协作 | [关闭与原答恢复](design.md#topic-closure-coordination) · [结果生效](design.md#effects) |
| 跨专题归属、统一规则和依赖 | [跨专题归属](design.md#topic-scope) · [规划策略](design.md#planning-policy) · [上下文映射](design.md#context-map) |
| 领域反例、逐用例及复查 | [1.10 第 3 阶段复核](verification.md#revision110-domain) · [本轮进度](progress.md#revision-110-stage3) |

本阶段领域模型已确认，供后续技术架构及详设增量核对。

### 1.10 版 · 第 2 阶段业务架构与行为（已确认）

第 1 阶段需求基线已获确认。当前评审专题定义固定、主动关闭以及报告和已发布计划的业务行为。

| 评审内容 | 入口 |
| --- | --- |
| 主动关闭的独立用例、需求映射 | [UC-20 与用例清单](design.md#use-cases) |
| 创建确认与原日计划执行资格 | [专题创建](design.md#today) · [计划生成](design.md#daily-planning) · [固定额度执行](design.md#daily-execution) |
| 待开始关闭、进行中关闭、正常结题及重建 | [专题状态](design.md#summary) · [主动关闭流程](design.md#topic-closure) |
| 固定阶段报告、迟到评价及个人语块实际归属 | [报告规则](design.md#summary) · [作答恢复](design.md#recovery) |
| C01～C06、原验收路径及业务复查 | [本轮复验](verification.md#revision110-business) · [阶段进度](progress.md#revision-110-stage2) |

本阶段业务架构已确认，记录及原图用于后续领域、架构及详设对照。

### 1.10 版 · 第 1 阶段需求基线（已确认）

依据需求方最新确认 Q18～Q20，创建确认后的专题定义固定，学习者可主动关闭后重新创建专题。进行中的专题关闭时生成阶段报告，新专题保留本人同日唯一正式计划的规则。

| 评审内容 | 入口 |
| --- | --- |
| 业务确认及旧规则适用关系 | [Q18～Q20](topic-lifecycle-decisions-1.10.md) |
| 需求范围、正常结题和主动关闭 | [需求基线](design.md#requirements) · [结束处理](design.md#completion) · [REQ-126](design.md#criteria) |
| C01～C06 新增验收输入、影响范围 | [需求复查](verification.md#revision110-requirements) · [逐阶段影响](progress.md#revision-110-stage1) |

本阶段需求基线已确认，新旧依据和复核记录供后续对照。

## 1.9 及之前阶段评审入口（历史）

### 1.9 版 · 步骤 5.2 训练上下文详细设计展示稿

第 1～4 阶段与步骤 5.1 均已确认。本轮按通用专题、评价版本和冻结日计划更新训练的方法、执行、记录、评价、作业及契约。

| 评审问题 | 入口 |
| --- | --- |
| 任意目标、评价版本、动态角色如何成为 Method SPI 的输入和结果？ | [方法及登记](contexts/training.md#method-spi) · [执行规格](contexts/training.md#execution-spec) · [实际角色](contexts/training.md#dialogue-roles) |
| 当日计划内任务、迁移名单、补缺与跨日强化如何执行？ | [中断与补缺](contexts/training.md#sc-training-002) · [迁移](contexts/training.md#sc-training-004) · [强化组](contexts/training.md#sc-training-006) · [单条复习](contexts/training.md#sc-training-007) |
| 日任务、实际训练日期及专题归属如何落库和查询？ | [实体模型](contexts/training.md#model) · [训练记录](contexts/training.md#training_record) · [事实契约](contexts/training.md#ct-training-003) |
| app 与 worker 如何保存、分析和采用原答？ | [采用与恢复](contexts/training.md#sc-training-008) · [分析作业](contexts/training.md#analysis-jobs) · [执行契约](contexts/training.md#ct-training-002) |
| 五种评价的公开类型、证据及实施验收 | [专属结果](contexts/training.md#method-results) · [训练样例](contexts/training.md#实施验收样例) · [局部复核](verification.md#revision19-training) · [本轮进度](progress.md#revision-19-stage52) |

下一步待训练详设确认后进入步骤 5.3 规划上下文详细设计修订。

### 步骤 5.1 用户上下文详细设计（已确认）

第 1～4 阶段均已确认，第 4 阶段补入 app/worker 的容器与进程取舍、共享数据库访问边界。本轮用户上下文沿已确认的身份、会话、语速及统一数据规范更新个人默认每日预算和规划接口。

| 评审问题 | 入口 |
| --- | --- |
| app/worker 如何通过用户公开职责取得身份和设置？ | [用户职责](contexts/user.md#scenarios) · [身份和可信作业](contexts/user.md#ct-user-001) |
| 个人默认 20 分钟如何编辑、如何预填模板/自定义专题？ | [预算场景](contexts/user.md#sc-user-006) |
| 账号字段、默认预算和 SessionStore 如何持久化及隔离？ | [用户数据模型](contexts/user.md#model) · [进程内会话](contexts/user.md#session-store) |
| 预算配置如何存取、校验和冻结到当日日计划？ | [个人设置 HTTP](contexts/user.md#ct-user-005) · [默认预算与锁定核验](contexts/user.md#ct-user-006) |
| 原有背景、语速及固定试听如何衔接？ | [默认背景](contexts/user.md#sc-user-003) · [示例与试听](contexts/user.md#sc-user-004) |
| 本轮复查、契约映射及联合验收入口 | [进度记录](progress.md#revision-19-stage51) · [局部复核](verification.md#revision19-user) · [用户实施样例](contexts/user.md#samples) |

### 第 4 阶段 · 1.9 技术架构与选型（已确认）

[技术架构](design.md#architecture)已确认，按需求方评审意见补入[进程与容器取舍](design.md#runtime)及[共享数据库访问边界](design.md#data-ownership)，保持同一镜像 app/worker 分进程运行。具体 [启动装配](design.md#composition)、[计划发布](design.md#plan-publication)、[Worker 分析及采用事务](design.md#runtime-flow)继续作为详细设计的依据。[确认与复查](progress.md#revision-19-stage51)。

### 第 3 阶段 · 1.9 领域与系统上下文（已确认）

[本阶段模型](design.md#domain-model)、[跨上下文依赖](design.md#context-map)和[规则驱动规划](design.md#planning-policy)已确认，并在[系统上下文图](design.md#system-context)下补入获需求方同意的 Worker 和 Adapter 技术层次说明。确认与复核见[进度](progress.md#revision-19-stage4)。

### 第 2 阶段 · 1.9 业务架构与行为（已确认）

[本阶段设计](design.md#business)、[规则驱动的每日计划](design.md#daily-planning)及[固定任务额度和跨日接续](design.md#daily-execution)已获需求方确认。[用例及场景复核](verification.md#revision19-business)记录本轮业务行为依据，[第 2 阶段进度](progress.md#revision-19-stage2)保留单日专题及前日待分析裁决。

### 第 1 阶段 · 1.9 需求基线（已确认）

[需求基线](design.md#requirements)及[验收复核](verification.md#revision19-requirements)已获需求方确认。权威新增来源为 [Q1～Q17 及四项补充决定](planning-revision-decisions-1.9.md)，[逐项影响分析](progress.md#revision-19-stage1)可定位原 1.8 设计与后续阶段的变化。[原主文档](design-1.8-original.md)用于历史对照。

## 1.8 及之前的历史阶段入口

以下为 1.8 及此前的设计内容、局部复核与当时的确认记录。当前版本需按阶段顺序重新复查受影响内容。

### 第 5 阶段 · 5.3 规划上下文（1.8 历史稿待复查）

[规划上下文详细设计](contexts/planning.md)已展开，用户和训练的设计确认见[步骤 5.2 重排确认](progress.md#step53)。本轮重点为执行方法的选择、任务与预算管理、学习状态采用及报告。

| 评审问题 | 入口 |
| --- | --- |
| 如何安排基线、迁移、日常、强化和复习？ | [日程](contexts/planning.md#calendar) · [预算](contexts/planning.md#daily-budget) · [任务授权](contexts/planning.md#task-authorization) |
| 如何根据训练事实完成正式复习及晋级？ | [学习状态与采用](contexts/planning.md#adoption) · [间隔](contexts/planning.md#review-rule) · [等级](contexts/planning.md#mastery-rule) |
| LLM 的相关性判断如何用于迁移？ | [迁移名单](contexts/planning.md#transfer-selection) · [完成与补做](contexts/planning.md#transfer-completion) |
| 怎样固定旧报告并继续个人复习？ | [结题流程](contexts/planning.md#sc-planning-009) · [报告快照](contexts/planning.md#values) · [报告作业](contexts/planning.md#report-job) |
| 实体字段、接口与读写一致性如何实施？ | [概念模型](contexts/planning.md#model) · [数据模型](contexts/planning.md#storage) · [接口](contexts/planning.md#interfaces) |
| 本轮确认了哪些决定，验收如何复算？ | [5.3 进度](progress.md#step53) · [本轮复查](verification.md#planning-review) |

### 第 5 阶段 · 5.2 训练上下文排版整理（1.7 已确认）

用户上下文、通用数据表规范和训练上下文 1.7 版设计及八章重排已获需求方明确确认。5.3 对训练的只读情境摘要字段作集成补充，见[训练详情](contexts/training.md#ct-training-003)及[确认与衔接记录](progress.md#step53)。

| 评审问题 | 入口 |
| --- | --- |
| 训练方法由谁定义、如何显式注册和扩展？ | [Method SPI 与注册机制](contexts/training.md#method-spi) · [方法与执行要求](contexts/training.md#methods-catalog) |
| 实体、枚举和值对象有哪些必要字段？ | [概念模型](contexts/training.md#model) · [稳定编码](contexts/training.md#training-enums) · [值对象](contexts/training.md#training-values) |
| 对话角色如何随情境生成，发言如何归属说话方？ | [实际说话方与情境角色](contexts/training.md#dialogue-roles) |
| 五种方法各自产生什么评价，规划怎样识别？ | [专属评价及公共载体](contexts/training.md#method-results) · [评价存储](contexts/training.md#assessment-table) · [事实契约](contexts/training.md#ct-training-003) |
| 如何产生一次可核实的真实对话、打断和原声？ | [对话准备与执行](contexts/training.md#sc-training-001) · [证据保存](contexts/training.md#sc-training-002) · [WSS 契约](contexts/training.md#ct-training-006) |
| 强化与单条复习如何区别提示、参考开放及不同情境？ | [强化](contexts/training.md#sc-training-006) · [单条无提示](contexts/training.md#sc-training-007) |
| 迁移如何分开得出目标、使用与正式复习依据？ | [迁移](contexts/training.md#sc-training-004) · [评估与结果汇总](contexts/training.md#assessment) |
| 训练结果如何持久化、重试和交给规划？ | [数据模型与持久化](contexts/training.md#physical-model) · [契约](contexts/training.md#interfaces) · [验收样例](contexts/training.md#checks) |
| 本轮已核对哪些设计？ | [排版复查](verification.md#training-reformat-review) · [第 2 轮复查](verification.md#training-review-r2) · [角色模型增补复查](verification.md#role-review) |

### 第 5 阶段 · 5.1 用户上下文（已确认）

[第 1～4 阶段的 1.4 版重排稿已确认](progress.md#阶段人工确认)。[用户上下文详细设计](contexts/user.md)及[通用数据表设计规范](design.md#data-table-standard)已获需求方确认。根据 [第 2 轮决定](progress.md#step51-r2)，会话使用进程内存储、数据库枚举使用整数编码、固定句试听使用预生成静态资源。

| 评审重点 | 入口 |
| --- | --- |
| 手机保存后，电脑换账号还能打开谁的录音？ | [换端与隔离](contexts/user.md#sc-user-001) · [退出与恢复](contexts/user.md#sc-user-005) |
| 单进程会话怎样过期、退出及演进至 Redis？ | [SessionStore](contexts/user.md#session-store) · [登录与退出契约](contexts/user.md#ct-user-004) |
| 创建专题会不会覆盖个人经历，语速会改变什么？ | [默认背景](contexts/user.md#sc-user-003) · [语速与试听](contexts/user.md#sc-user-004) |
| 后续上下文如何统一设计数据表、时间及枚举？ | [通用数据表规范](design.md#data-table-standard) · [语速编码实例](contexts/user.md#ct-user-003) |
| 开发时各方如何取得身份和偏好？ | [数据模型](contexts/user.md#model) · [契约索引](design.md#契约索引) · [实施验收](contexts/user.md#samples) |
| 设计已核对到哪一步？ | [需求与场景对照](verification.md#user-review) · [本轮决定](progress.md#step51-r2) |

### 技术架构与选型 · 1.4

第 4 阶段的 1.4 版设计已经确认。[步骤 4.3](progress.md#step43)已把三项选择写入架构。独立 Web 应用部署在个人 NAS 上，保留规划、训练、用户三个限界上下文。实时面试和后台分析都用 Python 直调，MVP 暂不引入 DeepSeek Harness。

**建议先看[九项架构决策](design.md#decisions)，再沿一次对话复查以下环节。**

| 评审问题 | 设计与核对依据 |
| --- | --- |
| 录音、文字和背景能发往哪里？ | [首选服务](design.md#provider)为通义听悟、百炼托管 DeepSeek-V4.1-Flash 和百炼 Qwen-Audio-3.1-TTS-Flash。听悟须先核实[真实材料处理承诺](design.md#ai-channel)。 |
| 学习者打断面试官后，哪段话算示范？ | [接话与打断时序](design.md#voice-flow) · [设备实播证据](design.md#audio-proof) · [T08 三种结果](design.md#ai-cases) |
| 分析重试成功，何时可以改期或发布报告？ | [引用和结论校验](design.md#result-checks) · [作答与结果分两次保存](design.md#runtime-flow) · [失败后恢复](design.md#work-recovery) |
| 试点能否负担，哪些能力还缺实测？ | [容量](design.md#sizing) · [费用算例](design.md#cost) · [实验复核](verification.md#review43) · [实施后的联调安排](design.md#ai-plan) |

**证据范围。** [4.1 原实验方案](experiment-plan-4.1.md)和[4.2 最终报告](experiment-report.md)保留供追溯。DeepSeek 官方 API 只测了虚构文本。百炼托管版本、手机 PCM 通话与 NAS 整场恢复仍待验证。第 5 阶段尚未开始。

#### 第 4 阶段总体架构索引

- [九项决策](design.md#decisions) · [试点条件](design.md#pilot) · [技术栈](design.md#stack) · [模块依赖](design.md#modules) · [仓库布局](design.md#repo-layout)
- [运行图](design.md#runtime) · [NAS 接入](design.md#nas) · [身份和回听](design.md#access) · [两次提交](design.md#runtime-flow) · [备份与恢复](design.md#media-storage)
- [19 个用例和 16 个场景复查](verification.md#stage4) · [依赖失败推演](verification.md#architecture-tests) · [完整联调条件](verification.md#pilot-tests)

### 第 3 阶段回顾

**技术设计 1.1 · 第 3 阶段第 2 轮已确认。** 第 1、2 阶段已确认。设计将职责分为[规划、训练和用户](design.md#domain)，保留原有业务结果。

| 评审问题 | 设计位置 |
| --- | --- |
| 谁定义组合，谁选择组合？第 14 天为什么可以一场完成迁移和总结？ | [训练方法与个人计划](design.md#methods) · [术语对照](design.md#language) |
| 训练负责判表现，规划如何选基线、结算到期项和管理预算？ | [事实归属](design.md#authority) · [生效条件](design.md#effects) · [跨专题决定](design.md#topic-scope) |
| 规划单向依赖训练，为什么仍有双向信息交换？ | [上下文映射图](design.md#context-map) · [系统上下文图](design.md#system-context) |
| 拆分后，用户能观察到的行为是否改变？ | [19 个用例反查](verification.md#stage3) · [跨边界检验](verification.md#handoffs) · [跨专题样例](verification.md#scope-tests) |

### 第 2 阶段评审导航

先看[本轮四项业务决定](design.md#rulings)和[用例范围](design.md#capabilities)，再按一名学习者的 14 天训练顺序阅读。

| 评审问题 | 设计位置 |
| --- | --- |
| 手机完成一条后，电脑还要做什么？10 分钟能练多少？ | [今日训练与每日预算](design.md#today) |
| 打断面试官、断线和分析超时分别如何处理？ | [实时对话与回顾](design.md#conversation) · [失败后继续](design.md#recovery) |
| 同样用了替代表达，为什么有时当天还能练，有时要等下次？ | [强化与单条复习](design.md#practice) · [迁移判定](design.md#transfer) |
| 第 14 天能不能结题？后续复习会不会改动旧报告？ | [专题与报告](design.md#summary) · [场景核对](verification.md#stage2) |

产品范围由 [MVP 版 PRD](../../docs/需求分析/MVP版PRD.md) 和 [MVP 版核心验收场景](../../docs/需求分析/MVP版核心验收场景.md) 共同定义。[MVP 版设计交接](../../docs/MVP版设计交接/README.md)提供页面与交互依据。
