// main.js — Gobble Run's conductor: the state machine (title → playing →
// caught / escaped), the camera, collisions, scoring and the frame loop.
// Screenshot poses (?screen=title|chase|kitchen|escaped) freeze a composed
// scene of the real game so the maker's screenshots are honest renders.

import { Input } from "./input.js";
import { SoundBank } from "./audio.js";
import { World, GATE_X, GROUND_Y } from "./world.js";
import { Turkey } from "./turkey.js";
import { Farmer } from "./farmer.js";
import { hazardHit, collectPickups } from "./hazards.js";
import {
  VIEW_W, VIEW_H, drawBackdrop, drawFence, drawHayBale, drawCorn, drawOven,
  drawKnifeRig, drawGate, drawTurkey, drawFarmer,
} from "./render.js";
import { drawHud, drawTitle, drawEnd } from "./ui.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

class Game {
  constructor() {
    this.sound = new SoundBank();
    this.input = new Input(canvas);
    this.world = new World();
    this.turkey = new Turkey(this.sound);
    this.farmer = new Farmer(this.sound);
    this.state = "title"; // title | playing | caught | escaped
    this.score = 0;
    this.pickups = 0;
    this.time = 0;
    this.cameraX = 0;
    this.shake = 0;
    this.lastDistanceScore = 0;
  }

  startRun() {
    this.world = new World();
    this.turkey.reset();
    this.farmer.reset();
    this.score = 0;
    this.pickups = 0;
    this.lastDistanceScore = 0;
    this.state = "playing";
    this.sound.gobble();
  }

  update(dt) {
    this.time += dt;
    if (this.state === "title") {
      // The farm idles behind the title: turkey struts, farmer lurks.
      this.turkey.runPhase += dt * 3;
      if (this.input.confirmPressed) { this.sound.unlock(); this.startRun(); }
      this.input.endFrame();
      return;
    }
    if (this.state === "caught" || this.state === "escaped") {
      if (this.input.confirmPressed) { this.sound.unlock(); this.startRun(); }
      this.input.endFrame();
      return;
    }

    // Playing.
    this.sound.unlock();
    this.turkey.update(dt, this.input, this.world);
    this.farmer.update(dt, this.turkey, this.world, this.time);
    this.sound.updateMusic(dt, true);

    // Pickups and distance pay the score.
    const before = this.world.corns.filter((c) => c.taken).length;
    this.score += collectPickups(this.world, this.turkey, this.sound);
    const after = this.world.corns.filter((c) => c.taken).length;
    this.pickups += after - before;
    const distScore = Math.floor(this.turkey.x / 20);
    if (distScore > this.lastDistanceScore) {
      this.score += (distScore - this.lastDistanceScore) * 2;
      this.lastDistanceScore = distScore;
    }

    // Hazards cost a life; the farmer's hands end the run.
    const hit = hazardHit(this.world, this.turkey, this.time);
    if (hit) {
      this.shake = 0.35;
      if (!this.turkey.takeHit(this.sound)) return this.finish(false);
      // A hit knocks the turkey forward, out of the danger that got it.
      this.turkey.x += 90;
    }
    if (this.farmer.grabs(this.turkey)) return this.finish(false);
    if (this.turkey.x >= GATE_X) {
      this.score += 500 + this.turkey.lives * 100;
      return this.finish(true);
    }

    // Camera follows, a little ahead of the bird.
    const target = this.turkey.cx - VIEW_W * 0.38;
    this.cameraX += (target - this.cameraX) * Math.min(1, dt * 5);
    this.cameraX = Math.max(0, Math.min(this.cameraX, GATE_X + 320 - VIEW_W));
    this.shake = Math.max(0, this.shake - dt);
    this.input.endFrame();
  }

  finish(escaped) {
    this.state = escaped ? "escaped" : "caught";
    if (escaped) this.sound.escapedJingle(); else this.sound.caughtJingle();
  }

