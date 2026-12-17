# PixiuCore 母體

**把常用的 AI 工作規則放在一起，讓查資料、寫程式、做檢查與交接都有一致的做法。**

你可以把 PixiuCore 看成 AI 的工作手冊。不同工具共用同一份規則，再依本次需求讀取需要的內容。開始工作時只讀簡短入口，詳細規格留到用得上時再讀。

## 能幫你做什麼？

| 你想做的事 | 母體提供的幫助 |
| --- | --- |
| 把需求說清楚 | 整理目標、限制、待確認事項及完成條件 |
| 寫程式或修問題 | 理解現有程式，再修改、測試與說明影響 |
| 比較方案、查資料 | 找支持與反對的證據，說明取捨及資料缺口 |
| 檢查風險 | 記錄風險、負責人、處理方法與驗證結果 |
| 接續前次工作 | 保存決策、目前進度、未完成事項及下一步 |
| 換一個 AI 工具工作 | 沿用母體規則，並確認新工具實際支援哪些操作 |

## 目前完成到哪裡？

### 2026-12-16 瘦身（分支 `feature/slim-core-20261216`）

- **常駐規則大幅縮小：**Claude Code 會把 `~/.claude/rules`（junction 到本 repo `rules/`）裡沒有 `paths:` 的檔案每次全部載入。原本約 8,500 token，現在約 1,400 token。`prompt-engineering.md`、`hooks.md`、`performance.md`、`patterns.md`、`rules/README.md` 改成編輯相關檔案時才載入。
- **規則跟母體治理一致：**`rules/common` 改寫成繁中短版，拿掉「不用問就派 Agent」「強制 TDD、80% 覆蓋率」「先 `gh search`」「強制 `feat:` commit 格式」等與 SESSION-BOOTSTRAP、最小實作階梯衝突的內容。新增 `rules/java/`（Java 8 舊系統）。
- **Router：**實作 manifest 早就有、但 Router 沒處理的 `suppresses`；Legacy Java 修 bug 不再額外載入 TDD workflow。補登 `opus-behavior-core`（新能力 `behavior-core`）。
- **安裝腳本不再灌爆入口：**`setup_zh.bat` → `Tools/pixiu-init.ps1` 原本會把 `user_rules`、identity、memory-summary 與 26 個 rules 用 `@` 全部匯入 `~/.claude/CLAUDE.md`（約 3 萬 token），也會把 Gemini／Codex 入口寫成全文必讀。現在改呼叫 `scripts/entry-sync` 寫短橋接（會先備份）。
- **清理：**移除 `.agent/` 下 4 個巢狀自我複製目錄（312 檔與上層相同、1 檔是上層的舊版）、`README.md.bak_*`、空白 recap 檔。`.cursor/rules` 鏡像同步成新版。
- 完整說明、結構圖、測試與導入步驟見 [瘦身改版說明](docs/validation/20261216-slim-core.md)。

### 2026-11-12


