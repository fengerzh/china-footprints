// Firebase Auth (Google 登录) + Firestore (按 uid 隐私隔离直连存储 · Spark 免费计划 $0/月)
// 采用官方 ES Module CDN，无需 npm 构建即可直接部署到 Firebase Hosting

const FIREBASE_VERSION = "10.14.1";

let sdk = null;
let auth = null;
let db = null;
let initialized = false;

async function ensureInitialized() {
  if (initialized) return true;
  if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
    return false;
  }

  const [{ initializeApp }, authMod, fsMod] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-firestore.js`),
  ]);

  const app = initializeApp(window.FIREBASE_CONFIG);
  auth = authMod.getAuth(app);
  db = fsMod.getFirestore(app);
  sdk = { authMod, fsMod };
  initialized = true;
  return true;
}

window.FootprintCloud = {
  isConfigured() {
    return Boolean(window.isFirebaseConfigured && window.isFirebaseConfigured());
  },

  async init(onAuthChange) {
    const ok = await ensureInitialized();
    if (!ok) {
      return { configured: false };
    }
    sdk.authMod.onAuthStateChanged(auth, (user) => {
      onAuthChange(user || null);
    });
    return { configured: true };
  },

  async signInWithGoogle() {
    const ok = await ensureInitialized();
    if (!ok) {
      const err = new Error("FIREBASE_NOT_CONFIGURED");
      err.code = "FIREBASE_NOT_CONFIGURED";
      throw err;
    }
    const provider = new sdk.authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const cred = await sdk.authMod.signInWithPopup(auth, provider);
    return cred.user;
  },

  async signOut() {
    if (!initialized || !auth) return;
    await sdk.authMod.signOut(auth);
  },

  async loadUserRecords(uid) {
    const ok = await ensureInitialized();
    if (!ok || !uid) return null;
    const ref = sdk.fsMod.doc(db, "users", uid, "data", "footprints");
    const snap = await sdk.fsMod.getDoc(ref);
    if (!snap.exists()) {
      return { exists: false, records: {}, cityRecords: {}, worldRecords: {} };
    }
    const data = snap.data() || {};
    return {
      exists: true,
      records: data.records && typeof data.records === "object" ? data.records : {},
      cityRecords: data.cityRecords && typeof data.cityRecords === "object" ? data.cityRecords : {},
      worldRecords: data.worldRecords && typeof data.worldRecords === "object" ? data.worldRecords : {},
      updatedAt: data.updatedAt || null,
    };
  },

  async saveUserRecords(uid, records, worldRecords, cityRecords) {
    const ok = await ensureInitialized();
    if (!ok || !uid) return false;
    const ref = sdk.fsMod.doc(db, "users", uid, "data", "footprints");
    await sdk.fsMod.setDoc(
      ref,
      {
        version: 3,
        records: records || {},
        cityRecords: cityRecords || {},
        worldRecords: worldRecords || {},
        updatedAt: sdk.fsMod.serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  },
};
