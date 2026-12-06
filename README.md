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

## 三、員工帳號

管理者登入後，在「後台 → 新增員工帳號」輸入帳號、姓名、初始密碼即可建立。
員工登入時只輸入帳號（不用打 `@checkin.app`）。
忘記密碼時，到 Firebase Console → Authentication 重設。

## 四、上傳到 GitHub 並開啟 Pages

1. 建立 GitHub repository，把 `index.html`、`firestore.rules`、`README.md` 推上去。
2. **Settings → Pages**：Source 選 `main` 分支、根目錄 `/`。
3. 等網址出現（`https://你的帳號.github.io/repo名稱/`）。
4. 用管理者登入，在「後台」最下方會自動產生這個網址的 QR code，列印貼在現場即可。

## 時間計算規則

- **打卡時數**：下班時間 − 上班時間，不做修正。
- **實際工時**：上班時間往後進位到最近的 :00 / :30，下班時間往前捨去到最近的 :00 / :30，再相減。
  - 例：10:20 上班、18:35 下班 → 計算時段 10:30–18:30 → 實際工時 8 小時
  - 例：10:30 整上班、18:29 下班 → 計算時段 10:30–18:00 → 7.5 小時

## 資料結構

- `users/{uid}`：`name`、`username`、`role`（`admin` / `staff`）、`openStart`（上班中才有）
- `logs/{id}`：`uid`、`name`、`start`、`end`、`items[{name, qty}]`、`note`、`punchMin`、`effStart`、`effEnd`、`effMin`
