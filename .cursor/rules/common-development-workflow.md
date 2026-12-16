---
description: "開發流程：先讀現有程式、最小實作、驗證"
alwaysApply: true
---
# 開發流程

1. **先讀現有程式**：先在目前 repo 找既有寫法、共用元件與相同功能，確認版本（例如 Java 8、JSP、舊框架）再動手。
2. **最小實作**：依 `vault/governance/minimal-implementation-ladder.md`，只改需求所需範圍；不順手重構、不新增依賴。
3. **外部查詢的界線**：需要外部資料時查官方文件為主；不得把公司程式碼、系統名、客戶資料、主機或帳號放進外部搜尋（含 `gh search`、網頁搜尋）。
4. **可驗證目標**：「修好、優化、改善」先轉成可驗證的成功標準；多步驟任務列出「步驟 → 驗證方式」。
5. **驗證**：依 `rules/common/testing.md` 做與變更相符的驗證，如實回報未驗證項目。
6. **提交**：依 `rules/common/git-workflow.md`。
