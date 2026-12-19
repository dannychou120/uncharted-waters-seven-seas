// Uncharted Waters: Legend of the Seven Seas - Core Game Engine
window.UW = window.UW || {};

UW.Engine = (function () {
  const SAVE_KEY = 'uw_seven_seas_save_v1';
  const SAVE_VERSION = 3;
  const FOG_COLS = 170;
  const FOG_ROWS = 73;

  let state = null;
  let keys = {};
  let onStateChange = null;
  let onEventModal = null;

  function pointInPolygon(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 0.0001) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function isNearAnyPort(x, y, radius = 22) {
    for (const p of UW.PORTS) {
      const dx = x - p.x, dy = y - p.y;
      if (dx * dx + dy * dy <= radius * radius) return p;
    }
    return null;
  }

  function isLand(x, y) {
    if (x < 20 || x > UW.WORLD.width - 20 || y < 20 || y > UW.WORLD.height - 20) return true;
    // Allow docking near ports
    if (isNearAnyPort(x, y, 20)) return false;
    for (const land of UW.LANDMASSES) {
      if (pointInPolygon(x, y, land.points)) return true;
    }
    return false;
  }

  function getRegionAt(x, y) {
    if (x < 980) return UW.REGIONS[6]; // Americas (New World)
    if (y < 320 && x < 1740) return UW.REGIONS[1]; // North Sea
    if (x < 1840 && y >= 320 && y <= 575) return UW.REGIONS[0]; // Mediterranean
    if (x < 1910 && y > 575) return UW.REGIONS[2]; // Africa
    if (x >= 1910 && x < 2450) return UW.REGIONS[3]; // Indian Ocean
    if (x >= 2450 && x < 2860 && y >= 740) return UW.REGIONS[4]; // Southeast Asia
    return UW.REGIONS[5]; // East Asia
  }

  function createPortState(p, startPortId = 'lisbon') {
    const ps = {
      dev: p.dev,
      share: p.id === startPortId ? 15 : 0,
      stock: {},
      priceMod: {},
      saturation: {}
    };
    p.goods.forEach(gid => {
      ps.stock[gid] = 45 + Math.floor(Math.random() * 45);
      ps.priceMod[gid] = 0.92 + Math.random() * 0.16;
    });
    return ps;
  }

  function createNewGame(captainName = '拉斐尔', difficulty = 'hard', startPortId = 'lisbon') {
    const isHard = difficulty === 'hard';
    const validStart = (startPortId === 'hangzhou' || startPortId === 'lisbon') ? startPortId : 'lisbon';
    const startPort = UW.PORTS.find(p => p.id === validStart) || UW.PORTS.find(p => p.id === 'lisbon');
    const isEastStart = validStart === 'hangzhou';
    const fog = new Array(FOG_COLS * FOG_ROWS).fill(0);

    const portStates = {};
    UW.PORTS.forEach(p => {
      portStates[p.id] = createPortState(p, validStart);
    });

    // Place flagship safely on open water next to chosen start port
    let shipX = startPort.x + (isEastStart ? 18 : -16);
    let shipY = startPort.y + 4;
    const startOffsets = isEastStart
      ? [[18,0],[18,10],[14,14],[0,18],[18,-10],[-18,0]]
      : [[-16,4],[-18,0],[0,18],[18,0],[-14,14],[0,-18]];
    for (const [ox, oy] of startOffsets) {
      if (!isLand(startPort.x + ox, startPort.y + oy)) {
        shipX = startPort.x + ox;
        shipY = startPort.y + oy;
        break;
      }
    }

    state = {
      saveVersion: SAVE_VERSION,
      savedAt: new Date().toISOString(),
      difficulty: isHard ? 'hard' : 'normal',
      startPortId: validStart,
      captain: captainName,
      day: 1, // Day 1 = 1522-04-01
      dayProgress: 0,
      daysAtSea: 0,
      gold: isHard ? 6500 : 8000,
      rep: 50,
      timeScale: 1,
      paused: false,
      dockedPortId: validStart,
      ship: {
        x: shipX,
        y: shipY,
        angle: isEastStart ? 0 : Math.PI,
        targetX: null,
        targetY: null,
        trail: []
      },
      fleet: [
        {
          uid: 'ship_1',
          typeId: 'caravel',
          name: isEastStart ? '钱塘飞鸿号' : '圣玛丽亚号',
          hp: 120,
          maxHp: 120,
          armorLv: 1,
          sailLv: 1,
          cannonLv: 1,
          cargoLv: 1,
          paint: isEastStart ? 'jade' : 'oak',
          figurehead: 'none'
        }
      ],
      crew: 32,
      morale: 85,
      food: 120,
      water: 120,
      cargo: {}, // { goodId: { qty, avgCost } }
      officers: [], // array of officer ids
      discoveries: [], // array of discovery ids
      relics: [], // array of region ids
      portStates,
      trend: isEastStart
        ? { portId: 'nagasaki', goodId: 'silk', mult: 1.95, daysLeft: 45 }
        : { portId: 'venice', goodId: 'pepper', mult: 1.95, daysLeft: 45 },
      wind: { angle: 0.4, speed: 12, targetAngle: 0.4 },
      weather: 'clear', // clear | storm | calm
      weatherDays: 0,
      fog,
      combat: null,
      logs: [],
      stats: { totalProfit: 0, battlesWon: 0, distance: 0 },
      lastEncounterDay: 0,
      victoryShown: false,
      storySeen: [],
      activeContract: null,
      activeDialogue: null
    };

    revealFog(state.ship.x, state.ship.y, 195);
    addLog(`1522年4月1日，船长 ${captainName} 在${startPort.name}扬帆起航（${isHard ? '大提督·进阶挑战' : '航海家·标准'}），目标：集齐七大海域霸者之证！`, 'gold');
    if (isEastStart) {
      addLog(`传闻：长崎近期爆发「中国丝绸」抢购热潮！你可以从东亚出发，经南洋、印度洋西征欧非与美洲新大陆！`, 'info');
    } else {
      addLog(`传闻：威尼斯近期爆发「黑胡椒」流行热潮，收购价暴涨！西渡大西洋还可探索新大陆美洲！`, 'info');
    }
    saveGame(true);
    return state;
  }

  function normalizeLoadedState(parsed) {
    if (!parsed || !Array.isArray(parsed.fleet) || parsed.fleet.length === 0 || !parsed.ship || typeof parsed.gold !== 'number') {
      return null;
    }
    const s = parsed;
    const oldVer = s.saveVersion || 1;
    // Migrate v1/v2 Old World coordinates (+920 on X) to v3 3400x1460 world
    if (oldVer < 3) {
      const shift = UW.OLD_WORLD_SHIFT_X || 920;
      if (typeof s.ship.x === 'number' && s.ship.x < 2450) {
        s.ship.x += shift;
      }
      s.ship.targetX = null;
      s.ship.targetY = null;
      s.ship.trail = [];
      s.fog = new Array(FOG_COLS * FOG_ROWS).fill(0);
    }
    if (!Array.isArray(s.fog) || s.fog.length !== FOG_COLS * FOG_ROWS) {
      s.fog = new Array(FOG_COLS * FOG_ROWS).fill(0);
    }
    if (!s.portStates) s.portStates = {};
    UW.PORTS.forEach(p => {
      if (!s.portStates[p.id]) {
        s.portStates[p.id] = createPortState(p);
      } else {
        if (!s.portStates[p.id].stock) s.portStates[p.id].stock = {};
        if (!s.portStates[p.id].priceMod) s.portStates[p.id].priceMod = {};
        if (!s.portStates[p.id].saturation) s.portStates[p.id].saturation = {};
      }
    });
    s.saveVersion = SAVE_VERSION;
    if (!s.difficulty) s.difficulty = 'normal';
    if (typeof s.daysAtSea !== 'number') s.daysAtSea = 0;
    s.combat = null;
    s.activeDialogue = null;
    if (!Array.isArray(s.storySeen)) s.storySeen = [];
    if (!Array.isArray(s.officers)) s.officers = [];
    if (!Array.isArray(s.discoveries)) s.discoveries = [];
    if (!Array.isArray(s.relics)) s.relics = [];
    if (!Array.isArray(s.logs)) s.logs = [];
    if (!s.cargo) s.cargo = {};
    if (!s.stats) s.stats = { totalProfit: 0, battlesWon: 0, distance: 0 };
    if (typeof s.activeContract === 'undefined') s.activeContract = null;
    s.fleet.forEach(normalizeShip);

    state = s;
    if (oldVer < 3) {
      revealFog(state.ship.x, state.ship.y, 200);
      UW.PORTS.forEach(p => {
        if (state.portStates[p.id] && state.portStates[p.id].share > 0) {
          revealFog(p.x, p.y, 120);
        }
      });
      addLog('🗺️ 旧版航程档案已自动升级至 v3.0 七海新大陆世界海图！', 'gold');
    }
    return state;
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return normalizeLoadedState(JSON.parse(raw));
    } catch (e) {
      return null;
    }
  }

  function getSaveSummary() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (!p || !p.fleet || !p.ship) return null;
      return {
        captain: p.captain || '拉斐尔',
        day: Math.floor(p.day || 1),
        gold: Math.round(p.gold || 0),
        relics: Array.isArray(p.relics) ? p.relics.length : 0,
        totalRelics: UW.REGIONS.length,
        difficulty: p.difficulty === 'hard' ? '大提督' : '航海家',
        savedAt: p.savedAt || ''
      };
    } catch {
      return null;
    }
  }

  function saveGame(silent = false) {
    if (!state) return;
    try {
      state.saveVersion = SAVE_VERSION;
      state.savedAt = new Date().toISOString();
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      if (!silent) addLog('航海日志与舰队进度已保存。', 'info');
    } catch (e) {}
  }

  function exportSaveJson() {
    if (!state) return null;
    saveGame(true);
    const safeName = (state.captain || 'captain').replace(/[\\/:*?"<>|\s]+/g, '_');
    const filename = `大航海时代_${safeName}_第${Math.floor(state.day)}天.json`;
    return {
      filename,
      json: JSON.stringify(state, null, 2)
    };
  }

  function importSaveJson(rawText) {
    try {
      let text = String(rawText || '').trim();
      if (!text) return { ok: false, msg: '存档内容为空！' };
      // Support raw JSON or UTF-8 Base64 save string
      if (!text.startsWith('{')) {
        try {
          text = decodeURIComponent(escape(atob(text)));
        } catch {
          return { ok: false, msg: '无法识别的存档格式，请提供有效的 .json 存档文件或存档码。' };
        }
      }
      const parsed = JSON.parse(text);
      const loaded = normalizeLoadedState(parsed);
      if (!loaded) return { ok: false, msg: '存档数据不完整或已损坏。' };
      saveGame(true);
      addLog(`📥 成功导入船长「${loaded.captain}」的航程进度（第 ${Math.floor(loaded.day)} 天）！`, 'gold');
      return { ok: true, state: loaded };
    } catch (e) {
      return { ok: false, msg: '存档解析失败：' + (e.message || 'JSON 格式错误') };
    }
  }

  function addLog(text, type = 'normal') {
    if (!state) return;
    state.logs.unshift({ date: getDateString(), text, type });
    if (state.logs.length > 60) state.logs.pop();
  }

  function getDateString() {
    const base = new Date(1522, 3, 1);
    base.setDate(base.getDate() + Math.floor(state.day) - 1);
    return `${base.getFullYear()}年${base.getMonth() + 1}月${base.getDate()}日`;
  }

  // Officer bonuses
  function getBonus(type) {
    let total = 0;
    for (const oid of state.officers) {
      const o = UW.OFFICERS.find(x => x.id === oid);
      if (o && o.bonus === type) total += o.val;
    }
    return total;
  }

  const PAINTS = [
    { id: 'oak',     name: '经典橡木', hull: '#6e3f1d', trim: '#e5b95c', sail: '#faf0d7', cost: 0 },
    { id: 'royal',   name: '皇家深蓝', hull: '#1f3a5f', trim: '#ffd166', sail: '#f4f7fb', cost: 400 },
    { id: 'crimson', name: '猩红私掠', hull: '#781f24', trim: '#f2c14e', sail: '#f6e7dc', cost: 400 },
    { id: 'jade',    name: '东方玄金', hull: '#1f352e', trim: '#f5cb5c', sail: '#f8ecd0', cost: 600 }
  ];

  const FIGUREHEADS = [
    { id: 'none',    name: '无船首像',   icon: '—',  cost: 0,    desc: '朴素原装船首' },
    { id: 'trident', name: '海神三叉戟', icon: '🔱', cost: 1800, desc: '航速 +6，破浪前行' },
    { id: 'lion',    name: '黄金雄狮像', icon: '🦁', cost: 2000, desc: '最大耐久 +35' },
    { id: 'dragon',  name: '东方青龙像', icon: '🐉', cost: 2400, desc: '火炮火力 +12' },
    { id: 'goddess', name: '丰饶女神像', icon: '✨', cost: 2200, desc: '货舱容量 +28' }
  ];

  function normalizeShip(s) {
    if (!s.armorLv) s.armorLv = 1;
    if (!s.sailLv) s.sailLv = 1;
    if (!s.cannonLv) s.cannonLv = 1;
    if (!s.cargoLv) s.cargoLv = 1;
    if (!s.paint) s.paint = 'oak';
    if (!s.figurehead) s.figurehead = 'none';
    const st = getShipStats(s);
    s.maxHp = st.maxHp;
    if (s.hp > s.maxHp) s.hp = s.maxHp;
    return s;
  }

  function getShipStats(s) {
    const bp = UW.SHIPS.find(x => x.id === s.typeId) || UW.SHIPS[0];
    const armorLv = s.armorLv || 1;
    const sailLv = s.sailLv || 1;
    const cannonLv = s.cannonLv || 1;
    const cargoLv = s.cargoLv || 1;
    const fh = s.figurehead || 'none';

    const maxHp = bp.maxHp + (armorLv - 1) * Math.round(bp.maxHp * 0.22) + (fh === 'lion' ? 35 : 0);
    const speed = bp.speed + (sailLv - 1) * 7 + (fh === 'trident' ? 6 : 0);
    const cannons = bp.cannons + (cannonLv - 1) * Math.max(6, Math.round(bp.cannons * 0.25)) + (fh === 'dragon' ? 12 : 0);
    const cargo = bp.cargo + (cargoLv - 1) * Math.round(bp.cargo * 0.20) + (fh === 'goddess' ? 28 : 0);
    const maxCrew = bp.maxCrew + (armorLv - 1) * 6;
    return { maxHp, speed, cannons, cargo, maxCrew, minCrew: bp.minCrew, bp };
  }

  function getUpgradeCost(s, part) {
    const bp = UW.SHIPS.find(x => x.id === s.typeId) || UW.SHIPS[0];
    const lv = s[part + 'Lv'] || 1;
    if (lv >= 5) return null;
    const base = Math.max(600, Math.round(bp.price * 0.14));
    return Math.round(base * (1 + (lv - 1) * 0.65));
  }

  function upgradeShip(uid, part) {
    const s = state.fleet.find(x => x.uid === uid);
    if (!s) return { ok: false, msg: '未找到船只' };
    normalizeShip(s);
    const key = part + 'Lv';
    if (s[key] >= 5) return { ok: false, msg: '该部件已改造至满级 (Lv.5)！' };
    const cost = getUpgradeCost(s, part);
    if (state.gold < cost) return { ok: false, msg: `改造需要 ${cost.toLocaleString()} 金币，资金不足。` };

    const oldStats = getShipStats(s);
    state.gold -= cost;
    s[key] += 1;
    const newStats = getShipStats(s);
    s.maxHp = newStats.maxHp;
    if (part === 'armor') {
      s.hp += (newStats.maxHp - oldStats.maxHp);
    }
    state.rep += Math.max(10, Math.round(cost / 200));
    if (UW.Audio) UW.Audio.playFanfare();
    const partNames = { armor: '船体装甲', sail: '风帆索具', cannon: '火炮甲板', cargo: '货舱扩容' };
    addLog(`在造船厂为「${s.name}」升级${partNames[part]}至 Lv.${s[key]}（花费 ${cost} 金币）！`, 'gold');
    saveGame(true);
    return { ok: true };
  }

  function customizeShip(uid, paintId, figureheadId) {
    const s = state.fleet.find(x => x.uid === uid);
    if (!s) return { ok: false, msg: '未找到船只' };
    normalizeShip(s);
    let cost = 0;
    if (paintId && paintId !== s.paint) {
      const p = PAINTS.find(x => x.id === paintId);
      if (p) cost += p.cost;
    }
    if (figureheadId && figureheadId !== s.figurehead) {
      const f = FIGUREHEADS.find(x => x.id === figureheadId);
      if (f) cost += f.cost;
    }
    if (state.gold < cost) return { ok: false, msg: `外观/船首像改造需要 ${cost} 金币，资金不足。` };
    state.gold -= cost;
    if (paintId) s.paint = paintId;
    if (figureheadId) {
      const oldMax = getShipStats(s).maxHp;
      s.figurehead = figureheadId;
      const newMax = getShipStats(s).maxHp;
      s.maxHp = newMax;
      if (newMax > oldMax) s.hp += (newMax - oldMax);
      if (s.hp > s.maxHp) s.hp = s.maxHp;
    }
    if (UW.Audio) UW.Audio.playCoin();
    addLog(`为「${s.name}」更换了新涂装/船首像（花费 ${cost} 金币）。`, 'info');
    saveGame(true);
    return { ok: true };
  }

  function getFleetStats() {
    let maxHp = 0, hp = 0, maxCargo = 0, cannons = 0, maxCrew = 0, minCrew = 0, minSpeed = 999;
    for (const s of state.fleet) {
      const st = getShipStats(s);
      s.maxHp = st.maxHp;
      maxHp += st.maxHp;
      hp += s.hp;
      maxCargo += st.cargo;
      cannons += st.cannons;
      maxCrew += st.maxCrew;
      minCrew += st.minCrew;
      if (st.speed < minSpeed) minSpeed = st.speed;
    }
    const usedCargo = Object.values(state.cargo).reduce((a, b) => a + b.qty, 0);
    const speedBonus = 1 + getBonus('speed');
    return {
      hp: Math.round(hp),
      maxHp,
      usedCargo,
      maxCargo,
      cannons,
      maxCrew,
      minCrew,
      speed: Math.round((minSpeed === 999 ? 50 : minSpeed) * speedBonus)
    };
  }

  function revealFog(x, y, radius) {
    const r = radius * (1 + getBonus('vision'));
    const cellW = UW.WORLD.width / FOG_COLS;
    const cellH = UW.WORLD.height / FOG_ROWS;
    const minC = Math.max(0, Math.floor((x - r) / cellW));
    const maxC = Math.min(FOG_COLS - 1, Math.ceil((x + r) / cellW));
    const minR = Math.max(0, Math.floor((y - r) / cellH));
    const maxR = Math.min(FOG_ROWS - 1, Math.ceil((y + r) / cellH));
    for (let row = minR; row <= maxR; row++) {
      for (let col = minC; col <= maxC; col++) {
        const cx = (col + 0.5) * cellW;
        const cy = (row + 0.5) * cellH;
        const dist = Math.hypot(cx - x, cy - y);
        if (dist <= r) {
          state.fog[row * FOG_COLS + col] = 1;
        }
      }
    }
  }

  // Economy Pricing
  function getGoodPrice(portId, goodId, isBuy) {
    const port = UW.PORTS.find(p => p.id === portId);
    const good = UW.GOODS.find(g => g.id === goodId);
    const pState = state.portStates[portId];
    if (!port || !good || !pState) return 100;

    let price = good.base;
    const isSoldHere = port.goods.includes(goodId);
    const isSpecialty = port.specialties.includes(goodId);

    if (isBuy) {
      // Buying at port
      price *= isSpecialty ? 0.68 : 0.92;
      price *= (pState.priceMod[goodId] || 1.0);
      // Officer trade bonus reduces buy price slightly
      price *= (1 - getBonus('trade') * 0.5);
    } else {
      // Selling at port
      if (isSpecialty) {
        price *= 0.62; // Cheap to sell local specialty back
      } else if (isSoldHere) {
        price *= 0.92;
      } else {
        // Compute distance from nearest port that produces this good as specialty/stock
        let minDist = 9999;
        for (const op of UW.PORTS) {
          if (op.specialties.includes(goodId) || op.goods.includes(goodId)) {
            const d = Math.hypot(op.x - port.x, op.y - port.y);
            if (d < minDist) minDist = d;
          }
        }
        // Farther from origin = HUGE profit multiplier! (Up to 2.55x)
        const distMult = 1.12 + Math.min(1.48, (minDist / 1650) * 1.48);
        price *= distMult;
      }
      // Dynamic market saturation when flooding one port with the same good
      const sat = (pState.saturation && pState.saturation[goodId]) || 0;
      if (sat > 0) {
        price *= Math.max(0.62, 1 - sat);
      }
      // Market trend boom!
      if (state.trend && state.trend.portId === portId && state.trend.goodId === goodId) {
        price *= state.trend.mult;
      }
      // Officer trade bonus + port share bonus
      price *= (1 + getBonus('trade') + (pState.share * 0.002));
    }
    return Math.max(15, Math.round(price));
  }

  function buyGood(portId, goodId, qty) {
    const pState = state.portStates[portId];
    const fs = getFleetStats();
    const avail = pState.stock[goodId] || 0;
    const space = fs.maxCargo - fs.usedCargo;
    const unitPrice = getGoodPrice(portId, goodId, true);
    const maxAfford = Math.floor(state.gold / unitPrice);
    const actual = Math.min(qty, avail, space, maxAfford);
    if (actual <= 0) return { ok: false, msg: '货舱不足、库存不足或金币不够。' };

    state.gold -= actual * unitPrice;
    pState.stock[goodId] -= actual;
    if (!state.cargo[goodId]) state.cargo[goodId] = { qty: 0, avgCost: 0 };
    const c = state.cargo[goodId];
    c.avgCost = Math.round(((c.qty * c.avgCost) + (actual * unitPrice)) / (c.qty + actual));
    c.qty += actual;

    if (UW.Audio) UW.Audio.playCoin();
    const g = UW.GOODS.find(x => x.id === goodId);
    addLog(`在${getPort(portId).name}购入 ${actual} 箱${g.name}，花费 ${actual * unitPrice} 金币。`, 'trade');
    return { ok: true, actual };
  }

  function sellGood(portId, goodId, qty) {
    const c = state.cargo[goodId];
    if (!c || c.qty <= 0) return { ok: false, msg: '货舱中没有此商品。' };
    const actual = Math.min(qty, c.qty);
    const unitPrice = getGoodPrice(portId, goodId, false);
    const revenue = actual * unitPrice;
    const profit = revenue - actual * c.avgCost;

    state.gold += revenue;
    state.stats.totalProfit += profit;
    c.qty -= actual;
    if (c.qty <= 0) delete state.cargo[goodId];

    // Update market saturation (dumping lots of same good lowers local buyback temporarily)
    const pState = state.portStates[portId];
    if (pState) {
      if (!pState.saturation) pState.saturation = {};
      const addSat = (actual / 110) * (state.difficulty === 'hard' ? 1.25 : 1.0);
      pState.saturation[goodId] = Math.min(0.38, (pState.saturation[goodId] || 0) + addSat);
    }

    // Reputation boost on profitable long-distance trade
    if (profit > 400) {
      state.rep += Math.floor(profit / 350);
    }

    if (UW.Audio) UW.Audio.playCoin();
    const g = UW.GOODS.find(x => x.id === goodId);
    const isBoom = state.trend && state.trend.portId === portId && state.trend.goodId === goodId;
    addLog(
      `在${getPort(portId).name}售出 ${actual} 箱${g.name}，收入 ${revenue} 金币（净利 ${profit >= 0 ? '+' : ''}${profit}）${isBoom ? ' 🔥流行热潮！' : ''}`,
      profit > 0 ? 'gold' : 'trade'
    );
    return { ok: true, actual, profit };
  }

  function buySupply(type, amount) {
    const costPerUnit = type === 'food' ? 4 : 2;
    const maxCap = Math.max(200, getFleetStats().maxCrew * 6);
    const cur = state[type];
    const actual = Math.min(amount, maxCap - cur, Math.floor(state.gold / costPerUnit));
    if (actual <= 0) return false;
    state.gold -= actual * costPerUnit;
    state[type] += actual;
    if (UW.Audio) UW.Audio.playCoin();
    return true;
  }

  function repairFleet() {
    let totalCost = 0;
    state.fleet.forEach(s => {
      totalCost += Math.ceil((s.maxHp - s.hp) * 6);
    });
    if (totalCost <= 0) return { ok: false, msg: '所有船只完好无损。' };
    if (state.gold < totalCost) return { ok: false, msg: `修理需要 ${totalCost} 金币，资金不足。` };
    state.gold -= totalCost;
    state.fleet.forEach(s => s.hp = s.maxHp);
    if (UW.Audio) UW.Audio.playCoin();
    addLog(`在船厂修复了全部舰船，花费 ${totalCost} 金币。`, 'info');
    return { ok: true };
  }

  function buyShip(typeId) {
    if (state.fleet.length >= 5) return { ok: false, msg: '舰队最多编组 5 艘船只！' };
    const bp = UW.SHIPS.find(s => s.id === typeId);
    if (!bp) return { ok: false, msg: '未知船型' };
    if (state.gold < bp.price) return { ok: false, msg: '金币不足！' };
    state.gold -= bp.price;
    const names = ['海神号','黄金鹿号','胜利号','星辰号','远航号','苍龙号','女王号','晨曦号'];
    const name = names[Math.floor(Math.random() * names.length)] + (state.fleet.length + 1);
    state.fleet.push({
      uid: 'ship_' + Date.now(),
      typeId: bp.id,
      name,
      hp: bp.maxHp,
      maxHp: bp.maxHp,
      armorLv: 1,
      sailLv: 1,
      cannonLv: 1,
      cargoLv: 1,
      paint: 'oak',
      figurehead: 'none'
    });
    state.rep += Math.floor(bp.price / 600);
    if (UW.Audio) UW.Audio.playFanfare();
    addLog(`新造「${bp.name} · ${name}」正式编入舰队！`, 'gold');
    return { ok: true };
  }

  function sellShip(uid) {
    if (state.fleet.length <= 1) return { ok: false, msg: '旗舰不可出售！' };
    const idx = state.fleet.findIndex(s => s.uid === uid);
    if (idx < 0) return { ok: false, msg: '未找到船只' };
    const s = state.fleet[idx];
    const bp = UW.SHIPS.find(x => x.id === s.typeId);
    const fs = getFleetStats();
    if (fs.usedCargo > fs.maxCargo - bp.cargo) {
      return { ok: false, msg: '请先清空部分货舱再出售船只。' };
    }
    const refund = Math.round(bp.price * 0.6);
    state.fleet.splice(idx, 1);
    state.gold += refund;
    const newFs = getFleetStats();
    if (state.crew > newFs.maxCrew) state.crew = newFs.maxCrew;
    if (UW.Audio) UW.Audio.playCoin();
    addLog(`出售了 ${s.name}，回收 ${refund} 金币。`, 'trade');
    return { ok: true };
  }

  function recruitCrew(count) {
    const fs = getFleetStats();
    const costPer = 15;
    const actual = Math.min(count, fs.maxCrew - state.crew, Math.floor(state.gold / costPer));
    if (actual <= 0) return false;
    state.gold -= actual * costPer;
    state.crew += actual;
    state.morale = Math.min(100, state.morale + 3);
    if (UW.Audio) UW.Audio.playCoin();
    addLog(`在酒馆招募了 ${actual} 名水手。`, 'info');
    return true;
  }

  function treatTavern() {
    const cost = 200;
    if (state.gold < cost) return { ok: false, msg: '请客需要 200 金币。' };
    state.gold -= cost;
    state.morale = Math.min(100, state.morale + 18);
    if (UW.Audio) UW.Audio.playCoin();

    // Give useful rumor!
    const rumors = [];
    if (state.trend) {
      const tp = getPort(state.trend.portId);
      const tg = UW.GOODS.find(g => g.id === state.trend.goodId);
      rumors.push(`醉醺醺的商人低声说：「${tp.name}」现在正疯抢「${tg.name}」，收购价接近平时两倍！`);
    }
    const undisc = UW.DISCOVERIES.filter(d => !state.discoveries.includes(d.id));
    if (undisc.length > 0) {
      const d = undisc[Math.floor(Math.random() * undisc.length)];
      rumors.push(`老水手神秘地说：在海图坐标 (${d.x}, ${d.y}) 附近藏着奇观「${d.name}」！`);
    }
    const unRelic = UW.REGIONS.filter(r => !state.relics.includes(r.id));
    if (unRelic.length > 0) {
      const r = unRelic[Math.floor(Math.random() * unRelic.length)];
      const rp = getPort(r.relicPort);
      rumors.push(`酒馆老板透露：${r.name}的霸者之证「${r.relicName}」线索就在「${rp.name}」的公会！`);
    }
    const rumor = rumors[Math.floor(Math.random() * rumors.length)] || '水手们欢呼雀跃，士气大振！';
    addLog(`请酒馆大家喝了一轮酒，士气升至 ${state.morale}！${rumor}`, 'gold');
    return { ok: true, rumor };
  }

  function hireOfficer(officerId) {
    if (state.officers.includes(officerId)) return { ok: false, msg: '已在舰队中' };
    const o = UW.OFFICERS.find(x => x.id === officerId);
    if (!o) return { ok: false, msg: '未找到航海士' };
    if (state.gold < o.cost) return { ok: false, msg: '签约金不足！' };
    state.gold -= o.cost;
    state.officers.push(officerId);
    state.rep += 60;
    if (UW.Audio) UW.Audio.playFanfare();
    addLog(`传奇航海士「${o.name}（${o.role}）」加入舰队！${o.bio}`, 'gold');
    return { ok: true };
  }

  function investPort(portId, amount = 2000) {
    if (state.gold < amount) return { ok: false, msg: '金币不足！' };
    const pState = state.portStates[portId];
    if (pState.share >= 100) return { ok: false, msg: '本港占有率已达 100%！' };
    state.gold -= amount;
    const shareGain = Math.min(100 - pState.share, Math.max(5, Math.round(amount / 280)));
    pState.share += shareGain;
    pState.dev = Math.min(100, pState.dev + 3);
    state.rep += Math.round(amount / 40);
    // Replenish stock on investment
    const port = getPort(portId);
    port.goods.forEach(gid => { pState.stock[gid] = Math.min(150, (pState.stock[gid] || 30) + 15); });
    if (UW.Audio) UW.Audio.playFanfare();
    addLog(`向${port.name}投资 ${amount} 金币，占有率提升至 ${pState.share}%，发展度 ${pState.dev}！`, 'gold');
    return { ok: true };
  }

  function claimRelic(regionId) {
    const reg = UW.REGIONS.find(r => r.id === regionId);
    if (!reg) return { ok: false, msg: '无效海域' };
    if (state.relics.includes(regionId)) return { ok: false, msg: '已获得此海域霸者之证' };
    if (state.rep < reg.unlockRep) return { ok: false, msg: `需要势力值达到 ${reg.unlockRep}（当前 ${state.rep}）` };
    if (state.gold < reg.relicCost) return { ok: false, msg: `需要准备 ${reg.relicCost} 金币探寻经费` };

    state.gold -= reg.relicCost;
    state.relics.push(regionId);
    state.rep += 300;
    if (UW.Audio) UW.Audio.playFanfare();
    addLog(`🏆 获得了${reg.name}霸者之证——【${reg.relicName}】！（${state.relics.length}/${UW.REGIONS.length}）`, 'gold');

    if (state.relics.length >= UW.REGIONS.length && !state.victoryShown) {
      state.victoryShown = true;
      if (onEventModal) {
        onEventModal({
          title: '👑 加冕七海霸主！',
          body: `恭喜船长 ${state.captain}！你历时 ${Math.floor(state.day)} 天，集齐了七大海域（含新大陆美洲）的全部「霸者之证」，累计贸易利润 ${state.stats.totalProfit.toLocaleString()} 金币、击溃 ${state.stats.battlesWon} 支敌对舰队，传奇之名将永载大航海史册！\n\n你可以继续自由探索全球 36 座港口、打造无敌舰队。`,
          kind: 'victory'
        });
      }
    }
    saveGame(true);
    return { ok: true };
  }

  function getPort(id) {
    return UW.PORTS.find(p => p.id === id);
  }

  function applyChoiceEffect(eff) {
    if (!eff) return;
    if (eff.gold) state.gold = Math.max(0, state.gold + eff.gold);
    if (eff.rep) state.rep = Math.max(0, state.rep + eff.rep);
    if (eff.morale) state.morale = Math.max(10, Math.min(100, state.morale + eff.morale));
    if (eff.food) state.food = Math.max(0, state.food + eff.food);
    if (eff.water) state.water = Math.max(0, state.water + eff.water);
    if (eff.crew) {
      const fs = getFleetStats();
      state.crew = Math.max(5, Math.min(fs.maxCrew, state.crew + eff.crew));
    }
    if (eff.hp && eff.hp < 0) applyFleetDamage(Math.abs(eff.hp));
    if (eff.cargo) {
      const fs = getFleetStats();
      const addQty = Math.min(eff.cargo.qty, Math.max(0, fs.maxCargo - fs.usedCargo));
      if (addQty > 0) {
        if (!state.cargo[eff.cargo.id]) state.cargo[eff.cargo.id] = { qty: 0, avgCost: 0 };
        state.cargo[eff.cargo.id].qty += addQty;
      }
    }
    if (eff.portShare && state.portStates[eff.portShare.port]) {
      const ps = state.portStates[eff.portShare.port];
      ps.share = Math.min(100, ps.share + eff.portShare.val);
    }
  }

  function openDialogue(dlg) {
    state.activeDialogue = dlg;
    if (onStateChange) onStateChange('dialogue_open', dlg);
  }

  function resolveDialogueChoice(idx) {
    const dlg = state.activeDialogue;
    if (!dlg || !dlg.choices || !dlg.choices[idx]) return { ok: false, msg: '无效选项' };
    const ch = dlg.choices[idx];
    if (ch.reqGold && state.gold < ch.reqGold) {
      return { ok: false, msg: `该选项需要 ${ch.reqGold.toLocaleString()} 金币，当前资金不足！` };
    }
    applyChoiceEffect(ch.effect);
    if (UW.Audio) UW.Audio.playCoin();
    addLog(`📜 ${ch.reply}`, 'gold');
    state.activeDialogue = null;
    if (onStateChange) onStateChange('dialogue_close', ch.reply);

    if (ch.riskCombat && Math.random() < ch.riskCombat) {
      const reg = getRegionAt(state.ship.x, state.ship.y);
      addLog('🚨 走私行踪暴露！附近巡逻舰队立刻围堵上来！', 'danger');
      startCombat(reg.id);
    }
    saveGame(true);
    return { ok: true, reply: ch.reply };
  }

  function checkChapterIntro(portId) {
    if (!UW.CHAPTERS) return;
    for (const ch of UW.CHAPTERS) {
      const key = 'intro_' + ch.regionId;
      if (ch.triggerPort === portId && !state.storySeen.includes(key) && !state.relics.includes(ch.regionId)) {
        state.storySeen.push(key);
        openDialogue({
          title: ch.title,
          speaker: ch.introDialogue.speaker,
          portrait: ch.introDialogue.portrait,
          text: ch.introDialogue.text,
          choices: ch.introDialogue.choices
        });
        return;
      }
    }
  }

  function challengeBoss(regionId) {
    const ch = UW.CHAPTERS && UW.CHAPTERS.find(x => x.regionId === regionId);
    if (!ch) return { ok: false, msg: '未找到海域霸主数据' };
    if (state.relics.includes(regionId)) return { ok: false, msg: '你已击败该海域霸主并获得霸者之证！' };
    const ps = state.portStates[ch.targetPort];
    if (!ps || ps.share < ch.reqShare) {
      const tp = getPort(ch.targetPort);
      return { ok: false, msg: `需先在「${tp.name}」投资使商业占有率达到 ${ch.reqShare}%（当前 ${ps ? ps.share : 0}%），方可逼迫霸主现身决战！` };
    }
    const fs = getFleetStats();
    if (state.crew < fs.minCrew) return { ok: false, msg: '水手不足，请先去酒馆招足水手再应战！' };

    const diffScale = state.difficulty === 'hard' ? 1.22 : 1.0;
    const rewardScale = state.difficulty === 'hard' ? 1.25 : 1.0;
    state.dockedPortId = null;
    state.combat = {
      isBoss: true,
      bossRegionId: regionId,
      bossSkill: ch.bossSkill,
      bossPortrait: ch.bossPortrait,
      bossCharging: false,
      enemyWeakened: false,
      repairCd: 0,
      enemyName: `${ch.bossName} · ${ch.bossShip}`,
      enemyHp: Math.round(ch.bossStats.hp * diffScale),
      enemyMaxHp: Math.round(ch.bossStats.hp * diffScale),
      enemyCrew: Math.round(ch.bossStats.crew * diffScale),
      enemyMaxCrew: Math.round(ch.bossStats.crew * diffScale),
      enemyCannons: Math.round(ch.bossStats.cannons * diffScale),
      reward: Math.round(ch.bossStats.reward * rewardScale),
      rep: ch.bossStats.rep,
      lootGood: ch.bossStats.lootGood,
      distance: 190,
      windAdv: false,
      evading: false,
      turn: 1,
      log: [`⚔️ 决战号角吹响！你向海域霸主「${ch.bossName}」的旗舰【${ch.bossShip}】发起了正面决战！${state.difficulty === 'hard' ? '（大提督模式：敌舰战力强化！）' : ''}`]
    };
    if (UW.Audio) UW.Audio.playCannon();
    if (onStateChange) onStateChange('combat_start', state.combat);
    return { ok: true };
  }

  // Guild Timed Contracts
  function getAvailableContracts(portId) {
    const port = getPort(portId);
    if (!port) return [];
    const seed = Math.floor(state.day / 10) + port.x;
    const otherPorts = UW.PORTS.filter(p => p.id !== portId);
    const dest = otherPorts[seed % otherPorts.length];
    const goodId = port.specialties[0] || port.goods[0];
    const good = UW.GOODS.find(g => g.id === goodId);
    const dist = Math.hypot(dest.x - port.x, dest.y - port.y);
    const days = Math.max(18, Math.min(65, Math.round(dist / 16) + 14));
    const reward = Math.max(2200, Math.round(dist * 7.5 + good.base * 10));
    const reg = UW.REGIONS.find(r => r.id === port.region);

    return [
      {
        id: `del_${portId}_${dest.id}_${Math.floor(state.day / 10)}`,
        type: 'delivery',
        title: `📦 限时特快商运：送往${dest.name}`,
        desc: `限时 ${days} 天内携带至少 12 箱「${good.name}」抵达「${dest.name}」交付（货物不扣除，纯赚运费赏金！）`,
        destPortId: dest.id,
        goodId: good.id,
        qty: 12,
        daysLeft: days,
        reward,
        rep: Math.round(reward / 35)
      },
      {
        id: `bty_${port.region}_${Math.floor(state.day / 10)}`,
        type: 'bounty',
        title: `☠️ 海盗通缉令：清剿${reg.name}海贼`,
        desc: `限时 35 天内在海上赢得 1 场海战胜利，即可立刻领取公会巨额赏金！`,
        regionId: port.region,
        daysLeft: 35,
        reward: 3600 + (UW.REGIONS.findIndex(r => r.id === port.region) * 1400),
        rep: 160
      }
    ];
  }

  function acceptContract(contract) {
    if (state.activeContract) return { ok: false, msg: '你已有进行中的公会悬赏，请先完成或放弃！' };
    state.activeContract = Object.assign({}, contract);
    if (UW.Audio) UW.Audio.playBell();
    addLog(`📋 接取公会悬赏：${contract.title}（限时 ${contract.daysLeft} 天，赏金 ${contract.reward}G）`, 'gold');
    saveGame(true);
    return { ok: true };
  }

  function abandonContract() {
    if (!state.activeContract) return;
    addLog(`已放弃公会悬赏「${state.activeContract.title}」，信誉略微受损（势力 -20）。`, 'danger');
    state.rep = Math.max(0, state.rep - 20);
    state.activeContract = null;
  }

  function getCurrentObjective() {
    const nextCh = UW.CHAPTERS && UW.CHAPTERS.find(ch => !state.relics.includes(ch.regionId));
    let mainText = '👑 你已是七海霸主！继续自由探索与称霸商路吧！';
    if (nextCh) {
      const tp = getPort(nextCh.targetPort);
      const ps = state.portStates[nextCh.targetPort];
      const curShare = ps ? ps.share : 0;
      if (curShare < nextCh.reqShare) {
        mainText = `${nextCh.title}：前往「${tp.name}」投资达 ${nextCh.reqShare}% 占有率（当前 ${curShare}%），引出霸主 ${nextCh.bossName}`;
      } else {
        mainText = `${nextCh.title}：已达标！进港打开「公会与霸者之证」向 ${nextCh.bossName} 发出决战战书！`;
      }
    }
    let subText = null;
    if (state.activeContract) {
      subText = `${state.activeContract.title}（余 ${state.activeContract.daysLeft} 天 · 赏 ${state.activeContract.reward}G）`;
    }
    return { mainText, subText, nextCh };
  }

  function dockAtPort(portId) {
    const port = getPort(portId);
    if (!port) return;
    state.dockedPortId = portId;
    state.daysAtSea = 0;
    state.ship.targetX = null;
    state.ship.targetY = null;
    if (UW.Audio) UW.Audio.playBell();
    addLog(`舰队平安驶入「${port.name}」港。`, 'info');

    // Check timed delivery contract completion!
    if (state.activeContract && state.activeContract.type === 'delivery' && state.activeContract.destPortId === portId) {
      const c = state.activeContract;
      const held = state.cargo[c.goodId] ? state.cargo[c.goodId].qty : 0;
      if (held >= c.qty) {
        state.gold += c.reward;
        state.rep += c.rep;
        state.activeContract = null;
        if (UW.Audio) UW.Audio.playFanfare();
        addLog(`🎉 圆满完成限时悬赏「${c.title}」！获得赏金 +${c.reward}G、势力 +${c.rep}！`, 'gold');
        if (onEventModal) {
          onEventModal({
            title: '🎉 限时特快商运达成！',
            body: `你准时将货物送达「${port.name}」！\n同业公会立刻发放运费赏金 +${c.reward.toLocaleString()} 金币，势力值 +${c.rep}！（船上货物仍归你自由出售）`
          });
        }
      }
    }

    saveGame(true);
    if (onStateChange) onStateChange('docked', port);
    checkChapterIntro(portId);
  }

  function departPort() {
    if (!state.dockedPortId) return { ok: false, msg: '已在海上' };
    const fs = getFleetStats();
    if (state.crew < fs.minCrew) {
      return { ok: false, msg: `水手不足！当前舰队至少需要 ${fs.minCrew} 名水手才能出航（请去酒馆招募）。` };
    }
    if (state.food <= 5 || state.water <= 5) {
      return { ok: false, msg: '粮食或淡水严重不足，请先在码头补给再出航！' };
    }
    const port = getPort(state.dockedPortId);
    state.dockedPortId = null;
    // Nudge ship slightly into water near port
    const offsets = [[0,18],[0,-18],[18,0],[-18,0],[14,14],[-14,14],[14,-14],[-14,-14]];
    for (const [ox, oy] of offsets) {
      if (!isLand(port.x + ox, port.y + oy)) {
        state.ship.x = port.x + ox;
        state.ship.y = port.y + oy;
        break;
      }
    }
    state.ship.trail = [];
    addLog(`舰队从「${port.name}」拔锚起航！`, 'info');
    if (onStateChange) onStateChange('departed', port);
    return { ok: true };
  }

  function setDestination(wx, wy) {
    if (state.dockedPortId || state.combat) return;
    state.ship.targetX = wx;
    state.ship.targetY = wy;
  }

  // Naval Combat System
  function startCombat(regionId) {
    const list = UW.PIRATES[regionId] || UW.PIRATES.med;
    const tpl = list[Math.floor(Math.random() * list.length)];
    // Scale with player fleet size & difficulty mode
    const diffScale = state.difficulty === 'hard' ? 1.22 : 1.0;
    const rewardScale = state.difficulty === 'hard' ? 1.25 : 1.0;
    const scale = (0.9 + Math.min(0.95, (state.fleet.length - 1) * 0.24)) * diffScale;
    state.combat = {
      enemyName: tpl.name,
      enemyHp: Math.round(tpl.hp * scale),
      enemyMaxHp: Math.round(tpl.hp * scale),
      enemyCrew: Math.round(tpl.crew * scale),
      enemyMaxCrew: Math.round(tpl.crew * scale),
      enemyCannons: Math.round(tpl.cannons * scale),
      reward: Math.round(tpl.reward * (0.9 + (state.fleet.length - 1) * 0.22) * rewardScale),
      rep: tpl.rep,
      lootGood: tpl.cargo,
      distance: 180, // 0..300 (<=80 allows boarding!)
      windAdv: false,
      evading: false,
      isBoss: false,
      bossCharging: false,
      enemyWeakened: false,
      repairCd: 0,
      bossSkill: { name: '海盗突袭齐射', desc: '敌舰全速侧舷压上，下回合发动猛烈重炮齐射！', mult: 1.48 },
      turn: 1,
      log: [`遭遇了恶名昭彰的「${tpl.name}」！全员进入战斗岗位！`]
    };
    if (UW.Audio) UW.Audio.playCannon();
    if (onStateChange) onStateChange('combat_start', state.combat);
  }

  function combatAction(action) {
    const c = state.combat;
    if (!c) return;
    const fs = getFleetStats();
    let msg = '';
    c.evading = false;

    if (action === 'cannon') {
      const distFactor = c.distance < 100 ? 1.2 : (c.distance < 200 ? 1.0 : 0.72);
      const dmg = Math.max(12, Math.round(fs.cannons * (0.95 + Math.random() * 0.4) * distFactor * (1 + getBonus('cannon')) * (c.windAdv ? 1.25 : 1)));
      c.enemyHp = Math.max(0, c.enemyHp - dmg);
      c.enemyCrew = Math.max(0, c.enemyCrew - Math.floor(dmg * 0.14));
      c.windAdv = false;
      msg = `🔥 我方侧舷齐射！命中敌舰造成 ${dmg} 点船体伤害！`;
      if (UW.Audio) UW.Audio.playCannon();
    } else if (action === 'grapeshot') {
      const distFactor = c.distance < 130 ? 1.3 : 0.75;
      const crewDmg = Math.max(10, Math.round(fs.cannons * 0.55 * distFactor * (1 + getBonus('cannon'))));
      const hullDmg = Math.max(6, Math.round(fs.cannons * 0.38 * distFactor));
      c.enemyCrew = Math.max(0, c.enemyCrew - crewDmg);
      c.enemyHp = Math.max(0, c.enemyHp - hullDmg);
      c.windAdv = false;
      msg = `💥 葡萄弹近距散射！横扫敌甲板杀伤水手 ${crewDmg} 人，船体受损 ${hullDmg} 点！`;
      if (UW.Audio) UW.Audio.playCannon();
    } else if (action === 'chainshot') {
      const distFactor = c.distance <= 220 ? 1.15 : 0.85;
      const dmg = Math.max(8, Math.round(fs.cannons * 0.58 * distFactor * (1 + getBonus('cannon'))));
      c.enemyHp = Math.max(0, c.enemyHp - dmg);
      c.enemyWeakened = true;
      c.distance = Math.min(260, c.distance + 25);
      msg = `⛓️ 链弹破帆命中！撕裂敌舰风帆造成 ${dmg} 点伤害，敌舰下回合火力 -30% 且被拉远至 ${c.distance}m！`;
      if (UW.Audio) UW.Audio.playCannon();
    } else if (action === 'evade') {
      c.evading = true;
      c.windAdv = true;
      msg = `🛡️ 全舰紧急满舵侧舷规避！本回合承受伤害 -70%，且下回合反击威力 +25%！`;
    } else if (action === 'approach') {
      const step = 65 + Math.floor(Math.random() * 25);
      c.distance = Math.max(30, c.distance - step);
      c.windAdv = true;
      msg = `⛵ 抢占上风并拉近距离至 ${c.distance} 米！下回合攻击威力提升 25%。`;
    } else if (action === 'board') {
      if (c.distance > 80) {
        c.distance = Math.max(40, c.distance - 75);
        msg = `⚓ 距离过远，先全速逼近至 ${c.distance} 米准备接舷！`;
      } else {
        const myPow = state.crew * (0.35 + Math.random() * 0.25) * (1 + getBonus('melee')) * (state.morale / 80);
        const enPow = c.enemyCrew * (0.30 + Math.random() * 0.22);
        const enemyLoss = Math.max(8, Math.round(myPow));
        const myLoss = Math.max(2, Math.round(enPow * 0.58));
        c.enemyCrew = Math.max(0, c.enemyCrew - enemyLoss);
        c.enemyHp = Math.max(0, c.enemyHp - Math.round(enemyLoss * 1.05));
        state.crew = Math.max(5, state.crew - myLoss);
        msg = `⚔️ 接舷白刃战！我方水手英勇杀敌 ${enemyLoss} 人，我方负伤 ${myLoss} 人！`;
        if (UW.Audio) UW.Audio.playCannon();
      }
    } else if (action === 'repair') {
      if ((c.repairCd || 0) > 0) {
        c.log.unshift(`⏳ 船匠正在整理木料，紧急抢修还需冷却 ${c.repairCd} 回合！`);
        if (onStateChange) onStateChange('combat_update', c);
        return;
      }
      const heal = Math.round(fs.maxHp * 0.20);
      applyFleetHeal(heal);
      state.food = Math.max(0, state.food - 6);
      state.water = Math.max(0, state.water - 6);
      c.repairCd = 2;
      msg = `🔨 船匠紧急抢修，舰队恢复 ${heal} 点耐久（消耗粮水各 6，冷却 2 回合）！`;
    } else if (action === 'escape') {
      const chance = 0.52 + (fs.speed / 250) + (c.distance / 600);
      if (Math.random() < chance) {
        addLog(`成功甩开了「${c.enemyName}」的追击。`, 'info');
        state.combat = null;
        if (onStateChange) onStateChange('combat_end', { result: 'escape' });
        return;
      } else {
        c.distance = Math.min(260, c.distance + 40);
        msg = `💨 尝试撤退被敌舰咬住，拉开距离至 ${c.distance} 米！`;
      }
    }
    c.log.unshift(msg);

    // Check victory
    if (c.enemyHp <= 0 || c.enemyCrew <= 0) {
      state.gold += c.reward;
      state.rep += c.rep;
      state.morale = Math.min(100, state.morale + 10);
      state.stats.battlesWon += 1;
      // Loot cargo if space permits
      const newFs = getFleetStats();
      const lootQty = Math.min(12, newFs.maxCargo - newFs.usedCargo);
      let lootText = '';
      if (lootQty > 0 && c.lootGood) {
        if (!state.cargo[c.lootGood]) state.cargo[c.lootGood] = { qty: 0, avgCost: 0 };
        state.cargo[c.lootGood].qty += lootQty;
        const g = UW.GOODS.find(x => x.id === c.lootGood);
        lootText = `，并缴获 ${lootQty} 箱${g.name}`;
      }
      if (UW.Audio) UW.Audio.playFanfare();
      addLog(`⚔️ 大胜「${c.enemyName}」！缴获赏金 ${c.reward} 金币、势力值 +${c.rep}${lootText}！`, 'gold');

      // Check pirate bounty contract completion
      if (state.activeContract && state.activeContract.type === 'bounty') {
        const bc = state.activeContract;
        state.gold += bc.reward;
        state.rep += bc.rep;
        state.activeContract = null;
        addLog(`🎉 完成海盗通缉令「${bc.title}」！额外赏金 +${bc.reward}G、势力 +${bc.rep}！`, 'gold');
      }

      const wasBoss = c.isBoss;
      const bossRegId = c.bossRegionId;
      const summary = { result: 'win', enemy: c.enemyName, reward: c.reward, rep: c.rep, lootText, wasBoss };
      state.combat = null;

      // Award Regional Proof of the Conqueror if Boss defeated!
      if (wasBoss && bossRegId) {
        if (!state.relics.includes(bossRegId)) {
          state.relics.push(bossRegId);
          const reg = UW.REGIONS.find(r => r.id === bossRegId);
          addLog(`🏆 击溃海域霸主！夺得${reg.name}霸者之证——【${reg.relicName}】！（${state.relics.length}/${UW.REGIONS.length}）`, 'gold');
        }
        const ch = UW.CHAPTERS.find(x => x.regionId === bossRegId);
        if (onStateChange) onStateChange('combat_end', summary);
        if (ch && ch.victoryDialogue) {
          openDialogue({
            title: `🏆 击溃霸主 · ${ch.title}`,
            speaker: ch.victoryDialogue.speaker,
            portrait: ch.victoryDialogue.portrait,
            text: ch.victoryDialogue.text,
            choices: ch.victoryDialogue.choices
          });
        }
        if (state.relics.length >= UW.REGIONS.length && !state.victoryShown) {
          state.victoryShown = true;
          addLog(`👑 恭喜船长 ${state.captain} 集齐七大海域霸者之证，加冕七海终极霸主！`, 'gold');
        }
        saveGame(true);
        return;
      }

      if (onStateChange) onStateChange('combat_end', summary);
      return;
    }

    // Enemy turn (with Boss & Pirate telegraphed attacks + dynamic positioning!)
    let mult = 1.0;
    let skillUsed = null;
    if (c.bossCharging && c.bossSkill) {
      mult = c.bossSkill.mult || 1.85;
      skillUsed = c.bossSkill.name;
      c.bossCharging = false;
    }
    let eDmg = Math.max(8, Math.round(c.enemyCannons * (0.72 + Math.random() * 0.42) * mult));
    if (c.enemyWeakened) {
      eDmg = Math.max(5, Math.round(eDmg * 0.70));
      c.enemyWeakened = false;
    } else if (c.distance > 110 && c.enemyCrew > state.crew * 0.9 && Math.random() < 0.4) {
      c.distance = Math.max(60, c.distance - 30);
    }
    if (c.evading) {
      eDmg = Math.max(3, Math.round(eDmg * 0.30));
    }
    applyFleetDamage(eDmg);
    const crewLoss = Math.max(0, Math.floor(eDmg * (c.evading ? 0.04 : 0.09)));
    state.crew = Math.max(5, state.crew - crewLoss);
    if (skillUsed) {
      c.log.unshift(`☄️ 「${c.enemyName}」释放【${skillUsed}】！${c.evading ? '（已被我方规避减伤 70%！）' : ''}我方承受 ${eDmg} 点伤害！`);
    } else {
      c.log.unshift(`💥 「${c.enemyName}」开火反击！我方承受 ${eDmg} 点伤害${crewLoss > 0 ? `，水手损失 ${crewLoss} 人` : ''}。`);
    }
    c.turn += 1;
    if ((c.repairCd || 0) > 0 && action !== 'repair') c.repairCd -= 1;

    // Boss telegraphs ultimate every 3rd turn; regular pirates telegraph heavy volley every 4th turn!
    const chargeFreq = c.isBoss ? 3 : 4;
    if (c.bossSkill && c.turn % chargeFreq === 0) {
      c.bossCharging = true;
      c.log.unshift(`⚠️ 警告：「${c.enemyName}」正在蓄力【${c.bossSkill.name}】—— ${c.bossSkill.desc}（建议下回合使用「🛡️ 侧舷规避」或「⛓️ 链弹破帆」！）`);
    }

    // Check defeat
    if (getFleetStats().hp <= 0) {
      const lossGold = Math.round(state.gold * 0.25);
      state.gold = Math.max(500, state.gold - lossGold);
      // Rescue back to nearest port
      let nearest = UW.PORTS[0], bestD = 99999;
      for (const p of UW.PORTS) {
        const d = Math.hypot(p.x - state.ship.x, p.y - state.ship.y);
        if (d < bestD) { bestD = d; nearest = p; }
      }
      state.fleet.forEach(s => s.hp = Math.round(s.maxHp * 0.4));
      state.crew = Math.max(getFleetStats().minCrew, state.crew);
      state.food = Math.max(40, state.food);
      state.water = Math.max(40, state.water);
      state.combat = null;
      addLog(`舰队在激战中重创，被商船拖回「${nearest.name}」紧急修整，损失 ${lossGold} 金币。`, 'danger');
      dockAtPort(nearest.id);
      if (onStateChange) onStateChange('combat_end', { result: 'lose', port: nearest.name, lossGold });
      return;
    }

    if (onStateChange) onStateChange('combat_update', c);
  }

  function applyFleetDamage(dmg) {
    let rem = dmg;
    for (const s of state.fleet) {
      if (rem <= 0) break;
      const share = Math.ceil(dmg / state.fleet.length);
      const hit = Math.min(s.hp, share);
      s.hp -= hit;
      rem -= hit;
    }
    if (rem > 0) {
      for (const s of state.fleet) {
        const hit = Math.min(s.hp, rem);
        s.hp -= hit;
        rem -= hit;
      }
    }
  }

  function applyFleetHeal(heal) {
    let rem = heal;
    for (const s of state.fleet) {
      if (rem <= 0) break;
      const need = s.maxHp - s.hp;
      const add = Math.min(need, Math.ceil(heal / state.fleet.length));
      s.hp += add;
      rem -= add;
    }
  }

  // Daily Tick (called each in-game day)
  function advanceDay() {
    state.day += 1;

    // Wind shifts gradually
    if (Math.random() < 0.25) {
      state.wind.targetAngle = Math.random() * Math.PI * 2;
      state.wind.speed = 6 + Math.floor(Math.random() * 14);
    }

    // Weather changes
    const isHard = state.difficulty === 'hard';
    if (state.weatherDays > 0) {
      state.weatherDays -= 1;
      if (state.weatherDays === 0) state.weather = 'clear';
    } else if (!state.dockedPortId && Math.random() < (isHard ? 0.062 : 0.048)) {
      state.weather = Math.random() < 0.65 ? 'storm' : 'calm';
      state.weatherDays = 2 + Math.floor(Math.random() * 3);
      if (state.weather === 'storm') {
        addLog('⛈️ 乌云密布，海域刮起热带风暴！船体受损风险增加，航速下降。', 'danger');
      } else {
        addLog('☀️ 海面进入无风带，风帆低垂，航行变得缓慢。', 'info');
      }
    }

    // Market trend countdown
    if (state.trend) {
      state.trend.daysLeft -= 1;
      if (state.trend.daysLeft <= 0) {
        const tp = UW.PORTS[Math.floor(Math.random() * UW.PORTS.length)];
        // Pick a foreign luxury good not produced in that port
        const foreign = UW.GOODS.filter(g => !tp.goods.includes(g.id) && g.base >= 280);
        const tg = foreign[Math.floor(Math.random() * foreign.length)] || UW.GOODS[0];
        state.trend = {
          portId: tp.id,
          goodId: tg.id,
          mult: 1.75 + Math.random() * 0.45,
          daysLeft: 40 + Math.floor(Math.random() * 35)
        };
        addLog(`📣 世界商讯：「${tp.name}」爆发「${tg.name}」抢购热潮！`, 'gold');
      }
    }

    // Active timed contract countdown
    if (state.activeContract) {
      state.activeContract.daysLeft -= 1;
      if (state.activeContract.daysLeft <= 0) {
        const penalty = Math.min(state.gold, 800);
        state.gold -= penalty;
        state.rep = Math.max(0, state.rep - 30);
        addLog(`⏰ 公会悬赏「${state.activeContract.title}」已超时违约！扣除违约金 ${penalty}G，势力 -30。`, 'danger');
        state.activeContract = null;
      }
    }

    // Monthly dividends, crew wages & rival faction pressure (every 30 days)
    if (state.day % 30 === 0) {
      let dividend = 0;
      let erodedPorts = 0;
      UW.PORTS.forEach(p => {
        const ps = state.portStates[p.id];
        if (ps.share > 0) dividend += Math.round(ps.share * ps.dev * 0.38);
        // Rival overlord slowly erodes your share if not yet defeated!
        const erode = isHard ? 3 : 2;
        if (ps.share > 5 && !state.relics.includes(p.region)) {
          ps.share = Math.max(5, ps.share - erode);
          erodedPorts += 1;
        }
        // Recover market saturation gradually every month
        if (ps.saturation) {
          for (const gid of Object.keys(ps.saturation)) {
            ps.saturation[gid] = Math.max(0, ps.saturation[gid] - 0.18);
            if (ps.saturation[gid] <= 0.01) delete ps.saturation[gid];
          }
        }
        p.goods.forEach(gid => {
          ps.stock[gid] = Math.min(120, (ps.stock[gid] || 20) + 18);
          ps.priceMod[gid] = 0.86 + Math.random() * 0.28;
        });
      });
      const wageMult = isHard ? 1.2 : 1.0;
      const wages = Math.round((state.crew * 9 + state.fleet.length * 140) * wageMult);
      const net = dividend - wages;
      state.gold = Math.max(0, state.gold + net);
      addLog(`💰 月度结算：港口分红 +${dividend}G，水手与舰队薪资 -${wages}G（净额 ${net >= 0 ? '+' : ''}${net}G）${erodedPorts > 0 ? `；敌对海域霸主排挤了你 ${erodedPorts} 座港口的 ${isHard ? 3 : 2}% 占有率！` : ''}`, net >= 0 ? 'gold' : 'danger');
    }

    // At sea daily upkeep
    if (!state.dockedPortId) {
      state.daysAtSea = (state.daysAtSea || 0) + 1;
      const supplySave = 1 - getBonus('supply');
      const cons = Math.max(1, Math.round((state.crew / 16) * supplySave));
      state.food = Math.max(0, state.food - cons);
      state.water = Math.max(0, state.water - cons);

      // Long-voyage fatigue (encourages realistic mid-ocean supply stops)
      const fatigueLimit = getBonus('supply') > 0 ? 65 : 45;
      if (state.daysAtSea > fatigueLimit && state.daysAtSea % 3 === 0) {
        state.morale = Math.max(15, state.morale - 3);
        if (state.daysAtSea === fatigueLimit + 3) {
          addLog('🧭 连续远洋航行过久，水手略显疲惫，士气开始缓降，建议就近入港休整。', 'info');
        }
      }

      // Auto-repair from carpenter officer
      const repBonus = getBonus('repair');
      if (repBonus > 0) applyFleetHeal(Math.ceil(repBonus * 12));

      if (state.weather === 'storm') {
        applyFleetDamage(3 + Math.floor(Math.random() * 5));
      }

      if (state.food === 0 || state.water === 0) {
        state.morale = Math.max(10, state.morale - 8);
        state.crew = Math.max(5, state.crew - 2);
        addLog('⚠️ 舰队粮水告罄！水手士气暴跌，请立刻就近进港补给！', 'danger');
      }

      // Check discoveries near ship
      for (const d of UW.DISCOVERIES) {
        if (!state.discoveries.includes(d.id)) {
          if (Math.hypot(state.ship.x - d.x, state.ship.y - d.y) < 62) {
            state.discoveries.push(d.id);
            state.gold += d.reward;
            state.rep += d.rep;
            if (UW.Audio) UW.Audio.playFanfare();
            addLog(`🔭 重大发现！【${d.name}】—— ${d.desc}（赏金 +${d.reward}，势力 +${d.rep}）`, 'gold');
            if (onEventModal) {
              onEventModal({
                title: `🔭 发现世界奇观：${d.name}`,
                body: `${d.desc}\n\n地理公会颁发探索赏金 +${d.reward} 金币，势力值 +${d.rep}！`,
                kind: 'discovery'
              });
            }
          }
        }
      }

      // Random sea event / Interactive Dilemma / Pirate encounter
      if (!state.combat && !state.activeDialogue && state.day - state.lastEncounterDay >= 9 && !isNearAnyPort(state.ship.x, state.ship.y, 60)) {
        const roll = Math.random();
        const reg = getRegionAt(state.ship.x, state.ship.y);
        // Higher ambush chance in undefeated rival waters!
        const basePirate = state.relics.includes(reg.id) ? 0.038 : 0.075;
        const pirateRate = isHard ? basePirate * 1.28 : basePirate;
        if (roll < pirateRate) {
          state.lastEncounterDay = state.day;
          startCombat(reg.id);
        } else if (roll < pirateRate + 0.055 && UW.SEA_DILEMMAS && UW.SEA_DILEMMAS.length) {
          state.lastEncounterDay = state.day;
          const dil = UW.SEA_DILEMMAS[Math.floor(Math.random() * UW.SEA_DILEMMAS.length)];
          openDialogue(dil);
        } else if (roll < pirateRate + 0.075) {
          state.lastEncounterDay = state.day;
          const bonusGold = 400 + Math.floor(Math.random() * 900);
          state.gold += bonusGold;
          addLog(`🍾 捞起一只海上漂流瓶与沉船宝箱，获得 ${bonusGold} 金币！`, 'gold');
        }
      }
    }
  }

  // Real-time update loop (dt in seconds)
  function update(dt) {
    if (!state || state.paused || state.dockedPortId || state.combat || state.activeDialogue) return;

    const scaledDt = dt * state.timeScale;

    // Smooth wind angle interpolation
    const diffW = Math.atan2(Math.sin(state.wind.targetAngle - state.wind.angle), Math.cos(state.wind.targetAngle - state.wind.angle));
    state.wind.angle += diffW * Math.min(1, scaledDt * 0.3);

    // Day progression (1.8 seconds = 1 in-game day at 1x)
    state.dayProgress += scaledDt / 1.8;
    while (state.dayProgress >= 1) {
      state.dayProgress -= 1;
      advanceDay();
      if (state.combat || state.dockedPortId) return;
    }

    // Determine movement vector (WASD / Arrows override click target)
    let mx = 0, my = 0;
    if (keys['KeyW'] || keys['ArrowUp']) my -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) my += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) mx += 1;

    if (mx !== 0 || my !== 0) {
      state.ship.targetX = null;
      state.ship.targetY = null;
      const len = Math.hypot(mx, my);
      mx /= len; my /= len;
    } else if (state.ship.targetX !== null && state.ship.targetY !== null) {
      const dx = state.ship.targetX - state.ship.x;
      const dy = state.ship.targetY - state.ship.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 8) {
        state.ship.targetX = null;
        state.ship.targetY = null;
      } else {
        mx = dx / dist;
        my = dy / dist;
      }
    }

    if (mx !== 0 || my !== 0) {
      const desiredAngle = Math.atan2(my, mx);
      state.ship.angle = desiredAngle;

      // Wind alignment factor (0.65 headwind .. 1.35 tailwind)
      const windDot = Math.cos(desiredAngle - state.wind.angle);
      let weatherMult = 1.0;
      if (state.weather === 'storm') weatherMult = 0.65;
      else if (state.weather === 'calm') weatherMult = 0.55;

      const fs = getFleetStats();
      const speedPx = (fs.speed * 0.72) * (0.95 + windDot * 0.30) * weatherMult;
      const step = speedPx * scaledDt;

      const nx = state.ship.x + mx * step;
      const ny = state.ship.y + my * step;

      // Coastal sliding collision
      if (!isLand(nx, ny)) {
        state.ship.x = nx;
        state.ship.y = ny;
        state.stats.distance += step;
      } else if (!isLand(nx, state.ship.y)) {
        state.ship.x = nx;
        state.stats.distance += Math.abs(mx * step);
      } else if (!isLand(state.ship.x, ny)) {
        state.ship.y = ny;
        state.stats.distance += Math.abs(my * step);
      } else {
        // Blocked by land - stop click-to-sail
        state.ship.targetX = null;
        state.ship.targetY = null;
      }

      // Wake trail
      if (state.ship.trail.length === 0 || Math.hypot(state.ship.x - state.ship.trail[0].x, state.ship.y - state.ship.trail[0].y) > 8) {
        state.ship.trail.unshift({ x: state.ship.x, y: state.ship.y, life: 1.0 });
        if (state.ship.trail.length > 26) state.ship.trail.pop();
      }

      revealFog(state.ship.x, state.ship.y, 130);

      // Check port docking (auto-dock if clicking near a port and arriving)
      const nearPort = isNearAnyPort(state.ship.x, state.ship.y, 18);
      if (nearPort && state.ship.targetX !== null) {
        const tDist = Math.hypot(state.ship.targetX - nearPort.x, state.ship.targetY - nearPort.y);
        if (tDist < 34) {
          dockAtPort(nearPort.id);
        }
      }
    }

    // Fade trail
    state.ship.trail.forEach(t => t.life = Math.max(0, t.life - scaledDt * 0.25));
  }

  return {
    FOG_COLS, FOG_ROWS, SAVE_VERSION,
    createNewGame, loadGame, saveGame, getSaveSummary, exportSaveJson, importSaveJson,
    getState: () => state,
    setKeys: (code, down) => { keys[code] = down; },
    setCallbacks: (cbState, cbModal) => { onStateChange = cbState; onEventModal = cbModal; },
    getDateString, getRegionAt, getFleetStats, getShipStats, getUpgradeCost,
    PAINTS, FIGUREHEADS,
    getGoodPrice, getPort, isNearAnyPort, isLand,
    buyGood, sellGood, buySupply, repairFleet, buyShip, sellShip, upgradeShip, customizeShip,
    recruitCrew, treatTavern, hireOfficer, investPort, claimRelic,
    challengeBoss, resolveDialogueChoice, checkChapterIntro,
    getAvailableContracts, acceptContract, abandonContract, getCurrentObjective,
    dockAtPort, departPort, setDestination, combatAction, update, addLog
  };
})();
