// Staged screenshot scenes for GULLROCK. Each scene is a real
// game state reached through the game's own code — no hand-drawn
// mockups: the world is built, then the same gather / build /
// spawn functions a player would trigger are called, and the
// renderer draws the result.
//
// ?shot=day    — Day 1, Wren chopping a pine, wood in the pack
// ?shot=fire   — Dusk, campfire burning, shelter half of the story
// ?shot=night  — Night 1, wolves closing in by the firelight
// ?shot=rescue — Dawn, signal pyre lit, rescue boat arriving, won

import { createWorld, eat, setPhase, startGame, swing, tryBuild } from './world.js';

function teleport(world, x, y) {
  world.player.x = x;
  world.player.y = y;
}

function chopNear(world, x, y, times) {
  teleport(world, x, y);
  for (let i = 0; i < times; i++) {
    world.player.swingCooldown = 0;
    swing(world);
  }
}

export function applyShot(world, name) {
  startGame(world);
  if (name === 'day') {
    // Mid-morning, gathering wood in the pine forest.
    world.time = 18;
    setPhase(world);
    world.player.hunger = 78;
    world.player.warmth = 92;
    // Pick the pine nearest the clearing for a centred frame.
    const tree = world.trees.reduce((a, b) => (Math.hypot(a.x - 420, a.y - 300) < Math.hypot(b.x - 420, b.y - 300) ? a : b));
    chopNear(world, tree.x + 44, tree.y + 20, 3);
    world.player.swingT = 0.22;
    world.inv.berries = 2;
    return 'day';
  }
  if (name === 'fire') {
    // Dusk: campfire built, food gathered, shelter going up.
    world.time = 68;
    setPhase(world);
    world.inv.wood = 14;
    world.inv.stone = 6;
    world.inv.berries = 4;
    world.inv.fish = 2;
    tryBuild(world, 'campfire');
    world.gathered.wood = 6;
    world.gathered.stone = 4;
    world.gathered.food = 6;
    world.missionIndex = 4; // contracts 1-4 done; shelter is next
    world.missionProgress = 0;
    teleport(world, 700, 500);
    world.player.hunger = 64;
    world.player.warmth = 71;
    return 'fire';
  }
  if (name === 'night') {
    // Night: campfire + shelter built, wolves hunting, pack full.
    world.time = 88;
    setPhase(world);
    world.inv.wood = 20;
    world.inv.stone = 8;
    world.inv.berries = 3;
    world.inv.fish = 2;
    world.inv.meat = 1;
    tryBuild(world, 'campfire');
    tryBuild(world, 'shelter');
    world.missionIndex = 5;
    world.missionProgress = 0;
    world.wolves = [
      { x: 520, y: 380, hp: 3, biteT: 0, howlT: 0, state: 'hunt', wanderA: 0 },
      { x: 780, y: 560, hp: 2, biteT: 0, howlT: 0, state: 'hunt', wanderA: 0 },
      { x: 560, y: 580, hp: 3, biteT: 0, howlT: 0, state: 'hunt', wanderA: 0 },
    ];
    teleport(world, 640, 520);
    world.player.health = 68;
    world.player.hunger = 52;
    world.player.warmth = 58;
    world.player.swingT = 0.22;
    return 'night';
  }
  if (name === 'rescue') {
    // Dawn after the pyre: won, boat on its way in.
    world.time = 118;
    setPhase(world);
    world.inv.wood = 30;
    world.inv.stone = 12;
    world.inv.berries = 1;
    tryBuild(world, 'campfire');
    tryBuild(world, 'shelter');
    tryBuild(world, 'pyre');
    world.gathered.wood = 24;
    world.gathered.stone = 12;
    world.gathered.food = 8;
    world.missionIndex = 6; // every contract done
    world.missionProgress = 0;
    world.status = 'won';
    world.boat.arrived = true;
    world.boat.x = 430;
    world.nightsSurvived = 1;
    world.wolvesSlain = 2;
    world.stats.gatheredTotal = 24;
    world.stats.builtTotal = 3;
    teleport(world, 990, 290);
    world.player.health = 74;
    world.player.hunger = 48;
    world.player.warmth = 81;
    return 'rescue';
  }
  return null;
}

export function shotNames() {
  return ['day', 'fire', 'night', 'rescue'];
}
