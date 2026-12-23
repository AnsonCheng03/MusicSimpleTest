# Note by Note — 音樂術語配對

以 React、Three.js 和 Vite 製作的全螢幕音樂術語練習遊戲。設定中的全域顯示模式可切換有 3D 迷霧森林與角色的冒險畫面，或使用純色靜態畫面的簡單答題。兩種模式都會混合義大利文、法文與德文術語，並沿用相同的錯題和學習進度紀錄。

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

首次載入後，服務工作者會快取 React、Three.js 遊戲檔與題庫，之後可離線使用。Chrome、Edge 和 Safari 可將遊戲加入裝置主畫面或安裝為 App。

## 遊戲回饋

答對會獲得持續累積的 XP 和金幣、連答積分並恢復一顆心心；小豆會隨機施放直線、拋物線或迴旋飛行技能，命中史萊姆後觸發星光特效。答錯時史萊姆會用三種飛行招式之一反擊小豆，命中時場景震動。答錯也會取消該詞的記憶狀態並記入術語圖鑑。LV 1–10 依目前整份詞庫的記憶進度計算，全部記住時達到 LV 10；新增術語會自動納入總進度。HP 歸零不會中斷任務，答對可補回心心。

題目抽選會依答題記錄調整：已記住的詞出現機率較低；答錯的詞會提高，連續答錯越多加權越高。答錯後首次答對的詞會保留較高權重，直到再答對一次。每輪不會重複同一詞，抽選時會優先避開最近三分鐘出現的詞，避免短時間連續遇到。

主畫面切換和任務完成會以短淡入淡出轉場；題目與筆記內容只在內容區淡出，讓 HUD 保持固定。設定和確認視窗直接疊在目前畫面上，不會帶動背景移動。

## 簡單答題

在設定中選擇「簡單答題」會將純色、無動畫的畫面套用到主畫面、冒險筆記和題目，不顯示森林、角色、攻擊特效或 RPG HUD。每題仍有四個英文解釋選項，答錯時會直接顯示正確答案；答題紀錄、錯題簿和已記住術語的進度與冒險畫面共用。偏好會儲存於裝置，也可以用 `?mode=simple` 開啟簡單答題模式。按 `Escape` 或畫面上的「離開」可返回主畫面。

## 操作

- 點選遊戲畫面中的四個答案，或按鍵盤 `1` 至 `4`。
- 作答後點選下一回合，或按 `Enter`。
- 冒險筆記只從主畫面開啟，預設可瀏覽全部術語，並可切換成只看錯題；用左右方向鍵切換術語。
- 設定和清空圖鑑確認都在遊戲內完成。畫面固定於視窗，不使用頁面捲動。

## 部署到 GitHub Pages（PWA）

此專案會透過 GitHub Actions 建置並發佈到 GitHub Pages。第一次設定時，請在 GitHub repository 的 **Settings → Pages → Build and deployment** 將 **Source** 設為 **GitHub Actions**。之後推送到 `main` 分支會自動執行 `npm ci`、`npm run check` 並發佈 `dist/`；也可以從 **Actions** 手動執行部署工作流程。Pull request 會執行建置檢查，但不會發佈網站。

部署完成後，網站網址通常是 `https://<GitHub 帳號>.github.io/<repository 名稱>/`。GitHub Pages 提供 HTTPS，使用者可在支援的瀏覽器安裝 PWA；第一次載入後，服務工作者會快取遊戲，供離線使用。

## Git hooks

啟用追蹤中的 pre-commit hook：

```sh
./scripts/setup-git-hooks.sh
```

每次提交會執行 `npm run check`，目前以 Vite production build 檢查應用程式。

## 專案結構

- `src/App.jsx`：遊戲狀態、答題獎勵、錯題簿和 PWA 安裝狀態。
- `src/gameCanvas.js`：canvas 遊戲模組的相容匯出入口。
- `src/gameCanvas/runtime.js`：renderer、畫面轉場、動畫循環和尺寸更新。
- `src/gameCanvas/world.js`、`src/gameCanvas/scene.js`：森林場景組裝與 Three.js 物件。
- `src/gameCanvas/uiScene.js`、`src/gameCanvas/drawing.js`：canvas 圖層、文字、按鈕和共用繪圖工具。
- `src/gameCanvas/input.js`：canvas 指標和鍵盤操作。
- `src/gameCanvas/screens/`：冒險、簡單答題及設定畫面的繪製。
- `src/quiz.js`：題目抽選及四個解釋選項的產生邏輯。
- `src/storage.js`：錯題簿與玩家 XP、金幣、關卡進度的本機儲存。
- `src/vocabulary.js`：178 張術語卡，來源是 `docs/` 中的 Markdown 詞彙表。
- `docs/`：原始 PDF 與對應的 Markdown 詞彙表。
- `public/`：PWA manifest、服務工作者與圖示。