  render() {
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake * 22, (Math.random() - 0.5) * this.shake * 22);
    }
    const cam = Math.round(this.cameraX);
    drawBackdrop(ctx, this.world, cam, this.time);

    // World props in camera order.
    for (const fence of this.world.fences) {
      const x = fence.x - cam;
      if (x > -90 && x < VIEW_W + 90) drawFence(ctx, x, GROUND_Y);
    }
    for (const bale of this.world.hayBales) {
      const x = bale.x - cam;
      if (x > -180 && x < VIEW_W + 180) drawHayBale(ctx, x, bale.w, GROUND_Y);
    }
    for (const corn of this.world.corns) {
      if (corn.taken) continue;
      const x = corn.x - cam;
      if (x > -60 && x < VIEW_W + 60) drawCorn(ctx, { ...corn, x }, this.time);
    }
    for (const oven of this.world.ovens) {
      const x = oven.x - cam;
      if (x > -160 && x < VIEW_W + 160) {
        drawOven(ctx, { ...oven, x }, this.world.ovenState(oven, this.time), this.time);
      }
    }
    const gateScreenX = GATE_X - cam;
    if (gateScreenX > -220 && gateScreenX < VIEW_W + 60) drawGate(ctx, gateScreenX, this.time);
    for (const knife of this.world.knives) {
      const x = knife.x - cam;
      if (x > -200 && x < VIEW_W + 200) {
        drawKnifeRig(ctx, this.world, { ...knife, x }, this.time);
      }
    }

    drawFarmer(ctx, { ...this.farmer, x: this.farmer.x - cam }, this.time);
    drawTurkey(ctx, { ...this.turkey, x: this.turkey.x - cam }, this.time);
    ctx.restore();

    if (this.state === "playing") drawHud(ctx, this);
    if (this.state === "title") drawTitle(ctx, this.time);
    if (this.state === "caught" || this.state === "escaped") {
      drawHud(ctx, this);
      drawEnd(ctx, this);
    }
  }
}

const game = new Game();

// --- Screenshot poses -------------------------------------------------------
// ?screen=title|chase|kitchen|escaped poses the real game in a composed
// scene and holds it still, so screenshots are true renders of this code.
const pose = new URLSearchParams(location.search).get("screen");
if (pose) {
  const g = game;
  g.time = 2.4;
  if (pose === "chase") {
    g.state = "playing";
    g.turkey.x = 1500; g.turkey.vx = 300; g.turkey.runPhase = 2.2;
    g.farmer.x = 1180; g.farmer.state = "chase"; g.farmer.runPhase = 3.1;
    g.cameraX = 1010;
    g.score = 340;
  } else if (pose === "kitchen") {
    g.state = "playing";
    // Pose on the last swinging carving knife, mid-kitchen: the turkey
    // runs at the blade while an oven jets beside it and Bramble closes in.
    const knife = g.world.knives[g.world.knives.length - 1];
    // Freeze the swing at a readable mid-arc angle for this knife.
    let t = (Math.asin(0.45) - knife.phase) / knife.speed;
    g.time = ((t % 12) + 12) % 12;
    g.turkey.x = knife.x - 300; g.turkey.vx = 320; g.turkey.runPhase = 1.4;
    g.farmer.x = knife.x - 590; g.farmer.state = "chase"; g.farmer.runPhase = 2.6;
    g.cameraX = knife.x - 760;
    g.score = 1870;
    g.turkey.lives = 2;
  } else if (pose === "escaped") {
    g.state = "escaped";
    g.turkey.x = GATE_X + 30;
    g.farmer.x = GATE_X - 190; g.farmer.state = "search";
    g.cameraX = GATE_X + 320 - VIEW_W;
    g.score = 3240;
    g.pickups = 14;
  } else {
    g.state = "title";
    g.turkey.x = 56;
    g.farmer.x = 986;
    g.cameraX = 0;
  }
  g.render();
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.update(dt);
    game.render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
