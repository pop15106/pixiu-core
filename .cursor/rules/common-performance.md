---
description: "模型與 context 使用"
globs: **/agents/*.md,**/model-dispatch-rules.md,**/delegation-templates.md
alwaysApply: false
---
# 模型與 Context 使用

- 模型選擇、effort 與派工規則以 `vault/governance/model-dispatch-rules.md` 為唯一來源；本檔不再列具體型號，避免過時。
- 大範圍重構、跨多檔實作避免在 context 剩不到 20% 時開始；先整理結論或開新 session。
- Build 失敗：先讀錯誤訊息、逐步修、每步驗證；需要派 build-error-resolver Agent 時依 `rules/common/agents.md` 先取得同意。
