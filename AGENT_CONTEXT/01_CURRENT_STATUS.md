# Current Status

2026-12-13 台北時間 21:33 自架雙站已更新，公開健康資訊與 API 可讀，服務回報成功、每小時 timer 啟用。版本 145、82 張卡、61 張本機圖通過驗證，3 個來源仍失效。版本化部署和回退見 README，前端預覽使用 Quartz 的 codex/garden-frontend 分支。GitHub 主分支與第三方代管未改。

## 2026-11-30 歷史狀態

2026-11-30：已實作兩模板自架及每小時文章／schema／圖片更新。
Live schema guard 143 與 79 張卡片通過；React 子路徑建置及 Python 路由隔離測試通過。
伺服器 `cycu-dorm` 已安裝 `/home/yuku/apps/heptabase-sites`，服務及每小時 timer
皆 enabled、active；兩次更新成功，最新 schema 143、81 張卡片，61 張本地圖片
全部 HTTP 讀取及 SHA-256 核對成功；3 個原始圖片來源仍失效。刻意讓上游請求
失敗的驗證通過，current 未被切換。React deep link、API、建置資產與 Quartz
首頁皆經 HTTP 驗證。瀏覽器 helper 因舊工作目錄不存在無法啟動，尚未做視覺驗收。

公開 Funnel 路徑尚未啟用：tailscale 回報 Access denied，`sudo -n` 回報需要密碼。
保留原有全部 Funnel handlers。使用者需在 PowerShell 執行一次：
`ssh -t cycu-dorm "sudo bash /home/yuku/apps/heptabase-sites/source/scripts/selfhost_funnel.sh"`。
預期公開路徑為既有 ts.net 主機的 `/blog/`、`/garden/`，目前不可稱為已公開。
原 Vercel 網站及 Git main 未變更。

Quartz 本機工作區有 14 項既有變更，包含文章、package.json 與圖床腳本，
全部保留；此任務僅使用公開 Git 的固定提交，未覆寫或提交那些檔案。
