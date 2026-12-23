// 后端 API 地址配置（前后端分离）
// - 本地开发：自动连接 http://localhost:8080
// - 生产环境：部署 Cloud Run 后端后，把下面 PROD_API_BASE_URL 换成你的 Cloud Run URL
const PROD_API_BASE_URL = "";

window.getApiBaseUrl = function () {
  if (PROD_API_BASE_URL) return PROD_API_BASE_URL.replace(/\/$/, "");
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") {
    return "http://localhost:8080";
  }
  return "";
};
