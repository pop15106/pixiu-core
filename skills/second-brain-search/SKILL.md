---
name: second-brain-search
description: 查第二大腦（Pixiu vault 記憶／recap 的 Qdrant 混合搜尋：關鍵字 BM25＋語意向量）。用在「以前怎麼處理過」「之前那個案子」「查第二大腦」、找表名／SP／訊息代碼／錯誤訊息的歷史紀錄時；結果只當線索，要回原檔確認。
---

# Second Brain Search（混合搜尋）

## 什麼時候用

- 使用者問過去處理過的問題、案子、決策、根因，或說「查第二大腦」。
- 要找精確詞（表名、SP 名、訊息代碼、錯誤訊息、程式類別名）的歷史紀錄。
- 專案有自己的 work-memory／INDEX.md 時，先讀那邊；找不到或要更多脈絡再查第二大腦。

## 怎麼查

```powershell
# SECOND_BRAIN_PATH 未設定時，預設 $HOME\Documents\Playground\second-brain
$sb = if ($env:SECOND_BRAIN_PATH) { $env:SECOND_BRAIN_PATH } else { Join-Path $HOME 'Documents\Playground\second-brain' }
powershell -ExecutionPolicy Bypass -File "$sb\scripts\query-second-brain-hybrid.ps1" -Question "<關鍵詞>" -ExcludeAuto
```

- 預設 `-ExcludeAuto`（排除只有對話片段的自動 recap）。真的找不到才拿掉再查一次。
- 問題寫成關鍵詞組合，放進精確詞：`"L6 移倉 INDETAIL CASEC"` 比整句話好。換 2～3 種說法各查一次。
- 可加 `-Project PCLMS`、`-Month 2026-05`、`-Limit 10` 縮小或放大範圍。
- 輸出是精簡清單（分數、標題、`relative_path`、前 200 字）；要完整內容加 `-Raw`。
- NVIDIA 故障時腳本會自動退回只用關鍵字，並印黃字提醒；回覆時說明這次只用了關鍵字。

## 背景經驗偵察（工作時自動派）

接到會動到既有系統的工作（查問題、修 bug、需求、報修、問題單、上版異常）時：

1. 一開始就用 Agent 工具在背景（`run_in_background: true`）派 `experience-scout`，prompt 給它這次工作的一段描述（系統、現象、錯誤訊息、表名等）。
2. 主 agent 不等它，照常開始讀程式、分析。
3. 收到偵察結果後，挑相關的回原檔確認，用得上就在回覆標註「參考過往經驗：<檔案>」；用不上就略過，不必提。
4. 閒聊、單純改字、使用者說「不用查」時不要派。同一個工作只派一次。

偵察員定義檔在本資料夾 `experience-scout.md`，需複製到 `~/.claude/agents/` 才能使用；找不到這個 agent 時，改由主 agent 自己照上面「怎麼查」查一次。

## 讀結果

1. 挑前 3～5 筆真正相關的，用 `relative_path` 打開原檔（相對於 `$env:PIXIU_CORE\vault`）整份讀，不要只靠 200 字片段下結論。
2. 第二大腦是線索，不是定論。最後結論要回到程式碼、SQL、log、已確認的決策檔驗證，並在回覆列出引用的檔案路徑。
3. recap 可能含主機、帳密、客戶資料：回覆與寫入記憶時都不要照抄。
4. 查無結果 ≠ 沒發生過。要說清楚查了哪些關鍵詞。

## 失敗時

- 找不到 collection（`..._hybrid`）：請使用者先跑一次 `"$sb\scripts\sync-hybrid-index.ps1"`。
- 連不到 Qdrant（localhost:6333）或其他錯誤：改用 `second-brain-health-check` 診斷；同時可直接在 vault 用關鍵字 grep 當備援。
