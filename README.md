# 豬狗不如

兩個人共用的手機 App：帳本、行事曆、課表、考試週、旅遊、今天吃什麼、我家那隻、便利貼、待辦、願望、相簿、每日一問、通知。

這個資料夾是公開的，不要放配對代碼、搬家檔或 `push-worker.js`。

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
1. 到 https://dash.cloudflare.com 註冊免費帳號。
2. 在 **Workers** 建立一個新的 Worker（Hello World 範本），名稱 `two-days-push`，按 **Deploy**。
3. 按 **Edit code**，刪掉原本的內容，貼上整份 `push-worker.js`，把 `ROOM` 換成你們的配對代碼，按 **Deploy**。
4. 在這個 Worker 的 **Settings** 找到 **Trigger Events**（或 Triggers），加兩個 **Cron**：
   - `0 0 * * *`：每天早上 8 點的提醒
   - `*/15 * * * *`：有寫時間的行程，開始前約一小時提醒
5. 複製 Worker 的網址（`https://two-days-push.….workers.dev`），貼到 App 的 小窩 → 設定 → 進階。
6. 兩支手機各自到設定按 **開啟通知**，再按 **傳一則測試**。

## 修改
| 想改什麼 | 檔案 |
|---|---|
| 首頁、帳本、行程、旅遊、小窩 | `app.js`，外觀在 `index.html` |
| 每日一問的題目 | `app.js` 裡的 `QS` |
| 今天吃什麼 | `eat/` |
| 我家那隻；衣服在 `wear.js` | `pet/` |
| 宜蘭行程、地圖、手帳 | `trip/` |
| 雲端同步 | `cloud.js` |
| 行事曆的重複規則 | `repeat.js` |

改完要把 `sw.js` 裡的版本加 1，例如 `td-1` 改成 `td-2`，手機才會換成新版。
