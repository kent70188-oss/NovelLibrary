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
