---
description: 每週整理：找出重複、衝突、過期的記憶，提出整理建議（不直接改）
---
記憶庫位置：`C:/Users/7010/Desktop/gravityTest/work-memory`。以下提到的 tools/、templates/、inbox/、systems/、procedures/、cases/、decisions/、regs/、archive/ 都在這個位置底下。

做一次記憶庫健檢，只提建議，不修改任何正式區檔案：

1. 跑 `python C:/Users/7010/Desktop/gravityTest/work-memory/tools/mem.py lint` 和 `stats`。
2. 讀 cases/，找出重複出現兩次以上的教訓，建議升格成 procedures/ 的檢查項目（草稿寫進 inbox/）。
3. 找出彼此矛盾的記憶（例如兩個決策檔說法不同），並列給我看。
4. 列出 last_verified 超過 180 天、或 status 仍是「待確認」超過 30 天的檔案。
5. 最後給我一張待辦清單，依重要性排序。
