# Changelog

### [2026-12-13 21:33] 共用圖片路徑驗證（台北時間）

- 將 Quartz 固定至 079cccdc。舊輸出中的相對圖片網址會指向錯誤的網站子路徑。現在逐頁驗證共用圖片路徑與快取覆蓋，錯誤版本不能切換。
- 伺服器驗證舊輸出被拒，試建和正式服務成功。共用版本 145，82 頁與 61 個圖片檔，原有 3 個上游來源失效。

### [2026-12-13 21:27] 自架同步修復與前端分離（台北時間）

- 修復 12 月 4 日起無法讀取主程式內版本常值的問題。每輪偵測並實際呼叫公開 API。新增模擬 145 → 146、格式變動與拒絕版本測試。
- 兩站共用已驗證快照，Quartz 改用獨立匯入介面，保留來源與既有內容。切換前比對全部文章 ID、頁面與快取。新增試建、版本化啟用、回退和最後執行紀錄。
- 自查通過 Node 四項、自架 Python 路由測試、失敗保留舊版及試建。正式服務本次發布成功，82 頁、61 張圖通過驗證。3 個原圖來源仍失效。獨立驗收、未來格式相容性和舊站第三方代管不在本次驗證內。

### [2026-11-30 22:11] - 實機部署驗證與 Funnel 權限交接

* **修改檔案**：`.gitattributes`, `scripts/selfhost_funnel.sh`, `scripts/selfhost_snapshot.mjs`, `scripts/selfhost_verify.py`, `README.md`, `AGENT_CONTEXT/`
* **變更細節**：
  * user systemd 服務與小時 timer 已安裝啟用；兩次快照及 Quartz 建置發布成功。
  * 最新 schema 143、81 卡、61 張已驗證本地圖片；3 個源圖 404／400，保留清單。
  * HTTP deep link、API、React 資產、Quartz 首頁與全部 61 圖 SHA-256 驗證通過；上游故障注入確認保留前版。
  * 加入 429 重試、不可變附件快取及缺檔恢復；明定 Shell LF，處理 Windows Git archive 的 CRLF 相容性。
  * Funnel 新路徑遭 Access denied；sudo 需要密碼，因此尚未公開。只提供兩個專用路徑的冪等腳本，不改全域 operator 或重設既有入口。
  * 瀏覽器 helper 因舊 cwd 不存在無法啟動，視覺驗收仍待完成；HTTP 驗證不等同瀏覽器驗收。
  * 不更新 Skill，專案規則與來源 hash 已寫入 AGENT_CONTEXT/04_RULES_AND_CONVENTIONS.md。
* **下一步建議 (Next Steps)**：
  * 執行 01_CURRENT_STATUS.md 的單一 sudo 指令，確認公開頁面並補上 3 個失效圖片來源。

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
