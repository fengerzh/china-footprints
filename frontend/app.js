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

  const SAMPLE_DATA = {
    "北京市": { status: "visited", when: "2023-10", cities: ["故宫", "颐和园"], note: "秋天的银杏很好看。" },
    "上海市": { status: "visited", when: "早年去过", cities: ["外滩", "静安"], note: "" },
    "四川省": { status: "visited", when: "2024-05", cities: ["成都", "九寨沟", "乐山"], note: "火锅和茶馆太舒服了，下次想去川西。" },
    "云南省": { status: "visited", when: "2025-10", cities: ["大理", "丽江"], note: "洱海骑行一整天。" },
    "浙江省": { status: "visited", when: "", cities: ["杭州"], note: "" },
    "广东省": { status: "transit", when: "2024", cities: ["广州"], note: "转机顺便吃了一顿早茶。" },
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
    records: {},
    selected: "四川省",
    quickMode: true,
    filter: "all",
    activeView: "map",
    isSample: false,
    user: null, // Firebase user when signed in
    inApp: false, // true when signed in OR local trial mode
    trialMode: false,
    pendingLocalMigration: null,
  };

  let chinaGeoJson = null;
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
    statVisited: document.getElementById("statVisited"),
    statPercent: document.getElementById("statPercent"),
    progressFill: document.getElementById("progressFill"),
    statTransit: document.getElementById("statTransit"),
    statCities: document.getElementById("statCities"),
    statRemaining: document.getElementById("statRemaining"),
    statSaveHint: document.getElementById("statSaveHint"),
    filterPills: document.querySelectorAll(".pill[data-filter]"),
    filterCountAll: document.getElementById("filterCountAll"),
    filterCountVisited: document.getElementById("filterCountVisited"),
    filterCountTransit: document.getElementById("filterCountTransit"),
    filterCountUnvisited: document.getElementById("filterCountUnvisited"),
    resetZoomBtn: document.getElementById("resetZoomBtn"),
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
        isSample: Boolean(parsed._isSample),
      };
    } catch {
      return null;
    }
  }

  function writeLocalPayload(key, records, isSample) {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          version: 1,
          _isSample: isSample,
          updatedAt: new Date().toISOString(),
          records,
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
      state.isSample = saved.isSample;
    } else {
      state.records = structuredClone(SAMPLE_DATA);
      state.isSample = true;
    }
  }

  function persistRecords(note = "已自动保存") {
    writeLocalPayload(storageKey(), state.records, state.isSample);
    els.saveIndicator.textContent = note;

    if (state.user && window.FootprintCloud && window.FootprintCloud.isConfigured()) {
      els.statSaveHint.textContent = "正在同步云端…";
      els.syncStatusText.textContent = "正在同步至你的私有云端…";
      clearTimeout(cloudSaveTimer);
      cloudSaveTimer = setTimeout(async () => {
        try {
          await window.FootprintCloud.saveUserRecords(state.user.uid, state.records);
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

  function getRecord(name) {
    const rec = state.records[name];
    if (!rec) return { status: "unvisited", when: "", cities: [], note: "" };
    return {
      status: rec.status || (rec.visited ? "visited" : "unvisited"),
      when: rec.when || "",
      cities: Array.isArray(rec.cities) ? rec.cities : [],
      note: rec.note || "",
    };
  }

  function setProvinceStatus(name, status) {
    if (!META_BY_NAME.has(name)) return;
    const prev = getRecord(name);
    if (status === "unvisited" && !prev.when && prev.cities.length === 0 && !prev.note) {
      delete state.records[name];
    } else {
      state.records[name] = { ...prev, status };
    }
    state.isSample = false;
    persistRecords("已保存：" + META_BY_NAME.get(name).short);
    renderAll();
  }

  function cycleProvinceStatus(name) {
    const current = getRecord(name).status;
    const next = current === "unvisited" ? "visited" : current === "visited" ? "transit" : "unvisited";
    setProvinceStatus(name, next);
    const labelMap = { visited: "已去过", transit: "路过", unvisited: "已取消点亮" };
    showToast(`${META_BY_NAME.get(name).short} · ${labelMap[next]}`);
  }

  function updateProvinceField(name, patch) {
    if (!META_BY_NAME.has(name)) return;
    const prev = getRecord(name);
    const next = { ...prev, ...patch };
    if (
      next.status === "unvisited" &&
      !next.when.trim() &&
      next.cities.length === 0 &&
      !next.note.trim()
    ) {
      delete state.records[name];
    } else {
      state.records[name] = next;
    }
    state.isSample = false;
    persistRecords("已自动保存");
    renderStats();
    renderMainMapSeries();
    renderChecklist();
    renderBackup();
  }

  function computeStats() {
    let visited = 0;
    let transit = 0;
    let cities = 0;
    for (const p of PROVINCE_META) {
      const r = getRecord(p.name);
      if (r.status === "visited") visited += 1;
      if (r.status === "transit") transit += 1;
      cities += r.cities.length;
    }
    const unvisited = PROVINCE_META.length - visited - transit;
    const pct = ((visited / PROVINCE_META.length) * 100).toFixed(1).replace(/\.0$/, "");
    return { visited, transit, unvisited, cities, remaining: PROVINCE_META.length - visited, pct };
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
      borderWidth: isSelected ? 1.8 : 0.9,
      opacity: dimmed ? 0.55 : 1,
    };
  }

  function buildMainMapData() {
    return PROVINCE_META.map((p) => {
      const r = getRecord(p.name);
      const isSelected = state.selected === p.name;
      const c = getProvinceColors(p.name, isSelected);
      return {
        name: p.name,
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
            show: true,
            color: r.status === "unvisited" ? "#1F2933" : "#FFFFFF",
            fontSize: 11,
            fontWeight: 600,
          },
        },
      };
    });
  }

  function renderMainMapSeries() {
    if (!mainChart) return;
    mainChart.setOption({
      series: [{ type: "map", map: "china", data: buildMainMapData() }],
    });
  }

  async function ensureMainMap() {
    await ensureGeoJson();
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
            const meta = META_BY_NAME.get(params.name);
            if (!meta) return "";
            const r = getRecord(params.name);
            const badge =
              r.status === "visited"
                ? '<span style="color:#F6B092;font-weight:600">● 已去过</span>'
                : r.status === "transit"
                ? '<span style="color:#7FD1CB;font-weight:600">● 路过/转机</span>'
                : '<span style="color:#AEB7C2">○ 未去过</span>';
            const lines = [`<div style="font-weight:700;font-size:13px;margin-bottom:3px">${meta.name}</div>`, badge];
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
            name: "中国旅行足迹",
            type: "map",
            map: "china",
            roam: true,
            zoom: 1.2,
            center: [104.5, 36.2],
            scaleLimit: { min: 0.9, max: 6 },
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
        if (!params.name || !META_BY_NAME.has(params.name)) return;
        state.selected = params.name;
        if (state.quickMode) {
          cycleProvinceStatus(params.name);
        } else {
          renderDetail();
          renderMainMapSeries();
        }
      });

      window.addEventListener("resize", () => mainChart && mainChart.resize());
    } else {
      renderMainMapSeries();
      mainChart.resize();
    }
  }

  function renderStats() {
    const s = computeStats();
    els.statVisited.textContent = s.visited;
    els.statPercent.textContent = `${s.pct}%`;
    els.progressFill.style.width = `${(s.visited / PROVINCE_META.length) * 100}%`;
    els.statTransit.textContent = s.transit;
    els.statCities.textContent = s.cities;
    els.statRemaining.textContent = s.remaining;

    els.filterCountAll.textContent = PROVINCE_META.length;
    els.filterCountVisited.textContent = s.visited;
    els.filterCountTransit.textContent = s.transit;
    els.filterCountUnvisited.textContent = s.unvisited;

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
    const meta = META_BY_NAME.get(state.selected) || PROVINCE_META[0];
    const r = getRecord(meta.name);
    els.detailRegion.textContent = `${meta.region}地区 · 可随时补充`;
    els.detailName.textContent = meta.name;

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
    els.regionGroups.innerHTML = "";
    REGION_ORDER.forEach((region) => {
      const provinces = PROVINCE_META.filter((p) => p.region === region);
      const visitedInRegion = provinces.filter((p) => getRecord(p.name).status === "visited").length;

      const group = document.createElement("div");
      const title = document.createElement("h3");
      title.className = "region-group-title";
      title.innerHTML = `${region} <span class="region-group-count">已去过 ${visitedInRegion} / ${provinces.length}</span>`;
      group.appendChild(title);

      const grid = document.createElement("div");
      grid.className = "province-grid";
      provinces.forEach((p) => {
        const r = getRecord(p.name);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `province-tile${r.status === "visited" ? " is-visited" : r.status === "transit" ? " is-transit" : ""}`;
        const statusLabel = r.status === "visited" ? "已去过" : r.status === "transit" ? "路过" : "未去过";
        const extra = r.when ? ` · ${r.when}` : r.cities.length ? ` · ${r.cities.length} 城` : "";
        btn.innerHTML = `<span class="tile-name">${p.short}</span><span class="tile-meta">${statusLabel}${escapeHtml(extra)}</span>`;
        btn.addEventListener("click", () => {
          state.selected = p.name;
          cycleProvinceStatus(p.name);
        });
        grid.appendChild(btn);
      });

      group.appendChild(grid);
      els.regionGroups.appendChild(group);
    });
  }

  function renderBackup() {
    els.jsonPreview.textContent = JSON.stringify(
      {
        version: 1,
        mode: state.user ? "cloud" : "local",
        exportedAt: new Date().toISOString(),
        records: state.records,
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
    await enterAppView();

    // Fetch authoritative cloud state
    try {
      els.syncStatusText.textContent = "正在加载你的云端足迹…";
      const remote = await window.FootprintCloud.loadUserRecords(user.uid);
      if (remote && remote.exists) {
        state.records = remote.records;
        writeLocalPayload(storageKey(), state.records, false);
        els.syncStatusText.textContent = "已同步至云端（仅你可见）";
        els.statSaveHint.textContent = "已同步云端";
      } else {
        // Brand-new cloud user: check if local guest records exist to offer migration
        const localGuest = readLocalPayload(LOCAL_STORAGE_KEY);
        if (localGuest && !localGuest.isSample && Object.keys(localGuest.records).length > 0) {
          state.pendingLocalMigration = localGuest.records;
        }
        els.syncStatusText.textContent = "已登录（云端暂无记录）";
        els.statSaveHint.textContent = "点一下省份即自动存云端";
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
      mainChart.setOption({ series: [{ zoom: 1.2, center: [104.5, 36.2] }] });
    });

    // Status buttons in detail panel
    els.statusBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setProvinceStatus(state.selected, btn.dataset.status);
      });
    });

    // Detail inputs
    els.whenInput.addEventListener("input", () => {
      updateProvinceField(state.selected, { when: els.whenInput.value.trim() });
    });
    els.noteInput.addEventListener("input", () => {
      updateProvinceField(state.selected, { note: els.noteInput.value });
    });

    const addCity = () => {
      const val = els.cityInput.value.trim();
      if (!val) return;
      const r = getRecord(state.selected);
      if (!r.cities.includes(val)) {
        updateProvinceField(state.selected, { cities: [...r.cities, val] });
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
      state.isSample = false;
      persistRecords("已清空，开始记录吧");
      renderAll();
      showToast("已清空示例，点一下省份就能点亮！");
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
      state.isSample = !state.user;
      localStorage.removeItem(SAMPLE_FLAG_KEY);
      persistRecords("已载入示例足迹");
      renderAll();
      showToast("已载入 6 个示例省份");
    });

    els.clearAllBtn.addEventListener("click", () => {
      if (!confirm("确定清空全部足迹记录吗？建议先导出 JSON 备份。")) return;
      state.records = {};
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