- **工作機與 GitHub：**本次修正已提交並同步到 `master`，功能版本為 [`980f6a2`](https://github.com/pop15106/pixiu-core/commit/980f6a2137ea53348d5e39ba1507d11a4d5489e2)。補上讀取大小、目錄連結與匯入失敗保留的檢查，並釐清工具操作的目標與授權範圍。
- **CR：**已補上風險處置檢查。只填「已接受」或「已解決」，還不能算驗收完成。
- **上下文控制：**保留完整規格，改成按需求與工作階段讀取。
- **工作規則：**已釐清平台權限、使用者授權與母體規則的關係。沿用有效授權繼續工作；遇到安全或權限拒絕時，停止該動作並說明原因。
- **ChatGPT：**11 月 12 日修正版通過 39 項相關測試、11 組啟動指令檢查與完整來源核對；正式安裝仍被平台安全掃描拒絕，**目前尚未安裝**。平台沒有提供具體原因，待安裝版本已保留，原有 Pro析、X析及 Podcast 技能維持原狀。完整結果見[查核與安裝紀錄](docs/validation/20261112-chatgpt-skill-audit.md)。

目前主要來源包含 **25 類能力、100 份技能規格與 80 份工作流程**（舊數字 159 含已刪除的巢狀重複目錄）。這些內容集中保存，使用時只取需要的部分。最新驗證結果可看 [GitHub Actions](https://github.com/pop15106/pixiu-core/actions)。

## 怎麼開始？

### 在工作機上使用

先把這個專案下載到固定位置。已經有母體的人，先保留尚未完成的修改，再更新原本的專案。

在母體資料夾內，用 PowerShell 執行：

```powershell
.\setup_zh.bat
```

完成後另開一個終端視窗，讓設定生效。接著同步 Codex、Claude 與 Gemini 的簡短入口：

```powershell
powershell -ExecutionPolicy Bypass -File "scripts\entry-sync\Sync-PixiuGlobalEntries.ps1" -Action Apply -ConfirmApply
```

入口同步會先備份既有檔案。若要安裝 Claude Code 的其他整合、搬到新電腦或解除安裝，請看[安裝說明](scripts/setup/README.md)。Codex 的原生技能發布方式另見 [Codex 安裝與還原說明](scripts/codex-native-core/README.zh-TW.md)。

第三方資安技能庫、私人專案清單及個人記憶都是另外管理的內容，有需要再設定。完整操作保留在[技術導覽](docs/pixiu-core-reference-2026-08-09.md)。

### 在 ChatGPT 使用

母體已提供 [ChatGPT 轉換與安裝說明](scripts/chatgpt-core/README.zh-TW.md)。做法是建立 **一個 PixiuCore Skill**，把其他技能及工作流程當成參考規格，依需求載入。

整體分成三層：

| 位置 | 負責什麼 |
| --- | --- |
| GitHub 母體 | 保存完整工作規則、程式及版本，作為主要來源 |
| ChatGPT Skill | 保存已核對版本的完整規格，提供簡短入口與按需讀取工具 |
| 每次對話 | 用 `開 CR`、`Pro析`、`X析` 等說法選取流程，只讀本次需要的內容 |

既有 Workflow 會保留成 Skill 可讀取的流程步驟。需要工作機服務、排程或其他工具的步驟，仍要有實際連接的執行環境。

安裝需要通過 ChatGPT 的檢查。只有實際登錄成功，且回讀版本與檔案核對通過後，才算安裝完成。技能頁尚未更新時，可以重新整理頁面。

若安全掃描未通過，保留待安裝版本，依已確認的問題修正後再驗證。沒有具體原因時如實回報，不把檔案準備完成寫成安裝成功。

Skill 提供的是工作方法。讀取電腦檔案、修改程式、推送 GitHub 或長時間接續工作，還需要對應工具已連接並取得有效授權。

## 常用說法

在已載入母體的環境，可以直接這樣說：

| 說法 | 會做什麼 |
| --- | --- |
| `需求確認` | 整理需求、限制與完成條件 |
| `開 CR` | 啟動多輪分析、反證與檢查流程 |
| `CR 研究` | 研究問題，核對來源、主張與反對證據 |
| `CR 風險盤點` | 找出風險、影響範圍與待確認事項 |
| `CR 風險審查` | 檢查風險處理是否有足夠證據 |
| `CR 完整自動接力` | 接續研究、修改、驗證與交接；執行範圍以可用工具及授權為準 |
| `CRD` | 使用指定的純文字深入分析流程 |
| `Pro析`／`X析` | 使用對應的純文字分析規格 |
| `/go` | 進入變更覆核與收尾檢查 |

`CRD`、`Pro析`、`X析` 是自訂工作方式，名稱不代表已切換官方模型或付費方案。明確說「不要開 CR」時，保留原本任務，不自動啟動。

更多入口請看[技能索引](skills/INDEX.md)與[工作流程目錄](.agent/workflows/)。

## CR 是怎麼檢查問題的？

CR 是一套多輪檢查流程：先弄清楚要解決什麼，再提出判斷、找證據、找反例，必要時修改方案，最後確認是否符合完成條件。

這次補強了幾個重點：

1. **結論要對得上需求。** 每個主要判斷都要有依據，並區分已知事實、推論與尚未確認的假設。
2. **支持與反對的資料都要看。** 多個網站引用同一份資料時，會回到原始出處核對。
3. **方案要能比較。** 說清楚成本、好處、代價，以及什麼條件改變後需要重新判斷。
4. **風險處理要有證據。** 記錄負責人、處理方法、適用版本及環境。接受風險需要可回讀的使用者紀錄。
5. **舊結果需要確認是否仍適用。** 舊帳本中的「已通過」，不能直接當成新版本已完成。

程式檢查可以確認紀錄與證據是否符合規則；真實授權、來源可信度與產品實際表現，仍需依原始資料和實測判斷。

完整規範請看 [CR 說明](scripts/critical-relay/README.md)與[風險檢查規範](vault/governance/cr-risk-review.md)。

## 會不會把對話塞滿？

一次讀進所有規則、技能與歷史紀錄，會增加上下文負擔。目前採用以下方式控制：

- 開始時只讀簡短入口（全域入口＋SESSION-BOOTSTRAP 約 1,500 token）；`rules/common` 常駐約 1,400 token，其他規則用 `paths:` 按檔案類型載入。
- 每次需求最多選取三類相關能力。
- 大型文件分段讀取，每次最多 80 行，整份回傳資料最多 12,000 位元組；特殊字元與附加欄位也計入，必要內容會接著讀完。
- 同一版本已讀過的規格，以章節與摘要接續使用。
- 證據原文留在檔案，對話保留目標、決策、未解風險與下一步。

12,000 位元組是這套讀取工具的單次輸出上限，與 ChatGPT 的上下文容量分開計算。

這些做法保留原有功能，並降低重複載入。長對話仍會累積內容，因此也需要適時整理摘要與交接紀錄。詳細做法見[母體載入政策](vault/context/ai-mothership-loading-policy.md)。

## 修改後怎麼確認？

核心檢查使用 Node.js 22。在母體資料夾執行：

```powershell
node scripts/critical-relay/test-runner.js
```

只改了規則、Router 或入口時，可以先跑這組快速檢查：

```powershell
node --test scripts/router/resolve-capabilities.test.js scripts/router/resource-policy.test.js scripts/performance/lazy-loading-integration.test.js scripts/performance/measure-core-startup.test.js
node scripts/skills/validate-skill-metadata.js skills
```

測試會保存結果與證據。工作機的安裝、還原與服務整合有各自的檢查，完整入口請看 [DevSpace 說明](scripts/devspace-portable/WORKFLOW.zh-TW.md)。

回報時會分開說明「程式測試通過」、「實際產品已驗證」與「外部服務已完成」，避免把其中一項當成全部完成。

## 想找細節時看哪裡？

| 文件 | 用途 |
| --- | --- |
| [共同工作規則](user_rules.md) | 母體的基本工作方式與操作限制 |
| [技能索引](skills/INDEX.md) | 找特定任務的規格 |
| [CR 說明](scripts/critical-relay/README.md) | 研究、驗證與交接方式 |
| [ChatGPT 安裝說明](scripts/chatgpt-core/README.zh-TW.md) | 單一 Skill 轉換、版本核對與安裝判定 |
| [安裝與解除安裝](scripts/setup/README.md) | 工作機環境設定 |
| [減少啟動載入的設計](docs/architecture/pixiu-lazy-loading.md) | 載入方式與大小限制 |
| [舊版技術導覽](docs/pixiu-core-reference-2026-08-09.md) | 保留原有進階說明；其中數量及測試結果屬歷史紀錄 |

維護時，以 `skills/` 內的原始規格為準。私人資料留在原環境；功能變更完成後，更新對應文件、驗證結果與發布版本。
