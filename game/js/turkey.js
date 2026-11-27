// turkey.js — the player: a very motivated turkey.
// Runs, hops fences, ducks behind hay bales to hide, and does a short
// peck-dash that bursts past danger. Three hits and it is dinner.

import { GROUND_Y, WORLD_WIDTH } from "./world.js";

export const TURKEY_W = 74;
export const TURKEY_H = 62;

export class Turkey {
  constructor(sound) {
    this.sound = sound;
    this.reset();
  }

  reset() {
    this.x = 120;
    this.y = GROUND_Y - TURKEY_H;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = true;
    this.ducking = false;
    this.hidden = false;      // set by the game when ducking behind a bale
    this.lives = 3;
    this.invincible = 0;      // seconds of mercy after a hit
    this.dashTime = 0;        // seconds of dash left
    this.dashCooldown = 0;
    this.runPhase = 0;        // leg animation clock
    this.dead = false;
  }

  get cx() { return this.x + TURKEY_W / 2; }
  get cy() { return this.y + TURKEY_H / 2; }

  update(dt, input, world) {
    const accel = this.onGround ? 2600 : 1500;
    const maxRun = 340;
    if (input.left) { this.vx -= accel * dt; this.facing = -1; }
    if (input.right) { this.vx += accel * dt; this.facing = 1; }
    if (!input.left && !input.right) {
      const drag = this.onGround ? 2400 : 120;
      this.vx -= Math.sign(this.vx) * Math.min(Math.abs(this.vx), drag * dt);
    }

    // Ducking: only on the ground, and it roots the turkey to the spot.
    this.ducking = input.down && this.onGround;
    if (this.ducking) this.vx = 0;

    // Peck-dash: a burst in the facing direction, brief and precious.
    if (input.dash && this.dashCooldown <= 0 && !this.ducking) {
      this.dashTime = 0.22;
      this.dashCooldown = 1.1;
      this.sound.dashSound();
    }
    let cap = maxRun;
    if (this.dashTime > 0) {
      this.dashTime -= dt;
      this.vx = this.facing * 720;
      cap = 720;
    }
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.vx = Math.max(-cap, Math.min(cap, this.vx));

    // Jump.
    if (input.jumpPressed && this.onGround && !this.ducking) {
      this.vy = -880;
      this.onGround = false;
    }
    input.jumpPressed = false;

    // Gravity and ground.
    this.vy += 2400 * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    const floor = GROUND_Y - TURKEY_H + (this.ducking ? 18 : 0);
    if (this.y >= floor) {
      this.y = floor;
      this.vy = 0;
      this.onGround = true;
    }
    this.x = Math.max(10, Math.min(this.x, world ? WORLD_WIDTH - TURKEY_W - 10 : this.x));

    // Hidden = ducking with a hay bale between the turkey and the world.
    this.hidden = false;
    if (this.ducking && world) {
      for (const bale of world.hayBales) {
        if (this.cx > bale.x - 6 && this.cx < bale.x + bale.w + 6) { this.hidden = true; break; }
      }
    }

    if (Math.abs(this.vx) > 20 && this.onGround) this.runPhase += dt * Math.abs(this.vx) * 0.045;
    this.invincible = Math.max(0, this.invincible - dt);
  }

  // A hazard connects. Returns true when the turkey is still standing.
  takeHit(sound) {
    if (this.invincible > 0 || this.dashTime > 0) return true;
    this.lives -= 1;
    this.invincible = 1.6;
    this.vy = -420;
    this.onGround = false;
    sound.squawk();
    if (this.lives <= 0) this.dead = true;
    return !this.dead;
  }
}
