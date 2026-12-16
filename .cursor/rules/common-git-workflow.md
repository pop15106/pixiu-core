---
description: "Git：--no-track、commit 沿用慣例、push 需授權"
alwaysApply: true
---
# Git 規則

- 開分支前先確認 base 分支；新分支一律 `--no-track`（避免 upstream 指到 master 誤推）。
- Commit 訊息先沿用該 repo 既有慣例；沒有慣例時用一句話說明改了什麼，不寫待確認事項（待確認放在回覆）。
- push、刪分支、改寫歷史屬高風險操作，需使用者明確授權。
- 開 PR 前用 `git diff <base>...HEAD` 檢查全部變更，摘要附測試方式。
