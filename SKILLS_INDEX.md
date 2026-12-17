# PixiuCore 技能索引入口

> 本檔只作為人類導覽，不參與 Session runtime 路由，也不維護第二份完整 Skill 清單。

## 單一真源

- 人類可讀分類索引：[`skills/INDEX.md`](skills/INDEX.md)
- Runtime 語意路由：[`vault/capabilities/capability-manifest.json`](vault/capabilities/capability-manifest.json)
- Router：`node scripts/router/resolve-capabilities.js "<本次需求>"`
- Metadata 驗證：`node scripts/skills/validate-skill-metadata.js skills`

## 目前盤點（基準 2026-12-16）

| 類型 | 數量 | 說明 |
|---|---:|---|
| Canonical Skill 文件 | 101 | `skills/` 下 100 個 `SKILL.md`，加上 `skills/INDEX.md` 路由索引；啟用 20 個，其餘 80 個為參考層（`disable-model-invocation`） |
| Portable Skill 發佈目錄 | 98 | `.agents/skills/`；供 OpenAI／Codex 可攜發佈，不是 canonical 真源（缺 `pixiu-agent-router`、`skill-opt`） |
| Capabilities | 25 | `vault/capabilities/capability-manifest.json` |
| Commands | 60 | `commands/*.md` |
| Agents | 27 | `agents/*.md` |
| Workflows | 80 | `.agent/workflows/*.md`（2026-12-16 已移除巢狀重複的 `.agent/workflows/workflows/`） |
| Rules | 53 | `rules/**/*.md`；常駐只有 `rules/common/` 中沒有 `paths:` 的 6 個檔 |

新增、刪除或搬移能力後，先執行 README 的驗證指令，再更新本表。

## 載入原則

正常 Session 只讀 `vault/bootstrap/SESSION-BOOTSTRAP.md`，再執行 Capability Router；不得因閱讀本索引而全文載入所有 Skills。Router 無法執行時，才以 Capability Manifest 作降級索引。
