// GULLROCK world state and the EMBERCYCLE engine.
//
// EMBERCYCLE is the game's named core system: one clock drives the
// day/night cycle, and the cycle drives everything else — hunger
// drains faster at night, warmth drains at night unless the player
// stands by a fire, wolves only hunt at night, and the rescue boat
// only comes at dawn after the signal pyre is lit.
//
// The world is a top-down island: sea around a sand ring, grass
// inside, a pine forest in the north-west, berry bushes in the
// south-east, boulders scattered about, the lighthouse on its rock
// in the north-east, and a wrecked rowboat on the south-west beach
// where Wren washed ashore.

import { CYCLE, COSTS, DAY_LENGTH, FIELD, MISSIONS, PLAYER, VITALS, WOLF } from './config.js';
import { makeRng, range, rangeInt } from './random.js';

export function createWorld(seed = 7) {
  const rng = makeRng(seed);
  const world = {
    seed,
    time: 0, // seconds since dawn of day 1
    day: 1,
    phase: 'day', // 'day' | 'dusk' | 'night' | 'dawn'
    phaseT: 0, // 0..1 progress inside the current phase
    status: 'title', // 'title' | 'playing' | 'won' | 'lost'
    buildMenu: false,
    paused: false,
    message: '',
    messageT: 0,
    toast: '',
    toastT: 0,
    player: {
      x: 640, y: 470, vx: 0, vy: 0, face: 1, moving: false,
      health: VITALS.maxHealth, hunger: 82, warmth: 88,
      swingT: 0, swingCooldown: 0, hurtT: 0, steps: 0,
    },
    inv: { wood: 0, stone: 0, berries: 0, fish: 0, meat: 0, torch: 1 },
    gathered: { wood: 0, stone: 0, food: 0 },
    built: { campfire: false, shelter: false, pyre: false },
    missionIndex: 0,
    missionProgress: 0,
    trees: [],
    rocks: [],
    bushes: [],
    fishSpots: [],
    logs: [],
    wolves: [],
    fires: [], // {x, y, kind: 'campfire'|'pyre', lit: true, flame: 0}
    shelterPos: null,
    pyreLitAt: -1,
    boat: { x: -80, y: 610, arrived: false, t: 0 },
    wolvesSlain: 0,
    nightsSurvived: 0,
    particles: [],
    floaters: [], // {x, y, text, t, color}
    stats: { gatheredTotal: 0, builtTotal: 0, swings: 0 },
  };

  // Pine forest, north-west.
  for (let i = 0; i < 16; i++) {
    world.trees.push({
      x: range(rng, 170, 520), y: range(rng, 150, 330),
      hp: 3, maxHp: 3, kind: 'pine', sway: range(rng, 0, 6.28),
    });
  }
  // A few lone pines elsewhere.
  for (let i = 0; i < 5; i++) {
    world.trees.push({
      x: range(rng, 700, 1080), y: range(rng, 380, 560),
      hp: 3, maxHp: 3, kind: 'pine', sway: range(rng, 0, 6.28),
    });
  }
  // Boulders.
  for (let i = 0; i < 9; i++) {
    world.rocks.push({
      x: range(rng, 200, 1100), y: range(rng, 170, 580),
      hp: 3, maxHp: 3, r: rangeInt(rng, 16, 24),
    });
  }
  // Berry bushes, south-east.
  for (let i = 0; i < 7; i++) {
    world.bushes.push({
      x: range(rng, 760, 1120), y: range(rng, 400, 590),
      hp: 2, maxHp: 2, berries: rangeInt(rng, 2, 3),
    });
  }
  // Driftwood logs on the beach ring.
  for (let i = 0; i < 6; i++) {
    const a = range(rng, 0, 6.28);
    world.logs.push({
      x: 640 + Math.cos(a) * range(rng, 430, 500),
      y: 360 + Math.sin(a) * range(rng, 240, 275),
      hp: 2, maxHp: 2,
    });
  }
  // Fishing spots on the south shore.
  for (let i = 0; i < 4; i++) {
    world.fishSpots.push({ x: range(rng, 380, 950), y: range(rng, 600, 640), hp: 2, maxHp: 2 });
  }
  return world;
}

