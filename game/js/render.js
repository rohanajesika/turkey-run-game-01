// render.js — every pixel of Gobble Run, drawn with canvas shapes.
// Original hand-drawn vector art in a warm autumn palette: a plump turkey
// with a fanned tail, Farmer Bramble in overalls with his carving knife,
// fences, hay bales, ovens and the Freedom Gate. No image files at all.

import { GROUND_Y, GATE_X, ZONES, zoneAt } from "./world.js";

export const VIEW_W = 1152;
export const VIEW_H = 720;

function lerpColor(a, b, t) {
  const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
  const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
}

// The sky blends between zone palettes as the camera crosses the farm.
function skyColors(world, cameraX) {
  const center = cameraX + VIEW_W / 2;
  const z = zoneAt(center);
  const frac = (center % 3600) / 3600;
  const next = ZONES[Math.min(2, z + 1)];
  const blend = Math.max(0, (frac - 0.8) / 0.2);
  return {
    top: lerpColor(ZONES[z].sky[0], next.sky[0], blend),
    bottom: lerpColor(ZONES[z].sky[1], next.sky[1], blend),
  };
}

export function drawBackdrop(ctx, world, cameraX, time) {
  const sky = skyColors(world, cameraX);
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, sky.top);
  grad.addColorStop(1, sky.bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Low autumn sun.
  const sunX = 880 - cameraX * 0.02 % 200;
  ctx.fillStyle = "rgba(255,236,170,0.9)";
  ctx.beginPath(); ctx.arc(sunX, 120, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,236,170,0.25)";
  ctx.beginPath(); ctx.arc(sunX, 120, 74, 0, Math.PI * 2); ctx.fill();

  // Rolling hills, far and near (parallax).
  ctx.fillStyle = "rgba(120,58,20,0.35)";
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 24) {
    const wx = x + cameraX * 0.25;
    ctx.lineTo(x, GROUND_Y - 150 - Math.sin(wx * 0.004) * 42 - Math.sin(wx * 0.013) * 12);
  }
  ctx.lineTo(VIEW_W, GROUND_Y); ctx.closePath(); ctx.fill();

  // The farmhouse silhouette the turkey is running FROM, early in zone 1.
  const houseX = 120 - cameraX;
  if (houseX > -420 && houseX < VIEW_W) drawFarmhouse(ctx, houseX, GROUND_Y - 150);

  // Trees and bushes scroll at full speed.
  for (const tree of world.trees) {
    const x = tree.x - cameraX;
    if (x < -160 || x > VIEW_W + 160) continue;
    drawTree(ctx, x, GROUND_Y, tree.s, time);
  }
  for (const bush of world.bushes) {
    const x = bush.x - cameraX;
    if (x < -120 || x > VIEW_W + 120) continue;
    drawBush(ctx, x, GROUND_Y, bush.s);
  }

  // Ground: a dirt band with a lighter track and speckles.
  const zone = ZONES[zoneAt(cameraX + VIEW_W / 2)];
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = zone.dark;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 8);
  ctx.fillStyle = "rgba(0,0,0,0.13)";
  const off = -(cameraX % 46);
  for (let x = off; x < VIEW_W; x += 46) ctx.fillRect(x, GROUND_Y + 34 + ((x * 7) % 40), 16, 5);
}

