# 足迹 · 中国（China Footprints）

一个温暖、轻量的个人中国旅行足迹地图。点击点亮去过的 34 个省级行政区，支持 **Google 登录、按账号隐私隔离的 Firestore 云端同步、本地 JSON 备份**，以及 **BYOK（自备 Key）Gemini AI 助手**。

- 在线地址：**[https://china-footprints.web.app](https://china-footprints.web.app)**

---

## 核心功能

- **真实 34 省中国地图**：本地内置标准省级 GeoJSON（含南海诸岛）与 ECharts，支持滚轮缩放、拖拽、悬浮提示与状态筛选。
- **一键快速点亮**：开启「快速点亮」后，单击省份直接循环切换 `未去过 → 已去过 → 路过/转机 → 未去过`。日期、城市、备注全部可选，记不清时间也能轻松标亮。
- **按大区省份清单**：7 大区 34 省按钮化勾选，方便快速点亮北京、上海、天津、香港、澳门等地图上较小的区域。
- **未登录首页 + 隐私硬隔离**：未登录时仅展示项目介绍与静态示例预览；登录 Google 后按 `users/{uid}` 隔离读写（由 `firestore.rules` 强校验），每个人保存自己的足迹，互不可见。
- **AI 旅行助手（BYOK，自备 Key）**：
  - 用户填入自己的 [Google AI Studio](https://aistudio.google.com/apikey) Gemini API Key（默认使用 `gemini-3.5-flash-lite`）
  - **Key 仅保存在当前浏览器 `localStorage`，不进源码、不上传 Firestore**
  - 支持：**一句话批量点亮**、**下一站推荐**、**足迹总结文案**
- **零成本运行**：基于 Firebase **Spark 免费计划（$0/月，无需绑卡）**。

---

## 目录结构

```text
china-footprints/
├── frontend/                  # 静态前端（托管于 Firebase Hosting）
│   ├── index.html             # 未登录首页 + 登录态主界面 + AI 助手弹窗
│   ├── styles.css             # 温暖手账风样式
│   ├── app.js                 # 地图交互、快速点亮、清单、备份与 AI 事件
│   ├── ai-assistant.js        # BYOK Gemini API 助手（Key 仅存本地）
│   ├── firebase-config.js     # Firebase Web 客户端公开配置
│   ├── firebase-sync.js       # Firebase Auth + Firestore 按 uid 读写
│   ├── api-config.js          # 可选：未来接独立后端时的 API 地址配置
│   └── assets/
│       ├── china.json         # 标准 34 省中国 GeoJSON
│       └── echarts.min.js     # 本地内置 ECharts
│
├── backend/                   # 可选：独立 Node.js + Express + Cloud Run 参考骨架
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│
├── firebase.json              # Hosting（public -> frontend/）与规则配置
├── firestore.rules            # Firestore 按 uid 严格隔离安全规则
├── FIREBASE_SETUP.md          # 从零搭建 Firebase Spark 免费项目的步骤
└── ARCHITECTURE.md            # 可选前后端分离部署说明
```

---

## 本地运行

```bash
python3 -m http.server 8765 --directory frontend
```

浏览器打开 [http://localhost:8765](http://localhost:8765) 即可预览（可点「先本地试用看看」免登录体验全部界面功能）。

## 部署到你自己的 Firebase

详见 [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)：
1. 在 Firebase Console 新建项目（选择 **Spark 免费计划**）。
2. 开启 **Authentication（Google 登录）** 与 **Firestore Database（`nam5` / `us-central1`）**。
3. 把 Web 应用配置填入 `frontend/firebase-config.js`。
4. 部署：
   ```bash
   npx firebase-tools deploy --only hosting,firestore:rules --project <你的项目ID>
   ```

---

## 隐私与安全说明

- `frontend/firebase-config.js` 中为 Firebase Web SDK **公开客户端配置**，数据访问权限由 [firestore.rules](./firestore.rules) 强制校验（`request.auth != null && request.auth.uid == userId`）。
- 仓库中不包含任何 Google AI Studio API Key、服务账号私钥或个人旅行数据。