export function isNight(world) {
  return world.phase === 'night';
}

export function daylight(world) {
  // 1 = full noon light, 0 = deep night.
  if (world.phase === 'day') return 1;
  if (world.phase === 'dusk') return 1 - world.phaseT * 0.75;
  if (world.phase === 'night') return 0.25;
  return 0.25 + world.phaseT * 0.75; // dawn
}

export function setPhase(world) {
  const t = world.time % DAY_LENGTH;
  const d = CYCLE.daySeconds;
  if (t < d - 12) { world.phase = 'day'; world.phaseT = t / (d - 12); }
  else if (t < d) { world.phase = 'dusk'; world.phaseT = (t - (d - 12)) / 12; }
  else if (t < DAY_LENGTH - 10) { world.phase = 'night'; world.phaseT = (t - d) / (CYCLE.nightSeconds - 10); }
  else { world.phase = 'dawn'; world.phaseT = (t - (DAY_LENGTH - 10)) / 10; }
}

export function say(world, text, toast = false) {
  world.message = text;
  world.messageT = 4;
  if (toast) { world.toast = text; world.toastT = 3.2; }
}

export function mission(world) {
  return MISSIONS[world.missionIndex] || null;
}

function advanceMission(world) {
  const m = mission(world);
  if (!m) return;
  world.missionIndex += 1;
  world.missionProgress = 0;
  const next = mission(world);
  if (next) say(world, `Contract ${world.missionIndex + 1} of 6 — ${next.title}: ${next.detail}`, true);
}

export function missionProgressText(world) {
  const m = mission(world);
  if (!m) return '';
  return `${world.missionProgress}/${m.need}`;
}

function checkMissions(world) {
  const m = mission(world);
  if (!m) return;
  if (m.id === 'wood' && world.gathered.wood >= m.need) advanceMission(world);
  else if (m.id === 'stone' && world.gathered.stone >= m.need) advanceMission(world);
  else if (m.id === 'fire' && world.built.campfire) advanceMission(world);
  else if (m.id === 'food' && world.gathered.food >= m.need) advanceMission(world);
  else if (m.id === 'shelter' && world.built.shelter) advanceMission(world);
  else if (m.id === 'pyre' && world.built.pyre) advanceMission(world);
  else {
    if (m.id === 'wood') world.missionProgress = Math.min(world.gathered.wood, m.need);
    if (m.id === 'stone') world.missionProgress = Math.min(world.gathered.stone, m.need);
    if (m.id === 'food') world.missionProgress = Math.min(world.gathered.food, m.need);
    if (m.id === 'fire') world.missionProgress = world.built.campfire ? 1 : 0;
    if (m.id === 'shelter') world.missionProgress = world.built.shelter ? 1 : 0;
    if (m.id === 'pyre') world.missionProgress = world.built.pyre ? 1 : 0;
  }
}

function nearFire(world, x, y, radius = 170) {
  return world.fires.some((f) => f.lit && Math.hypot(f.x - x, f.y - y) < radius);
}

function spawnWolves(world) {
  const n = Math.min(WOLF.spawnPerNight + Math.floor(world.day / 2), 5);
  for (let i = 0; i < n; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    world.wolves.push({
      x: 640 + side * (430 + i * 40), y: 200 + i * 90,
      hp: WOLF.hp, biteT: 0, howlT: 0, state: 'hunt', wanderA: 0,
    });
  }
  say(world, 'Howls in the dark — the Greyfang pack is hunting.', true);
}

export function startGame(world) {
  world.status = 'playing';
  world.time = 0;
  world.day = 1;
  say(world, 'Contract 1 of 6 — Gather driftwood: chop pines and beach logs', true);
}

// --- gathering & building -------------------------------------------------

function nearestInRange(world, list, maxDist) {
  const p = world.player;
  let best = null;
  let bestD = maxDist;
  for (const it of list) {
    if (it.hp <= 0) continue;
    const d = Math.hypot(it.x - p.x, it.y - p.y);
    if (d < bestD) { bestD = d; best = it; }
  }
  return best;
}

function floater(world, x, y, text, color = '#ffd23e') {
  world.floaters.push({ x, y, text, t: 1.4, color });
}

