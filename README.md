# 閱讀網｜AI 智慧小說搜尋與離線閱讀器

目前為 V1 基礎原型，採 PWA + IndexedDB，本機保存使用者匯入的 TXT。

## 功能
- 繁體中文介面，適合 iPhone Safari。
- 小說狂人、思兔閱讀、OOP 小說網來源入口。
- 匯入 TXT 並保存於本機 IndexedDB。
- 書架、閱讀、字體大小調整、刪除。
- Service Worker 基礎快取，支援安裝為主畫面 Web App。

## 部署
GitHub Pages：Repository Settings → Pages → Build and deployment → Deploy from a branch → main → /(root)。

## 目前限制
- 搜尋入口目前開啟來源網站，尚未實作跨站搜尋結果擷取。
- EPUB、AI 章節辨識、章節目錄、更新追蹤、匯出備份尚未實作。
- 離線可讀取已匯入的 TXT；請確認有權保存匯入的作品。
- GitHub 僅存放程式碼，不存放小說正文。


## 多來源搜尋 API（Cloudflare Worker + Brave Search）

本專案已加入 `cloudflare-worker.js`，讓閱讀網透過後端搜尋 API 查詢小說／電子書網站。搜尋金鑰不會放在前端或 GitHub。

### 部署搜尋後端
1. 建立或登入 Cloudflare 帳號，開啟 Workers & Pages。
2. 建立一個 Worker，將本 repo 的 `cloudflare-worker.js` 完整內容貼入編輯器並部署。
3. 在 Worker → Settings → Variables and Secrets 新增 Secret：名稱 `BRAVE_API_KEY`，值為 Brave Search API 金鑰，再重新部署。
4. Brave Search API 金鑰請於官方控制台取得；官方要求以 `X-Subscription-Token` 傳送，不能放在前端或公開 repo。
5. 複製 Worker 的 HTTPS 網址，打開閱讀網的「搜尋服務設定」貼上並儲存。

### 搜尋服務說明
- 搜尋 API 回傳公開搜尋結果的標題、摘要、網址及來源標籤，不會抓取或保存小說全文。
- 目前來源白名單：小說狂人、思兔、OOP、Readmoo、Kobo、HyRead、Pubu、BOOK☆WALKER、KadoKado、TAAZE、udn 讀書吧。
- 搜尋結果受搜尋引擎索引與各網站公開可見性影響，不保證每個來源每次都有結果。
- 需要遵守各網站條款、登入／付費限制及著作權；不繞過存取控制。
- Brave Search API 需要啟用方案及 API 金鑰；請在其控制台查看最新價格與額度。不要把金鑰提交到 GitHub。

官方文件：
- https://api-dashboard.search.brave.com/documentation/services/web-search
- https://api-dashboard.search.brave.com/documentation/guides/authentication
- https://developers.cloudflare.com/workers/configuration/environment-variables/
