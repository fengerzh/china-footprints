// BYOK Gemini AI 助手（纯前端直连 · API Key 仅存当前浏览器 localStorage，绝不上传云端）
(() => {
  const KEY_STORAGE = "china_footprints_gemini_key_v1";
  const MODEL_STORAGE = "china_footprints_gemini_model_v1";
  const DEFAULT_MODEL = "gemini-3.5-flash-lite";
  const DEPRECATED_MODELS = new Set(["gemini-2.5-flash", "gemini-2.0-flash"]);

  function getApiKey() {
    try {
      return (localStorage.getItem(KEY_STORAGE) || "").trim();
    } catch {
      return "";
    }
  }

  function setApiKey(key) {
    try {
      const clean = (key || "").trim();
      if (clean) {
        localStorage.setItem(KEY_STORAGE, clean);
      } else {
        localStorage.removeItem(KEY_STORAGE);
      }
    } catch (e) {
      console.warn("Failed to save Gemini key locally:", e);
    }
  }

  function getModel() {
    try {
      const saved = (localStorage.getItem(MODEL_STORAGE) || "").trim();
      if (!saved || DEPRECATED_MODELS.has(saved)) {
        return DEFAULT_MODEL;
      }
      return saved;
    } catch {
      return DEFAULT_MODEL;
    }
  }

  function setModel(model) {
    try {
      localStorage.setItem(MODEL_STORAGE, (model || DEFAULT_MODEL).trim());
    } catch {
      // ignore
    }
  }

  async function callGemini(prompt, { json = false } = {}) {
    const apiKey = getApiKey();
    if (!apiKey) {
      const err = new Error("请先填入你自己的 Google AI Studio Gemini API Key");
      err.code = "MISSING_API_KEY";
      throw err;
    }

    const model = getModel();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: json ? 0.1 : 0.75,
        ...(json ? { responseMimeType: "application/json" } : {}),
      },
    };

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      let msg = `请求失败 (HTTP ${res.status})`;
      try {
        const data = await res.json();
        if (data?.error?.message) msg = data.error.message;
      } catch {
        // ignore
      }
      throw new Error(msg);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    if (!text) {
      throw new Error("AI 没有返回内容，请重试");
    }
    return text;
  }

  window.FootprintAI = {
    getApiKey,
    setApiKey,
    getModel,
    setModel,
    hasKey() {
      return Boolean(getApiKey());
    },

    async parseFootprintsFromText(userText, validProvinces) {
      const prompt = [
        "你是一个中国旅行足迹解析助手。请把用户的自然语言描述解析成 JSON 数组，每个元素代表一个中国省级行政区。",
        `合法省份名称列表（必须严格从这里选，一字不差）：${validProvinces.join("、")}`,
        "字段说明：",
        '- "province": 合法省份全称',
        '- "status": "visited"（去过/玩过/住过/旅游过）或 "transit"（转机/路过/经停）',
        '- "when": 字符串，如 "2024-05"、"2019"、"小时候"；没提到就留空 ""',
        '- "cities": 字符串数组，该省提到的城市或景点；没提到就 []',
        '- "note": 简短备注；没提到就 ""',
        "要求：如果用户提到城市或景点（例如成都、九寨沟→四川省，大理→云南省，三亚→海南省，广州→广东省），自动归到对应省份；同一个省合并成一条。只返回 JSON 数组。",
        "",
        `用户描述：${userText}`,
      ].join("\n");

      const raw = await callGemini(prompt, { json: true });
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        const match = raw.match(/\[[\s\S]*\]/);
        if (!match) throw new Error("AI 返回格式无法解析，请换个说法重试");
        parsed = JSON.parse(match[0]);
      }

      if (!Array.isArray(parsed)) {
        throw new Error("AI 返回格式不是数组");
      }

      const validSet = new Set(validProvinces);
      return parsed
        .filter((item) => item && typeof item === "object" && validSet.has(item.province))
        .map((item) => ({
          province: item.province,
          status: item.status === "transit" ? "transit" : "visited",
          when: typeof item.when === "string" ? item.when.trim().slice(0, 60) : "",
          cities: Array.isArray(item.cities)
            ? Array.from(
                new Set(
                  item.cities
                    .filter((c) => typeof c === "string")
                    .map((c) => c.trim().slice(0, 40))
                    .filter(Boolean)
                )
              )
            : [],
          note: typeof item.note === "string" ? item.note.trim().slice(0, 200) : "",
        }));
    },

    async recommendNextDestinations(visitedNames, unvisitedNames, preference) {
      const prompt = [
        "你是一位温暖、懂行的中国旅行规划师。请用简体中文给用户推荐 3 个还没去过的省份。",
        `已去过的省份：${visitedNames.length ? visitedNames.join("、") : "暂无"}`,
        `未去过的省份：${unvisitedNames.join("、")}`,
        `用户偏好/时间：${preference || "无特别限制，请综合季节和多样性推荐"}`,
        "输出要求：简洁易读，每个推荐包含「省份名 + 一句话推荐理由 + 2 个必去代表地」，总字数控制在 260 字以内，不要使用 Markdown 表格。",
      ].join("\n");

      return callGemini(prompt, { json: false });
    },

    async generateTravelSummary(recordsSummary) {
      const prompt = [
        "你是一位擅长写温暖、克制、不油腻旅行文案的编辑。请根据用户的中国足迹记录，生成一段适合发朋友圈或小红书的足迹总结。",
        `用户足迹概况：${recordsSummary}`,
        "输出要求：",
        "1. 给一个有趣的旅行者称号（如「西南山水控」「东南海岸收藏家」）；",
        "2. 写 2~4 句有画面感的中文短文案；",
        "3. 最后附 3 个简短 #标签。总字数不超过 180 字。",
      ].join("\n");

      return callGemini(prompt, { json: false });
    },
  };
})();