function burst(world, x, y, color, n = 8) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28;
    world.particles.push({ x, y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 40, t: 0.6, color });
  }
}

export function swing(world) {
  const p = world.player;
  if (world.status !== 'playing' || p.swingCooldown > 0) return;
  p.swingCooldown = PLAYER.swingCooldown;
  p.swingT = 0.22;
  world.stats.swings += 1;

  // Wolves first — a hatchet swing is also the defence.
  const wolf = nearestInRange(world, world.wolves, PLAYER.swingRange + 14);
  if (wolf) {
    wolf.hp -= 1;
    wolf.x += (wolf.x - p.x) * 0.25;
    wolf.y += (wolf.y - p.y) * 0.25;
    burst(world, wolf.x, wolf.y, '#ff5a3c', 6);
    floater(world, wolf.x, wolf.y - 20, 'HIT!', '#ff8a70');
    if (wolf.hp <= 0) {
      world.wolves = world.wolves.filter((w) => w !== wolf);
      world.wolvesSlain += 1;
      world.inv.meat += 1;
      floater(world, wolf.x, wolf.y - 30, '+1 wolf meat', '#ffb08a');
      say(world, 'Greyfang down — it drops wolf meat. Cook it by the fire in your pack (eat it raw if you must).');
    }
    return;
  }
  const tree = nearestInRange(world, world.trees, PLAYER.gatherRange);
  if (tree) {
    tree.hp -= 1;
    burst(world, tree.x, tree.y + 10, '#7ec850', 6);
    if (tree.hp <= 0) {
      world.inv.wood += 2;
      world.gathered.wood += 2;
      world.stats.gatheredTotal += 2;
      floater(world, tree.x, tree.y - 30, '+2 wood', '#ffd23e');
    } else {
      floater(world, tree.x, tree.y - 30, 'chop…', '#d9e8c8');
    }
    checkMissions(world);
    return;
  }
  const log = nearestInRange(world, world.logs, PLAYER.gatherRange);
  if (log) {
    log.hp -= 1;
    burst(world, log.x, log.y, '#c9a86a', 6);
    if (log.hp <= 0) {
      world.inv.wood += 2;
      world.gathered.wood += 2;
      world.stats.gatheredTotal += 2;
      floater(world, log.x, log.y - 20, '+2 driftwood', '#ffd23e');
    }
    checkMissions(world);
    return;
  }
  const rock = nearestInRange(world, world.rocks, PLAYER.gatherRange);
  if (rock) {
    rock.hp -= 1;
    burst(world, rock.x, rock.y, '#c8ccd2', 6);
    if (rock.hp <= 0) {
      world.inv.stone += 2;
      world.gathered.stone += 2;
      world.stats.gatheredTotal += 2;
      floater(world, rock.x, rock.y - 24, '+2 stone', '#c8ccd2');
    }
    checkMissions(world);
    return;
  }
  const bush = nearestInRange(world, world.bushes, PLAYER.gatherRange);
  if (bush && bush.berries > 0) {
    bush.berries -= 1;
    bush.hp -= 1;
    world.inv.berries += 2;
    world.gathered.food += 2;
    world.stats.gatheredTotal += 2;
    floater(world, bush.x, bush.y - 24, '+2 berries', '#ff7a6e');
    burst(world, bush.x, bush.y, '#c0392b', 5);
    checkMissions(world);
    return;
  }
  const spot = nearestInRange(world, world.fishSpots, PLAYER.gatherRange);
  if (spot) {
    spot.hp -= 1;
    burst(world, spot.x, spot.y, '#7ec8e8', 6);
    if (spot.hp <= 0) {
      world.inv.fish += 1;
      world.gathered.food += 1;
      world.stats.gatheredTotal += 1;
      floater(world, spot.x, spot.y - 20, '+1 fish', '#7ec8e8');
      spot.hp = 2; // the shore keeps giving, slowly
    }
    checkMissions(world);
  }
}

