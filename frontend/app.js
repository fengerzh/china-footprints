(() => {
  const LOCAL_STORAGE_KEY = "china_footprints_v1";
  const SAMPLE_FLAG_KEY = "china_footprints_sample_dismissed_v1";

  const PROVINCE_META = [
    // 华北
    { name: "北京市", short: "北京", region: "华北" },
    { name: "天津市", short: "天津", region: "华北" },
    { name: "河北省", short: "河北", region: "华北" },
    { name: "山西省", short: "山西", region: "华北" },
    { name: "内蒙古自治区", short: "内蒙古", region: "华北" },
    // 东北
    { name: "辽宁省", short: "辽宁", region: "东北" },
    { name: "吉林省", short: "吉林", region: "东北" },
    { name: "黑龙江省", short: "黑龙江", region: "东北" },
    // 华东
    { name: "上海市", short: "上海", region: "华东" },
    { name: "江苏省", short: "江苏", region: "华东" },
    { name: "浙江省", short: "浙江", region: "华东" },
    { name: "安徽省", short: "安徽", region: "华东" },
    { name: "福建省", short: "福建", region: "华东" },
    { name: "江西省", short: "江西", region: "华东" },
    { name: "山东省", short: "山东", region: "华东" },
    // 中南
    { name: "河南省", short: "河南", region: "中南" },
    { name: "湖北省", short: "湖北", region: "中南" },
    { name: "湖南省", short: "湖南", region: "中南" },
    { name: "广东省", short: "广东", region: "中南" },
    { name: "广西壮族自治区", short: "广西", region: "中南" },
    { name: "海南省", short: "海南", region: "中南" },
    // 西南
    { name: "重庆市", short: "重庆", region: "西南" },
    { name: "四川省", short: "四川", region: "西南" },
    { name: "贵州省", short: "贵州", region: "西南" },
    { name: "云南省", short: "云南", region: "西南" },
    { name: "西藏自治区", short: "西藏", region: "西南" },
    // 西北
    { name: "陕西省", short: "陕西", region: "西北" },
    { name: "甘肃省", short: "甘肃", region: "西北" },
    { name: "青海省", short: "青海", region: "西北" },
    { name: "宁夏回族自治区", short: "宁夏", region: "西北" },
    { name: "新疆维吾尔自治区", short: "新疆", region: "西北" },
    // 港澳台
    { name: "香港特别行政区", short: "香港", region: "港澳台" },
    { name: "澳门特别行政区", short: "澳门", region: "港澳台" },
    { name: "台湾省", short: "台湾", region: "港澳台" },
  ];

  const REGION_ORDER = ["华北", "东北", "华东", "中南", "西南", "西北", "港澳台"];
  const META_BY_NAME = new Map(PROVINCE_META.map((p) => [p.name, p]));

  const WORLD_META = Object.entries(window.WORLD_COUNTRY_MAP || {}).map(([name, info]) => ({
    name,
    short: info.zh,
    zh: info.zh,
    region: info.region,
  }));
  const WORLD_REGION_ORDER = window.WORLD_REGION_ORDER || ["亚洲", "欧洲", "北美洲", "南美洲", "大洋洲", "非洲"];
  const WORLD_META_BY_NAME = new Map(WORLD_META.map((c) => [c.name, c]));

  const CITY_META = Object.entries(window.CHINA_CITY_MAP || {}).map(([name, info]) => ({
    name,
    short: info.short,
    province: info.province,
    region: info.province,
    bigRegion: info.region,
  }));
  const CITY_PROVINCE_ORDER = PROVINCE_META.map((p) => p.name);
  const CITY_META_BY_NAME = new Map(CITY_META.map((c) => [c.name, c]));

  const SAMPLE_CITY_DATA = {
    "北京市": { status: "visited", when: "2023-10", cities: ["故宫", "颐和园"], note: "秋天的银杏很好看。" },
    "上海市": { status: "visited", when: "早年去过", cities: ["外滩", "静安"], note: "" },
    "成都市": { status: "visited", when: "2024-05", cities: ["宽窄巷子", "熊猫基地"], note: "火锅和茶馆太舒服了。" },
    "乐山市": { status: "visited", when: "2024-05", cities: ["乐山大佛"], note: "" },
    "阿坝藏族羌族自治州": { status: "visited", when: "2024-05", cities: ["九寨沟"], note: "" },
    "大理白族自治州": { status: "visited", when: "2025-10", cities: ["洱海", "喜洲"], note: "" },
    "丽江市": { status: "visited", when: "2025-10", cities: ["古城"], note: "" },
    "杭州市": { status: "visited", when: "", cities: ["西湖"], note: "" },
    "广州市": { status: "transit", when: "2024", cities: ["白云机场"], note: "转机吃早茶。" },
  };

  const SAMPLE_DATA = {
    "北京市": { status: "visited", when: "2023-10", cities: ["故宫", "颐和园"], note: "秋天的银杏很好看。" },
    "上海市": { status: "visited", when: "早年去过", cities: ["外滩", "静安"], note: "" },
    "四川省": { status: "visited", when: "2024-05", cities: ["成都", "九寨沟", "乐山"], note: "火锅和茶馆太舒服了，下次想去川西。" },
    "云南省": { status: "visited", when: "2025-10", cities: ["大理", "丽江"], note: "洱海骑行一整天。" },
    "浙江省": { status: "visited", when: "", cities: ["杭州"], note: "" },
    "广东省": { status: "transit", when: "2024", cities: ["广州"], note: "转机顺便吃了一顿早茶。" },
  };

  const SAMPLE_WORLD_DATA = {
    "China": { status: "visited", when: "", cities: ["北京", "上海", "成都"], note: "家乡主场。" },
    "Japan": { status: "visited", when: "2024-04", cities: ["东京", "京都"], note: "樱花季非常治愈。" },
    "Thailand": { status: "visited", when: "2023", cities: ["清迈"], note: "" },
    "Singapore": { status: "transit", when: "2024", cities: ["樟宜机场"], note: "转机顺便逛了半天。" },
  };

  const HERO_PREVIEW_VISITED = new Set([
    "北京市",
    "上海市",
    "浙江省",
    "四川省",
    "云南省",
    "陕西省",
    "新疆维吾尔自治区",
  ]);
  const HERO_PREVIEW_TRANSIT = new Set(["广东省", "湖北省"]);

  let state = {
    scope: "china", // "china" | "cities" | "world"
    records: {},
    cityRecords: {},
    worldRecords: {},
    selected: "四川省",
    selectedCity: "成都市",
    selectedWorld: "Japan",
    quickMode: true,
    filter: "all",
    checklistSearch: "",
    activeView: "map",
    isSample: false,
    user: null, // Firebase user when signed in
    inApp: false, // true when signed in OR local trial mode
    trialMode: false,
    pendingLocalMigration: null,
  };

  let chinaGeoJson = null;
  let chinaCitiesGeoJson = null;
  let worldGeoJson = null;
  let mainChart = null;
  let heroChart = null;
  let toastTimer = null;
  let cloudSaveTimer = null;

  const els = {
    // Landing
    landingView: document.getElementById("landingView"),
    landingTopLoginBtn: document.getElementById("landingTopLoginBtn"),
    landingLoginBtn: document.getElementById("landingLoginBtn"),
    landingTrialBtn: document.getElementById("landingTrialBtn"),
    heroPreviewMap: document.getElementById("heroPreviewMap"),
    // Setup modal
    setupModal: document.getElementById("setupModal"),
    closeSetupModalBtn: document.getElementById("closeSetupModalBtn"),
    setupEnterTrialBtn: document.getElementById("setupEnterTrialBtn"),
    setupDismissBtn: document.getElementById("setupDismissBtn"),
    // App
    appView: document.getElementById("appView"),
    syncStatusText: document.getElementById("syncStatusText"),
    userAvatar: document.getElementById("userAvatar"),
    userBadge: document.getElementById("userBadge"),
    authActionBtn: document.getElementById("authActionBtn"),
    navTabs: document.querySelectorAll(".nav-tab"),
    views: {
      map: document.getElementById("view-map"),
      list: document.getElementById("view-list"),
      backup: document.getElementById("view-backup"),
    },
    quickModeBtn: document.getElementById("quickModeBtn"),
    quickModeLabel: document.getElementById("quickModeLabel"),
    migrateBanner: document.getElementById("migrateBanner"),
    migrateCount: document.getElementById("migrateCount"),
    migrateBtn: document.getElementById("migrateBtn"),
    dismissMigrateBtn: document.getElementById("dismissMigrateBtn"),
    sampleBanner: document.getElementById("sampleBanner"),
    clearSampleBtn: document.getElementById("clearSampleBtn"),
    dismissSampleBtn: document.getElementById("dismissSampleBtn"),
    statPrimaryLabel: document.getElementById("statPrimaryLabel"),
    statPrimaryUnit: document.getElementById("statPrimaryUnit"),
    statTransitUnit: document.getElementById("statTransitUnit"),
    statRemainingUnit: document.getElementById("statRemainingUnit"),
    statVisited: document.getElementById("statVisited"),
    statPercent: document.getElementById("statPercent"),
    progressFill: document.getElementById("progressFill"),
    statTransit: document.getElementById("statTransit"),
    statCities: document.getElementById("statCities"),
    statRemaining: document.getElementById("statRemaining"),
    statSaveHint: document.getElementById("statSaveHint"),
    scopeBtns: document.querySelectorAll(".scope-btn[data-scope]"),
    filterPills: document.querySelectorAll(".pill[data-filter]"),
    filterCountAll: document.getElementById("filterCountAll"),
    filterCountVisited: document.getElementById("filterCountVisited"),
    filterCountTransit: document.getElementById("filterCountTransit"),
    filterCountUnvisited: document.getElementById("filterCountUnvisited"),
    resetZoomBtn: document.getElementById("resetZoomBtn"),
    zoomInBtn: document.getElementById("zoomInBtn"),
    zoomOutBtn: document.getElementById("zoomOutBtn"),
    chinaMap: document.getElementById("chinaMap"),
    mapTip: document.getElementById("mapTip"),
    detailRegion: document.getElementById("detailRegion"),
    detailName: document.getElementById("detailName"),
    detailBadge: document.getElementById("detailBadge"),
    statusBtns: document.querySelectorAll(".status-btn[data-status]"),
    whenInput: document.getElementById("whenInput"),
    cityInput: document.getElementById("cityInput"),
    addCityBtn: document.getElementById("addCityBtn"),
    cityChips: document.getElementById("cityChips"),
    noteInput: document.getElementById("noteInput"),
    saveIndicator: document.getElementById("saveIndicator"),
    checklistTitle: document.getElementById("checklistTitle"),
    checklistSubtitle: document.getElementById("checklistSubtitle"),
    checklistSearchInput: document.getElementById("checklistSearchInput"),
    regionGroups: document.getElementById("regionGroups"),
    exportBtn: document.getElementById("exportBtn"),
    importInput: document.getElementById("importInput"),
    copyJsonBtn: document.getElementById("copyJsonBtn"),
    jsonPreview: document.getElementById("jsonPreview"),
    loadDemoBtn: document.getElementById("loadDemoBtn"),
    clearAllBtn: document.getElementById("clearAllBtn"),
    toast: document.getElementById("toast"),
  };

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  function storageKey() {
    return state.user ? `${LOCAL_STORAGE_KEY}_uid_${state.user.uid}` : LOCAL_STORAGE_KEY;
  }

  function readLocalPayload(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      return {
        records: parsed.records && typeof parsed.records === "object" ? parsed.records : {},
        cityRecords: parsed.cityRecords && typeof parsed.cityRecords === "object" ? parsed.cityRecords : {},
        worldRecords: parsed.worldRecords && typeof parsed.worldRecords === "object" ? parsed.worldRecords : {},
        isSample: Boolean(parsed._isSample),
      };
    } catch {
      return null;
    }
  }

  function writeLocalPayload(key, records, worldRecords, cityRecords, isSample) {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          version: 3,
          _isSample: isSample,
          updatedAt: new Date().toISOString(),
          records,
          cityRecords: cityRecords || {},
          worldRecords: worldRecords || {},
        })
      );
    } catch (e) {
      console.warn("localStorage write failed:", e);
    }
  }

  function loadLocalTrialRecords() {
    const saved = readLocalPayload(LOCAL_STORAGE_KEY);
    if (saved) {
      state.records = saved.records;
      state.cityRecords = saved.cityRecords || {};
      state.worldRecords = saved.worldRecords || {};
      state.isSample = saved.isSample;
    } else {
      state.records = structuredClone(SAMPLE_DATA);
      state.cityRecords = structuredClone(SAMPLE_CITY_DATA);
      state.worldRecords = structuredClone(SAMPLE_WORLD_DATA);
      state.isSample = true;
    }
  }

  function activeMetaList() {
    if (state.scope === "world") return WORLD_META;
    if (state.scope === "cities") return CITY_META;
    return PROVINCE_META;
  }

  function activeMetaByName() {
    if (state.scope === "world") return WORLD_META_BY_NAME;
    if (state.scope === "cities") return CITY_META_BY_NAME;
    return META_BY_NAME;
  }

  function activeRegionOrder() {
    if (state.scope === "world") return WORLD_REGION_ORDER;
    if (state.scope === "cities") return CITY_PROVINCE_ORDER;
    return REGION_ORDER;
  }

  function activeRecordsMap() {
    if (state.scope === "world") return state.worldRecords;
    if (state.scope === "cities") return state.cityRecords;
    return state.records;
  }

  function activeSelectedName() {
    if (state.scope === "world") return state.selectedWorld;
    if (state.scope === "cities") return state.selectedCity;
    return state.selected;
  }

  function setActiveSelectedName(name) {
    if (state.scope === "world") {
      state.selectedWorld = name;
    } else if (state.scope === "cities") {
      state.selectedCity = name;
    } else {
      state.selected = name;
    }
  }

  function getPlaceMeta(name) {
    const found = activeMetaByName().get(name);
    if (found) return found;
    if (state.scope === "world") {
      return { name, short: name, zh: name, region: "其他地区" };
    }
    if (state.scope === "cities") {
      return { name, short: name, province: "其他", region: "其他" };
    }
    return null;
  }

  function persistRecords(note = "已自动保存") {
    writeLocalPayload(storageKey(), state.records, state.worldRecords, state.cityRecords, state.isSample);
    els.saveIndicator.textContent = note;

    if (state.user && window.FootprintCloud && window.FootprintCloud.isConfigured()) {
      els.statSaveHint.textContent = "正在同步云端…";
      els.syncStatusText.textContent = "正在同步至你的私有云端…";
      clearTimeout(cloudSaveTimer);
      cloudSaveTimer = setTimeout(async () => {
        try {
          await window.FootprintCloud.saveUserRecords(state.user.uid, state.records, state.worldRecords, state.cityRecords);
          els.statSaveHint.textContent = "已同步云端";
          els.syncStatusText.textContent = "已同步至云端（仅你可见）";
        } catch (err) {
          console.error("Cloud save failed:", err);
          els.statSaveHint.textContent = "云端同步失败，已暂存本地";
          els.syncStatusText.textContent = "离线暂存本地";
        }
      }, 450);
    } else {
      els.statSaveHint.textContent = "仅保存在本地";
      els.syncStatusText.textContent = "本地试用模式（未登录）";
    }
  }

  function getRecord(name, scope = state.scope) {
    const map = scope === "world" ? state.worldRecords : scope === "cities" ? state.cityRecords : state.records;
    const rec = map[name];
    if (!rec) return { status: "unvisited", when: "", cities: [], note: "" };
    return {
      status: rec.status || (rec.visited ? "visited" : "unvisited"),
      when: rec.when || "",
      cities: Array.isArray(rec.cities) ? rec.cities : [],
      note: rec.note || "",
    };
  }

  function setProvinceStatus(name, status) {
    const meta = getPlaceMeta(name);
    if (!meta) return;
    const map = activeRecordsMap();
    const prev = getRecord(name);
    if (status === "unvisited" && !prev.when && prev.cities.length === 0 && !prev.note) {
      delete map[name];
    } else {
      map[name] = { ...prev, status };
    }
    state.isSample = false;
    persistRecords("已保存：" + meta.short);
    renderAll();
  }

  function cycleProvinceStatus(name) {
    const meta = getPlaceMeta(name);
    if (!meta) return;
    const current = getRecord(name).status;
    const next = current === "unvisited" ? "visited" : current === "visited" ? "transit" : "unvisited";
    setProvinceStatus(name, next);
    const labelMap = { visited: "已去过", transit: "路过", unvisited: "已取消点亮" };
    showToast(`${meta.short} · ${labelMap[next]}`);
  }

  function updateProvinceField(name, patch) {
    const meta = getPlaceMeta(name);
    if (!meta) return;
    const map = activeRecordsMap();
    const prev = getRecord(name);
    const next = { ...prev, ...patch };
    if (
      next.status === "unvisited" &&
      !next.when.trim() &&
      next.cities.length === 0 &&
      !next.note.trim()
    ) {
      delete map[name];
    } else {
      map[name] = next;
    }
    state.isSample = false;
    persistRecords("已自动保存");
    renderStats();
    renderMainMapSeries();
    renderChecklist();
    renderBackup();
  }

  function computeStats(scope = state.scope) {
    const list = scope === "world" ? WORLD_META : scope === "cities" ? CITY_META : PROVINCE_META;
    const map = scope === "world" ? state.worldRecords : scope === "cities" ? state.cityRecords : state.records;
    let visited = 0;
    let transit = 0;
    let cities = 0;
    const counted = new Set();

    for (const p of list) {
      counted.add(p.name);
      const r = getRecord(p.name, scope);
      if (r.status === "visited") visited += 1;
      if (r.status === "transit") transit += 1;
      cities += r.cities.length;
    }
    // Include any world territory not listed in WORLD_META if user clicked it on the map
    if (scope === "world") {
      for (const name of Object.keys(map)) {
        if (counted.has(name)) continue;
        const r = getRecord(name, scope);
        if (r.status === "visited") visited += 1;
        if (r.status === "transit") transit += 1;
        cities += r.cities.length;
      }
    }
    const total = list.length;
    const unvisited = Math.max(0, total - visited - transit);
    const pct = total ? ((visited / total) * 100).toFixed(1).replace(/\.0$/, "") : "0";
    return { total, visited, transit, unvisited, cities, remaining: Math.max(0, total - visited), pct };
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  async function ensureGeoJson() {
    if (chinaGeoJson) return chinaGeoJson;
    const res = await fetch("./assets/china.json");
    chinaGeoJson = await res.json();
    echarts.registerMap("china", chinaGeoJson);
    return chinaGeoJson;
  }

  async function ensureChinaCitiesGeoJson() {
    if (chinaCitiesGeoJson) return chinaCitiesGeoJson;
    const res = await fetch("./assets/china-cities.json");
    chinaCitiesGeoJson = await res.json();
    echarts.registerMap("china-cities", chinaCitiesGeoJson);
    return chinaCitiesGeoJson;
  }

  async function ensureWorldGeoJson() {
    if (worldGeoJson) return worldGeoJson;
    const res = await fetch("./assets/world.json");
    worldGeoJson = await res.json();
    echarts.registerMap("world", worldGeoJson);
    return worldGeoJson;
  }

  async function renderHeroPreviewMap() {
    if (!els.heroPreviewMap || state.inApp) return;
    await ensureGeoJson();
    if (!heroChart) {
      heroChart = echarts.init(els.heroPreviewMap);
      window.addEventListener("resize", () => heroChart && heroChart.resize());
    }
    const data = PROVINCE_META.map((p) => {
      const isVisited = HERO_PREVIEW_VISITED.has(p.name);
      const isTransit = HERO_PREVIEW_TRANSIT.has(p.name);
      return {
        name: p.name,
        itemStyle: {
          areaColor: isVisited ? "#D96B43" : isTransit ? "#2F7E79" : "#EBE6DD",
          borderColor: "#FAF8F5",
          borderWidth: 0.9,
        },
        emphasis: {
          itemStyle: {
            areaColor: isVisited ? "#C45A34" : isTransit ? "#256763" : "#DDD5C8",
          },
          label: { show: false },
        },
      };
    });

    heroChart.setOption({
      tooltip: { show: false },
      series: [
        {
          type: "map",
          map: "china",
          roam: false,
          zoom: 1.2,
          center: [104.5, 36.2],
          selectedMode: false,
          label: { show: false },
          itemStyle: {
            areaColor: "#EBE6DD",
            borderColor: "#FAF8F5",
            borderWidth: 0.9,
          },
          data,
        },
      ],
    });
    heroChart.resize();
  }

  function getProvinceColors(name, isSelected) {
    const r = getRecord(name);
    const dimmed = state.filter !== "all" && r.status !== state.filter;

    let areaColor = "#EBE6DD";
    let hoverColor = "#DDD5C8";
    if (r.status === "visited") {
      areaColor = dimmed ? "#F0DCD3" : "#D96B43";
      hoverColor = "#C45A34";
    } else if (r.status === "transit") {
      areaColor = dimmed ? "#DCEBE9" : "#2F7E79";
      hoverColor = "#256763";
    } else if (dimmed) {
      areaColor = "#F4F1EC";
    }

    return {
      areaColor,
      hoverColor,
      borderColor: isSelected ? "#1F2933" : "#FAF8F5",
      borderWidth: isSelected ? 1.8 : state.scope === "cities" ? 0.45 : 0.9,
      opacity: dimmed ? 0.55 : 1,
    };
  }

  function buildMainMapData() {
    const selected = activeSelectedName();
    const list = activeMetaList();
    const names = new Set(list.map((p) => p.name));
    const map = activeRecordsMap();
    const extraNames =
      state.scope === "world" ? Object.keys(map).filter((n) => !names.has(n)) : [];
    const allNames = [...names, ...extraNames];

    return allNames.map((name) => {
      const meta = getPlaceMeta(name);
      const r = getRecord(name);
      const isSelected = selected === name;
      const c = getProvinceColors(name, isSelected);
      return {
        name,
        value: r.status === "visited" ? 2 : r.status === "transit" ? 1 : 0,
        itemStyle: {
          areaColor: c.areaColor,
          borderColor: c.borderColor,
          borderWidth: c.borderWidth,
          opacity: c.opacity,
        },
        emphasis: {
          itemStyle: {
            areaColor: c.hoverColor,
            borderColor: "#1F2933",
            borderWidth: 1.4,
          },
          label: {
            show: state.scope === "china",
            color: r.status === "unvisited" ? "#1F2933" : "#FFFFFF",
            fontSize: 11,
            fontWeight: 600,
          },
        },
      };
    });
  }

  function mapViewportForScope(scope) {
    if (scope === "world") {
      return { map: "world", zoom: 1.18, center: [12, 18] };
    }
    if (scope === "cities") {
      return { map: "china-cities", zoom: 1.2, center: [104.5, 36.2] };
    }
    return { map: "china", zoom: 1.2, center: [104.5, 36.2] };
  }

  function renderMainMapSeries() {
    if (!mainChart) return;
    const vp = mapViewportForScope(state.scope);
    mainChart.setOption({
      series: [
        {
          type: "map",
          map: vp.map,
          data: buildMainMapData(),
        },
      ],
    });
  }

  async function ensureMainMap() {
    if (state.scope === "world") {
      await ensureWorldGeoJson();
    } else if (state.scope === "cities") {
      await ensureChinaCitiesGeoJson();
    } else {
      await ensureGeoJson();
    }
    const vp = mapViewportForScope(state.scope);

    if (!mainChart) {
      mainChart = echarts.init(els.chinaMap);
      mainChart.setOption({
        tooltip: {
          trigger: "item",
          backgroundColor: "rgba(31, 41, 51, 0.94)",
          borderWidth: 0,
          padding: [10, 14],
          textStyle: { color: "#FFFFFF", fontSize: 12 },
          formatter: (params) => {
            if (!params.name) return "";
            const meta = getPlaceMeta(params.name);
            if (!meta) return "";
            const r = getRecord(params.name);
            const badge =
              r.status === "visited"
                ? '<span style="color:#F6B092;font-weight:600">● 已去过</span>'
                : r.status === "transit"
                ? '<span style="color:#7FD1CB;font-weight:600">● 路过/转机</span>'
                : '<span style="color:#AEB7C2">○ 未去过</span>';
            const title =
              state.scope === "world" && meta.zh !== meta.name
                ? `${meta.zh} <span style="opacity:0.65;font-weight:400;font-size:11px">${escapeHtml(meta.name)}</span>`
                : meta.name;
            const lines = [`<div style="font-weight:700;font-size:13px;margin-bottom:3px">${title}</div>`, badge];
            if (r.when) lines.push(`<div style="opacity:0.85;margin-top:4px">时间：${escapeHtml(r.when)}</div>`);
            if (r.cities.length) lines.push(`<div style="opacity:0.85">城市：${r.cities.map(escapeHtml).join(" · ")}</div>`);
            lines.push(
              `<div style="opacity:0.65;margin-top:6px;font-size:11px">${
                state.quickMode ? "点击直接切换点亮状态" : "点击在右侧查看/编辑"
              }</div>`
            );
            return lines.join("");
          },
        },
        series: [
          {
            name: "旅行足迹",
            type: "map",
            map: vp.map,
            roam: true,
            zoom: vp.zoom,
            center: vp.center,
            scaleLimit: { min: 0.85, max: 8 },
            selectedMode: false,
            label: { show: false },
            itemStyle: {
              areaColor: "#EBE6DD",
              borderColor: "#FAF8F5",
              borderWidth: 0.9,
            },
            data: buildMainMapData(),
          },
        ],
      });

      mainChart.on("click", (params) => {
        if (!params.name) return;
        const meta = getPlaceMeta(params.name);
        if (!meta) return;
        setActiveSelectedName(params.name);
        if (state.quickMode) {
          cycleProvinceStatus(params.name);
        } else {
          renderDetail();
          renderMainMapSeries();
        }
      });

      window.addEventListener("resize", () => mainChart && mainChart.resize());
    } else {
      mainChart.setOption({
        series: [
          {
            type: "map",
            map: vp.map,
            zoom: vp.zoom,
            center: vp.center,
            data: buildMainMapData(),
          },
        ],
      });
      mainChart.resize();
    }
  }

  function renderStats() {
    const s = computeStats();
    const isWorld = state.scope === "world";
    const isCities = state.scope === "cities";
    if (els.statPrimaryLabel) {
      els.statPrimaryLabel.textContent = isWorld
        ? "已点亮国家 / 地区"
        : isCities
          ? "已点亮地级市"
          : "已点亮省份";
    }
    if (els.statPrimaryUnit) {
      els.statPrimaryUnit.textContent = isWorld
        ? `/ ${s.total} 国家与地区`
        : isCities
          ? `/ ${s.total} 个市级单元`
          : "/ 34 省级行政区";
    }
    if (els.statTransitUnit) els.statTransitUnit.textContent = isWorld ? "国" : isCities ? "市" : "省";
    if (els.statRemainingUnit) els.statRemainingUnit.textContent = isWorld ? "国" : isCities ? "市" : "省";

    els.statVisited.textContent = s.visited;
    els.statPercent.textContent = `${s.pct}%`;
    els.progressFill.style.width = `${s.total ? Math.min(100, (s.visited / s.total) * 100) : 0}%`;
    els.statTransit.textContent = s.transit;
    els.statCities.textContent = s.cities;
    els.statRemaining.textContent = s.remaining;

    els.filterCountAll.textContent = s.total;
    els.filterCountVisited.textContent = s.visited;
    els.filterCountTransit.textContent = s.transit;
    els.filterCountUnvisited.textContent = s.unvisited;

    els.scopeBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.scope === state.scope);
    });

    const dismissed = localStorage.getItem(SAMPLE_FLAG_KEY) === "1";
    els.sampleBanner.hidden = !(state.isSample && !dismissed && !state.user);

    if (state.pendingLocalMigration) {
      els.migrateCount.textContent = Object.keys(state.pendingLocalMigration).length;
      els.migrateBanner.hidden = false;
    } else {
      els.migrateBanner.hidden = true;
    }
  }

  function renderDetail() {
    const isWorld = state.scope === "world";
    const isCities = state.scope === "cities";
    const meta = getPlaceMeta(activeSelectedName()) || activeMetaList()[0];
    const r = getRecord(meta.name);
    els.detailRegion.textContent = isWorld && meta.zh !== meta.name
      ? `${meta.region} · ${meta.name}`
      : isCities
        ? `${meta.province || meta.region} · 地级市/地区`
        : `${meta.region}地区 · 可随时补充`;
    els.detailName.textContent = isWorld ? meta.zh : meta.name;

    els.detailBadge.className = "status-badge";
    if (r.status === "visited") {
      els.detailBadge.textContent = "已去过";
      els.detailBadge.classList.add("is-visited");
    } else if (r.status === "transit") {
      els.detailBadge.textContent = "路过 / 转机";
      els.detailBadge.classList.add("is-transit");
    } else {
      els.detailBadge.textContent = "未去过";
    }

    els.statusBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.status === r.status);
    });

    if (document.activeElement !== els.whenInput) els.whenInput.value = r.when;
    if (document.activeElement !== els.noteInput) els.noteInput.value = r.note;

    els.cityChips.innerHTML = "";
    if (r.cities.length === 0) {
      const hint = document.createElement("span");
      hint.className = "stat-hint";
      hint.textContent = "还没有添加城市（完全可以留空）";
      els.cityChips.appendChild(hint);
    } else {
      r.cities.forEach((city, idx) => {
        const chip = document.createElement("span");
        chip.className = "city-chip";
        chip.textContent = city;
        const rm = document.createElement("button");
        rm.type = "button";
        rm.textContent = "×";
        rm.setAttribute("aria-label", `移除 ${city}`);
        rm.addEventListener("click", () => {
          const nextCities = r.cities.filter((_, i) => i !== idx);
          updateProvinceField(meta.name, { cities: nextCities });
          renderDetail();
        });
        chip.appendChild(rm);
        els.cityChips.appendChild(chip);
      });
    }
  }

  function renderChecklist() {
    const isWorld = state.scope === "world";
    const isCities = state.scope === "cities";
    const list = activeMetaList();
    const order = activeRegionOrder();
    const query = (state.checklistSearch || "").trim().toLowerCase();

    if (els.checklistTitle) {
      els.checklistTitle.textContent = isWorld
        ? "按大洲快速点亮国家 / 地区"
        : isCities
          ? "按省份快速点亮地级市"
          : "按大区快速点亮省份";
    }
    if (els.checklistSubtitle) {
      els.checklistSubtitle.textContent = isWorld
        ? "像新加坡、马尔代夫、瑞士这些地图上较小的国家，在清单里搜索点一下更快。单击循环切换：未去过 → 已去过 → 路过。"
        : isCities
          ? "共 370 个市级行政单元（含直辖市与港澳台）。输入城市名或省份名可快速筛选，单击循环切换：未去过 → 已去过 → 路过。"
          : "像香港、澳门、北京、上海、天津这些地图上较小的区域，在清单里点一下更快。单击循环切换：未去过 → 已去过 → 路过。";
    }

    els.regionGroups.innerHTML = "";
    let totalShown = 0;

    order.forEach((region) => {
      const items = list.filter((p) => {
        if (p.region !== region) return false;
        if (!query) return true;
        return (
          p.short.toLowerCase().includes(query) ||
          p.name.toLowerCase().includes(query) ||
          region.toLowerCase().includes(query)
        );
      });
      if (items.length === 0) return;
      totalShown += items.length;

      const visitedInRegion = list
        .filter((p) => p.region === region)
        .filter((p) => getRecord(p.name).status === "visited").length;
      const totalInRegion = list.filter((p) => p.region === region).length;

      const group = document.createElement("div");
      const title = document.createElement("h3");
      title.className = "region-group-title";
      title.innerHTML = `${region} <span class="region-group-count">已去过 ${visitedInRegion} / ${totalInRegion}</span>`;
      group.appendChild(title);

      const grid = document.createElement("div");
      grid.className = "province-grid";
      items.forEach((p) => {
        const r = getRecord(p.name);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `province-tile${r.status === "visited" ? " is-visited" : r.status === "transit" ? " is-transit" : ""}`;
        const statusLabel = r.status === "visited" ? "已去过" : r.status === "transit" ? "路过" : "未去过";
        const extra = r.when ? ` · ${r.when}` : r.cities.length ? ` · ${r.cities.length} 城` : "";
        btn.innerHTML = `<span class="tile-name">${escapeHtml(p.short)}</span><span class="tile-meta">${statusLabel}${escapeHtml(extra)}</span>`;
        btn.addEventListener("click", () => {
          setActiveSelectedName(p.name);
          cycleProvinceStatus(p.name);
        });
        grid.appendChild(btn);
      });

      group.appendChild(grid);
      els.regionGroups.appendChild(group);
    });

    if (totalShown === 0) {
      const empty = document.createElement("p");
      empty.className = "muted-text";
      empty.textContent = "没有匹配的结果，换个关键词试试（支持中文或英文国家名）。";
      els.regionGroups.appendChild(empty);
    }
  }

  function renderBackup() {
    els.jsonPreview.textContent = JSON.stringify(
      {
        version: 3,
        mode: state.user ? "cloud" : "local",
        exportedAt: new Date().toISOString(),
        records: state.records,
        cityRecords: state.cityRecords,
        worldRecords: state.worldRecords,
      },
      null,
      2
    );
  }

  function renderAll() {
    renderStats();
    renderDetail();
    renderMainMapSeries();
    renderChecklist();
    renderBackup();
  }

  function renderAuthHeader() {
    if (state.user) {
      els.userBadge.textContent = state.user.displayName || state.user.email || "已登录";
      if (state.user.photoURL) {
        els.userAvatar.src = state.user.photoURL;
        els.userAvatar.hidden = false;
      } else {
        els.userAvatar.hidden = true;
      }
      els.authActionBtn.textContent = "退出登录";
      els.syncStatusText.textContent = "已同步至云端（仅你可见）";
      els.statSaveHint.textContent = "已同步云端";
    } else {
      els.userAvatar.hidden = true;
      els.userBadge.textContent = "本地试用";
      els.authActionBtn.textContent = "返回首页";
      els.syncStatusText.textContent = "本地试用模式（未登录）";
      els.statSaveHint.textContent = "仅保存在本地";
    }
  }

  async function enterAppView() {
    state.inApp = true;
    els.landingView.hidden = true;
    els.appView.hidden = false;
    renderAuthHeader();
    renderStats();
    renderDetail();
    renderChecklist();
    renderBackup();
    try {
      await ensureMainMap();
      setTimeout(() => mainChart && mainChart.resize(), 40);
    } catch (err) {
      console.error("Failed to initialize map:", err);
      els.chinaMap.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#5E6B78;font-size:14px;">地图数据加载失败，请通过本地 HTTP 服务打开本页面。</div>';
    }
  }

  async function showLandingView() {
    state.inApp = false;
    els.appView.hidden = true;
    els.landingView.hidden = false;
    try {
      await renderHeroPreviewMap();
    } catch (err) {
      console.error("Failed to render hero preview map:", err);
    }
  }

  async function handleGoogleLogin() {
    if (!window.FootprintCloud || !window.FootprintCloud.isConfigured()) {
      els.setupModal.hidden = false;
      return;
    }
    try {
      await window.FootprintCloud.signInWithGoogle();
    } catch (err) {
      if (err && err.code === "FIREBASE_NOT_CONFIGURED") {
        els.setupModal.hidden = false;
        return;
      }
      if (err && err.code === "auth/popup-closed-by-user") {
        return;
      }
      console.error("Google sign-in failed:", err);
      showToast("登录失败，请检查网络或授权域名设置");
    }
  }

  async function handleUserSignedIn(user) {
    state.user = user;
    state.trialMode = false;
    state.isSample = false;

    // Instant load from local per-uid cache first
    const cached = readLocalPayload(storageKey());
    state.records = cached ? cached.records : {};
    state.cityRecords = cached ? cached.cityRecords || {} : {};
    state.worldRecords = cached ? cached.worldRecords || {} : {};
    await enterAppView();

    // Fetch authoritative cloud state
    try {
      els.syncStatusText.textContent = "正在加载你的云端足迹…";
      const remote = await window.FootprintCloud.loadUserRecords(user.uid);
      if (remote && remote.exists) {
        state.records = remote.records || {};
        state.cityRecords = remote.cityRecords || {};
        state.worldRecords = remote.worldRecords || {};
        writeLocalPayload(storageKey(), state.records, state.worldRecords, state.cityRecords, false);
        els.syncStatusText.textContent = "已同步至云端（仅你可见）";
        els.statSaveHint.textContent = "已同步云端";
      } else {
        // Brand-new cloud user: check if local guest records exist to offer migration
        const localGuest = readLocalPayload(LOCAL_STORAGE_KEY);
        if (localGuest && !localGuest.isSample && Object.keys(localGuest.records).length > 0) {
          state.pendingLocalMigration = localGuest.records;
        }
        els.syncStatusText.textContent = "已登录（云端暂无记录）";
        els.statSaveHint.textContent = "点一下即可自动存云端";
      }
      renderAll();
    } catch (err) {
      console.error("Cloud load failed:", err);
      els.syncStatusText.textContent = "云端读取失败，显示本地缓存";
      showToast("云端读取失败，请稍后重试");
    }
  }

  function bindEvents() {
    // Landing buttons
    els.landingTopLoginBtn.addEventListener("click", handleGoogleLogin);
    els.landingLoginBtn.addEventListener("click", handleGoogleLogin);
    els.landingTrialBtn.addEventListener("click", async () => {
      state.user = null;
      state.trialMode = true;
      state.pendingLocalMigration = null;
      loadLocalTrialRecords();
      await enterAppView();
    });

    // Setup modal
    const closeSetup = () => {
      els.setupModal.hidden = true;
    };
    els.closeSetupModalBtn.addEventListener("click", closeSetup);
    els.setupDismissBtn.addEventListener("click", closeSetup);
    els.setupEnterTrialBtn.addEventListener("click", async () => {
      closeSetup();
      state.user = null;
      state.trialMode = true;
      loadLocalTrialRecords();
      await enterAppView();
    });

    // Auth action button in app topbar
    els.authActionBtn.addEventListener("click", async () => {
      if (state.user) {
        await window.FootprintCloud.signOut();
        state.user = null;
        state.pendingLocalMigration = null;
        showToast("已退出登录");
        await showLandingView();
      } else {
        state.trialMode = false;
        await showLandingView();
      }
    });

    // Migrate local records to cloud
    els.migrateBtn.addEventListener("click", () => {
      if (!state.pendingLocalMigration) return;
      state.records = { ...state.pendingLocalMigration };
      state.pendingLocalMigration = null;
      state.isSample = false;
      persistRecords("已导入云端");
      renderAll();
      showToast("本地记录已导入你的 Google 云端空间！");
    });
    els.dismissMigrateBtn.addEventListener("click", () => {
      state.pendingLocalMigration = null;
      renderStats();
    });

    // View tabs
    els.navTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const view = tab.dataset.view;
        state.activeView = view;
        els.navTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        Object.entries(els.views).forEach(([k, el]) => {
          el.hidden = k !== view;
          el.classList.toggle("is-active", k === view);
        });
        if (view === "map" && mainChart) {
          setTimeout(() => mainChart.resize(), 30);
        }
      });
    });

    // Quick mode toggle
    els.quickModeBtn.addEventListener("click", () => {
      state.quickMode = !state.quickMode;
      els.quickModeBtn.classList.toggle("is-on", state.quickMode);
      els.quickModeLabel.textContent = state.quickMode ? "快速点亮：开" : "快速点亮：关";
      els.mapTip.textContent = state.quickMode
        ? "快速点亮模式：单击省份直接切换状态；可滚轮缩放、拖拽地图"
        : "仅查看模式：单击省份在右侧编辑，不会误改点亮状态";
      showToast(state.quickMode ? "已开启快速点亮模式" : "已切换为仅查看模式");
    });

    // Scope switcher (China / World)
    els.scopeBtns.forEach((btn) => {
      btn.addEventListener("click", async () => {
        const nextScope = btn.dataset.scope;
        if (nextScope === state.scope) return;
        state.scope = nextScope;
        state.filter = "all";
        els.filterPills.forEach((p) => p.classList.toggle("is-active", p.dataset.filter === "all"));
        renderStats();
        renderDetail();
        renderChecklist();
        try {
          await ensureMainMap();
        } catch (err) {
          console.error("Failed to switch map scope:", err);
          showToast("世界地图加载失败，请刷新重试");
        }
      });
    });

    // Checklist search
    if (els.checklistSearchInput) {
      els.checklistSearchInput.addEventListener("input", () => {
        state.checklistSearch = els.checklistSearchInput.value;
        renderChecklist();
      });
    }

    // Filter pills
    els.filterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        state.filter = pill.dataset.filter;
        els.filterPills.forEach((p) => p.classList.toggle("is-active", p === pill));
        renderMainMapSeries();
      });
    });

    // Reset zoom
    els.resetZoomBtn.addEventListener("click", () => {
      if (!mainChart) return;
      const vp = mapViewportForScope(state.scope);
      mainChart.setOption({ series: [{ zoom: vp.zoom, center: vp.center }] });
    });

    // Zoom in / out buttons
    const adjustZoom = (factor) => {
      if (!mainChart) return;
      const opt = mainChart.getOption();
      const series = opt && opt.series && opt.series[0];
      const currentZoom = (series && typeof series.zoom === "number")
        ? series.zoom
        : mapViewportForScope(state.scope).zoom;
      const nextZoom = Math.min(8, Math.max(0.85, Number((currentZoom * factor).toFixed(2))));
      mainChart.setOption({ series: [{ zoom: nextZoom }] });
    };
    if (els.zoomInBtn) {
      els.zoomInBtn.addEventListener("click", () => adjustZoom(1.35));
    }
    if (els.zoomOutBtn) {
      els.zoomOutBtn.addEventListener("click", () => adjustZoom(1 / 1.35));
    }

    // Status buttons in detail panel
    els.statusBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setProvinceStatus(activeSelectedName(), btn.dataset.status);
      });
    });

    // Detail inputs
    els.whenInput.addEventListener("input", () => {
      updateProvinceField(activeSelectedName(), { when: els.whenInput.value.trim() });
    });
    els.noteInput.addEventListener("input", () => {
      updateProvinceField(activeSelectedName(), { note: els.noteInput.value });
    });

    const addCity = () => {
      const val = els.cityInput.value.trim();
      if (!val) return;
      const name = activeSelectedName();
      const r = getRecord(name);
      if (!r.cities.includes(val)) {
        updateProvinceField(name, { cities: [...r.cities, val] });
        renderDetail();
      }
      els.cityInput.value = "";
      els.cityInput.focus();
    };
    els.addCityBtn.addEventListener("click", addCity);
    els.cityInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addCity();
      }
    });

    // Sample banner
    els.clearSampleBtn.addEventListener("click", () => {
      state.records = {};
      state.cityRecords = {};
      state.worldRecords = {};
      state.isSample = false;
      persistRecords("已清空，开始记录吧");
      renderAll();
      showToast("已清空示例，点一下地图就能点亮！");
    });
    els.dismissSampleBtn.addEventListener("click", () => {
      localStorage.setItem(SAMPLE_FLAG_KEY, "1");
      els.sampleBanner.hidden = true;
    });

    // Backup export / import / copy
    els.exportBtn.addEventListener("click", () => {
      const blob = new Blob([els.jsonPreview.textContent], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `china-footprints-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("已导出 JSON 备份文件");
    });

    els.importInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const incoming = parsed.records || parsed;
          if (!incoming || typeof incoming !== "object") throw new Error("Invalid format");
          state.records = incoming;
          if (parsed.cityRecords && typeof parsed.cityRecords === "object") {
            state.cityRecords = parsed.cityRecords;
          }
          if (parsed.worldRecords && typeof parsed.worldRecords === "object") {
            state.worldRecords = parsed.worldRecords;
          }
          state.isSample = false;
          persistRecords("已从备份恢复");
          renderAll();
          showToast("备份恢复成功");
        } catch {
          showToast("导入失败：JSON 格式不正确");
        }
      };
      reader.readAsText(file, "utf-8");
      e.target.value = "";
    });

    els.copyJsonBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(els.jsonPreview.textContent);
        showToast("已复制 JSON 到剪贴板");
      } catch {
        showToast("复制失败，请手动选中复制");
      }
    });

    els.loadDemoBtn.addEventListener("click", () => {
      state.records = structuredClone(SAMPLE_DATA);
      state.cityRecords = structuredClone(SAMPLE_CITY_DATA);
      state.worldRecords = structuredClone(SAMPLE_WORLD_DATA);
      state.isSample = !state.user;
      localStorage.removeItem(SAMPLE_FLAG_KEY);
      persistRecords("已载入示例足迹");
      renderAll();
      showToast("已载入省 / 市 / 世界示例足迹");
    });

    els.clearAllBtn.addEventListener("click", () => {
      if (!confirm("确定清空全部省 / 市 / 世界足迹记录吗？建议先导出 JSON 备份。")) return;
      state.records = {};
      state.cityRecords = {};
      state.worldRecords = {};
      state.isSample = false;
      persistRecords("已清空全部记录");
      renderAll();
      showToast("已清空全部记录");
    });
  }

  function bindAiEvents() {
    const aiOpenBtn = document.getElementById("aiOpenBtn");
    const aiModal = document.getElementById("aiModal");
    const closeAiModalBtn = document.getElementById("closeAiModalBtn");
    const geminiKeyInput = document.getElementById("geminiKeyInput");
    const geminiModelSelect = document.getElementById("geminiModelSelect");
    const saveGeminiKeyBtn = document.getElementById("saveGeminiKeyBtn");
    const geminiKeyStatus = document.getElementById("geminiKeyStatus");
    const aiTabs = document.querySelectorAll(".ai-tab[data-ai-tab]");
    const aiPanels = {
      parse: document.getElementById("aiTab-parse"),
      recommend: document.getElementById("aiTab-recommend"),
      summary: document.getElementById("aiTab-summary"),
    };
    const aiParseInput = document.getElementById("aiParseInput");
    const aiParseBtn = document.getElementById("aiParseBtn");
    const aiParseResult = document.getElementById("aiParseResult");
    const aiParseList = document.getElementById("aiParseList");
    const aiApplyParsedBtn = document.getElementById("aiApplyParsedBtn");
    const aiClearParsedBtn = document.getElementById("aiClearParsedBtn");
    const aiPrefInput = document.getElementById("aiPrefInput");
    const aiRecommendBtn = document.getElementById("aiRecommendBtn");
    const aiRecommendOutput = document.getElementById("aiRecommendOutput");
    const aiSummaryBtn = document.getElementById("aiSummaryBtn");
    const aiCopySummaryBtn = document.getElementById("aiCopySummaryBtn");
    const aiSummaryOutput = document.getElementById("aiSummaryOutput");
    const aiErrorBox = document.getElementById("aiErrorBox");

    if (!aiOpenBtn || !aiModal || !window.FootprintAI) return;

    let lastParsedItems = [];

    function showAiError(msg) {
      if (aiErrorBox) {
        aiErrorBox.textContent = msg;
        aiErrorBox.hidden = false;
      }
      showToast(msg);
    }

    function clearAiError() {
      if (aiErrorBox) {
        aiErrorBox.textContent = "";
        aiErrorBox.hidden = true;
      }
    }

    function refreshKeyStatus() {
      const hasKey = window.FootprintAI.hasKey();
      geminiModelSelect.value = window.FootprintAI.getModel();
      if (hasKey) {
        geminiKeyStatus.textContent = `已配置本地 Key（模型：${window.FootprintAI.getModel()}，仅存当前浏览器）`;
        geminiKeyStatus.classList.add("is-ready");
      } else {
        geminiKeyStatus.textContent = "未配置 Key · 配置后即可免费使用（不会写入 Firestore 或源码）";
        geminiKeyStatus.classList.remove("is-ready");
      }
    }

    aiOpenBtn.addEventListener("click", () => {
      geminiKeyInput.value = window.FootprintAI.getApiKey();
      refreshKeyStatus();
      aiModal.hidden = false;
    });

    closeAiModalBtn.addEventListener("click", () => {
      aiModal.hidden = true;
    });

    aiModal.addEventListener("click", (e) => {
      if (e.target === aiModal) aiModal.hidden = true;
    });

    saveGeminiKeyBtn.addEventListener("click", () => {
      window.FootprintAI.setApiKey(geminiKeyInput.value);
      window.FootprintAI.setModel(geminiModelSelect.value);
      refreshKeyStatus();
      showToast(window.FootprintAI.hasKey() ? "已保存 API Key 到本地浏览器" : "已清除本地 API Key");
    });

    geminiModelSelect.addEventListener("change", () => {
      window.FootprintAI.setModel(geminiModelSelect.value);
      refreshKeyStatus();
    });

    aiTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.dataset.aiTab;
        clearAiError();
        aiTabs.forEach((t) => t.classList.toggle("is-active", t === tab));
        Object.entries(aiPanels).forEach(([k, panel]) => {
          panel.hidden = k !== key;
          panel.classList.toggle("is-active", k === key);
        });
      });
    });

    // Tab 1: Natural language batch mark
    aiParseBtn.addEventListener("click", async () => {
      clearAiError();
      const text = aiParseInput.value.trim();
      if (!text) {
        showAiError("先输入一段你去过的地方吧");
        return;
      }
      if (!window.FootprintAI.hasKey()) {
        showAiError("请先在上方填入并保存你的 Gemini API Key");
        geminiKeyInput.focus();
        return;
      }

      aiParseBtn.disabled = true;
      aiParseBtn.textContent = "AI 识别中…";
      try {
        const items = await window.FootprintAI.parseFootprintsFromText(
          text,
          PROVINCE_META.map((p) => p.name)
        );
        lastParsedItems = items;
        aiParseList.innerHTML = "";
        if (items.length === 0) {
          showToast("没有识别出明确的省份，换个说法试试");
          aiParseResult.hidden = true;
          return;
        }
        items.forEach((item, idx) => {
          const label = document.createElement("label");
          label.className = "ai-parse-item";
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.checked = true;
          cb.dataset.index = String(idx);
          const info = document.createElement("div");
          const statusText = item.status === "transit" ? "路过/转机" : "已去过";
          const details = [statusText];
          if (item.when) details.push(item.when);
          if (item.cities.length) details.push(item.cities.join("、"));
          info.innerHTML = `<strong>${escapeHtml(item.province)}</strong><div class="ai-parse-meta">${escapeHtml(details.join(" · "))}</div>`;
          label.appendChild(cb);
          label.appendChild(info);
          aiParseList.appendChild(label);
        });
        aiParseResult.hidden = false;
      } catch (err) {
        console.error("AI parse error:", err);
        showAiError(`识别失败：${err.message || "请检查 Key 或网络"}`);
      } finally {
        aiParseBtn.disabled = false;
        aiParseBtn.textContent = "AI 智能识别";
      }
    });

    aiApplyParsedBtn.addEventListener("click", () => {
      const checks = aiParseList.querySelectorAll('input[type="checkbox"]:checked');
      let count = 0;
      checks.forEach((cb) => {
        const item = lastParsedItems[Number(cb.dataset.index)];
        if (!item) return;
        const prev = getRecord(item.province);
        const mergedCities = Array.from(new Set([...prev.cities, ...item.cities]));
        const nextStatus =
          item.status === "visited" || prev.status === "visited" ? "visited" : "transit";
        state.records[item.province] = {
          status: nextStatus,
          when: item.when || prev.when || "",
          cities: mergedCities,
          note: prev.note || item.note || "",
        };
        count += 1;
      });
      if (count > 0) {
        state.isSample = false;
        persistRecords(`AI 已批量点亮 ${count} 个省`);
        renderAll();
        aiParseResult.hidden = true;
        aiParseInput.value = "";
        aiModal.hidden = true;
        showToast(`已成功点亮 ${count} 个省份！`);
      }
    });

    aiClearParsedBtn.addEventListener("click", () => {
      lastParsedItems = [];
      aiParseList.innerHTML = "";
      aiParseResult.hidden = true;
    });

    // Tab 2: Next destination recommendation
    aiRecommendBtn.addEventListener("click", async () => {
      clearAiError();
      if (!window.FootprintAI.hasKey()) {
        showAiError("请先在上方填入并保存你的 Gemini API Key");
        geminiKeyInput.focus();
        return;
      }
      const visitedNames = PROVINCE_META.filter((p) => getRecord(p.name).status === "visited").map((p) => p.short);
      const unvisitedNames = PROVINCE_META.filter((p) => getRecord(p.name).status !== "visited").map((p) => p.short);
      if (unvisitedNames.length === 0) {
        aiRecommendOutput.textContent = "太厉害了，你已经点亮全部 34 个省级行政区啦！";
        aiRecommendOutput.hidden = false;
        return;
      }
      aiRecommendBtn.disabled = true;
      aiRecommendBtn.textContent = "AI 思考中…";
      try {
        const text = await window.FootprintAI.recommendNextDestinations(
          visitedNames,
          unvisitedNames,
          aiPrefInput.value.trim()
        );
        aiRecommendOutput.textContent = text;
        aiRecommendOutput.hidden = false;
      } catch (err) {
        showAiError(`推荐失败：${err.message || "请检查 Key 或网络"}`);
      } finally {
        aiRecommendBtn.disabled = false;
        aiRecommendBtn.textContent = "推荐 3 个未去过的省";
      }
    });

    // Tab 3: Shareable summary generator
    aiSummaryBtn.addEventListener("click", async () => {
      clearAiError();
      if (!window.FootprintAI.hasKey()) {
        showAiError("请先在上方填入并保存你的 Gemini API Key");
        geminiKeyInput.focus();
        return;
      }
      const s = computeStats();
      const visitedDetails = PROVINCE_META.filter((p) => getRecord(p.name).status === "visited").map((p) => {
        const r = getRecord(p.name);
        return r.cities.length ? `${p.short}(${r.cities.join("、")})` : p.short;
      });
      const summaryInput = `已点亮 ${s.visited}/34 省（${s.pct}%），路过 ${s.transit} 省，已记录城市 ${s.cities} 座。具体：${
        visitedDetails.join("、") || "暂未点亮"
      }`;
      aiSummaryBtn.disabled = true;
      aiSummaryBtn.textContent = "文案生成中…";
      try {
        const text = await window.FootprintAI.generateTravelSummary(summaryInput);
        aiSummaryOutput.textContent = text;
        aiSummaryOutput.hidden = false;
        aiCopySummaryBtn.hidden = false;
      } catch (err) {
        showAiError(`生成失败：${err.message || "请检查 Key 或网络"}`);
      } finally {
        aiSummaryBtn.disabled = false;
        aiSummaryBtn.textContent = "生成我的足迹总结";
      }
    });

    aiCopySummaryBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(aiSummaryOutput.textContent);
        showToast("文案已复制到剪贴板");
      } catch {
        showToast("复制失败，请手动选中复制");
      }
    });
  }

  async function boot() {
    bindEvents();
    bindAiEvents();
    await showLandingView();

    if (window.FootprintCloud && window.FootprintCloud.isConfigured()) {
      await window.FootprintCloud.init(async (user) => {
        if (user) {
          await handleUserSignedIn(user);
        } else if (!state.trialMode) {
          state.user = null;
          await showLandingView();
        }
      });
    }
  }

  boot();
})();
