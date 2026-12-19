// Uncharted Waters: Legend of the Seven Seas - UI Controller & Main Loop
window.UW = window.UW || {};

UW.UI = (function () {
  let activePortTab = 'market';
  let shipyardMode = 'refit'; // 'refit' | 'buy'
  let selectedShipUid = null;
  let selectedStartPort = 'lisbon';
  let toastTimer = null;
  let lastHudSync = 0;

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2600);
  }

  function init() {
    UW.Renderer.init($('world-canvas'), $('minimap-canvas'));

    // Check existing save & show rich preview
    const saveMeta = UW.Engine.getSaveSummary();
    if (saveMeta) {
      $('btn-load-game').style.display = 'inline-block';
      const metaEl = $('title-save-meta');
      if (metaEl) {
        metaEl.textContent = `本地存档：船长 ${saveMeta.captain} · 第 ${saveMeta.day} 天 · ${saveMeta.gold.toLocaleString()}G · 霸者 ${saveMeta.relics}/${saveMeta.totalRelics} · ${saveMeta.difficulty}`;
        metaEl.style.display = 'block';
      }
    }

    // Start port selector on title screen (Lisbon vs Hangzhou)
    if ($('btn-start-lisbon') && $('btn-start-hangzhou')) {
      $('btn-start-lisbon').onclick = () => {
        selectedStartPort = 'lisbon';
        $('btn-start-lisbon').classList.add('active');
        $('btn-start-hangzhou').classList.remove('active');
      };
      $('btn-start-hangzhou').onclick = () => {
        selectedStartPort = 'hangzhou';
        $('btn-start-hangzhou').classList.add('active');
        $('btn-start-lisbon').classList.remove('active');
      };
    }

    $('btn-new-game').onclick = () => {
      const name = ($('captain-input').value || '拉斐尔').trim();
      UW.Engine.createNewGame(name, 'hard', selectedStartPort);
      startGameUI();
    };
    $('btn-load-game').onclick = () => {
      if (UW.Engine.loadGame()) {
        startGameUI();
      } else {
        UW.Engine.createNewGame('拉斐尔', 'hard', selectedStartPort);
        startGameUI();
      }
    };

    // Speed buttons
    [0, 1, 2, 4].forEach(spd => {
      $(`btn-spd-${spd}`).onclick = () => setSpeed(spd);
    });

    $('btn-center').onclick = () => UW.Renderer.centerOnShip();
    $('btn-mute').onclick = () => {
      const muted = UW.Audio.toggleMute();
      $('btn-mute').textContent = muted ? '🔇' : '🔊';
    };
    $('btn-save').onclick = () => openSaveModal(false);

    // Save / Export / Import modal bindings
    if ($('btn-close-save')) {
      $('btn-close-save').onclick = () => $('save-modal').classList.remove('open');
    }
    if ($('btn-save-local')) {
      $('btn-save-local').onclick = () => {
        UW.Engine.saveGame(false);
        renderLog();
        openSaveModal(false);
        showToast('💾 航程进度已保存至本机！');
      };
    }
    if ($('btn-export-file')) {
      $('btn-export-file').onclick = () => {
        const exp = UW.Engine.exportSaveJson();
        if (!exp) { showToast('⚠️ 当前没有可导出的航程'); return; }
        const blob = new Blob([exp.json], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = exp.filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`📤 已导出存档：${exp.filename}`);
      };
    }
    if ($('btn-copy-code')) {
      $('btn-copy-code').onclick = () => {
        const exp = UW.Engine.exportSaveJson();
        if (!exp) return;
        const code = btoa(unescape(encodeURIComponent(exp.json)));
        navigator.clipboard.writeText(code).then(
          () => showToast('📋 已复制存档码，可在其他电脑导入！'),
          () => { $('import-code-area').value = code; showToast('已填入下方文本框，请手动复制'); }
        );
      };
    }
    if ($('btn-import-file') && $('import-file-input')) {
      $('btn-import-file').onclick = () => {
        $('import-file-input').value = '';
        $('import-file-input').click();
      };
      $('import-file-input').onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const res = UW.Engine.importSaveJson(reader.result);
          if (!res.ok) {
            showToast('⚠️ ' + res.msg);
          } else {
            $('save-modal').classList.remove('open');
            showToast(`📥 成功导入船长「${res.state.captain}」的航程！`);
            startGameUI();
          }
        };
        reader.readAsText(file, 'utf-8');
      };
    }
    if ($('btn-import-code')) {
      $('btn-import-code').onclick = () => {
        const raw = $('import-code-area').value;
        const res = UW.Engine.importSaveJson(raw);
        if (!res.ok) {
          showToast('⚠️ ' + res.msg);
        } else {
          $('import-code-area').value = '';
          $('save-modal').classList.remove('open');
          showToast(`📥 成功导入船长「${res.state.captain}」的航程！`);
          startGameUI();
        }
      };
    }

    // Port Modal events
    document.querySelectorAll('.port-tab').forEach(tab => {
      tab.onclick = () => {
        activePortTab = tab.dataset.tab;
        document.querySelectorAll('.port-tab').forEach(t => t.classList.toggle('active', t === tab));
        renderPortBody();
      };
    });

    $('btn-depart-port').onclick = () => {
      const res = UW.Engine.departPort();
      if (!res.ok) showToast('⚠️ ' + res.msg);
    };
    $('btn-invest-port').onclick = () => {
      const st = UW.Engine.getState();
      if (!st || !st.dockedPortId) return;
      const res = UW.Engine.investPort(st.dockedPortId, 2000);
      if (!res.ok) showToast('⚠️ ' + res.msg);
      else { showToast('🏛️ 投资成功！占有率与港口发展度提升'); refreshAll(); }
    };

    // Quick dock prompt
    $('btn-quick-dock').onclick = () => {
      const st = UW.Engine.getState();
      if (!st || st.dockedPortId || st.combat) return;
      const p = UW.Engine.isNearAnyPort(st.ship.x, st.ship.y, 28);
      if (p) UW.Engine.dockAtPort(p.id);
    };

    // Fleet/World modal
    $('btn-fleet-modal').onclick = () => {
      renderFleetModal();
      $('fleet-modal').classList.add('open');
    };
    $('btn-close-fleet').onclick = () => $('fleet-modal').classList.remove('open');

    // Event modal
    $('btn-ev-ok').onclick = () => $('event-modal').classList.remove('open');

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      UW.Engine.setKeys(e.code, true);
      if (e.code === 'Space') {
        const st = UW.Engine.getState();
        if (st && !st.dockedPortId && !st.combat) {
          const p = UW.Engine.isNearAnyPort(st.ship.x, st.ship.y, 28);
          if (p) { e.preventDefault(); UW.Engine.dockAtPort(p.id); }
        }
      }
    });
    window.addEventListener('keyup', (e) => UW.Engine.setKeys(e.code, false));

    // Engine callbacks
    UW.Engine.setCallbacks(
      (evt, data) => {
        if (evt === 'docked') {
          activePortTab = 'market';
          document.querySelectorAll('.port-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === 'market'));
          openPortModal();
        } else if (evt === 'departed') {
          $('port-modal').classList.remove('open');
          UW.Renderer.centerOnShip();
        } else if (evt === 'combat_start' || evt === 'combat_update') {
          $('port-modal').classList.remove('open');
          renderCombatModal();
          $('combat-modal').classList.add('open');
        } else if (evt === 'dialogue_open') {
          renderDialogueModal(data);
          $('dialogue-modal').classList.add('open');
        } else if (evt === 'dialogue_close') {
          $('dialogue-modal').classList.remove('open');
          if (data) showToast('📜 ' + data);
        } else if (evt === 'combat_end') {
          $('combat-modal').classList.remove('open');
          if (data.result === 'win') {
            showToast(`⚔️ 大胜「${data.enemy}」！获得 ${data.reward}G${data.lootText}`);
          } else if (data.result === 'escape') {
            showToast('💨 成功脱离敌舰追击！');
          } else if (data.result === 'lose') {
            showToast(`⚠️ 舰队重创，被拖回${data.port}休整。`);
          }
        }
        refreshAll();
      },
      (modal) => {
        $('ev-title').textContent = modal.title;
        $('ev-body').textContent = modal.body;
        $('event-modal').classList.add('open');
        refreshAll();
      }
    );

    // Main animation loop
    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;
      UW.Engine.update(dt);
      UW.Renderer.render(dt);
      if (ts - lastHudSync > 180) {
        lastHudSync = ts;
        syncHud();
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function openSaveModal(fromTitle) {
    const st = UW.Engine.getState();
    const box = $('save-current-box');
    const expRow = $('save-export-actions');
    $('save-modal-title').textContent = fromTitle ? '📥 导入航程进度' : '💾 航程存档与进度管理';
    if (fromTitle || !st) {
      expRow.style.display = 'none';
      const meta = UW.Engine.getSaveSummary();
      box.innerHTML = meta
        ? `当前浏览器已有本地存档：<b>${meta.captain}</b>（第 ${meta.day} 天 · ${meta.gold.toLocaleString()}G · 霸者 ${meta.relics}/${meta.totalRelics}）。<br/>在下方选择 <code>.json</code> 存档文件或粘贴存档码，即可导入并继续航程。`
        : '请选择之前导出的 <code>.json</code> 存档文件，或粘贴存档码恢复进度。';
    } else {
      expRow.style.display = 'flex';
      const diffName = st.difficulty === 'hard' ? '⚔️ 大提督（进阶）' : '⛵ 航海家（标准）';
      box.innerHTML = `当前航程：船长 <b>${st.captain}</b> · ${UW.Engine.getDateString()}（第 ${Math.floor(st.day)} 天）<br/>金币 <b>${st.gold.toLocaleString()}G</b> · 舰队 <b>${st.fleet.length}艘</b> · 霸者之证 <b>${st.relics.length}/${UW.REGIONS.length}</b> · ${diffName}`;
    }
    $('save-modal').classList.add('open');
  }

  function startGameUI() {
    $('title-overlay').style.display = 'none';
    UW.Renderer.centerOnShip();
    const st = UW.Engine.getState();
    if (st.dockedPortId) {
      openPortModal();
      UW.Engine.checkChapterIntro(st.dockedPortId);
    }
    refreshAll();
  }

  function renderDialogueModal(dlg) {
    if (!dlg) return;
    $('dlg-title').textContent = dlg.title || '📜 航海剧情';
    $('dlg-portrait').textContent = dlg.portrait || '⛵';
    $('dlg-speaker').textContent = dlg.speaker || '船长日志';
    $('dlg-text').textContent = dlg.text || '';
    $('dlg-choices').innerHTML = (dlg.choices || []).map((c, i) =>
      `<button class="dlg-choice-btn" onclick="UW.UI.actDialogueChoice(${i})">${c.label}</button>`
    ).join('');
  }

  function setSpeed(spd) {
    const st = UW.Engine.getState();
    if (!st) return;
    st.paused = (spd === 0);
    if (spd > 0) st.timeScale = spd;
    [0, 1, 2, 4].forEach(s => {
      $(`btn-spd-${s}`).classList.toggle('active', (spd === 0 ? s === 0 : (!st.paused && st.timeScale === s)));
    });
  }

  function refreshAll() {
    syncHud();
    renderLog();
    const st = UW.Engine.getState();
    if (st && st.dockedPortId) renderPortBody();
  }

  function syncHud() {
    const st = UW.Engine.getState();
    if (!st) return;
    const fs = UW.Engine.getFleetStats();
    const reg = UW.Engine.getRegionAt(st.ship.x, st.ship.y);

    $('hud-date').textContent = UW.Engine.getDateString();
    $('hud-region').textContent = reg.name;
    $('hud-weather').textContent = st.weather === 'storm' ? '⛈️风暴' : (st.weather === 'calm' ? '🌫️无风' : '☀️晴');
    $('wind-arrow').style.transform = `rotate(${(st.wind.angle * 180 / Math.PI).toFixed(0)}deg)`;
    $('hud-wind').textContent = `${st.wind.speed}节`;

    $('hud-gold').textContent = st.gold.toLocaleString();
    $('hud-rep').textContent = st.rep.toLocaleString();
    $('hud-relics').textContent = `${st.relics.length}/${UW.REGIONS.length}`;
    $('hud-hp').textContent = `${fs.hp}/${fs.maxHp}`;
    $('hud-crew').textContent = `${st.crew}/${fs.maxCrew}`;
    $('hud-food').textContent = st.food;
    $('hud-water').textContent = st.water;
    $('hud-cargo').textContent = `${fs.usedCargo}/${fs.maxCargo}`;

    $('pill-hp').classList.toggle('warn', fs.hp < fs.maxHp * 0.35 || st.food < 20 || st.water < 20);
    if ($('pill-crew')) $('pill-crew').classList.toggle('warn', st.crew < fs.minCrew);
    const seaPill = $('sea-status-pill');
    if (seaPill) seaPill.style.display = (!st.dockedPortId && !st.combat) ? 'flex' : 'none';

    // Sync active objective tracker
    if (UW.Engine.getCurrentObjective) {
      const obj = UW.Engine.getCurrentObjective();
      if ($('obj-main')) $('obj-main').textContent = '📜 ' + obj.mainText;
      if ($('obj-sub')) {
        if (obj.subText) {
          $('obj-sub').textContent = '⏱️ 当前悬赏：' + obj.subText;
          $('obj-sub').style.display = 'block';
        } else {
          $('obj-sub').style.display = 'none';
        }
      }
    }

    // Near port quick dock button
    if (!st.dockedPortId && !st.combat) {
      const near = UW.Engine.isNearAnyPort(st.ship.x, st.ship.y, 28);
      if (near) {
        $('dock-prompt-text').textContent = `已抵达「${near.name}」外海`;
        $('dock-prompt').style.display = 'flex';
      } else {
        $('dock-prompt').style.display = 'none';
      }
    } else {
      $('dock-prompt').style.display = 'none';
    }
  }

  function renderLog() {
    const st = UW.Engine.getState();
    if (!st) return;
    $('log-list').innerHTML = st.logs.slice(0, 25).map(l =>
      `<div class="log-item log-${l.type}"><span class="log-date">[${l.date}]</span>${l.text}</div>`
    ).join('');
  }

  function openPortModal() {
    const st = UW.Engine.getState();
    const port = UW.Engine.getPort(st.dockedPortId);
    const reg = UW.REGIONS.find(r => r.id === port.region);
    $('port-name').textContent = port.name;
    $('port-region-badge').textContent = reg.name;
    $('port-desc').textContent = port.desc;
    const isTrend = st.trend && st.trend.portId === port.id;
    $('port-trend-badge').style.display = isTrend ? 'inline-block' : 'none';
    if (isTrend) {
      const tg = UW.GOODS.find(g => g.id === st.trend.goodId);
      $('port-trend-badge').textContent = `🔥 流行热潮：${tg.name}`;
    }
    $('port-modal').classList.add('open');
    renderPortBody();
  }

  function renderPortBody() {
    const st = UW.Engine.getState();
    if (!st || !st.dockedPortId) return;
    const port = UW.Engine.getPort(st.dockedPortId);
    const pState = st.portStates[port.id];
    const fs = UW.Engine.getFleetStats();

    $('port-share').textContent = `${pState.share}%`;
    $('port-dev').textContent = pState.dev;

    const body = $('port-body');

    if (activePortTab === 'market') {
      // Buy table
      const buyRows = port.goods.map(gid => {
        const g = UW.GOODS.find(x => x.id === gid);
        const price = UW.Engine.getGoodPrice(port.id, gid, true);
        const stock = pState.stock[gid] || 0;
        const isSpec = port.specialties.includes(gid);
        return `<tr>
          <td>${g.icon} <b>${g.name}</b> ${isSpec ? '<span class="badge badge-spec">特产</span>' : ''}</td>
          <td>${stock}</td>
          <td style="color:#ffd97d;font-weight:700;">${price} G</td>
          <td>
            <button class="btn-xs" onclick="UW.UI.actBuy('${gid}',1)">+1</button>
            <button class="btn-xs" onclick="UW.UI.actBuy('${gid}',10)">+10</button>
            <button class="btn-xs" onclick="UW.UI.actBuy('${gid}',999)">买满</button>
          </td>
        </tr>`;
      }).join('');

      // Sell table
      const cargoKeys = Object.keys(st.cargo);
      const sellRows = cargoKeys.length ? cargoKeys.map(gid => {
        const g = UW.GOODS.find(x => x.id === gid);
        const c = st.cargo[gid];
        const sellP = UW.Engine.getGoodPrice(port.id, gid, false);
        const diff = sellP - c.avgCost;
        const isBoom = st.trend && st.trend.portId === port.id && st.trend.goodId === gid;
        return `<tr>
          <td>${g.icon} <b>${g.name}</b> ${isBoom ? '<span class="badge badge-boom">🔥暴涨</span>' : ''}</td>
          <td>${c.qty}</td>
          <td>${c.avgCost}G → <b>${sellP}G</b> <span class="${diff >= 0 ? 'profit-pos' : 'profit-neg'}">(${diff >= 0 ? '+' : ''}${diff})</span></td>
          <td>
            <button class="btn-xs" onclick="UW.UI.actSell('${gid}',1)">卖1</button>
            <button class="btn-xs" onclick="UW.UI.actSell('${gid}',10)">卖10</button>
            <button class="btn-xs" onclick="UW.UI.actSell('${gid}',999)">全卖</button>
          </td>
        </tr>`;
      }).join('') : `<tr><td colspan="4" style="text-align:center;color:#99886e;padding:24px;">货舱空空如也，快购入本地特产运往远方海域吧！</td></tr>`;

      body.innerHTML = `<div class="split-2">
        <div class="card">
          <h3><span>📥 港口出售商品</span><span style="font-size:12px;color:#b8a582;">特产进价更低</span></h3>
          <table class="naut-table">
            <thead><tr><th>商品</th><th>库存</th><th>买价</th><th>操作</th></tr></thead>
            <tbody>${buyRows}</tbody>
          </table>
        </div>
        <div class="card">
          <h3><span>📤 我方货舱 (${fs.usedCargo}/${fs.maxCargo})</span><span style="font-size:12px;color:#b8a582;">运得越远赚得越多</span></h3>
          <table class="naut-table">
            <thead><tr><th>商品</th><th>数量</th><th>成本→现价(盈亏)</th><th>操作</th></tr></thead>
            <tbody>${sellRows}</tbody>
          </table>
        </div>
      </div>`;
    } else if (activePortTab === 'shipyard') {
      let repairCost = 0;
      st.fleet.forEach(s => repairCost += Math.ceil((s.maxHp - s.hp) * 6));

      // Ensure valid selected ship
      let selShip = st.fleet.find(s => s.uid === selectedShipUid) || st.fleet[0];
      selectedShipUid = selShip.uid;

      const subTabBar = `<div class="shipyard-subtabs">
        <div style="display:flex;gap:8px;align-items:center;">
          <button class="hud-btn ${shipyardMode === 'refit' ? 'active' : ''}" onclick="UW.UI.setShipyardMode('refit')">🔧 舰船改造与可视化模型</button>
          <button class="hud-btn ${shipyardMode === 'buy' ? 'active' : ''}" onclick="UW.UI.setShipyardMode('buy')">🛠️ 船坞订造新船 (${st.fleet.length}/5)</button>
        </div>
        <button class="hud-btn" onclick="UW.UI.actRepair()">🔨 全舰队修理 (${repairCost}G)</button>
      </div>`;

      if (shipyardMode === 'refit') {
        const sStats = UW.Engine.getShipStats(selShip);
        const isFlagship = st.fleet[0].uid === selShip.uid;
        const sellRefund = Math.round(sStats.bp.price * 0.6);

        const shipChips = st.fleet.map((s, idx) =>
          `<button class="ship-chip ${s.uid === selShip.uid ? 'active' : ''}" onclick="UW.UI.selectShip('${s.uid}')">${idx === 0 ? '👑 ' : '⛵ '}${s.name}</button>`
        ).join('');

        // Visual stat bar percentages (calibrated against Man-of-War / Treasure Junk maxes)
        const statRow = (label, valText, pct, cls) => `
          <div class="stat-bar-row">
            <span style="color:#d6c5a3;">${label}</span>
            <div class="stat-track"><div class="stat-fill ${cls}" style="width:${Math.min(100, Math.max(8, Math.round(pct)))}%"></div></div>
            <b style="text-align:right;color:#ffd97d;">${valText}</b>
          </div>`;

        const refitParts = [
          { id: 'armor',  icon: '🛡️', name: '船体装甲', lv: selShip.armorLv || 1,  desc: '提升最大耐久与载员' },
          { id: 'sail',   icon: '⛵', name: '风帆索具', lv: selShip.sailLv || 1,   desc: '提升舰船航速 +7' },
          { id: 'cannon', icon: '🔥', name: '火炮甲板', lv: selShip.cannonLv || 1, desc: '增加侧舷火炮火力' },
          { id: 'cargo',  icon: '📦', name: '货舱扩容', lv: selShip.cargoLv || 1,  desc: '扩充底层载货容量' }
        ];

        const refitCards = refitParts.map(p => {
          const cost = UW.Engine.getUpgradeCost(selShip, p.id);
          const pips = [1,2,3,4,5].map(n => `<div class="refit-pip ${n <= p.lv ? 'on' : ''}"></div>`).join('');
          return `<div class="refit-card" onmouseenter="UW.ShipRenderer.setHighlight('${p.id}')" onmouseleave="UW.ShipRenderer.setHighlight(null)">
            <div class="refit-card-top"><span>${p.icon} ${p.name}</span><span>Lv.${p.lv}/5</span></div>
            <div class="refit-pips">${pips}</div>
            <div style="font-size:11px;color:#b8a582;margin-bottom:7px;">${p.desc}</div>
            ${cost !== null
              ? `<button class="hud-btn primary" style="width:100%;padding:4px 8px;" onclick="UW.UI.actUpgradeShip('${selShip.uid}','${p.id}')">升级改造 (${cost.toLocaleString()}G)</button>`
              : `<button class="hud-btn" style="width:100%;padding:4px 8px;opacity:0.65;cursor:default;" disabled>✨ 已达满级</button>`}
          </div>`;
        }).join('');

        const paintSwatches = UW.Engine.PAINTS.map(pt => {
          const active = (selShip.paint || 'oak') === pt.id;
          return `<button class="swatch-btn ${active ? 'active' : ''}" onclick="UW.UI.actCustomizeShip('${selShip.uid}','${pt.id}',null)">
            <span class="swatch-dot" style="background:${pt.hull};"></span>${pt.name}${!active && pt.cost > 0 ? ` (${pt.cost}G)` : ''}
          </button>`;
        }).join('');

        const fhBtns = UW.Engine.FIGUREHEADS.map(fh => {
          const active = (selShip.figurehead || 'none') === fh.id;
          return `<button class="swatch-btn ${active ? 'active' : ''}" title="${fh.desc}" onclick="UW.UI.actCustomizeShip('${selShip.uid}',null,'${fh.id}')">
            ${fh.icon} ${fh.name}${!active && fh.cost > 0 ? ` (${fh.cost}G)` : ''}
          </button>`;
        }).join('');

        body.innerHTML = `${subTabBar}
        <div class="split-2">
          <div class="card">
            <h3>
              <span>📐 ${selShip.name}（${sStats.bp.name}）</span>
              ${!isFlagship ? `<button class="btn-xs" onclick="UW.UI.actSellShip('${selShip.uid}')">出售(${sellRefund}G)</button>` : '<span class="badge badge-boom">旗舰</span>'}
            </h3>
            <div class="ship-selector" style="margin-bottom:10px;">${shipChips}</div>
            <canvas id="ship-blueprint-canvas" class="blueprint-canvas"></canvas>
            <div>
              ${statRow('🛡️ 船体耐久', `${Math.round(selShip.hp)}/${sStats.maxHp}`, (sStats.maxHp / 950) * 100, 'hp')}
              ${statRow('⛵ 航行速度', `${sStats.speed} 节`, (sStats.speed / 110) * 100, 'speed')}
              ${statRow('📦 货舱容量', `${sStats.cargo} 箱`, (sStats.cargo / 460) * 100, 'cargo')}
              ${statRow('🔥 侧舷火炮', `${sStats.cannons} 门`, (sStats.cannons / 200) * 100, 'cannon')}
              ${statRow('👥 最大载员', `${sStats.maxCrew} 人`, (sStats.maxCrew / 260) * 100, 'crew')}
            </div>
          </div>
          <div class="card">
            <h3><span>🔧 模块化改造（悬停可在左侧模型高亮部位）</span></h3>
            <div class="refit-grid">${refitCards}</div>
            <h3><span>🎨 船体涂装</span></h3>
            <div class="swatch-row">${paintSwatches}</div>
            <h3 style="margin-top:10px;"><span>🔱 船首像（提供专属属性加成）</span></h3>
            <div class="swatch-row">${fhBtns}</div>
          </div>
        </div>`;

        // Mount animated blueprint ship model
        const bpCanvas = $('ship-blueprint-canvas');
        if (bpCanvas && UW.ShipRenderer) {
          UW.ShipRenderer.mount(bpCanvas, selShip);
        }
      } else {
        const shopHtml = UW.SHIPS.map(bp => `<tr>
          <td><b>${bp.name}</b><br/><span style="font-size:11px;color:#b5a282;">${bp.desc}</span></td>
          <td>
            <div style="font-size:12px;">🛡️耐久 ${bp.maxHp} · ⛵航速 ${bp.speed} · 📦货舱 ${bp.cargo}</div>
            <div style="font-size:12px;color:#d6c5a3;">🔥火炮 ${bp.cannons} · 👥载员 ${bp.maxCrew}</div>
          </td>
          <td style="color:#ffd97d;font-weight:700;">${bp.price.toLocaleString()} G</td>
          <td><button class="hud-btn primary" style="padding:4px 12px;" onclick="UW.UI.actBuyShip('${bp.id}')">建造</button></td>
        </tr>`).join('');

        body.innerHTML = `${subTabBar}
        <div class="card">
          <h3><span>🛠️ 船坞订造新船</span><span style="font-size:12px;color:#b8a582;">当前舰队 ${st.fleet.length}/5 艘 · 建造后可在「舰船改造」中深度升级</span></h3>
          <table class="naut-table"><thead><tr><th>船型与简介</th><th>基础性能</th><th>造价</th><th>操作</th></tr></thead><tbody>${shopHtml}</tbody></table>
        </div>`;
      }
    } else if (activePortTab === 'tavern') {
      const localOfficers = UW.OFFICERS.filter(o => o.port === port.id && !st.officers.includes(o.id));
      const officerHtml = localOfficers.length ? localOfficers.map(o => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px;background:rgba(229,185,92,0.1);border:1px solid var(--gold);border-radius:6px;margin-bottom:8px;">
          <div>
            <div style="font-size:15px;font-weight:700;color:#ffd97d;">${o.icon} ${o.name} · ${o.role}</div>
            <div style="font-size:12px;color:#d6c6a6;margin-top:3px;">${o.bio}</div>
          </div>
          <button class="hud-btn primary" onclick="UW.UI.actHireOfficer('${o.id}')">招募 (${o.cost}G)</button>
        </div>`).join('')
        : `<div style="color:#a89678;font-size:13px;padding:10px 0;">本港目前没有待招募的传奇航海士。</div>`;

      const rosterHtml = UW.OFFICERS.map(o => {
        const hired = st.officers.includes(o.id);
        const p = UW.Engine.getPort(o.port);
        return `<tr>
          <td>${o.icon} <b>${o.name}</b> (${o.role})</td>
          <td>${o.bio}</td>
          <td>${hired ? '<span class="badge badge-spec">已在舰队</span>' : `<span style="color:#b5a282;">出没于 ${p.name}</span>`}</td>
        </tr>`;
      }).join('');

      body.innerHTML = `<div class="split-2">
        <div class="card">
          <h3><span>🍺 水手招募与酒馆打听</span><span>士气: ${st.morale}/100</span></h3>
          <p style="font-size:13px;color:#d2c0a0;margin:0 0 12px;">当前水手 <b>${st.crew}/${fs.maxCrew}</b>（最低出航要求 ${fs.minCrew} 人，每人招募费 15G）</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
            <button class="hud-btn" onclick="UW.UI.actRecruit(5)">招募 +5人</button>
            <button class="hud-btn" onclick="UW.UI.actRecruit(20)">招募 +20人</button>
            <button class="hud-btn" onclick="UW.UI.actRecruit(999)">招满水手</button>
            <button class="hud-btn primary" onclick="UW.UI.actTreat()">🍻 请大家喝酒 (200G · 涨士气+听传闻)</button>
          </div>
          <h3>🌟 本港酒馆奇遇人物</h3>
          ${officerHtml}
        </div>
        <div class="card">
          <h3><span>🧭 七海传奇航海士名录 (${st.officers.length}/${UW.OFFICERS.length})</span></h3>
          <table class="naut-table"><thead><tr><th>人物</th><th>专长</th><th>状态</th></tr></thead><tbody>${rosterHtml}</tbody></table>
        </div>
      </div>`;
    } else if (activePortTab === 'supply') {
      const maxCap = Math.max(200, fs.maxCrew * 6);
      body.innerHTML = `<div class="split-2">
        <div class="card">
          <h3><span>🍞 粮食补给 (4G / 份)</span><span>当前 ${st.food} / ${maxCap}</span></h3>
          <p style="font-size:13px;color:#cbb896;">远洋航行每日按水手人数消耗粮食，切忌断粮导致士气崩盘。</p>
          <button class="hud-btn" onclick="UW.UI.actSupply('food',50)">买 50份 (200G)</button>
          <button class="hud-btn" onclick="UW.UI.actSupply('food',150)">买 150份 (600G)</button>
          <button class="hud-btn primary" onclick="UW.UI.actSupply('food',9999)">一键补满</button>
        </div>
        <div class="card">
          <h3><span>💧 淡水补给 (2G / 桶)</span><span>当前 ${st.water} / ${maxCap}</span></h3>
          <p style="font-size:13px;color:#cbb896;">充足的淡水是穿越非洲好望角与漫长印度洋航线的生命保障。</p>
          <button class="hud-btn" onclick="UW.UI.actSupply('water',50)">买 50桶 (100G)</button>
          <button class="hud-btn" onclick="UW.UI.actSupply('water',150)">买 150桶 (300G)</button>
          <button class="hud-btn primary" onclick="UW.UI.actSupply('water',9999)">一键补满</button>
        </div>
      </div>`;
    } else if (activePortTab === 'guild') {
      const relicRows = (UW.CHAPTERS || []).map(ch => {
        const r = UW.REGIONS.find(x => x.id === ch.regionId);
        const owned = st.relics.includes(ch.regionId);
        const tp = UW.Engine.getPort(ch.targetPort);
        const curShare = st.portStates[ch.targetPort] ? st.portStates[ch.targetPort].share : 0;
        const ready = !owned && curShare >= ch.reqShare;
        return `<tr>
          <td><b>${ch.title}</b><br/><span style="font-size:11px;color:#b8a582;">霸主：${ch.bossPortrait} ${ch.bossName}</span></td>
          <td style="color:#ffd97d;">🏆 ${r.relicName}</td>
          <td>${tp.name} 占有率 <b>${curShare}% / ${ch.reqShare}%</b></td>
          <td>${owned ? '<span class="badge badge-spec">已击溃并夺得</span>' :
            (ready ? `<button class="hud-btn danger" style="padding:4px 10px;" onclick="UW.UI.actChallengeBoss('${ch.regionId}')">⚔️ 发出决战战书！</button>`
            : `<span style="color:#9e8c70;">需在${tp.name}投资达${ch.reqShare}%</span>`)}</td>
        </tr>`;
      }).join('');

      // Guild Timed Contracts
      const availContracts = UW.Engine.getAvailableContracts(port.id);
      UW.UI._lastContracts = availContracts;
      let contractHtml = '';
      if (st.activeContract) {
        const ac = st.activeContract;
        contractHtml = `<div style="padding:10px 12px;background:rgba(63,184,175,0.12);border:1px solid var(--teal);border-radius:7px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <div style="font-weight:700;color:#7ef2e8;">⏱️ 进行中：${ac.title}（剩余 ${ac.daysLeft} 天）</div>
            <div style="font-size:12px;color:#d6c6a6;margin-top:3px;">${ac.desc} · <b>赏金 ${ac.reward.toLocaleString()}G + 势力 ${ac.rep}</b></div>
          </div>
          <button class="hud-btn danger" onclick="UW.UI.actAbandonContract()">放弃悬赏</button>
        </div>`;
      } else {
        contractHtml = `<div class="split-2">${availContracts.map((ct, idx) => `
          <div style="padding:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(229,185,92,0.35);border-radius:7px;">
            <div style="font-weight:700;color:#ffd97d;margin-bottom:4px;">${ct.title}</div>
            <div style="font-size:12px;color:#d2c0a0;line-height:1.5;margin-bottom:8px;">${ct.desc}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:12px;color:#6ee79c;font-weight:700;">💰 ${ct.reward.toLocaleString()}G · 👑+${ct.rep}</span>
              <button class="hud-btn primary" style="padding:4px 10px;" onclick="UW.UI.actAcceptContract(${idx})">接取悬赏</button>
            </div>
          </div>`).join('')}</div>`;
      }

      const discRows = UW.DISCOVERIES.map(d => {
        const found = st.discoveries.includes(d.id);
        return `<span class="badge ${found ? 'badge-spec' : ''}" style="margin:3px;padding:4px 8px;${found ? '' : 'background:rgba(255,255,255,0.06);color:#8c7d66;'}">${found ? '★ ' + d.name : '❓ 未发现奇观'}</span>`;
      }).join('');

      const tp = st.trend ? UW.Engine.getPort(st.trend.portId) : null;
      const tg = st.trend ? UW.GOODS.find(g => g.id === st.trend.goodId) : null;

      body.innerHTML = `<div class="card" style="margin-bottom:12px;">
        <h3><span>⚔️ 七大海域主线战役与霸主决战 (${st.relics.length}/${UW.REGIONS.length})</span><span>${tp ? `🔥 流行：${tp.name} 疯抢 ${tg.name} (余${st.trend.daysLeft}天)` : ''}</span></h3>
        <table class="naut-table"><thead><tr><th>章节与海域霸主</th><th>霸者之证</th><th>引出霸主条件</th><th>决战</th></tr></thead><tbody>${relicRows}</tbody></table>
      </div>
      <div class="card" style="margin-bottom:12px;">
        <h3><span>📋 同业公会限时悬赏（高额赏金 · 超时扣违约金）</span></h3>
        ${contractHtml}
      </div>
      <div class="card">
        <h3><span>🔭 世界地理大发现 (${st.discoveries.length}/${UW.DISCOVERIES.length})</span><span style="font-size:12px;color:#b8a582;">航行靠近奇观自动触发发现赏金</span></h3>
        <div>${discRows}</div>
      </div>`;
    }
  }

  function renderCombatModal() {
    const st = UW.Engine.getState();
    const c = st.combat;
    if (!c) return;
    const fs = UW.Engine.getFleetStats();
    $('cb-turn').textContent = c.turn;

    const myHpPct = Math.max(0, Math.round((fs.hp / fs.maxHp) * 100));
    const enHpPct = Math.max(0, Math.round((c.enemyHp / c.enemyMaxHp) * 100));

    $('combat-body').innerHTML = `
      ${c.bossCharging ? `<div class="boss-warn">⚠️ 致命预警：${c.enemyName} 正在蓄力必杀【${c.bossSkill.name}】！建议立刻点击「🛡️ 侧舷规避」抵挡 70% 伤害！</div>` : ''}
      <div class="combat-arena">
        <div class="combat-side">
          <div style="font-weight:700;color:#7ef2e8;">我方舰队 (${st.fleet.length}艘)</div>
          <div class="combat-ship-art">⛵</div>
          <div class="hp-bar-wrap"><div class="hp-bar-fill" style="width:${myHpPct}%"></div></div>
          <div style="font-size:12px;">耐久 <b>${fs.hp}/${fs.maxHp}</b> · 火炮 <b>${fs.cannons}</b> · 水手 <b>${st.crew}</b></div>
        </div>
        <div style="text-align:center;">
          <div style="font-size:12px;color:#b8a685;">${c.isBoss ? '👑 霸主决战' : '交战距离'}</div>
          <div style="font-size:24px;font-weight:700;color:#ffd97d;margin:4px 0;">${c.distance}m</div>
          <div style="font-size:11px;color:${c.distance <= 80 ? '#6ee79c' : '#cbd5e1'};">${c.distance <= 80 ? '✅ 可接舷白刃战!' : '拉近至≤80m可接舷'}</div>
          ${c.windAdv ? '<div class="badge badge-boom" style="margin-top:6px;">💨 上风反击 +25%</div>' : ''}
        </div>
        <div class="combat-side">
          <div style="font-weight:700;color:#ff8a82;">${c.enemyName}</div>
          <div class="combat-ship-art">${c.bossPortrait || '🏴‍☠️'}</div>
          <div class="hp-bar-wrap"><div class="hp-bar-fill enemy" style="width:${enHpPct}%"></div></div>
          <div style="font-size:12px;">耐久 <b>${c.enemyHp}/${c.enemyMaxHp}</b> · 火炮 <b>${c.enemyCannons}</b> · 敌员 <b>${c.enemyCrew}</b></div>
        </div>
      </div>
      <div class="combat-actions">
        <button class="hud-btn primary" onclick="UW.Engine.combatAction('cannon')">🔥 侧舷炮击齐射</button>
        <button class="hud-btn" onclick="UW.Engine.combatAction('grapeshot')" title="杀伤大量敌方水手，为白刃战铺路">💥 葡萄弹散射</button>
        <button class="hud-btn" onclick="UW.Engine.combatAction('chainshot')" title="撕裂敌帆并拉远距离，削弱敌方下回合30%火力">⛓️ 链弹破帆</button>
        <button class="hud-btn ${c.bossCharging ? 'primary' : ''}" onclick="UW.Engine.combatAction('evade')" title="本回合减伤70%，下回合反击+25%">🛡️ 侧舷规避</button>
        <button class="hud-btn" onclick="UW.Engine.combatAction('approach')">⛵ 抢占上风逼近</button>
        <button class="hud-btn danger" onclick="UW.Engine.combatAction('board')">⚔️ 接舷白刃战</button>
        <button class="hud-btn" onclick="UW.Engine.combatAction('repair')" ${c.repairCd > 0 ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>🔨 紧急抢修${c.repairCd > 0 ? ` (冷却${c.repairCd})` : ''}</button>
        ${!c.isBoss ? `<button class="hud-btn" onclick="UW.Engine.combatAction('escape')">💨 尝试撤退</button>` : ''}
      </div>
      <div class="combat-log">${c.log.map(x => `<div>• ${x}</div>`).join('')}</div>
    `;
  }

  function renderFleetModal() {
    const st = UW.Engine.getState();
    const fs = UW.Engine.getFleetStats();
    const tp = st.trend ? UW.Engine.getPort(st.trend.portId) : null;
    const tg = st.trend ? UW.GOODS.find(g => g.id === st.trend.goodId) : null;

    const shipsHtml = st.fleet.map(s => {
      const ss = UW.Engine.getShipStats(s);
      return `<li><b>${s.name}</b>（${ss.bp.name}）— 耐久 ${Math.round(s.hp)}/${ss.maxHp} · 速 ${ss.speed} · 仓 ${ss.cargo} · 炮 ${ss.cannons}</li>`;
    }).join('');

    const offHtml = st.officers.length
      ? st.officers.map(id => { const o = UW.OFFICERS.find(x => x.id === id); return `<li>${o.icon} <b>${o.name}</b>（${o.role}）— ${o.bio}</li>`; }).join('')
      : '<li style="color:#9e8c70;">尚未招募航海士（前往各大港酒馆招募）</li>';

    const cargoHtml = Object.keys(st.cargo).length
      ? Object.entries(st.cargo).map(([gid, c]) => { const g = UW.GOODS.find(x => x.id === gid); return `${g.icon}${g.name} ×${c.qty} (均价${c.avgCost}G)`; }).join(' &nbsp;|&nbsp; ')
      : '货舱空置';

    $('fleet-body').innerHTML = `
      <div class="split-2" style="margin-bottom:12px;">
        <div class="card">
          <h3>⛵ 船长 ${st.captain} 的舰队 (${st.fleet.length}艘)</h3>
          <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.8;">${shipsHtml}</ul>
          <div style="margin-top:10px;font-size:12px;color:#d6c5a3;">总火力 ${fs.cannons} 门 · 航速 ${fs.speed} · 累计净利 ${st.stats.totalProfit.toLocaleString()}G · 胜场 ${st.stats.battlesWon}</div>
        </div>
        <div class="card">
          <h3>🧭 随行传奇航海士 (${st.officers.length}/${UW.OFFICERS.length})</h3>
          <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.8;">${offHtml}</ul>
        </div>
      </div>
      <div class="card" style="margin-bottom:12px;">
        <h3>📦 当前装载货物 (${fs.usedCargo}/${fs.maxCargo})</h3>
        <div style="font-size:13px;line-height:1.7;">${cargoHtml}</div>
      </div>
      <div class="card">
        <h3>📣 当前世界商讯与霸者之证</h3>
        <div style="font-size:13px;line-height:1.7;">
          ${tp ? `🔥 <b>流行热潮</b>：「${tp.name}」正在高价抢购「${tg.name}」（剩余 ${st.trend.daysLeft} 天）<br/>` : ''}
          🏆 <b>霸者之证进度</b>：${st.relics.length}/${UW.REGIONS.length}（${st.relics.length ? st.relics.map(id => UW.REGIONS.find(r => r.id === id).relicName).join('、') : '尚未获得，请前往各海域核心港公会获取'}）<br/>
          🔭 <b>地理大发现</b>：${st.discoveries.length}/${UW.DISCOVERIES.length} 处世界奇观
        </div>
      </div>
    `;
  }

  // Action wrappers for inline onclick handlers
  return {
    init,
    actBuy: (gid, qty) => {
      const r = UW.Engine.buyGood(UW.Engine.getState().dockedPortId, gid, qty);
      if (!r.ok) showToast('⚠️ ' + r.msg);
      refreshAll();
    },
    actSell: (gid, qty) => {
      const r = UW.Engine.sellGood(UW.Engine.getState().dockedPortId, gid, qty);
      if (!r.ok) showToast('⚠️ ' + r.msg);
      refreshAll();
    },
    actSupply: (type, amt) => {
      if (!UW.Engine.buySupply(type, amt)) showToast('⚠️ 已补满或金币不足');
      refreshAll();
    },
    actRepair: () => {
      const r = UW.Engine.repairFleet();
      showToast(r.ok ? '🔨 舰队已全面修复！' : '⚠️ ' + r.msg);
      refreshAll();
    },
    actBuyShip: (id) => {
      const r = UW.Engine.buyShip(id);
      showToast(r.ok ? '⛵ 新船建造完成并编入舰队！' : '⚠️ ' + r.msg);
      refreshAll();
    },
    actSellShip: (uid) => {
      const r = UW.Engine.sellShip(uid);
      showToast(r.ok ? '💰 已出售船只。' : '⚠️ ' + r.msg);
      refreshAll();
    },
    selectShip: (uid) => {
      selectedShipUid = uid;
      renderPortBody();
    },
    setShipyardMode: (mode) => {
      shipyardMode = mode;
      renderPortBody();
    },
    actUpgradeShip: (uid, part) => {
      const r = UW.Engine.upgradeShip(uid, part);
      showToast(r.ok ? '🔧 改造成功！模型与性能已实时更新' : '⚠️ ' + r.msg);
      refreshAll();
    },
    actCustomizeShip: (uid, paintId, fhId) => {
      const r = UW.Engine.customizeShip(uid, paintId, fhId);
      showToast(r.ok ? '🎨 涂装/船首像已更新！' : '⚠️ ' + r.msg);
      refreshAll();
    },
    actRecruit: (cnt) => {
      if (!UW.Engine.recruitCrew(cnt)) showToast('⚠️ 水手已满员或金币不足');
      refreshAll();
    },
    actTreat: () => {
      const r = UW.Engine.treatTavern();
      showToast(r.ok ? '🍻 ' + r.rumor : '⚠️ ' + r.msg);
      refreshAll();
    },
    actHireOfficer: (id) => {
      const r = UW.Engine.hireOfficer(id);
      showToast(r.ok ? '🌟 航海士已正式入队！' : '⚠️ ' + r.msg);
      refreshAll();
    },
    actClaimRelic: (regId) => {
      const r = UW.Engine.claimRelic(regId);
      showToast(r.ok ? '🏆 成功获得霸者之证！' : '⚠️ ' + r.msg);
      refreshAll();
    },
    actChallengeBoss: (regId) => {
      const r = UW.Engine.challengeBoss(regId);
      if (!r.ok) showToast('⚠️ ' + r.msg);
      refreshAll();
    },
    actDialogueChoice: (idx) => {
      const r = UW.Engine.resolveDialogueChoice(idx);
      if (!r.ok) showToast('⚠️ ' + r.msg);
      refreshAll();
    },
    actAcceptContract: (idx) => {
      const list = UW.UI._lastContracts || [];
      if (!list[idx]) return;
      const r = UW.Engine.acceptContract(list[idx]);
      showToast(r.ok ? '📋 已接取限时悬赏！快抓紧时间出发！' : '⚠️ ' + r.msg);
      refreshAll();
    },
    actAbandonContract: () => {
      UW.Engine.abandonContract();
      showToast('已放弃当前悬赏。');
      refreshAll();
    }
  };
})();

window.addEventListener('DOMContentLoaded', UW.UI.init);
