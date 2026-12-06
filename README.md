# 掃碼打卡系統

純前端（`index.html`）＋ Firebase（Authentication + Firestore），可直接用 GitHub Pages 託管。

## 一、建立 Firebase

1. 到 Firebase Console 建立專案。
2. **Authentication → 登入方式**：啟用「電子郵件/密碼」。
3. **Firestore Database**：建立資料庫（正式模式即可）。
4. **Firestore → 規則**：把 `firestore.rules` 的內容整份貼上並發布。
5. **專案設定 → 一般 → 你的應用程式 → 網頁應用程式**：註冊後複製 `firebaseConfig`，貼到 `index.html` 最上方的 `firebaseConfig` 區塊。

> Firebase 的 apiKey 本來就會公開在前端，不是機密。資料安全靠的是第 4 步的規則，所以規則一定要貼。

## 二、建立第一個管理者（只需做一次）

1. **Authentication → 使用者 → 新增使用者**：
   電子郵件填 `admin@checkin.app`，設定密碼。複製這個使用者的 **UID**。
2. **Firestore → 新增集合 `users`**，文件 ID 貼上剛才的 UID，欄位：
   - `name`（字串）：管理者
   - `username`（字串）：admin
   - `role`（字串）：admin

之後用帳號 `admin` ＋ 你設定的密碼登入，就會看到「後台」分頁。

## 三、員工帳號與類型

管理者登入後，在「後台 → 新增員工帳號」輸入帳號、姓名、初始密碼，並選擇類型：

- **車工**：上班打卡後，必須填寫至少一項完成內容（項目＋數量）才能下班打卡。
- **正職**：只需要上、下班打卡，不用填內容。

「後台 → 員工資料」可以隨時修改員工的類型、姓名，或停用／啟用帳號（停用後無法登入與打卡，歷史紀錄保留）。
員工登入時只輸入帳號（不用打 `@checkin.app`）。
忘記密碼時，到 Firebase Console → Authentication 重設。

> 管理者帳號若沒有設定 `type`，視為正職，只需要打卡。

## 四、上傳到 GitHub 並開啟 Pages

1. 建立 GitHub repository，把這個資料夾內的**所有檔案**（`index.html`、`manifest.webmanifest`、`sw.js`、四張 `.png` 圖示等）推上去。
2. **Settings → Pages**：Source 選 `main` 分支、根目錄 `/`。
3. 等網址出現（`https://你的帳號.github.io/repo名稱/`）。
4. 用管理者登入，在「後台」最下方會自動產生這個網址的 QR code，列印貼在現場即可。

## 安裝成手機 App（PWA）

專案已包含 `manifest.webmanifest`、`sw.js` 與圖示，部署到 GitHub Pages 後員工就能安裝：

- **Android（Chrome）**：開啟網址 → 選單 → 「安裝應用程式」（或「加到主畫面」）。
- **iPhone（Safari）**：開啟網址 → 分享按鈕 → 「加入主畫面」。必須用 Safari，其他瀏覽器不行。

安裝後主畫面會出現「打卡」圖示，開啟時是全螢幕、沒有網址列。

注意：
- 打卡與登入都需要網路，離線時只能開啟畫面。
- 之後修改了 `index.html`，請把 `sw.js` 第一行的 `VER` 版本號改掉（例如 `checkin-v2`），員工才會拿到新版。
- 所有檔案要放在同一個資料夾（repo 根目錄）。

## 時間計算規則

- **打卡時數**：下班時間 − 上班時間，不做修正。
- **實際工時**：上班時間往後進位到最近的 :00 / :30，下班時間往前捨去到最近的 :00 / :30，再相減。
  - 例：10:20 上班、18:35 下班 → 計算時段 10:30–18:30 → 實際工時 8 小時
  - 例：10:30 整上班、18:29 下班 → 計算時段 10:30–18:00 → 7.5 小時

## 資料結構

- `users/{uid}`：`name`、`username`、`role`（`admin` / `staff`）、`type`（`worker` 車工 / `regular` 正職）、`active`（`false` 為停用）、`openStart`（上班中才有）
- `logs/{id}`：`uid`、`name`、`type`、`start`、`end`、`items[{name, qty}]`、`note`、`punchMin`、`effStart`、`effEnd`、`effMin`
