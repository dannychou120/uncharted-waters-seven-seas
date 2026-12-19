// Uncharted Waters: Legend of the Seven Seas - Antique Nautical Map Renderer
window.UW = window.UW || {};

UW.Renderer = (function () {
  let canvas, ctx, miniCanvas, miniCtx;
  let cam = { x: 1162, y: 418, zoom: 1.05, follow: true };
  let hoveredPort = null;
  let timeAcc = 0;
  let dragging = false;
  let dragStart = { x: 0, y: 0, camX: 0, camY: 0, moved: false };
  let rainDrops = [];

  for (let i = 0; i < 80; i++) {
    rainDrops.push({ x: Math.random(), y: Math.random(), len: 10 + Math.random() * 14, spd: 0.9 + Math.random() * 0.6 });
  }

  function init(mainCanvas, miniMapCanvas) {
    canvas = mainCanvas;
    ctx = canvas.getContext('2d');
    miniCanvas = miniMapCanvas;
    miniCtx = miniCanvas.getContext('2d');

    resize();
    window.addEventListener('resize', resize);

    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('dblclick', onDoubleClick);

    miniCanvas.addEventListener('click', (e) => {
      const rect = miniCanvas.getBoundingClientRect();
      const wx = ((e.clientX - rect.left) / rect.width) * UW.WORLD.width;
      const wy = ((e.clientY - rect.top) / rect.height) * UW.WORLD.height;
      cam.follow = false;
      cam.x = wx;
      cam.y = wy;
    });
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function screenToWorld(sx, sy) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    return {
      x: (sx - vw / 2) / cam.zoom + cam.x,
      y: (sy - vh / 2) / cam.zoom + cam.y
    };
  }

  function worldToScreen(wx, wy) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    return {
      x: (wx - cam.x) * cam.zoom + vw / 2,
      y: (wy - cam.y) * cam.zoom + vh / 2
    };
  }

  function onMouseDown(e) {
    if (e.button !== 0) return;
    dragging = true;
    dragStart = { x: e.clientX, y: e.clientY, camX: cam.x, camY: cam.y, moved: false };
  }

  function onMouseMove(e) {
    const w = screenToWorld(e.clientX, e.clientY);
    hoveredPort = null;
    for (const p of UW.PORTS) {
      if (Math.hypot(w.x - p.x, w.y - p.y) < 18 / Math.max(0.7, cam.zoom)) {
        hoveredPort = p;
        break;
      }
    }
    canvas.style.cursor = dragging ? 'grabbing' : (hoveredPort ? 'pointer' : 'crosshair');

    if (dragging) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      if (Math.hypot(dx, dy) > 6) {
        dragStart.moved = true;
        cam.follow = false;
        cam.x = Math.max(100, Math.min(UW.WORLD.width - 100, dragStart.camX - dx / cam.zoom));
        cam.y = Math.max(100, Math.min(UW.WORLD.height - 100, dragStart.camY - dy / cam.zoom));
      }
    }
  }

  function onMouseUp(e) {
    if (!dragging) return;
    const wasDrag = dragStart.moved;
    dragging = false;
    if (!wasDrag && e.target === canvas) {
      const state = UW.Engine.getState();
      if (!state || state.dockedPortId || state.combat) return;
      const w = screenToWorld(e.clientX, e.clientY);
      if (hoveredPort) {
        // If already close to port, dock immediately; otherwise sail to it!
        if (Math.hypot(state.ship.x - hoveredPort.x, state.ship.y - hoveredPort.y) < 32) {
          UW.Engine.dockAtPort(hoveredPort.id);
        } else {
          UW.Engine.setDestination(hoveredPort.x, hoveredPort.y);
          cam.follow = true;
        }
      } else {
        UW.Engine.setDestination(w.x, w.y);
      }
    }
  }

  function onDoubleClick() {
    cam.follow = true;
  }

  function onWheel(e) {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    cam.zoom = Math.max(0.34, Math.min(2.4, cam.zoom * factor));
  }

  function centerOnShip() {
    const st = UW.Engine.getState();
    if (!st) return;
    cam.follow = true;
    cam.x = st.ship.x;
    cam.y = st.ship.y;
  }

  function drawCompassRose(cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(218, 185, 118, 0.24)';
    ctx.fillStyle = 'rgba(218, 185, 118, 0.14)';
    ctx.lineWidth = 1;
    // Rhumb lines
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r * 3.4, Math.sin(a) * r * 3.4);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    // 8-point star
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const len = i % 2 === 0 ? r : r * 0.62;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a - 0.18) * (r * 0.22), Math.sin(a - 0.18) * (r * 0.22));
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.lineTo(Math.cos(a + 0.18) * (r * 0.22), Math.sin(a + 0.18) * (r * 0.22));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function render(dt) {
    const state = UW.Engine.getState();
    if (!state) return;
    timeAcc += dt;

    if (cam.follow) {
      cam.x += (state.ship.x - cam.x) * Math.min(1, dt * 5);
      cam.y += (state.ship.y - cam.y) * Math.min(1, dt * 5);
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Deep antique ocean backdrop
    const grad = ctx.createRadialGradient(vw / 2, vh / 2, 100, vw / 2, vh / 2, Math.max(vw, vh));
    grad.addColorStop(0, '#1f4d61');
    grad.addColorStop(1, '#123142');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, vw, vh);

    ctx.save();
    ctx.translate(vw / 2, vh / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    // Subtle ocean wave shimmer & graticule
    ctx.strokeStyle = 'rgba(218, 195, 140, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= UW.WORLD.width; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, UW.WORLD.height); ctx.stroke();
    }
    for (let y = 0; y <= UW.WORLD.height; y += 120) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(UW.WORLD.width, y); ctx.stroke();
    }

    // Decorative antique compass roses on ocean
    drawCompassRose(220, 960, 58);
    drawCompassRose(950, 740, 62);
    drawCompassRose(2140, 1080, 66);
    drawCompassRose(3040, 960, 56);

    // Subtle animated wave crests
    ctx.strokeStyle = 'rgba(180, 224, 236, 0.10)';
    ctx.lineWidth = 1.4;
    for (let wy = 100; wy < UW.WORLD.height; wy += 95) {
      for (let wx = 80; wx < UW.WORLD.width; wx += 140) {
        const shift = Math.sin(timeAcc * 1.4 + wx * 0.02 + wy * 0.02) * 6;
        ctx.beginPath();
        ctx.moveTo(wx + shift, wy);
        ctx.quadraticCurveTo(wx + 12 + shift, wy - 4, wx + 24 + shift, wy);
        ctx.stroke();
      }
    }

    // Region water labels
    ctx.font = 'italic 600 28px Georgia, "Noto Serif SC", serif';
    ctx.fillStyle = 'rgba(235, 214, 165, 0.16)';
    ctx.textAlign = 'center';
    ctx.fillText('加 勒 比 海', 520, 675);
    ctx.fillText('南 太 平 洋', 240, 1080);
    ctx.fillText('大 西 洋', 960, 560);
    ctx.fillText('地 中 海', 1550, 505);
    ctx.fillText('北   海', 1395, 165);
    ctx.fillText('印 度 洋', 2165, 985);
    ctx.fillText('南 洋 群 岛', 2725, 865);
    ctx.fillText('东 亚 海 域', 3020, 725);
    ctx.fillText('西 太 平 洋', 3250, 380);

    // Draw Landmasses with antique shoreline glow
    for (const land of UW.LANDMASSES) {
      ctx.save();
      // Shallow water halo
      ctx.beginPath();
      land.points.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1]));
      ctx.closePath();
      ctx.lineWidth = 14;
      ctx.strokeStyle = 'rgba(92, 168, 178, 0.25)';
      ctx.stroke();

      // Parchment land fill
      ctx.fillStyle = land.color;
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = land.stroke;
      ctx.stroke();
      ctx.restore();
    }

    // Draw Discovered World Wonders
    for (const d of UW.DISCOVERIES) {
      if (state.discoveries.includes(d.id)) {
        ctx.save();
        ctx.fillStyle = '#ffd166';
        ctx.strokeStyle = '#3b240b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = 'bold 11px "Noto Serif SC", serif';
        ctx.fillStyle = '#ffe9a8';
        ctx.textAlign = 'center';
        ctx.fillText('★ ' + d.name, d.x, d.y - 11);
        ctx.restore();
      }
    }

    // Draw Ports
    for (const p of UW.PORTS) {
      const pState = state.portStates[p.id];
      const isTrend = state.trend && state.trend.portId === p.id;
      const isHovered = hoveredPort && hoveredPort.id === p.id;
      const hasShare = pState && pState.share > 0;

      // Pulse halo for trend or hover
      if (isTrend || isHovered) {
        const pulse = 12 + Math.sin(timeAcc * 4) * 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pulse, 0, Math.PI * 2);
        ctx.fillStyle = isTrend ? 'rgba(255, 196, 61, 0.28)' : 'rgba(255, 255, 255, 0.22)';
        ctx.fill();
      }

      // Port circle
      ctx.beginPath();
      ctx.arc(p.x, p.y, isHovered ? 8.5 : 6.8, 0, Math.PI * 2);
      ctx.fillStyle = isTrend ? '#ffbe3b' : (hasShare ? '#4ecdc4' : '#f4e4bc');
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#3a220b';
      ctx.stroke();

      // Port label
      ctx.font = '600 12px "Microsoft YaHei", "Noto Serif SC", sans-serif';
      ctx.textAlign = 'center';
      const label = isTrend ? `🔥${p.name}` : p.name;
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(20, 15, 10, 0.72)';
      ctx.fillRect(p.x - tw / 2 - 4, p.y + 10, tw + 8, 17);
      ctx.fillStyle = isTrend ? '#ffd166' : '#f8ecd1';
      ctx.fillText(label, p.x, p.y + 23);
    }

    // Draw Course Line if sailing to destination
    if (state.ship.targetX !== null && state.ship.targetY !== null && !state.dockedPortId) {
      ctx.save();
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = 'rgba(255, 214, 112, 0.78)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(state.ship.x, state.ship.y);
      ctx.lineTo(state.ship.targetX, state.ship.targetY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(state.ship.targetX, state.ship.targetY, 5, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd166';
      ctx.stroke();
      ctx.restore();
    }

    // Draw Wake Trail
    for (const t of state.ship.trail) {
      ctx.beginPath();
      ctx.arc(t.x, t.y, 2.5 * t.life + 1, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(225, 245, 255, ${t.life * 0.48})`;
      ctx.fill();
    }

    // Draw Player Flagship
    drawFlagship(state.ship.x, state.ship.y, state.ship.angle, state.fleet.length);

    // Draw Fog of War
    const cellW = UW.WORLD.width / UW.Engine.FOG_COLS;
    const cellH = UW.WORLD.height / UW.Engine.FOG_ROWS;
    ctx.fillStyle = 'rgba(22, 18, 14, 0.72)';
    for (let r = 0; r < UW.Engine.FOG_ROWS; r++) {
      for (let c = 0; c < UW.Engine.FOG_COLS; c++) {
        if (!state.fog[r * UW.Engine.FOG_COLS + c]) {
          ctx.fillRect(c * cellW - 0.5, r * cellH - 0.5, cellW + 1.5, cellH + 1.5);
        }
      }
    }

    ctx.restore();

    // Storm rain overlay
    if (state.weather === 'storm' && !state.dockedPortId) {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 20, 32, 0.22)';
      ctx.fillRect(0, 0, vw, vh);
      ctx.strokeStyle = 'rgba(190, 220, 240, 0.35)';
      ctx.lineWidth = 1.2;
      for (const drop of rainDrops) {
        drop.x = (drop.x - dt * 0.25 * drop.spd + 1) % 1;
        drop.y = (drop.y + dt * 0.9 * drop.spd) % 1;
        const rx = drop.x * vw, ry = drop.y * vh;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + drop.len);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Render Mini-Map
    renderMiniMap(state);
  }

  function drawFlagship(x, y, angle, fleetSize) {
    ctx.save();
    ctx.translate(x, y);
    const bob = Math.sin(timeAcc * 3.5) * 1.4;
    ctx.translate(0, bob);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hull
    ctx.fillStyle = '#6d3b1a';
    ctx.strokeStyle = '#2a1406';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-13, 1);
    ctx.lineTo(14, 1);
    ctx.lineTo(9, 7);
    ctx.lineTo(-9, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold trim
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-10, 3.5);
    ctx.lineTo(11, 3.5);
    ctx.stroke();

    // Main Sail (billowing)
    ctx.fillStyle = '#fff8e7';
    ctx.strokeStyle = '#7a5c38';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-2, -14);
    ctx.quadraticCurveTo(9, -6, 0, 1);
    ctx.lineTo(-6, 1);
    ctx.quadraticCurveTo(1, -6, -2, -14);
    ctx.fill();
    ctx.stroke();

    // Red Cross / Emblem on sail
    ctx.strokeStyle = '#b9312a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-1, -9); ctx.lineTo(2, -3);
    ctx.moveTo(-3, -6); ctx.lineTo(3, -6);
    ctx.stroke();

    // Pennant flag
    ctx.fillStyle = '#d63b2f';
    ctx.beginPath();
    ctx.moveTo(-2, -14);
    ctx.lineTo(-2, -19);
    ctx.lineTo(5 + Math.sin(timeAcc * 6) * 1.5, -16.5);
    ctx.closePath();
    ctx.fill();

    // Fleet size badge if > 1
    if (fleetSize > 1) {
      ctx.fillStyle = '#1b140d';
      ctx.beginPath();
      ctx.arc(13, -10, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e5b95c';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(fleetSize), 13, -6.5);
    }

    ctx.restore();
  }

  function renderMiniMap(state) {
    const mw = miniCanvas.width;
    const mh = miniCanvas.height;
    const sx = mw / UW.WORLD.width;
    const sy = mh / UW.WORLD.height;

    miniCtx.fillStyle = '#153445';
    miniCtx.fillRect(0, 0, mw, mh);

    // Lands
    miniCtx.fillStyle = '#a89166';
    for (const land of UW.LANDMASSES) {
      miniCtx.beginPath();
      land.points.forEach((pt, idx) => idx === 0 ? miniCtx.moveTo(pt[0] * sx, pt[1] * sy) : miniCtx.lineTo(pt[0] * sx, pt[1] * sy));
      miniCtx.closePath();
      miniCtx.fill();
    }

    // Fog overlay on minimap
    const cw = mw / UW.Engine.FOG_COLS;
    const ch = mh / UW.Engine.FOG_ROWS;
    miniCtx.fillStyle = 'rgba(12, 10, 8, 0.58)';
    for (let r = 0; r < UW.Engine.FOG_ROWS; r += 2) {
      for (let c = 0; c < UW.Engine.FOG_COLS; c += 2) {
        if (!state.fog[r * UW.Engine.FOG_COLS + c]) {
          miniCtx.fillRect(c * cw, r * ch, cw * 2 + 0.5, ch * 2 + 0.5);
        }
      }
    }

    // Ports
    for (const p of UW.PORTS) {
      miniCtx.fillStyle = (state.trend && state.trend.portId === p.id) ? '#ffbe3b' : '#f4e4bc';
      miniCtx.fillRect(p.x * sx - 1.5, p.y * sy - 1.5, 3, 3);
    }

    // Player beacon
    miniCtx.fillStyle = '#ff4d4f';
    miniCtx.beginPath();
    miniCtx.arc(state.ship.x * sx, state.ship.y * sy, 3.5, 0, Math.PI * 2);
    miniCtx.fill();
    miniCtx.strokeStyle = '#fff';
    miniCtx.lineWidth = 1;
    miniCtx.stroke();
  }

  return { init, render, centerOnShip };
})();
