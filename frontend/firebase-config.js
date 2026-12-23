// Firebase 客户端公开配置（项目：china-footprints · Spark 免费计划）
// 真正保护你数据隐私的是 firestore.rules（按 Google 登录 uid 硬隔离）。
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyB7AFnFF5qmvR59tXqnmBpoCQOL53knp4k",
  authDomain: "china-footprints.firebaseapp.com",
  projectId: "china-footprints",
  storageBucket: "china-footprints.firebasestorage.app",
  messagingSenderId: "944785199212",
  appId: "1:944785199212:web:c36379684f9426f47d8849",
};

window.isFirebaseConfigured = function () {
  const cfg = window.FIREBASE_CONFIG;
  return Boolean(cfg && cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId);
};
