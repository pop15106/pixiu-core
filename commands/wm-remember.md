---
description: 把這次對話中值得保留的東西寫成記憶草稿，放進 inbox/
argument-hint: [要記的重點，可留空讓 Claude 自己挑]
---
記憶庫位置：`C:/Users/7010/Desktop/gravityTest/work-memory`。以下提到的 tools/、templates/、inbox/、systems/、procedures/、cases/、decisions/、regs/、archive/ 都在這個位置底下。

把這次對話中值得長期記住的內容整理成記憶草稿。重點：$ARGUMENTS

規則：
1. 先跑 `python C:/Users/7010/Desktop/gravityTest/work-memory/tools/mem.py search` 找有沒有相關的既有記憶。有的話，說明是要「新增一筆」還是「建議修改哪個舊檔」，舊檔不要直接改。
2. 依內容選 templates/ 裡的範本（系統知識／做法／過去案例／決策），一個主題一個檔案，寫進 `inbox/`，檔名 `YYYY-MM-DD-簡短英文slug.md`。
3. status 一律填「待確認」，last_verified 填今天，source 寫清楚是哪次對話、根據什麼。
4. 只寫我在對話中確認過的事；你的推測要嘛不寫，要嘛明確標「推測，待驗證」。
5. 不可出現客戶名稱、報單號碼、統編、金額、密碼、連線字串、IP。
6. 寫完跑 `python C:/Users/7010/Desktop/gravityTest/work-memory/tools/mem.py lint`，最後列出新增了哪些草稿、各一句話摘要。
