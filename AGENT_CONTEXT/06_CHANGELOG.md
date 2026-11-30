# Agent Changelog

2026-11-30：自架 React／Quartz、schema guard 新 bundle 支援、公開圖片快照、
systemd 小時更新及原子發布；細節見根目錄 CHANGELOG.md。未修改任何 Heptabase
內容或本機 Quartz 草稿。Skill 不需更新，專案規則已寫入 04_RULES_AND_CONVENTIONS.md。

22:11 實機驗證：兩次 release 成功，schema 143、81 卡、61 圖，3 個源圖失效；
注入上游連線失敗仍保留 current。HTTP 與圖片雜湊驗證通過，timer 啟用。
公開 Funnel 被管理員權限擋住，交付單一 sudo 腳本，未繞過權限或更動現有 handlers。
修正 CRLF Shell 相容性、圖片 429 重試與快取遺失時重新下載；無 Skill 寫入。
