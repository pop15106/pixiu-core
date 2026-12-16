---
description: "Java（含舊系統）風格"
globs: **/*.java,**/*.jsp,**/pom.xml
alwaysApply: false
---
# Java（含舊系統）

> 補充 `rules/common/coding-style.md`。

- 先確認專案 JDK 版本（pom 的 source/target 或 maven-compiler-plugin）；Java 8 專案不可用 `var`、record、switch 運算式、`List.of` 等新語法。
- 沿用專案既有框架與 DAO 寫法（Struts、Spring、自家 xdao 等），不引入新函式庫。
- SQL 用 PreparedStatement／框架參數綁定，不拼接使用者輸入。
- Connection、Statement、ResultSet、Stream 要確實關閉（try-with-resources 或 finally）；交易要有 commit／rollback 對稱。
- 批次／排程程式：單筆失敗要 try/catch 並記錄，避免一筆壞資料讓整輪重跑失敗。
- log 不輸出帳密、個資；沿用專案既有 logger。
- 修改 jrxml／JSP 等非 Java 檔時同樣沿用原格式，必要時說明需重新編譯或 build 的步驟。
