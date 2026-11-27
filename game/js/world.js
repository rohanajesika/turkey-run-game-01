// world.js — the farm the turkey escapes through.
// Three zones in a row, each 3600 px: the Farmyard (fences, hay, corn),
// the Barnyard (barn, barrels, the first swinging carving knives) and the
// Kitchen Yard (ovens with flame jets, more knives, the Freedom Gate).
// The layout is built from a seeded RNG so every run of the game — and
// every screenshot — shows the same fair course.

export const ZONE_WIDTH = 3600;
export const WORLD_WIDTH = ZONE_WIDTH * 3;
export const GATE_X = WORLD_WIDTH - 260;
export const GROUND_Y = 620;

export const ZONES = [
  { name: "The Farmyard", sky: ["#f7b733", "#fc4a1a"], ground: "#8a5a2b", dark: "#6e4520" },
  { name: "The Barnyard", sky: ["#e8873a", "#c94f1e"], ground: "#7c4a24", dark: "#5f3719" },
  { name: "The Kitchen Yard", sky: ["#93392e", "#5d2135"], ground: "#5e3a26", dark: "#472b1b" },
];

export function zoneAt(x) {
  return Math.min(2, Math.max(0, Math.floor(x / ZONE_WIDTH)));
}

// Small deterministic RNG (mulberry32) — same seed, same farm.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class World {
  constructor(seed = 20261127) {
    const rng = makeRng(seed);
    this.hayBales = [];   // {x, w} — duck behind one to break the farmer's gaze
    this.ovens = [];      // {x, phase} — flame jets on a timer
    this.knives = [];     // {x, pivotY, length, phase, speed} — swinging carving knives
    this.corns = [];      // {x, y, taken, kind} — pickups: corn 50, pumpkin 150
    this.fences = [];     // {x} — low fences the turkey hops, the farmer climbs slowly
    this.trees = [];      // scenery
    this.bushes = [];     // scenery

    for (let z = 0; z < 3; z++) {
      const base = z * ZONE_WIDTH;
      // Hay bales: two or three a zone, the turkey's hiding places.
      const bales = 2 + (z === 1 ? 1 : 0);
      for (let i = 0; i < bales; i++) {
        this.hayBales.push({ x: base + 620 + i * 1150 + rng() * 260, w: 120 });
      }
      // Fences to hop: more as the farm gets meaner.
      const fences = 2 + z;
      for (let i = 0; i < fences; i++) {
        this.fences.push({ x: base + 480 + i * 760 + rng() * 200 });
      }
      // Carving knives swing in the Barnyard and Kitchen Yard.
      if (z >= 1) {
        const knives = z === 1 ? 2 : 3;
        for (let i = 0; i < knives; i++) {
          this.knives.push({
            x: base + 900 + i * 1050 + rng() * 240,
            pivotY: 150,
            length: 300 + rng() * 60,
            phase: rng() * Math.PI * 2,
            speed: 1.6 + z * 0.35 + rng() * 0.3,
          });
        }
      }
      // Ovens squat in the Kitchen Yard (and one early warning in the Barnyard).
      if (z === 2 || (z === 1 && rng() > 0.3)) {
        const ovens = z === 2 ? 3 : 1;
        for (let i = 0; i < ovens; i++) {
          this.ovens.push({ x: base + 700 + i * 980 + rng() * 220, phase: rng() * 3.4 });
        }
      }
      // Corn scattered everywhere, pumpkins as the rich prizes.
      for (let i = 0; i < 9; i++) {
        const inAir = rng() > 0.62;
        this.corns.push({
          x: base + 300 + i * 380 + rng() * 160,
          y: inAir ? GROUND_Y - 150 - rng() * 60 : GROUND_Y - 46,
          taken: false,
          kind: rng() > 0.82 ? "pumpkin" : "corn",
        });
      }
      // Scenery.
      for (let i = 0; i < 5; i++) this.trees.push({ x: base + 200 + i * 700 + rng() * 200, s: 0.8 + rng() * 0.5 });
      for (let i = 0; i < 6; i++) this.bushes.push({ x: base + 120 + i * 590 + rng() * 180, s: 0.7 + rng() * 0.6 });
    }
    // Keep the start and the gate clear of hazards.
    this.knives = this.knives.filter((k) => k.x > 700 && k.x < GATE_X - 200);
    this.ovens = this.ovens.filter((o) => o.x > 700 && o.x < GATE_X - 260);
  }

  // An oven's flame cycle: 1.6 s idle, 0.7 s warning glow, 1.1 s jet.
  ovenState(oven, time) {
    const t = (time + oven.phase) % 3.4;
    if (t < 1.6) return { mode: "idle", heat: 0 };
    if (t < 2.3) return { mode: "glow", heat: (t - 1.6) / 0.7 };
    return { mode: "jet", heat: 1 };
  }

  // A knife's swing angle at a moment in time (pendulum around its pivot).
  knifeAngle(knife, time) {
    return Math.sin(time * knife.speed + knife.phase) * 0.85;
  }

  // The blade tip position, for collision and drawing.
  knifeTip(knife, time) {
    const a = this.knifeAngle(knife, time);
    return {
      x: knife.x + Math.sin(a) * knife.length,
      y: knife.pivotY + Math.cos(a) * knife.length,
    };
  }
}
