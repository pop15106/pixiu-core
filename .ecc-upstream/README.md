# ECC v2.2.3 合併停放區

這個資料夾存放 2026-12-17 合併 ECC v2.2.3（上游 commit `c05b2d6`）時，**沒有直接套用**的上游版本，給之後評估用。任何 AI 工具都不需要載入這裡。

## 合併方式

- 分支：`feature/ecc-v2.2.3-sync-20261217`，從 `master`（`676f20d`）分出。
- pixiu-core 的 git 歷史不是 fork 來的，所以以上游 `v1.8.0` 當共同基底做三方合併。
- 依指示「先全部更新、先不清理」，其餘 3,000 多個上游檔案都已自動合併進母體。

## 衝突怎麼處理

| 類型 | 處理方式 | 數量 |
|---|---|---:|
| 技能／agent／指令，母體只是舊版或只加了 `disable-model-invocation` | 採用 v2.2.3 內容，保留 `disable-model-invocation: true` | 79 |
| 母體有中文化或母體專用內容（`security-review`、`repo-scan`、`verification-loop`、`ai-regression-testing`） | 保留母體版，上游版放這裡 | 5 |
| 母體入口與基礎設施（`README.md`、`CLAUDE.md`、`AGENTS.md`、`hooks/hooks.json`、`scripts/hooks/*`、`rules/*`、`mcp-configs`、`.codex`、`.opencode`、`.agent/*`） | 保留母體版，上游版放這裡 | 41 |
| `.gitignore` | 兩邊合併 | 1 |
| 上游的 `.github/`（CI、release、dependabot、排程 workflow） | **全部停放在這裡**，避免推送後在本 repo 觸發上游的 CI 和排程 | — |
| 上游的 `.claude-plugin/`（plugin／marketplace 定義） | **停放在這裡**，避免被當成上游的 `ecc` plugin 安裝 | — |
| 上游的 `.claude/`（專案規則、指令、identity、team 設定） | **停放在這裡**，避免在母體 repo 開 Claude Code 時自動載入 ECC 自己的開發規範（覆核 R3） | 13 |
| 母體刪掉、上游有改的檔案 | 依「不清理」恢復 | 約 55 |

## 注意

- `hooks/hooks.json` 仍是母體版，v2.2.3 新增的 hook（gateguard、config-protection 等）**沒有註冊、不會執行**。上游版在 `hooks/hooks.json`。
- 依覆核 R2，分類為 LIBRARY 和「與工作無關」的非母體技能（198 個）、指令（78 個）已加上 `disable-model-invocation: true`，分類見 `docs/validation/20261217-ecc-v2.2.3-inventory.csv`。
- 衝突檔在母體 `.agent/` 路徑時，上游原檔是依上游原本的路徑存放（例如 `README.zh-CN.md`），不是存放在 `.agent/` 底下。
