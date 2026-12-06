# 閱讀網｜AI 智慧小說搜尋與離線閱讀器

目前為 V1 基礎原型，採 PWA + IndexedDB，本機保存使用者匯入的 TXT。

## 功能
- 繁體中文介面，適合 iPhone Safari。
- 小說狂人、思兔閱讀、OOP 小說網及電子書平台搜尋來源。
- 匯入 TXT 並保存於本機 IndexedDB。
- 書架、閱讀、字體大小調整、刪除。
- Service Worker 基礎快取，支援安裝為主畫面 Web App。

## 免費方案架構
- 前端：GitHub Pages 免費靜態託管。
- 搜尋後端：Cloudflare Workers Free。
- 搜尋 API：Tavily Researcher 免費方案，每月 1,000 API credits；Basic Search 每次 1 credit。
- 本專案只使用 Tavily Basic Search，不使用 Advanced、Extract、Crawl 或 Research 等較高耗額端點。
- 用完免費額度時搜尋會停止，等下個月額度重設；程式不會自動升級或切換付費方案。
- Tavily 免費方案官方標示不需信用卡。請在 Tavily 帳戶確認使用的是 Researcher 免費方案，勿啟用 Pay As You Go 或付費升級。

## 部署前準備
1. 建立 Tavily 帳號並取得 API Key：https://app.tavily.com/
2. 確認使用 Researcher 免費方案：https://www.tavily.com/pricing
3. 登入 Cloudflare：https://dash.cloudflare.com/
4. 在 Workers & Pages 建立 Worker，將本 repo 的 `cloudflare-worker.js` 完整內容貼入並部署。
5. 在 Worker → Settings → Variables and Secrets 新增 Secret：
   - 名稱：`TAVILY_API_KEY`
   - 值：從 Tavily 控制台取得的 API Key
6. 將 Worker 的 HTTPS 網址複製到閱讀網「搜尋服務設定」並儲存。
7. GitHub Pages：Repository Settings → Pages → Build and deployment → Deploy from a branch → main → /(root)。

## 搜尋來源白名單
小說狂人（czbooks.net）、思兔閱讀（sto9.com）、OOP 小說網（oop.tw）、Readmoo、Kobo、HyRead、Pubu、BOOK☆WALKER、KadoKado、TAAZE、udn 讀書吧。

搜尋結果只顯示公開搜尋結果的標題、摘要、網址及來源標籤，不會擷取或保存小說全文。結果受搜尋引擎索引、網站公開狀態及網站條款影響，不保證每個來源每次都有結果。思兔網域是否仍為官方現行網域，需使用者自行確認。

## 目前限制與著作權
- EPUB、AI 章節辨識、章節目錄、更新追蹤、匯出備份尚未實作。
- 離線可讀取已匯入的 TXT；請確認有權保存匯入的作品。
- 直接跨網站讀取可能受 CORS、登入、付費限制及網站技術設定影響。
- 不繞過登入、付費牆、DRM 或網站存取控制。
- GitHub 僅存放程式碼，不存放小說正文。
- Tavily 與 Cloudflare 的免費額度、服務條款可能變動，請以官方頁面為準。

## 官方文件
- Tavily API Search：https://docs.tavily.com/documentation/api-reference/endpoint/search
- Tavily 免費額度與計價：https://docs.tavily.com/documentation/api-credits
- Tavily 價格：https://www.tavily.com/pricing
- Cloudflare Workers：https://developers.cloudflare.com/workers/
- Cloudflare Secrets：https://developers.cloudflare.com/workers/configuration/secrets/


## Cloudflare Workers 自動部署
- Worker 設定檔：`wrangler.toml`（Worker 名稱 `novel-library-search`，入口 `cloudflare-worker.js`）。
- Cloudflare Workers Builds 已連接此 GitHub repository 的 `main` 分支；每次推送提交會觸發部署。
- Deploy command 建議使用 `npx wrangler deploy`，Build command 留空。
- 部署後請在 Cloudflare Worker 的 Settings → Variables and Secrets 新增 Secret `TAVILY_API_KEY`；不要將 API Key 寫入 GitHub。
