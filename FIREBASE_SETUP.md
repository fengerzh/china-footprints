# Firebase 免费部署指南（Spark 计划 · \$0/月）

无需绑结算账号、无需绑信用卡，4 步即可上线并启用 Google 登录 + 按账号隐私隔离存储：

## 1. 创建 Firebase 项目
1. 打开 [Firebase Console](https://console.firebase.google.com/)
2. 点击「添加项目」（例如命名为 `my-china-footprints`），选择 **Spark 免费计划**（不绑卡）。

## 2. 开启 Google 登录
1. 左侧菜单 → **Authentication** → **开始使用**
2. 登录方法（Sign-in method）→ 启用 **Google** → 填入你的邮箱作为项目支持邮箱 → 保存。

## 3. 创建 Firestore 数据库（务必选免费区）
1. 左侧菜单 → **Firestore Database** → **创建数据库**
2. 位置选择 **`nam5 (us-central)`** 或 **`us-central1`**（落在 Always Free 永久免费区）
3. 模式选「以正式版模式启动」（我们本地已写好更安全的 `firestore.rules`）。

## 4. 填入配置并上线
1. 项目设置（齿轮图标）→ **常规** → 往下滑「你的应用」→ 添加 **Web 应用（`</>`）**
2. 把拿到的 `firebaseConfig` 字段填入本项目根目录的 `firebase-config.js`
3. 在本目录执行部署（如未装 CLI：`npm install -g firebase-tools`）：
   ```bash
   firebase login
   firebase use --add   # 选择你刚建的项目
   firebase deploy
   ```
4. 部署完成后打开生成的 `https://<你的项目>.web.app` 即可用 Google 账号登录使用！
   > 如果你的域名不是默认的 `localhost`，记得去 **Authentication → 设置 → 已获授权的网域** 确认 `<你的项目>.web.app` 在列表里（Firebase 默认会自动加上）。
