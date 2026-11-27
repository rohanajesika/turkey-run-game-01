// farmer.js — Farmer Bramble, the man with the carving knife and a plan.
// His brain is a small state machine: PATROL until he sees the turkey,
// CHASE while he can see it, SEARCH the last place he saw it when it hides,
// and LUNGE when he gets close. He climbs fences slowly, which is the
// turkey's best friend. He gets faster in every zone.

import { GROUND_Y, zoneAt } from "./world.js";

export const FARMER_W = 62;
export const FARMER_H = 104;

export class Farmer {
  constructor(sound) {
    this.sound = sound;
    this.reset();
  }

  reset() {
    this.x = -140;
    this.y = GROUND_Y - FARMER_H;
    this.vx = 0;
    this.state = "patrol";       // patrol | chase | search | lunge
    this.facing = 1;
    this.lastSeenX = 0;
    this.memory = 0;             // seconds since he last saw the turkey
    this.lungeTime = 0;
    this.lungeCooldown = 0;
    this.climbTime = 0;          // seconds spent climbing a fence
    this.runPhase = 0;
    this.spotted = false;        // for the "!" moment and the grunt
  }

  get cx() { return this.x + FARMER_W / 2; }

  // Can he see the turkey right now? Range shrinks when it ducks and hides.
  canSee(turkey) {
    const dist = Math.abs(turkey.cx - this.cx);
    if (turkey.hidden) return dist < 90;
    const range = turkey.ducking ? 260 : 430;
    return dist < range;
  }

  speedFor(zone) {
    // A touch slower than the turkey's best run, but relentless — and he
    // cuts the corner on every fence the turkey hops.
    return 268 + zone * 34;
  }

  update(dt, turkey, world, time) {
    const zone = zoneAt(turkey.x);
    const sees = this.canSee(turkey);
    if (sees) {
      this.lastSeenX = turkey.cx;
      this.memory = 0;
      if (!this.spotted && this.state !== "chase") this.sound.grunt();
      this.spotted = true;
      if (this.state !== "lunge") this.state = "chase";
    } else {
      this.spotted = false;
      this.memory += dt;
      if (this.state === "chase" && this.memory > 0.4) this.state = "search";
    }

    // Pick a target and a pace.
    let targetX = this.x;
    let pace = this.speedFor(zone) * 0.55;
    if (this.state === "chase") { targetX = turkey.cx; pace = this.speedFor(zone); }
    if (this.state === "search") {
      targetX = this.lastSeenX;
      pace = this.speedFor(zone) * 0.8;
      if (Math.abs(this.cx - targetX) < 24 && this.memory > 2.2) this.state = "patrol";
    }
    if (this.state === "patrol") {
      // Drift toward the turkey's half of the farm, never quite idle.
      targetX = turkey.cx - 700;
      pace = this.speedFor(zone) * 0.5;
    }

    // Lunge: close and chasing, he throws himself at the bird.
    this.lungeCooldown = Math.max(0, this.lungeCooldown - dt);
    const dist = turkey.cx - this.cx;
    if (this.state === "chase" && Math.abs(dist) < 150 && this.lungeCooldown <= 0) {
      this.state = "lunge";
      this.lungeTime = 0.34;
      this.lungeCooldown = 1.5;
    }
    if (this.state === "lunge") {
      this.lungeTime -= dt;
      this.vx = Math.sign(dist || 1) * 560;
      if (this.lungeTime <= 0) this.state = "chase";
    } else {
      const want = Math.max(-pace, Math.min(pace, (targetX - this.cx) * 4));
      const accel = 1400 * dt;
      this.vx += Math.max(-accel, Math.min(accel, want - this.vx));
    }
    if (Math.abs(this.vx) > 5) this.facing = Math.sign(this.vx);

    // Fences slow him down: he climbs, the turkey hops.
    let climbing = false;
    for (const fence of world.fences) {
      if (Math.abs(this.cx - fence.x) < 30 && Math.sign(this.vx) === Math.sign(fence.x - this.cx + 0.001)) {
        climbing = true;
      }
    }
    if (climbing && Math.abs(this.vx) > 10) {
      this.climbTime += dt;
      this.vx *= 0.35;
    } else {
      this.climbTime = 0;
    }

    this.x += this.vx * dt;
    this.x = Math.max(-160, this.x);
    this.y = GROUND_Y - FARMER_H + (climbing && this.climbTime > 0.1 ? -14 : 0);
    if (Math.abs(this.vx) > 20) this.runPhase += dt * Math.abs(this.vx) * 0.05;
    this.time = time;
  }

  // Grab check: close enough, and the turkey is neither dashing nor spared.
  grabs(turkey) {
    if (turkey.dashTime > 0 || turkey.invincible > 0) return false;
    const overlapX = Math.abs(turkey.cx - this.cx) < 52;
    const overlapY = Math.abs(turkey.cy - (this.y + FARMER_H / 2)) < 78;
    return overlapX && overlapY;
  }
}