export function tryBuild(world, kind) {
  const p = world.player;
  if (world.status !== 'playing') return false;
  const cost = COSTS[kind];
  if (!cost) return false;
  if (world.inv.wood < cost.wood || world.inv.stone < cost.stone) {
    say(world, `Not enough — ${kind} needs ${cost.wood} wood${cost.stone ? ` and ${cost.stone} stone` : ''}.`, true);
    return false;
  }
  if (kind === 'campfire' && world.built.campfire) { say(world, 'The campfire is already burning.'); return false; }
  if (kind === 'shelter' && world.built.shelter) { say(world, 'The shelter already stands.'); return false; }
  if (kind === 'pyre' && world.built.pyre) { say(world, 'The pyre is already lit.'); return false; }
  world.inv.wood -= cost.wood;
  world.inv.stone -= cost.stone;
  world.stats.builtTotal += 1;
  if (kind === 'campfire') {
    world.built.campfire = true;
    world.fires.push({ x: 640, y: 470, kind: 'campfire', lit: true, flame: 0 });
    burst(world, 640, 470, '#ff9a2e', 16);
    say(world, 'The campfire catches — warmth and light, and the wolves keep their distance.', true);
  } else if (kind === 'shelter') {
    world.built.shelter = true;
    world.shelterPos = { x: 690, y: 430 };
    burst(world, 690, 430, '#c9a86a', 14);
    say(world, 'Shelter raised — a lean-to of pine and canvas. Sleep is safer here.', true);
  } else if (kind === 'pyre') {
    world.built.pyre = true;
    world.pyreLitAt = world.time;
    world.fires.push({ x: 1050, y: 190, kind: 'pyre', lit: true, flame: 0 });
    burst(world, 1050, 190, '#ffd23e', 20);
    say(world, 'The signal pyre roars on the lighthouse rock — now live till dawn!', true);
  }
  checkMissions(world);
  return true;
}

export function eat(world, kind) {
  const p = world.player;
  if (world.status !== 'playing') return;
  if (kind === 'berries' && world.inv.berries > 0) {
    world.inv.berries -= 1;
    p.hunger = Math.min(VITALS.maxHunger, p.hunger + VITALS.berryHunger);
    p.health = Math.min(VITALS.maxHealth, p.health + VITALS.berryHealth);
    floater(world, p.x, p.y - 30, '+berries', '#ff7a6e');
  } else if (kind === 'fish' && world.inv.fish > 0) {
    world.inv.fish -= 1;
    p.hunger = Math.min(VITALS.maxHunger, p.hunger + VITALS.fishHunger);
    p.health = Math.min(VITALS.maxHealth, p.health + VITALS.fishHealth);
    floater(world, p.x, p.y - 30, '+fish', '#7ec8e8');
  } else if (kind === 'meat' && world.inv.meat > 0) {
    world.inv.meat -= 1;
    p.hunger = Math.min(VITALS.maxHunger, p.hunger + VITALS.meatHunger);
    p.health = Math.min(VITALS.maxHealth, p.health + VITALS.meatHealth);
    floater(world, p.x, p.y - 30, '+wolf meat', '#ffb08a');
  } else {
    say(world, `No ${kind} in your pack.`);
  }
}

// --- main update ----------------------------------------------------------

