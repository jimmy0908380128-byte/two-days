# 豬狗不如

兩個人共用的手機 App：帳本、行事曆、課表、考試週、旅遊、今天吃什麼、我家那隻、便利貼、待辦、願望、相簿、每日一問、通知。

這個資料夾是公開的，不要放配對代碼或搬家檔。

## 1. 放上 GitHub Pages
1. GitHub 右上角 **+** → **New repository**，名稱 `two-days`，選 **Public**，按 **Create repository**。
2. 按 **uploading an existing file**，把這個資料夾**裡面的全部東西**拖進去（包含 `eat`、`pet`、`trip`、`lib`、`icons` 資料夾），按 **Commit changes**。
3. **Settings** → **Pages** → Branch 選 **main**、**/ (root)** → **Save**。
4. 等一兩分鐘，打開 `https://jimmy0908380128-byte.github.io/two-days/`。

Firebase 沿用「今天吃什麼」的專案和規則，不用另外設定。

## 2. 手機安裝
- **Android**：用 Chrome 打開網址 → 右上角 ⋮ → **安裝應用程式**。
- **iPhone**：用 Safari 打開網址 → 分享 → **加入主畫面**。之後都從主畫面的圖示打開。
- 輸入「今天吃什麼」原本的配對代碼，再選這支手機是誰的。

## 3. 匯入搬家檔（只要其中一支手機做一次）
小窩 → 設定 → 匯入搬家檔，選 `搬家檔.json`。

## 4. 手機通知

通知由 Cloudflare Worker `two-days-push` 發出，程式是 `push-worker.js`，裡面沒有金鑰。

- KV 綁定：變數名稱 `KV`，命名空間 `two-days-push`（放它自己產生的金鑰和要提醒的配對）。
- 排程兩個：`0 0 * * *`（台灣早上 8 點的整理）、`*/15 * * * *`（行程開始前一小時內的提醒）。
- KV 裡的 `vapid` 不要刪，刪掉後兩支手機都要重新開啟通知。
- 兩支手機各自到 小窩 → 設定 按 **開啟通知**，再按 **傳一則測試**。測試成功過，早上和開始前的提醒才會開始。

## 修改
| 想改什麼 | 檔案 |
|---|---|
| 首頁、帳本、行程、旅遊、小窩 | `app.js`，外觀在 `index.html` |
| 每日一問的題目 | `questions.js`，新題目加在最後面 |
| 今天吃什麼 | `eat/` |
| 我家那隻；衣服在 `wear.js` | `pet/` |
| 宜蘭行程、地圖、手帳 | `trip/` |
| 雲端同步 | `cloud.js` |
| 行事曆的重複規則 | `repeat.js` |

改完要把 `sw.js` 裡的版本加 1，例如 `td-1` 改成 `td-2`，手機才會換成新版。
