# Changelog

### [2026-11-30 22:05] - 自架兩套部落格與文章、版本及圖片自動更新

* **修改檔案**：`scripts/selfhost_*`, `scripts/test_selfhost_server.py`, `scripts/heptabase_schema_guard.mjs`, `src/App.js`, `src/constantFunction.js`, `src/components/Container.js`, `src/components/Nav.js`, `src/page/Post.js`, `.gitignore`, `README.md`, `ARCHITECTURE.md`, `START_HERE.md`, `AGENT_CONTEXT/`
* **變更細節**：
  * 補上新版 baseApi schema 偵測，實測 schema 143、79 張公開卡片。
  * 加入公開卡片及附件圖片快照、圖片本地化、每小時更新、兩模板建置及原子發布。
  * React 支援 /blog 子路徑，Quartz 使用獨立固定版本，不納入旁邊工作區既有草稿。
  * 建置檔、本機環境與 Vercel 本機設定停止 Git 追蹤，保留本機檔案。
  * Build 通過但有既有 lint/source-map 警告；HTTP 路由及來源隔離測試通過。部署結果後續追加。
  * 已讀 Router v0.9.6 與 software-development v0.1 全文，透過官方 Heptabase 工具；本工作階段未提供 heptabase_policy MCP。Skill 卡 ID：7004b48d-cb3f-4d09-87f8-663f184c5c8c；讀取時間 2026-11-30 21:54（台北）。
  * 不修改 Skill，將此專案的發布及預防衝突流程記錄在 04_RULES_AND_CONVENTIONS.md。
* **下一步建議 (Next Steps)**：
  * 驗證伺服器實際發布、Funnel 路徑、圖片與更新計時器；保留原網站供比較。
