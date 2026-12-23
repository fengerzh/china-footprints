# 足迹 · 中国 — 前后端分离架构说明

```text
china-footprints/
├── frontend/                  # 静态前端（托管于 Firebase Hosting）
│   ├── index.html             # 未登录首页 + 登录态主界面
│   ├── styles.css
│   ├── app.js
│   ├── api-config.js          # 后端 API 地址配置（本地自动连 :8080）
│   ├── firebase-config.js     # Firebase 客户端 Auth 配置
│   ├── firebase-sync.js       # Google 登录 + Bearer ID Token 请求后端 API
│   └── assets/
│       ├── china.json         # 标准 34 省真实中国 GeoJSON
│       └── echarts.min.js     # 本地内置 ECharts
│
├── backend/                   # 独立 Node.js REST API（可部署 Cloud Run）
│   ├── package.json
│   ├── Dockerfile
│   ├── .dockerignore
│   └── src/
│       ├── server.js          # Express API (/api/health, /api/footprints)
│       ├── firebase.js        # Firebase Admin SDK 初始化
│       ├── provinces.js       # 34 省白名单与输入校验
│       └── middleware/
│           └── auth.js        # verifyIdToken 鉴权中间件
│
├── firebase.json              # Hosting public -> frontend/
├── .firebaserc                # 默认项目 china-footprints
└── firestore.rules            # Firestore 兜底安全规则
```

## API 接口

| 方法 | 路径 | 鉴权 | 说明 |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | 公开 | 服务健康检查 |
| `GET` | `/api/footprints` | `Bearer <ID Token>` | 获取当前登录用户的足迹 |
| `PUT` | `/api/footprints` | `Bearer <ID Token>` | 全量覆盖（导入备份/首次迁移） |
| `PATCH` | `/api/footprints/:province` | `Bearer <ID Token>` | 原子更新单个省份 |

## 本地开发

```bash
# 1. 启动后端 API (端口 8080)
cd backend && npm install && npm start

# 2. 启动前端静态服务 (端口 8765)
python3 -m http.server 8765 --directory frontend
```

## 未来部署到 Cloud Run（需先开启 Blaze 计划并设预算告警）

```bash
gcloud run deploy china-footprints-api \
  --source ./backend \
  --project china-footprints \
  --region us-central1 \
  --allow-unauthenticated \
  --max-instances 1
```
部署后把生成的 Cloud Run URL 填进 `frontend/api-config.js` 的 `PROD_API_BASE_URL`，再执行：
```bash
env -u HTTPS_PROXY -u HTTP_PROXY -u ALL_PROXY npx firebase-tools deploy --only hosting,firestore:rules --project china-footprints
```
