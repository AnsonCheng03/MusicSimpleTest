# Note by Note — 音樂術語配對

以 React 和 Vite 製作的音樂術語四選一配對遊戲。題庫包含義大利文、法文與德文術語，答錯項目可保存到錯題簿並再次練習。

## 開始使用

需要 Node.js 20.19+ 或 22.12+。

```sh
npm install
npm run dev
```

Vite 會顯示本機網址，通常是 `http://localhost:5173`。PWA 需透過 localhost 或 HTTPS 開啟。正式建置與預覽：

```sh
npm run build
npm run preview
```

首次載入後，服務工作者會快取 React 遊戲檔與題庫，之後可離線使用。Chrome、Edge 和 Safari 可將遊戲加入裝置主畫面或安裝為 App。

## Git hooks

啟用追蹤中的 pre-commit hook：

```sh
./scripts/setup-git-hooks.sh
```

每次提交會執行 `npm run check`，目前以 Vite production build 檢查應用程式。

## 專案結構

- `src/App.jsx`：遊戲、篩選器、錯題簿與 PWA 安裝介面。
- `src/quiz.js`：題目抽選及四個解釋選項的產生邏輯。
- `src/storage.js`：錯題簿的本機儲存。
- `src/vocabulary.js`：178 張術語卡，來源是 `docs/` 中的 Markdown 詞彙表。
- `docs/`：原始 PDF 與對應的 Markdown 詞彙表。
- `public/`：PWA manifest、服務工作者與圖示。
