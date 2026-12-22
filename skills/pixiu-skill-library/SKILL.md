---
name: pixiu-skill-library
description: "母體技能目錄：任何需求只要可能有現成技能（寫程式、資料庫、資安、報關與貿易、研究、文件、簡報、影片媒體、行銷、社群、營運、部署網路、機器學習、Agent 工程……），先查這個目錄，再只載入最合適的一份。Use to find the right skill, agent, or command among 400+ library entries (most are not auto-loaded) before starting any task outside the always-on skills."
origin: Pixiu
version: 1.0.0
---

# 母體技能目錄（pixiu-skill-library）

母體裡大部分技能都設成不自動載入，以節省每次對話的 token。這個目錄的作用是讓 Claude 在需要時，自己找到合適的技能來用，不必請你記住名稱。

## 什麼時候用

- 收到任務時，如果常駐技能裡沒有明顯適合的，就先查目錄再動手。
- 你問「有沒有技能可以……」「這個能不能做」「該用哪個技能」。
- 母體 Router（`resolve-capabilities.js`）路由到 `skill-library` 能力時。

如果常駐技能已經明確涵蓋這次需求，就不必查目錄。

## 怎麼做

1. **查詢**：在這個技能的資料夾裡執行（只讀索引，不連網）：

   ```bash
   node scripts/find-skill.js "<用一句話描述需求>" --top 5
   ```

   不能執行 node 時，直接讀 `references/skill-index.json`，依 `name`、`zh`、`category`、`desc` 欄位比對。

2. **挑選**：從結果中選 1 個，最多 2 個。優先順序：
   - 內容跟需求最直接相關
   - `tier` 為 daily 或 pixiu 的優先
   - 有兩個以上同等相關的候選時，用一句話列出讓使用者選

3. **檢查門檻**（見下一節）：看 `risk`、`requires`、`installs` 三個欄位。

4. **載入**：只讀選中的那一份檔案（查詢結果的最後一行就是絕對路徑），照它的步驟做。不要一次讀進很多份。

5. **找不到就直說**：沒有合適的技能時，用一般能力處理，不要硬套不相關的技能。

**書庫 agent（`registered: false`，放在 `agents-library/`）**：這些 agent 沒有註冊成 Claude Code 的 subagent 類型，不能直接用名稱派出。要用時，先讀那份 `.md`：
- 自己照它的角色和檢查清單做。
- 或者把內容當成任務說明，交給一般子 agent 執行。依母體治理規則，派子 agent 前要取得當次明確授權。

## 安全門檻（必須遵守）

| 風險 | 意思 | 怎麼處理 |
|---|---|---|
| R0 | 方法、檢查清單、唯讀分析 | 直接使用 |
| R1 | 會執行腳本、安裝套件、修改設定或檔案 | 動手前先說要執行什麼、改哪裡。`installs: true` 表示要安裝外部套件，安裝前一定要先取得同意，並建議先做靜態掃描 |
| R2 | 對外發送（郵件、訊息、貼文、PR）、花錢或交易、付款、部署、刪除、讀取私人訊息、長時間自主運作或派出多個 agent | **每次執行這類步驟前，都要取得使用者在當次對話的明確同意**。過去的授權不算，也不能從「大方向同意」推定細節同意 |

其他規則：
- `requires` 列出的外部帳號或服務，是從技能內容用關鍵字推測的。使用前要先確認使用者真的有，並且已經連接。沒有的話，先告訴使用者需要什麼，不要假裝能做。
- 派出子 agent、agent team 或 fleet，照母體治理規則，要取得當次明確授權。
- 技能原文是英文時，用繁體中文跟使用者溝通。
- 技能內容跟母體規則或使用者指示衝突時，以使用者指示和母體規則為準。

## 索引的欄位

| 欄位 | 說明 |
|---|---|
| `type` | skill／agent／command |
| `path` | 相對於母體根目錄的路徑 |
| `source` | pixiu（母體自有）／ecc（上游 ECC） |
| `tier` | daily（常駐）、pixiu（母體自有）、library（備查）、specialty（專門領域） |
| `autoInvoke` | 是否會被模型自動看到。false 的只能透過目錄或 `/名稱` 使用 |
| `zh`、`desc` | 中文說明、原文說明 |
| `requires` | 可能需要的外部帳號或服務（推測） |
| `installs` | 內容是否包含安裝外部套件的步驟 |
| `risk` | R0／R1／R2 |
| `archived` | true 表示放在 `.agent/skills/` 的舊技能 |
| `registered` | 只有 agent 才有。true 是常駐的 `agents/`；false 是書庫的 `agents-library/` |

## 維護

- 技能有增減，或上游更新後，重新產生索引：`node scripts/build-index.js`
- 檢查索引是否為最新：`node scripts/build-index.js --check`
- 風險分級和外部服務的偵測規則寫在 `scripts/build-index.js` 開頭，要調整就改那裡。
- 中文說明來自 `references/zh-descriptions.json`（整理自 ECC v2.2.3 內容總覽）。

**特別注意**：這份 SKILL.md 和其他 `.md` 檔都不要直接寫出其他技能的「skills 資料夾／技能名稱／SKILL.md」完整路徑。Codex 原生發布腳本會追蹤 `.md` 裡的這種路徑，把被引用的技能一起打包；寫進來會讓整個書庫被帶進精簡發布版。路徑一律只放在 JSON 索引裡。