function drawFarmhouse(ctx, x, baseY) {
  ctx.fillStyle = "#7a2d1d";
  ctx.fillRect(x, baseY, 210, 150);
  ctx.fillStyle = "#5d2135";
  ctx.beginPath();
  ctx.moveTo(x - 18, baseY); ctx.lineTo(x + 105, baseY - 84); ctx.lineTo(x + 228, baseY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(x + 26, baseY + 36, 34, 34);
  ctx.fillRect(x + 148, baseY + 36, 34, 34);
  ctx.fillStyle = "#3d1c10";
  ctx.fillRect(x + 88, baseY + 66, 36, 84);
  // A hand-painted sign with the turkey's worst fear on it.
  ctx.fillStyle = "#e8d9b0";
  ctx.fillRect(x + 52, baseY - 118, 110, 26);
  ctx.fillStyle = "#7a2d1d";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("DINNER 6 PM", x + 107, baseY - 100);
}

function drawTree(ctx, x, baseY, s, time) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(s, s);
  ctx.fillStyle = "#5d3a1a";
  ctx.fillRect(-7, -120, 14, 120);
  const sway = Math.sin(time * 0.7 + x) * 3;
  const leaves = ["#c2571d", "#d9822b", "#a83e14", "#e0a83c"];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = leaves[i];
    ctx.beginPath();
    ctx.arc(sway + (i % 2 ? 26 : -24), -150 - (i > 1 ? 34 : 0), 36, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBush(ctx, x, baseY, s) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(s, s);
  ctx.fillStyle = "#7d4a16";
  ctx.beginPath();
  ctx.arc(-20, -16, 22, 0, Math.PI * 2);
  ctx.arc(8, -26, 28, 0, Math.PI * 2);
  ctx.arc(34, -14, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#96601f";
  ctx.beginPath(); ctx.arc(6, -30, 16, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawFence(ctx, x, baseY) {
  ctx.fillStyle = "#9c6b30";
  ctx.fillRect(x - 4, baseY - 62, 9, 62);
  ctx.fillRect(x + 34, baseY - 62, 9, 62);
  ctx.fillStyle = "#b3803d";
  ctx.fillRect(x - 12, baseY - 52, 68, 10);
  ctx.fillRect(x - 12, baseY - 26, 68, 10);
}

export function drawHayBale(ctx, x, w, baseY) {
  ctx.fillStyle = "#d9a83c";
  ctx.beginPath();
  ctx.ellipse(x + w / 2, baseY - 34, w / 2, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b4832a";
  ctx.lineWidth = 4;
  for (const f of [0.3, 0.5, 0.7]) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, baseY - 34, (w / 2) * f, 36 * f, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,240,190,0.5)";
  ctx.beginPath();
  ctx.ellipse(x + w / 2 - 14, baseY - 52, w / 4, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCorn(ctx, corn, time) {
  const bob = Math.sin(time * 2.4 + corn.x) * 3;
  const y = corn.y + bob;
  if (corn.kind === "pumpkin") {
    ctx.fillStyle = "#e06f1f";
    ctx.beginPath(); ctx.ellipse(corn.x, y, 24, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#b8550f";
    ctx.lineWidth = 3;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath(); ctx.ellipse(corn.x + dx * 0.4, y, 9, 18, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = "#5d7a1e";
    ctx.fillRect(corn.x - 3, y - 26, 6, 9);
    return;
  }
  ctx.save();
  ctx.translate(corn.x, y);
  ctx.rotate(Math.sin(time * 2 + corn.x) * 0.15);
  ctx.fillStyle = "#f2c531";
  ctx.beginPath(); ctx.ellipse(0, 0, 10, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d9a416";
  for (let r = -10; r <= 10; r += 7) for (let c = -5; c <= 5; c += 6) ctx.fillRect(c - 1.5, r - 1.5, 3, 3);
  ctx.fillStyle = "#7da23a";
  ctx.beginPath();
  ctx.moveTo(-9, 8); ctx.quadraticCurveTo(-18, 20, -6, 22); ctx.quadraticCurveTo(-4, 14, -2, 8); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(9, 8); ctx.quadraticCurveTo(18, 20, 6, 22); ctx.quadraticCurveTo(4, 14, 2, 8); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawOven(ctx, oven, state, time) {
  const x = oven.x;
  const baseY = GROUND_Y;
  // Flame jet first, behind the oven mouth.
  if (state.mode === "jet") {
    const flick = Math.sin(time * 31 + oven.x) * 8;
    const grad = ctx.createLinearGradient(0, baseY - 220, 0, baseY - 60);
    grad.addColorStop(0, "rgba(255,120,20,0)");
    grad.addColorStop(0.55, "rgba(255,140,25,0.85)");
    grad.addColorStop(1, "rgba(255,210,80,0.95)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x + 6, baseY - 58);
    ctx.quadraticCurveTo(x + 30 + flick, baseY - 160, x + 45, baseY - 218 - flick);
    ctx.quadraticCurveTo(x + 62 - flick, baseY - 160, x + 84, baseY - 58);
    ctx.closePath(); ctx.fill();
  }
  // Iron body.
  ctx.fillStyle = "#3a3f46";
  ctx.fillRect(x, baseY - 92, 90, 92);
  ctx.fillStyle = "#2b2f34";
  ctx.fillRect(x, baseY - 92, 90, 12);
  ctx.fillStyle = state.mode === "idle" ? "#191c1f" : state.mode === "glow" ? "#a83c08" : "#ff7d1c";
  ctx.fillRect(x + 14, baseY - 66, 62, 44);
  ctx.strokeStyle = "#14161a";
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 14, baseY - 66, 62, 44);
  // Chimney and knobs.
  ctx.fillStyle = "#2b2f34";
  ctx.fillRect(x + 60, baseY - 122, 16, 32);
  ctx.fillStyle = "#c8ccd2";
  for (const dx of [18, 40, 62]) { ctx.beginPath(); ctx.arc(x + dx, baseY - 84, 4.5, 0, Math.PI * 2); ctx.fill(); }
  if (state.mode === "glow") {
    ctx.fillStyle = "rgba(255,150,40,0.35)";
    ctx.beginPath(); ctx.arc(x + 45, baseY - 44, 30 + Math.sin(time * 9) * 4, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawKnifeRig(ctx, world, knife, time) {
  const tip = world.knifeTip(knife, time);
  // A wooden beam across the top carries the hanging knife.
  ctx.fillStyle = "#6e4520";
  ctx.fillRect(knife.x - 130, knife.pivotY - 128, 260, 14);
  ctx.fillRect(knife.x - 120, knife.pivotY - 128, 12, 128);
  ctx.fillRect(knife.x + 108, knife.pivotY - 128, 12, 128);
  // Rope from pivot to handle.
  ctx.strokeStyle = "#caa46a";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(knife.x, knife.pivotY - 114); ctx.lineTo(knife.x, knife.pivotY); ctx.stroke();
  // The carving knife itself: handle at the pivot, then a slim tapered
  // blade along the swing direction to the tip.
  const angle = world.knifeAngle(knife, time);
  const dx = Math.sin(angle), dy = Math.cos(angle);   // along the blade
  const px = Math.cos(angle), py = -Math.sin(angle);  // across the blade
  const hx = knife.x, hy = knife.pivotY;
  const bx = hx + dx * 52, by = hy + dy * 52;
  ctx.strokeStyle = "#5d3a1a";
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(bx, by); ctx.stroke();
  ctx.fillStyle = "#d7dde5";
  ctx.beginPath();
  ctx.moveTo(bx + px * 6, by + py * 6);
  ctx.lineTo(tip.x + px * 1, tip.y + py * 1);
  ctx.lineTo(tip.x - px * 1, tip.y - py * 1);
  ctx.lineTo(bx - px * 6, by - py * 6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#9aa3ad";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(tip.x - dx * 14, tip.y - dy * 14);
  ctx.stroke();
}

export function drawGate(ctx, x, time) {
  ctx.fillStyle = "#5d7a1e";
  ctx.fillRect(x, GROUND_Y - 240, 14, 240);
  ctx.fillRect(x + 150, GROUND_Y - 240, 14, 240);
  ctx.fillStyle = "#7da23a";
  ctx.fillRect(x - 8, GROUND_Y - 252, 180, 16);
  // Festoon of leaves and a hopeful sign.
  ctx.fillStyle = "#e0a83c";
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(x + 14 + i * 28, GROUND_Y - 226 + Math.sin(time * 2 + i) * 3, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#f4e8c8";
  ctx.fillRect(x + 12, GROUND_Y - 216, 140, 34);
  ctx.fillStyle = "#4a6216";
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("FREEDOM →", x + 82, GROUND_Y - 193);
}

export function drawTurkey(ctx, turkey, time) {
  const blink = turkey.invincible > 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  ctx.translate(turkey.x + 37, turkey.y + 31);
  ctx.scale(turkey.facing, 1);
  if (blink) ctx.globalAlpha = 0.35;
  const run = Math.abs(turkey.vx) > 25 && turkey.onGround;
  const legSwing = run ? Math.sin(turkey.runPhase) * 13 : 0;
  const duck = turkey.ducking;

  // Legs.
  ctx.strokeStyle = "#e08b1e";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-4, 22); ctx.lineTo(-4 + legSwing, 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, 22); ctx.lineTo(10 - legSwing, 40); ctx.stroke();

  // Tail fan: five feathers fanned behind.
  const fan = duck ? 0.5 : 1;
  const featherCols = ["#8a4b1d", "#a35d24", "#6e3a14", "#b96f2e", "#7c451a"];
  for (let i = 0; i < 5; i++) {
    const a = (-0.9 + i * 0.42) * fan;
    ctx.save();
    ctx.translate(-22, -2);
    ctx.rotate(a - 0.5);
    ctx.fillStyle = featherCols[i];
    ctx.beginPath(); ctx.ellipse(0, -26, 9, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e8d9b0";
    ctx.beginPath(); ctx.ellipse(0, -44, 4.5, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Plump body.
  const bodyGrad = ctx.createLinearGradient(0, -26, 0, 26);
  bodyGrad.addColorStop(0, "#a35d24");
  bodyGrad.addColorStop(1, "#7c451a");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath(); ctx.ellipse(2, duck ? 6 : 0, 30, duck ? 20 : 24, 0, 0, Math.PI * 2); ctx.fill();
  // Wing.
  ctx.fillStyle = "#8a4b1d";
  ctx.beginPath();
  const wingFlap = turkey.onGround ? 0 : Math.sin(time * 18) * 0.5;
  ctx.ellipse(-2, 2, 17, 10, 0.3 + wingFlap * 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Neck and head, stretched forward when dashing.
  const stretch = turkey.dashTime > 0 ? 9 : 0;
  ctx.fillStyle = "#5b84b8";
  ctx.beginPath(); ctx.ellipse(24 + stretch, -16, 10, 14, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6d99cc";
  ctx.beginPath(); ctx.arc(33 + stretch, -25, 11, 0, Math.PI * 2); ctx.fill();
  // Beak.
  ctx.fillStyle = "#f2b531";
  ctx.beginPath();
  ctx.moveTo(42 + stretch, -27); ctx.lineTo(56 + stretch, -22); ctx.lineTo(42 + stretch, -18); ctx.closePath(); ctx.fill();
  // Wattle and snood, gloriously red.
  ctx.fillStyle = "#d63a2f";
  ctx.beginPath(); ctx.ellipse(38 + stretch, -14, 4.5, 8, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(46 + stretch, -30, 3, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  // Eye: wide with purpose.
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(35 + stretch, -27, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1c1410";
  ctx.beginPath(); ctx.arc(36.5 + stretch, -27, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, farmer, time) {
  ctx.save();
  ctx.translate(farmer.x + 31, farmer.y + 52);
  ctx.scale(farmer.facing, 1);
  const run = Math.abs(farmer.vx) > 25;
  const legSwing = run ? Math.sin(farmer.runPhase) * 15 : 0;
  const lunge = farmer.state === "lunge";

  // Legs in overalls.
  ctx.strokeStyle = "#33549e";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-7, 22); ctx.lineTo(-7 + legSwing, 50); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, 22); ctx.lineTo(9 - legSwing, 50); ctx.stroke();
  // Boots.
  ctx.fillStyle = "#3d2412";
  ctx.fillRect(-13 + legSwing, 47, 15, 7);
  ctx.fillRect(3 - legSwing, 47, 15, 7);

  // Torso: plaid shirt and overall bib.
  ctx.fillStyle = "#b8402f";
  ctx.fillRect(-19, -34, 38, 58);
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  for (let i = -1; i < 2; i++) ctx.fillRect(-19 + i * 14 + 7, -34, 4, 58);
  ctx.fillStyle = "#33549e";
  ctx.fillRect(-15, -12, 30, 38);
  ctx.fillStyle = "#f2c531";
  ctx.fillRect(-11, -4, 5, 5); ctx.fillRect(6, -4, 5, 5);

  // Arm swinging the carving knife (the other pumps as he runs).
  const knifeArm = lunge ? 0.9 : Math.sin(farmer.runPhase * 0.9) * 0.35 - 0.25;
  ctx.save();
  ctx.translate(16, -26);
  ctx.rotate(knifeArm);
  ctx.strokeStyle = "#b8402f";
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(17, 12); ctx.stroke();
  // The knife.
  ctx.strokeStyle = "#5d3a1a";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(17, 12); ctx.lineTo(26, 19); ctx.stroke();
  ctx.fillStyle = "#d7dde5";
  ctx.beginPath();
  ctx.moveTo(26, 19); ctx.lineTo(52, 30); ctx.lineTo(28, 27); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(-16, -26);
  ctx.rotate(-knifeArm * 0.7);
  ctx.strokeStyle = "#b8402f";
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, 14); ctx.stroke();
  ctx.restore();

  // Head: sunburnt, determined, under a wide hat.
  ctx.fillStyle = "#e8a877";
  ctx.beginPath(); ctx.arc(2, -46, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#caa46a";
  ctx.fillRect(-18, -56, 40, 6);
  ctx.fillStyle = "#a87f45";
  ctx.beginPath(); ctx.ellipse(2, -60, 13, 7, 0, Math.PI, Math.PI * 2); ctx.fill();
  // Angry brows and a frown.
  ctx.strokeStyle = "#3d2412";
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(4, -50); ctx.lineTo(11, -47); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8, -50); ctx.lineTo(-2, -47); ctx.stroke();
  ctx.fillStyle = "#1c1410";
  ctx.beginPath(); ctx.arc(7, -44, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-3, -44, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(2, -33, 5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.restore();

  // Mood punctuation floats over his head.
  ctx.save();
  ctx.translate(farmer.x + 31, farmer.y - 16);
  ctx.font = "bold 30px Georgia, serif";
  ctx.textAlign = "center";
  if (farmer.state === "chase" || farmer.state === "lunge") {
    ctx.fillStyle = "#d63a2f";
    ctx.fillText("!", 0, Math.sin(time * 6) * 3);
  } else if (farmer.state === "search") {
    ctx.fillStyle = "#f4e8c8";
    ctx.fillText("?", 0, Math.sin(time * 3) * 3);
  }
  ctx.restore();
}
