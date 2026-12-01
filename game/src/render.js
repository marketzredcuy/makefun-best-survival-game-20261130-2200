// All canvas drawing for GULLROCK. The island is drawn top-down:
// sea, sand ring, grass, forest, the lighthouse rock, the wreck,
// the camp clearing, fires, shelter, wolves, Wren, and the HUD
// (health / hunger / warmth, day dial, contract list, inventory).

import { FIELD, MISSIONS, PALETTE } from './config.js';
import { daylight, isNight, mission } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function bar(ctx, x, y, w, h, frac, color, label, value) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  rr(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.fillStyle = color;
  rr(ctx, x + 2, y + 2, Math.max(0, (w - 4) * Math.min(1, Math.max(0, frac))), h - 4, 4);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${label} ${value}`, x + 8, y + h / 2 + 0.5);
}

function drawIsland(ctx, world, t) {
  // Sea.
  const sea = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sea.addColorStop(0, PALETTE.seaDeep);
  sea.addColorStop(1, PALETTE.sea);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Waves.
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const wy = 40 + i * 100 + Math.sin(t * 0.7 + i * 1.7) * 6;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 32) {
      const y = wy + Math.sin(x * 0.02 + t + i) * 5;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Sand ring + grass island.
  ctx.fillStyle = PALETTE.sand;
  ctx.beginPath();
  ctx.ellipse(640, 385, 520, 290, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.grass;
  ctx.beginPath();
  ctx.ellipse(640, 385, 478, 252, 0, 0, Math.PI * 2);
  ctx.fill();
  // Grass tufts.
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 60; i++) {
    const gx = 200 + ((i * 173) % 880);
    const gy = 170 + ((i * 97) % 420);
    ctx.fillRect(gx, gy, 5, 3);
    ctx.fillRect(gx + 3, gy - 3, 3, 5);
  }
  // Lighthouse rock, north-east.
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.ellipse(1050, 190, 92, 62, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.ellipse(1050, 182, 74, 48, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // The lighthouse itself.
  ctx.fillStyle = '#f4efe2';
  ctx.fillRect(1034, 108, 32, 62);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(1034, 124, 32, 10);
  ctx.fillRect(1034, 146, 32, 10);
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(1030, 92, 40, 18);
  const lit = world.built.pyre || isNight(world);
  ctx.fillStyle = lit ? '#ffe98a' : '#8a93a3';
  ctx.beginPath();
  ctx.arc(1050, 101, 8, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.1 * Math.sin(t * 3);
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath();
    ctx.moveTo(1050, 101);
    ctx.lineTo(1250, 60);
    ctx.lineTo(1250, 150);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Wrecked rowboat, south-west beach.
  ctx.save();
  ctx.translate(268, 588);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3618';
  ctx.fillRect(-30, -3, 60, 6);
  ctx.restore();
  // Camp clearing marker.
  ctx.strokeStyle = 'rgba(255,210,62,0.5)';
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.ellipse(640, 470, 78, 52, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAMP CLEARING — press B to build', 640, 542);
}

function drawResource(ctx, world) {
  for (const tree of world.trees) {
    if (tree.hp <= 0) continue;
    const sway = Math.sin(world.time * 0.8 + tree.sway) * 3;
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(tree.x - 3, tree.y - 6, 6, 22);
    ctx.fillStyle = PALETTE.pine;
    ctx.beginPath();
    ctx.moveTo(tree.x + sway, tree.y - 46);
    ctx.lineTo(tree.x - 18 + sway, tree.y + 2);
    ctx.lineTo(tree.x + 18 + sway, tree.y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.pineDark;
    ctx.beginPath();
    ctx.moveTo(tree.x + sway, tree.y - 34);
    ctx.lineTo(tree.x - 13 + sway, tree.y + 2);
    ctx.lineTo(tree.x + 13 + sway, tree.y + 2);
    ctx.closePath();
    ctx.fill();
    if (tree.hp < tree.maxHp) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${tree.hp}/${tree.maxHp}`, tree.x, tree.y - 52);
    }
  }
  for (const rock of world.rocks) {
    if (rock.hp <= 0) continue;
    ctx.fillStyle = PALETTE.rockDark;
    ctx.beginPath();
    ctx.arc(rock.x, rock.y, rock.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.rock;
    ctx.beginPath();
    ctx.arc(rock.x - 4, rock.y - 5, rock.r - 7, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const bush of world.bushes) {
    ctx.fillStyle = '#2e5d23';
    ctx.beginPath();
    ctx.arc(bush.x, bush.y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bush.x - 12, bush.y + 6, 13, 0, Math.PI * 2);
    ctx.arc(bush.x + 12, bush.y + 6, 13, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < bush.berries; i++) {
      ctx.fillStyle = PALETTE.berry;
      ctx.beginPath();
      ctx.arc(bush.x - 10 + i * 10, bush.y - 6 + (i % 2) * 8, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (const log of world.logs) {
    if (log.hp <= 0) continue;
    ctx.save();
    ctx.translate(log.x, log.y);
    ctx.rotate(0.6);
    ctx.fillStyle = '#8a6a3a';
    rr(ctx, -26, -7, 52, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(26, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const spot of world.fishSpots) {
    ctx.strokeStyle = 'rgba(126,200,232,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(spot.x, spot.y, 26, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#7ec8e8';
    ctx.beginPath();
    ctx.ellipse(spot.x - 6, spot.y, 8, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(spot.x + 2, spot.y);
    ctx.lineTo(spot.x + 12, spot.y - 5);
    ctx.lineTo(spot.x + 12, spot.y + 5);
    ctx.closePath();
    ctx.fill();
  }
}

function drawFire(ctx, fire, t) {
  const flick = Math.sin(fire.flame + t * 2) * 3;
  const big = fire.kind === 'pyre';
  const base = big ? 34 : 22;
  ctx.save();
  ctx.globalAlpha = 0.30;
  ctx.fillStyle = '#ff9a2e';
  ctx.beginPath();
  ctx.arc(fire.x, fire.y, base + 34 + flick, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Stone ring.
  ctx.fillStyle = PALETTE.rockDark;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(fire.x + Math.cos(a) * (base + 2), fire.y + Math.sin(a) * (base + 2) * 0.6, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Flames.
  ctx.fillStyle = PALETTE.fire;
  ctx.beginPath();
  ctx.moveTo(fire.x - base * 0.7, fire.y + 6);
  ctx.quadraticCurveTo(fire.x - base * 0.5, fire.y - base - flick, fire.x, fire.y - base * 1.5 - flick * 2);
  ctx.quadraticCurveTo(fire.x + base * 0.5, fire.y - base - flick, fire.x + base * 0.7, fire.y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.fireCore;
  ctx.beginPath();
  ctx.moveTo(fire.x - base * 0.35, fire.y + 4);
  ctx.quadraticCurveTo(fire.x, fire.y - base * 0.8, fire.x + base * 0.35, fire.y + 4);
  ctx.closePath();
  ctx.fill();
  // Logs under the fire.
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fire.x - 14, fire.y + 8);
  ctx.lineTo(fire.x + 14, fire.y + 2);
  ctx.moveTo(fire.x - 14, fire.y + 2);
  ctx.lineTo(fire.x + 14, fire.y + 8);
  ctx.stroke();
  if (big) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SIGNAL PYRE — LIT', fire.x, fire.y - 62);
  }
}

function drawPlayer(ctx, world, t) {
  const p = world.player;
  const bob = p.moving ? Math.sin(p.steps) * 2 : 0;
  ctx.save();
  ctx.translate(p.x, p.y + bob * 0.4);
  if (p.hurtT > 0 && Math.floor(t * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Yellow oilskin coat.
  ctx.fillStyle = PALETTE.playerCoat;
  rr(ctx, -11, -12, 22, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#d9a91f';
  ctx.fillRect(-11, 2, 22, 3);
  // Head + hat.
  ctx.fillStyle = PALETTE.playerSkin;
  ctx.beginPath();
  ctx.arc(0, -20, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.arc(0, -23, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-12, -24, 24, 3);
  // Lantern in hand.
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(10 * p.face, -6, 6, 9);
  ctx.fillStyle = '#ffe98a';
  ctx.fillRect(11 * p.face, -4, 4, 5);
  // Hatchet swing arc.
  if (p.swingT > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 46, p.face > 0 ? -1.1 : Math.PI - 1.1, p.face > 0 ? 1.1 : Math.PI + 1.1);
    ctx.stroke();
  }
  ctx.restore();
  // Name tag.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WREN — keeper of Gullrock', p.x, p.y - 38);
}

function drawWolves(ctx, world, t) {
  for (const w of world.wolves) {
    ctx.save();
    ctx.translate(w.x, w.y);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.wolf;
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(18, -4, 8, 0, Math.PI * 2);
    ctx.fill();
    // Ears.
    ctx.beginPath();
    ctx.moveTo(14, -10);
    ctx.lineTo(17, -18);
    ctx.lineTo(21, -9);
    ctx.closePath();
    ctx.fill();
    // Tail.
    ctx.strokeStyle = PALETTE.wolf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.quadraticCurveTo(-30, -8 + Math.sin(t * 6 + w.x) * 4, -32, 2);
    ctx.stroke();
    // Eyes.
    ctx.fillStyle = PALETTE.wolfEye;
    ctx.beginPath();
    ctx.arc(20, -6, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // HP pips.
    for (let i = 0; i < w.hp; i++) {
      ctx.fillStyle = '#ff5a3c';
      ctx.fillRect(12 + i * 7, -24, 5, 4);
    }
    ctx.restore();
    ctx.fillStyle = '#ffb0a0';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GREYFANG WOLF', w.x, w.y - 30);
  }
}

function drawBoat(ctx, world) {
  const b = world.boat;
  if (!b.arrived && b.x < 0) return;
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.fillStyle = '#f4efe2';
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(70, 0);
  ctx.lineTo(48, 22);
  ctx.lineTo(-48, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-70, 0, 140, 5);
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(-3, -46, 5, 48);
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(2, -46);
  ctx.lineTo(42, -28);
  ctx.lineTo(2, -10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RESCUE BOAT — they saw the light!', b.x, b.y - 58);
}

function drawHud(ctx, world) {
  const p = world.player;
  // Top-left vitals panel.
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 14, 12, 300, 108, 10);
  ctx.fill();
  bar(ctx, 26, 24, 276, 20, p.health / 100, '#e5534b', '♥ HEALTH', Math.round(p.health));
  bar(ctx, 26, 50, 276, 20, p.hunger / 100, '#ff9a2e', '🍖 HUNGER', Math.round(p.hunger));
  bar(ctx, 26, 76, 276, 20, p.warmth / 100, '#4fc3f7', '🔥 WARMTH', Math.round(p.warmth));
  // Day dial, top centre.
  const light = daylight(world);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 500, 12, 280, 58, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const phaseName = world.phase === 'day' ? 'DAY' : world.phase === 'dusk' ? 'DUSK' : world.phase === 'night' ? 'NIGHT' : 'DAWN';
  ctx.fillText(`DAY ${world.day} — ${phaseName}`, 640, 34);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  const clock = world.phase === 'day' ? 'The sun is up — gather and build.' : world.phase === 'dusk' ? 'Night is coming — get to the fire.' : world.phase === 'night' ? 'Wolves hunt now. Stay by the fire!' : 'Dawn breaks — did you survive?';
  ctx.fillText(clock, 640, 56);
  // Sun / moon arc.
  ctx.fillStyle = light > 0.6 ? '#ffd23e' : '#e8e8f0';
  ctx.beginPath();
  ctx.arc(520, 40, 11, 0, Math.PI * 2);
  ctx.fill();
  // Contract list, top right.
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 966, 12, 300, 172, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText("THE KEEPER'S CONTRACT", 980, 32);
  MISSIONS.forEach((m, i) => {
    const y = 54 + i * 21;
    const done = i < world.missionIndex;
    const active = i === world.missionIndex;
    ctx.fillStyle = done ? '#7ec850' : active ? '#ffd23e' : '#8b93a3';
    ctx.font = (active ? 'bold ' : '') + '13px system-ui, sans-serif';
    const mark = done ? '✓' : active ? '►' : '·';
    const extra = active ? `  (${world.missionProgress}/${m.need})` : '';
    ctx.fillText(`${mark} ${i + 1}. ${m.title}${extra}`, 980, y);
  });
  // Inventory, bottom.
  const inv = world.inv;
  const slots = [
    ['🪵 WOOD', inv.wood], ['🪨 STONE', inv.stone], ['🫐 BERRIES', inv.berries],
    ['🐟 FISH', inv.fish], ['🥩 MEAT', inv.meat], ['🔦 TORCH', inv.torch],
  ];
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 14, 648, 640, 58, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PACK — click a slot or press 1-3 to eat', 26, 664);
  slots.forEach((s, i) => {
    const x = 26 + i * 104;
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    rr(ctx, x, 670, 96, 28, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`${s[0]} ×${s[1]}`, x + 6, 688);
  });
  // Controls hint, bottom right.
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 826, 648, 440, 58, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('WASD move · CLICK chop / gather / swing hatchet', 840, 668);
  ctx.fillText('B build · 1 berries · 2 fish · 3 meat · M sound · P pause', 840, 690);
  // Message line.
  if (world.messageT > 0 && world.message) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    const w = ctx.measureText(world.message).width + 28;
    rr(ctx, 640 - w / 2, 600, w, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.message, 640, 619);
  }
  // Build menu.
  if (world.buildMenu) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#1d2b22';
    rr(ctx, 440, 220, 400, 260, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    rr(ctx, 440, 220, 400, 260, 12);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('BUILD AT THE CLEARING', 640, 256);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Click a project, or press B to close', 640, 280);
    const items = [
      ['1 — Campfire', '6 wood · 4 stone — warmth, light, wolves fear it', world.built.campfire],
      ['2 — Shelter', '8 wood — a lean-to, warmth drains slower at night', world.built.shelter],
      ['3 — Signal pyre', '10 wood · 4 stone — on the lighthouse rock, calls the boat', world.built.pyre],
    ];
    items.forEach((it, i) => {
      const y = 306 + i * 52;
      ctx.fillStyle = it[2] ? 'rgba(126,200,80,0.25)' : 'rgba(255,210,62,0.15)';
      rr(ctx, 460, y, 360, 42, 8);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(it[0] + (it[2] ? '  ✓ BUILT' : ''), 474, y + 17);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText(it[1], 474, y + 33);
    });
  }
}

function drawTitle(ctx, world, t) {
  ctx.fillStyle = 'rgba(6, 12, 20, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GULLROCK', 640, 210);
  ctx.fillStyle = '#fff';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('Keep the Light Alive', 640, 252);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Wren, keeper of the Gullrock lighthouse, washed ashore with nothing but a hatchet.', 640, 292);
  ctx.fillText('Six contracts stand between her and the rescue boat. The Greyfang pack hunts at night.', 640, 316);
  ctx.fillStyle = '#1d2b22';
  rr(ctx, 390, 350, 500, 150, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, 390, 350, 500, 150, 12);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const lines = [
    '1 · Gather 6 driftwood, then 4 stone',
    '2 · Build a campfire, then gather food',
    '3 · Build a shelter before dark',
    '4 · Light the signal pyre — and live till dawn',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 420, 382 + i * 26));
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const pulse = 0.7 + 0.3 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('— CLICK OR PRESS ENTER TO BEGIN —', 640, 560);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('WASD move · click to chop, gather and swing · B build · 1/2/3 eat · M sound', 640, 592);
  ctx.fillText('Powered by the EMBERCYCLE engine — one clock, day and night, hunger, warmth and wolves.', 640, 616);
}

function drawEnd(ctx, world) {
  ctx.fillStyle = 'rgba(6, 12, 20, 0.78)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (world.status === 'won') {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LIGHT WAS SEEN', 640, 260);
    ctx.fillStyle = '#fff';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('At dawn the rescue boat turned for Gullrock.', 640, 306);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`Wren survived ${world.nightsSurvived} night${world.nightsSurvived === 1 ? '' : 's'}, slew ${world.wolvesSlain} wolves, gathered ${world.stats.gatheredTotal} things and built ${world.stats.builtTotal} things.`, 640, 344);
  } else {
    ctx.fillStyle = '#ff6a55';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LIGHT GOES OUT', 640, 260);
    ctx.fillStyle = '#fff';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('Wren falls on Gullrock — but the lighthouse still stands.', 640, 306);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Press R to try again. Eat before hunger hits zero; stay warm by the fire at night.', 640, 344);
  }
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('— PRESS R TO PLAY AGAIN —', 640, 420);
}

export function render(ctx, world, t) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawIsland(ctx, world, t);
  drawResource(ctx, world);
  for (const f of world.fires) drawFire(ctx, f, t);
  if (world.shelterPos) {
    const s = world.shelterPos;
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath();
    ctx.moveTo(s.x - 40, s.y + 18);
    ctx.lineTo(s.x, s.y - 34);
    ctx.lineTo(s.x + 40, s.y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.moveTo(s.x - 30, s.y + 12);
    ctx.lineTo(s.x, s.y - 24);
    ctx.lineTo(s.x + 30, s.y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SHELTER', s.x, s.y - 42);
  }
  drawWolves(ctx, world, t);
  drawBoat(ctx, world);
  drawPlayer(ctx, world, t);
  // Particles and floaters.
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.t / 0.6);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - 2, pt.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
  for (const fl of world.floaters) {
    ctx.globalAlpha = Math.min(1, fl.t);
    ctx.fillStyle = fl.color;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(fl.text, fl.x, fl.y);
  }
  ctx.globalAlpha = 1;
  // Day / night overlay.
  const light = daylight(world);
  if (light < 1) {
    ctx.fillStyle = isNight(world) ? 'rgba(8, 14, 42, 0.52)' : `rgba(64, 32, 8, ${(1 - light) * 0.35})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Firelight pools cut through the dark.
    if (isNight(world)) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const f of world.fires) {
        const g = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, 150);
        g.addColorStop(0, 'rgba(255,170,60,0.35)');
        g.addColorStop(1, 'rgba(255,170,60,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 150, 0, Math.PI * 2);
        ctx.fill();
      }
      const p = world.player;
      const lg = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, 110);
      lg.addColorStop(0, 'rgba(255,230,140,0.28)');
      lg.addColorStop(1, 'rgba(255,230,140,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 110, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  // Stars at night.
  if (isNight(world)) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 331) % FIELD.width;
      const sy = (i * 197) % 200;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.fillStyle = '#e8e8f0';
    ctx.beginPath();
    ctx.arc(1120, 70, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(8,14,42,0.5)';
    ctx.beginPath();
    ctx.arc(1110, 62, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  drawHud(ctx, world);
  if (world.status === 'title') drawTitle(ctx, world, t);
  if (world.status === 'won' || world.status === 'lost') drawEnd(ctx, world);
}
