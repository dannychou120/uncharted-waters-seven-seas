// Uncharted Waters: Legend of the Seven Seas - Visual Ship Blueprint & Refit Renderer
window.UW = window.UW || {};

UW.ShipRenderer = (function () {
  let animId = null;
  let activeCanvas = null;
  let currentShip = null;
  let highlightPart = null; // 'armor' | 'sail' | 'cannon' | 'cargo' | null
  let t = 0;

  function mount(canvas, ship) {
    activeCanvas = canvas;
    currentShip = ship;
    if (!animId) {
      const loop = () => {
        t += 0.03;
        if (activeCanvas && document.body.contains(activeCanvas) && currentShip) {
          drawShip(activeCanvas, currentShip, highlightPart, t);
          animId = requestAnimationFrame(loop);
        } else {
          animId = null;
        }
      };
      animId = requestAnimationFrame(loop);
    }
  }

  function setHighlight(part) {
    highlightPart = part;
  }

  function updateShip(ship) {
    currentShip = ship;
  }

  function drawShip(canvas, ship, hiPart, time) {
    const dpr = window.devicePixelRatio || 1;
    const cssW = canvas.clientWidth || 440;
    const cssH = canvas.clientHeight || 230;
    if (canvas.width !== Math.floor(cssW * dpr) || canvas.height !== Math.floor(cssH * dpr)) {
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Blueprint Prussian-Blue Nautical Background
    const bg = ctx.createLinearGradient(0, 0, 0, cssH);
    bg.addColorStop(0, '#0e2438');
    bg.addColorStop(0.75, '#13334c');
    bg.addColorStop(1, '#0b1e2e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cssW, cssH);

    // Drafting Grid
    ctx.strokeStyle = 'rgba(130, 195, 235, 0.10)';
    ctx.lineWidth = 1;
    for (let x = 0; x < cssW; x += 22) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, cssH); ctx.stroke();
    }
    for (let y = 0; y < cssH; y += 22) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cssW, y); ctx.stroke();
    }

    // Blueprint Corner Annotations
    const st = UW.Engine.getShipStats(ship);
    ctx.fillStyle = 'rgba(229, 185, 92, 0.72)';
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`CLASS: ${ship.typeId.toUpperCase()}  |  HULL Lv.${ship.armorLv||1}  SAIL Lv.${ship.sailLv||1}  GUN Lv.${ship.cannonLv||1}  HOLD Lv.${ship.cargoLv||1}`, 10, 16);

    const paint = UW.Engine.PAINTS.find(p => p.id === (ship.paint || 'oak')) || UW.Engine.PAINTS[0];
    const fh = UW.Engine.FIGUREHEADS.find(f => f.id === (ship.figurehead || 'none')) || UW.Engine.FIGUREHEADS[0];

    const isJunk = ship.typeId === 'junk';
    const isBig = ship.typeId === 'galleon' || ship.typeId === 'manowar' || ship.typeId === 'junk' || ship.typeId === 'sanfelipe';
    const isFluyte = ship.typeId === 'fluyte';
    const mastCount = ship.typeId === 'caravel' ? 2 : 3;

    const cx = cssW * 0.5;
    const waterY = cssH * 0.76;
    const bob = Math.sin(time * 1.4) * 2.5;
    const tilt = Math.sin(time * 1.1) * 0.015;

    ctx.save();
    ctx.translate(cx, waterY + bob);
    ctx.rotate(tilt);

    const hullLen = isBig ? 236 : (isFluyte ? 204 : 186);
    const hullH = isBig ? 54 : (isFluyte ? 52 : 42);
    const halfL = hullLen / 2;

    // 1. MASTS & SAILS (scales with sailLv 1..5)
    const sailLv = ship.sailLv || 1;
    const mastPositions = mastCount === 2 ? [-halfL * 0.25, halfL * 0.28] : [-halfL * 0.45, 0, halfL * 0.42];
    const mastHeights = mastCount === 2 ? [102, 114] : [96, 128, 106];

    mastPositions.forEach((mx, idx) => {
      const mh = mastHeights[idx] + (sailLv - 1) * 4;
      // Mast pole
      ctx.strokeStyle = '#8b5a2b';
      ctx.lineWidth = idx === 1 ? 4.5 : 3.5;
      ctx.beginPath();
      ctx.moveTo(mx, -hullH * 0.45);
      ctx.lineTo(mx, -hullH * 0.45 - mh);
      ctx.stroke();

      // Sails
      const sailW = (isBig ? 44 : 38) + (sailLv - 1) * 3.5;
      const tiers = sailLv >= 3 ? 2 : 1;
      for (let tier = 0; tier < tiers; tier++) {
        const syTop = -hullH * 0.45 - mh + 12 + tier * (mh * 0.42);
        const syBot = syTop + (tiers === 2 ? mh * 0.36 : mh * 0.58);
        const sw = sailW * (tier === 0 && tiers === 2 ? 0.76 : 1.0);
        const billow = 12 + Math.sin(time * 2.2 + idx) * 2.5 + sailLv * 1.5;

        ctx.save();
        ctx.fillStyle = paint.sail;
        ctx.strokeStyle = hiPart === 'sail' ? '#ffd97d' : '#7b6240';
        ctx.lineWidth = hiPart === 'sail' ? 2.4 : 1.3;

        ctx.beginPath();
        ctx.moveTo(mx - sw * 0.45, syTop);
        ctx.lineTo(mx + sw * 0.5, syTop);
        ctx.quadraticCurveTo(mx + sw * 0.5 + billow, (syTop + syBot) / 2, mx + sw * 0.45, syBot);
        ctx.lineTo(mx - sw * 0.45, syBot);
        ctx.quadraticCurveTo(mx - sw * 0.45 + billow * 0.65, (syTop + syBot) / 2, mx - sw * 0.45, syTop);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Junk horizontal battens or Western emblem
        if (isJunk) {
          ctx.strokeStyle = 'rgba(110, 75, 35, 0.55)';
          ctx.lineWidth = 1.2;
          for (let b = 1; b <= 4; b++) {
            const by = syTop + ((syBot - syTop) * b) / 5;
            ctx.beginPath();
            ctx.moveTo(mx - sw * 0.4, by);
            ctx.lineTo(mx + sw * 0.55, by);
            ctx.stroke();
          }
        } else if (tier === (tiers - 1) && idx === (mastCount === 3 ? 1 : 0)) {
          // Cross / Star emblem on main sail
          ctx.strokeStyle = '#b9312a';
          ctx.lineWidth = 2.4;
          const ey = (syTop + syBot) / 2;
          ctx.beginPath();
          ctx.moveTo(mx + 4, ey - 11); ctx.lineTo(mx + 4, ey + 11);
          ctx.moveTo(mx - 6, ey); ctx.lineTo(mx + 14, ey);
          ctx.stroke();
        }
        // Gold sail trim for Lv.4+
        if (sailLv >= 4) {
          ctx.strokeStyle = '#ffd166';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(mx - sw * 0.45, syBot - 2);
          ctx.lineTo(mx + sw * 0.45, syBot - 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Pennant flag at top of mast
      ctx.fillStyle = idx === 1 ? '#d63b2f' : '#e5b95c';
      ctx.beginPath();
      ctx.moveTo(mx, -hullH * 0.45 - mh);
      ctx.lineTo(mx + 18 + Math.sin(time * 4 + idx) * 3, -hullH * 0.45 - mh + 4);
      ctx.lineTo(mx, -hullH * 0.45 - mh + 9);
      ctx.closePath();
      ctx.fill();
    });

    // Bowsprit (front spar) + Jib sail for Sail Lv.2+
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(halfL * 0.88, -hullH * 0.55);
    ctx.lineTo(halfL + 44, -hullH * 0.92);
    ctx.stroke();

    if (sailLv >= 2) {
      ctx.fillStyle = paint.sail;
      ctx.strokeStyle = hiPart === 'sail' ? '#ffd97d' : '#7b6240';
      ctx.lineWidth = hiPart === 'sail' ? 2.2 : 1.1;
      ctx.beginPath();
      ctx.moveTo(mastPositions[mastPositions.length - 1], -hullH * 0.45 - mastHeights[mastHeights.length - 1] * 0.72);
      ctx.lineTo(halfL + 38, -hullH * 0.88);
      ctx.quadraticCurveTo(halfL + 12, -hullH * 0.65, mastPositions[mastPositions.length - 1] + 12, -hullH * 0.68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 2. HULL BODY
    ctx.save();
    ctx.fillStyle = paint.hull;
    ctx.strokeStyle = hiPart === 'armor' ? '#ffd97d' : '#1b0f06';
    ctx.lineWidth = hiPart === 'armor' ? 3 : 2;

    ctx.beginPath();
    // Sterncastle (left) -> Deck -> Prow (right) -> Keel
    ctx.moveTo(-halfL, -hullH * 0.88);
    ctx.lineTo(-halfL * 0.56, -hullH * 0.82);
    ctx.lineTo(-halfL * 0.46, -hullH * 0.52);
    ctx.lineTo(halfL * 0.58, -hullH * 0.52);
    ctx.lineTo(halfL * 0.72, -hullH * 0.72);
    ctx.lineTo(halfL + (isJunk ? 14 : 8), -hullH * 0.66);
    ctx.quadraticCurveTo(halfL * 0.92, 6, halfL * 0.68, 12);
    ctx.lineTo(-halfL * 0.72, 12);
    ctx.quadraticCurveTo(-halfL * 0.96, 6, -halfL, -hullH * 0.88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Armor Strakes / Gold Plating (scales with armorLv 1..5)
    const armorLv = ship.armorLv || 1;
    ctx.strokeStyle = armorLv >= 4 ? '#ffd166' : paint.trim;
    ctx.lineWidth = 1.5 + armorLv * 0.55;
    ctx.beginPath();
    ctx.moveTo(-halfL * 0.95, -hullH * 0.32);
    ctx.lineTo(halfL * 0.92, -hullH * 0.32);
    ctx.stroke();
    if (armorLv >= 3) {
      ctx.strokeStyle = 'rgba(205, 220, 235, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-halfL * 0.88, -hullH * 0.08);
      ctx.lineTo(halfL * 0.84, -hullH * 0.08);
      ctx.stroke();
    }

    // Stern Cabin Windows
    ctx.fillStyle = '#ffe599';
    for (let w = 0; w < 3; w++) {
      ctx.fillRect(-halfL * 0.86 + w * 11, -hullH * 0.74, 7, 9);
    }

    // 3. CARGO HOLD CUTAWAY VISUALIZATION (scales with cargoLv 1..5)
    const cargoLv = ship.cargoLv || 1;
    const bayW = 36 + cargoLv * 14;
    const bayX = -bayW / 2 + 8;
    const bayY = -12;
    ctx.fillStyle = hiPart === 'cargo' ? 'rgba(255, 217, 125, 0.28)' : 'rgba(15, 35, 50, 0.55)';
    ctx.strokeStyle = hiPart === 'cargo' ? '#ffd97d' : 'rgba(126, 242, 232, 0.55)';
    ctx.lineWidth = hiPart === 'cargo' ? 2 : 1;
    ctx.fillRect(bayX, bayY, bayW, 18);
    ctx.strokeRect(bayX, bayY, bayW, 18);
    // Cargo crates inside hold
    ctx.fillStyle = '#d4a359';
    const crates = 2 + cargoLv;
    for (let c = 0; c < crates; c++) {
      ctx.fillRect(bayX + 4 + c * ((bayW - 8) / crates), bayY + 4, ((bayW - 8) / crates) - 3, 10);
    }

    // 4. CANNON PORTS (scales with cannonLv 1..5 + ship class)
    const cannonLv = ship.cannonLv || 1;
    const gunRows = (ship.typeId === 'manowar' || cannonLv >= 4) ? 2 : 1;
    const portsPerRow = Math.min(8, 3 + cannonLv + (isBig ? 2 : 0));
    for (let row = 0; row < gunRows; row++) {
      const py = -hullH * 0.44 + row * 13;
      const span = halfL * 1.15;
      const startX = -halfL * 0.45;
      for (let p = 0; p < portsPerRow; p++) {
        const px = startX + (span * p) / Math.max(1, portsPerRow - 1);
        ctx.fillStyle = '#18100a';
        ctx.fillRect(px - 3, py - 3, 7, 6);
        ctx.strokeStyle = hiPart === 'cannon' ? '#ff8a82' : '#f2c14e';
        ctx.lineWidth = hiPart === 'cannon' ? 1.8 : 1;
        ctx.strokeRect(px - 3, py - 3, 7, 6);
        // Brass cannon muzzle dot
        ctx.fillStyle = hiPart === 'cannon' ? '#ff6b6b' : '#e5b95c';
        ctx.beginPath();
        ctx.arc(px + 0.5, py, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. FIGUREHEAD
    if (fh.id !== 'none') {
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fh.icon, halfL + 16, -hullH * 0.62);
    }

    ctx.restore();
    ctx.restore();

    // Animated Waterline Waves in front of hull
    ctx.save();
    ctx.fillStyle = 'rgba(20, 68, 94, 0.72)';
    ctx.beginPath();
    ctx.moveTo(0, waterY + 6);
    for (let x = 0; x <= cssW; x += 18) {
      const wy = waterY + 6 + Math.sin(x * 0.04 + time * 2.4) * 3.5;
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(cssW, cssH);
    ctx.lineTo(0, cssH);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(170, 232, 248, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x <= cssW; x += 18) {
      const wy = waterY + 6 + Math.sin(x * 0.04 + time * 2.4) * 3.5;
      if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
    }
    ctx.stroke();
    ctx.restore();

    // Highlight callout banner at bottom
    if (hiPart) {
      const labels = {
        armor: '🛡️ 正在预览：船体装甲加固（提升最大耐久与载员）',
        sail: '⛵ 正在预览：风帆索具升级（提升舰船航速）',
        cannon: '🔥 正在预览：火炮甲板扩建（提升侧舷齐射威力）',
        cargo: '📦 正在预览：底层货舱扩容（提升最大载货量）'
      };
      ctx.fillStyle = 'rgba(25, 16, 8, 0.85)';
      ctx.fillRect(0, cssH - 24, cssW, 24);
      ctx.fillStyle = '#ffd97d';
      ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(labels[hiPart] || '', cssW / 2, cssH - 8);
    }
  }

  return { mount, setHighlight, updateShip };
})();
