---
name: second-brain-health-check
description: Use when checking whether the second brain is usable or up to date, when query-second-brain-nvidia.ps1 fails, when the user asks whether to sync, or when diagnosing Qdrant, NVIDIA embedding, sandbox, runtime, or connectivity boundaries.
---

# Second Brain Health Check

## Core Rule

Separate "query failed" from "second-brain has no data" and from "second-brain is out of date". The query path has two layers: the remote embedding endpoint and local Qdrant. There is no n8n service and no scheduled task; sync is manual.

## Minimal Live Check

Run or report these checks in order:

1. Query script:
   ```powershell
   # 請依本機路徑調整，或設定環境變數 SECOND_BRAIN_PATH
   powershell -ExecutionPolicy Bypass -File "$env:SECOND_BRAIN_PATH\scripts\query-second-brain-nvidia.ps1" -Question "<question>"
   ```
2. Qdrant health:
   ```powershell
   Invoke-RestMethod http://localhost:6333/collections
   ```
3. Freshness: compare the last sync time with the newest file in the vault.
   ```powershell
   $last = Get-Content "$env:SECOND_BRAIN_PATH\data\files\logs\last-sync.json" -Raw | ConvertFrom-Json
   $newest = Get-ChildItem "$env:PIXIU_CORE\vault" -Recurse -Filter *.md | Sort-Object LastWriteTime -Descending | Select-Object -First 1
   "last sync: $($last.synced_at)  newest vault file: $($newest.LastWriteTime) $($newest.Name)"
   ```
   If `last-sync.json` is missing, report "never synced with the manual sync script".

If the query script fails with `Unable to connect to the remote server` but Qdrant is healthy, suspect the remote embedding endpoint or the sandbox/runtime network boundary before suspecting missing data.

## Manual Sync

Only the user starts a sync. The normal way is the memory console (記憶管理台, http://127.0.0.1:4180): on the 第二大腦 page, press 同步 and confirm; progress and output show on the page. Suggest it when the vault is newer than the last sync; do not run it yourself unless the user asks in this conversation, because it sends changed vault text to the embedding endpoint and deletes stale points.

Command-line equivalent:

```powershell
powershell -ExecutionPolicy Bypass -File "$env:SECOND_BRAIN_PATH\scripts\sync-vault-to-qdrant.ps1"
```

If more than half of the existing points would be deleted, the sync holds cleanup back and records the reason in `last-sync.json` (`stale_cleanup_skipped`). Check that the vault path is correct before suggesting 強制清除並同步 in the console, or `-ForceStaleCleanup` on the command line.

## Evidence Rules

- Treat second-brain results as leads only.
- For final conclusions, return to vault files, accepted decisions, repo files, logs, SQL, or rollout evidence.
- If the user asks "can you connect?", answer yes/no with the checked layer and failure point.
- Do not describe second-brain as always-on. It is an on-demand query workflow with manual sync.

## Output Contract

```text
狀態：可用 / 部分可用 / 不可用
查詢腳本：
Qdrant：
新鮮度：上次同步 <時間>；vault 最新檔案 <時間>；需要同步 / 不需要
判斷：
下一步：
```
