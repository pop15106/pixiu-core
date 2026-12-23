---
description: 逐筆審 inbox/ 的草稿，決定搬進正式區、修改或丟棄
---
記憶庫位置：`C:/Users/7010/Desktop/gravityTest/work-memory`。以下提到的 tools/、templates/、inbox/、systems/、procedures/、cases/、decisions/、regs/、archive/ 都在這個位置底下。

列出 `inbox/` 所有草稿，一筆一筆給我看：標題、摘要、建議放哪個資料夾、跟哪些既有記憶可能重複或衝突。

每筆等我回覆：
- 「確認」→ status 改成「已確認」，搬到對應資料夾（會跳出權限詢問，屬正常）。
- 「改 …」→ 照我的意思改完再給我看一次。
- 「丟」→ 刪除草稿。
- 「推翻 舊檔路徑」→ 舊檔 status 改「已推翻」並搬到 archive/，新檔搬進正式區。

全部處理完跑 `python C:/Users/7010/Desktop/gravityTest/work-memory/tools/mem.py lint` 和 `python C:/Users/7010/Desktop/gravityTest/work-memory/tools/mem.py stats`。
