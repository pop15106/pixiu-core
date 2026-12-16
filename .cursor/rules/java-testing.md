---
description: "Java 測試"
globs: **/*.java,**/pom.xml
alwaysApply: false
---
# Java 測試

> 補充 `rules/common/testing.md`。

- 專案已有 JUnit 才寫單元測試；沒有就用可重現的模擬資料、SQL 前後比對、本機啟動或排程單次執行紀錄當驗證證據。
- 編譯驗證至少跑 `mvn -q -o compile`（或專案既有 build 指令）；離線缺依賴時如實回報。