export function update(world, dt, input) {
  // Ambient animation always runs (title screen included).
  world.time += world.status === 'playing' ? dt : dt * 0.2;
  const prevPhase = world.phase;
  const prevDay = world.day;
  setPhase(world);
  world.day = 1 + Math.floor(world.time / DAY_LENGTH);
  if (world.status === 'playing') {
    if (prevPhase !== 'night' && world.phase === 'night') spawnWolves(world);
    if (prevPhase === 'night' && world.phase === 'dawn') {
      world.nightsSurvived += 1;
      world.wolves = [];
      say(world, `Dawn of day ${world.day} — you survived the night.`, true);
      if (world.built.pyre) {
        world.status = 'won';
        world.boat.arrived = true;
        say(world, 'The rescue boat saw the light — Wren is going home!');
      }
    }
    if (prevDay !== world.day && world.day > prevDay) {
      // New day: a few resources grow back so the island stays playable.
      for (const b of world.bushes) { if (b.berries < 3) b.berries += 1; if (b.hp < b.maxHp) b.hp = b.maxHp; }
      for (const t of world.trees) { if (t.hp <= 0 && Math.random() < 0.5) t.hp = t.maxHp; }
    }
  }
  if (world.messageT > 0) world.messageT -= dt;
  if (world.toastT > 0) world.toastT -= dt;
  for (const f of world.fires) f.flame += dt * 9;
  for (const pt of world.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 160 * dt; pt.t -= dt; }
  world.particles = world.particles.filter((pt) => pt.t > 0);
  for (const fl of world.floaters) { fl.y -= 26 * dt; fl.t -= dt; }
  world.floaters = world.floaters.filter((fl) => fl.t > 0);
  if (world.boat.arrived) world.boat.x = Math.min(300, world.boat.x + 40 * dt);

  if (world.status !== 'playing') return;
  const p = world.player;
  if (p.swingCooldown > 0) p.swingCooldown -= dt;
  if (p.swingT > 0) p.swingT -= dt;
  if (p.hurtT > 0) p.hurtT -= dt;

  // Movement — WASD / arrows, clamped to the island.
  let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const len = Math.hypot(mx, my);
  if (len > 0) { mx /= len; my /= len; p.moving = true; p.steps += dt * 9; if (mx !== 0) p.face = mx > 0 ? 1 : -1; }
  else p.moving = false;
  p.x = Math.max(150, Math.min(1130, p.x + mx * PLAYER.speed * dt));
  p.y = Math.max(130, Math.min(640, p.y + my * PLAYER.speed * dt));

  // EMBERCYCLE vitals.
  const night = isNight(world);
  p.hunger = Math.max(0, p.hunger - (night ? VITALS.hungerDrainNight : VITALS.hungerDrainPerSec) * dt);
  const byFire = nearFire(world, p.x, p.y);
  const inShelter = world.shelterPos && Math.hypot(p.x - world.shelterPos.x, p.y - world.shelterPos.y) < 70;
  if (byFire) p.warmth = Math.min(VITALS.maxWarmth, p.warmth + VITALS.warmthNearFirePerSec * dt);
  else if (night) p.warmth = Math.max(0, p.warmth - VITALS.warmthDrainNightPerSec * (inShelter ? 0.45 : 1) * dt);
  else p.warmth = Math.max(0, p.warmth - VITALS.warmthDrainDayPerSec * dt);
  if (byFire) p.health = Math.min(VITALS.maxHealth, p.health + VITALS.healthRegenNearFirePerSec * dt);
  if (p.hunger <= 0) p.health -= VITALS.healthDrainStarvingPerSec * dt;
  if (p.warmth <= 0) p.health -= VITALS.healthDrainFreezingPerSec * dt;
  if (p.health <= 0) {
    p.health = 0;
    world.status = 'lost';
    say(world, 'Wren collapses on Gullrock — the light goes out.');
    return;
  }

  // Wolves hunt at night, fear fire, and bite when close.
  for (const w of world.wolves) {
    if (w.biteT > 0) w.biteT -= dt;
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    const fireNearWolf = nearFire(world, w.x, w.y, WOLF.fearFireRadius);
    if (fireNearWolf && d > 90) {
      // Back away from the flames.
      const a = Math.atan2(w.y - 640, w.x - 640);
      w.x += Math.cos(a) * WOLF.speed * 0.7 * dt;
      w.y += Math.sin(a) * WOLF.speed * 0.7 * dt;
      continue;
    }
    if (d > 26) {
      const sp = night ? WOLF.nightSpeed : WOLF.speed;
      w.x += ((p.x - w.x) / d) * sp * dt;
      w.y += ((p.y - w.y) / d) * sp * dt;
    } else if (w.biteT <= 0) {
      w.biteT = WOLF.biteCooldown;
      p.health = Math.max(0, p.health - WOLF.biteDamage);
      p.hurtT = 0.5;
      burst(world, p.x, p.y, '#ff5a3c', 8);
      floater(world, p.x, p.y - 30, `-${WOLF.biteDamage} HP — wolf bite!`, '#ff8a70');
      say(world, 'A Greyfang bites! Swing your hatchet (click) or get to the fire!');
      if (p.health <= 0) {
        world.status = 'lost';
        say(world, 'The pack takes Wren down on Gullrock.');
      }
    }
  }
}
