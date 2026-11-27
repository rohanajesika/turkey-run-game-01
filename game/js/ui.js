// ui.js — the screens and the HUD: title, heads-up display, and the two
// end screens (caught / escaped), each with a restart. Drawn over the
// world so the screenshots show the game itself, menus and all.

import { VIEW_W, VIEW_H } from "./render.js";
import { ZONES, zoneAt, GATE_X } from "./world.js";

function panel(ctx, x, y, w, h, fill = "rgba(43,20,8,0.82)") {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(244,232,200,0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function heart(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = full ? "#d63a2f" : "rgba(255,255,255,0.22)";
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-14, -4, -7, -14, 0, -6);
  ctx.bezierCurveTo(7, -14, 14, -4, 0, 8);
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, game) {
  const { turkey, score, time } = game;
  // Top bar: score, distance, lives, zone.
  panel(ctx, 18, 16, 560, 52);
  ctx.fillStyle = "#f4e8c8";
  ctx.font = "bold 24px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText(`Score ${score}`, 38, 51);
  const metres = Math.max(0, Math.round(turkey.x / 20));
  ctx.fillText(`${metres} m`, 218, 51);
  for (let i = 0; i < 3; i++) heart(ctx, 356 + i * 36, 42, i < turkey.lives);
  ctx.font = "bold 19px Georgia, serif";
  ctx.fillStyle = "#e8b64c";
  ctx.fillText(ZONES[zoneAt(turkey.x)].name, 452, 50);

  // Freedom progress: a little track from farmhouse to gate.
  const frac = Math.min(1, turkey.x / GATE_X);
  panel(ctx, VIEW_W - 300, 16, 282, 52);
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(VIEW_W - 278, 44, 238, 7);
  ctx.fillStyle = "#7da23a";
  ctx.fillRect(VIEW_W - 278, 44, 238 * frac, 7);
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "#f4e8c8";
  ctx.textAlign = "left";
  ctx.fillText("🏠", VIEW_W - 284, 38);
  ctx.textAlign = "right";
  ctx.fillText("FREEDOM", VIEW_W - 30, 38);
  ctx.fillText("🦃", VIEW_W - 278 + 238 * frac - 4, 40);

  // Context hints: hiding feedback and the dash cooldown.
  ctx.font = "bold 21px Georgia, serif";
  ctx.textAlign = "center";
  if (turkey.hidden) {
    ctx.fillStyle = "#bfe38a";
    ctx.fillText("Hidden! The farmer lost your trail…", VIEW_W / 2, 100);
  } else if (game.farmer.state === "chase" || game.farmer.state === "lunge") {
    ctx.fillStyle = "#ffb3a0";
    ctx.fillText("He sees you — RUN!", VIEW_W / 2, 100);
  }

  // Off-screen warning: while he hunts you from behind the camera, a red
  // arrow at the left edge says which way the trouble is coming from.
  const farmerScreenX = game.farmer.x - game.cameraX;
  if ((game.farmer.state === "chase" || game.farmer.state === "lunge") && farmerScreenX < -80) {
    const bob = Math.sin(time * 6) * 4;
    ctx.fillStyle = "#d63a2f";
    ctx.beginPath();
    ctx.moveTo(16 + bob, VIEW_H / 2 - 18);
    ctx.lineTo(50 + bob, VIEW_H / 2);
    ctx.lineTo(16 + bob, VIEW_H / 2 + 18);
    ctx.closePath();
    ctx.fill();
    ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText("FARMER!", 12 + bob, VIEW_H / 2 + 40);
  }
  void time;
}

export function drawTitle(ctx, time) {
  ctx.fillStyle = "rgba(43,20,8,0.45)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 330, 128, 660, 330);
  ctx.textAlign = "center";
  ctx.fillStyle = "#e8b64c";
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText("🦃  GOBBLE RUN  🦃", VIEW_W / 2, 186);
  ctx.fillStyle = "#f4e8c8";
  ctx.font = "bold 25px Georgia, serif";
  ctx.fillText("The Great Thanksgiving Escape", VIEW_W / 2, 224);
  ctx.font = "20px Georgia, serif";
  ctx.fillStyle = "#e8d9b0";
  ctx.fillText("Dinner is at six. You are the dinner.", VIEW_W / 2, 266);
  ctx.fillText("Outrun Farmer Bramble, dodge the ovens and the", VIEW_W / 2, 296);
  ctx.fillText("swinging carving knives, and reach the Freedom Gate!", VIEW_W / 2, 324);
  ctx.font = "bold 19px Georgia, serif";
  ctx.fillStyle = "#bfe38a";
  ctx.fillText("← → run · ↑ jump · ↓ duck & hide behind hay · SHIFT dash", VIEW_W / 2, 366);
  ctx.fillStyle = "#f4e8c8";
  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText("Press ENTER or click to run for it!", VIEW_W / 2, 416);
  ctx.globalAlpha = 1;
}

export function drawEnd(ctx, game) {
  const escaped = game.state === "escaped";
  ctx.fillStyle = "rgba(43,20,8,0.55)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 300, 168, 600, 300);
  ctx.textAlign = "center";
  ctx.font = "bold 44px Georgia, serif";
  if (escaped) {
    ctx.fillStyle = "#bfe38a";
    ctx.fillText("YOU ESCAPED! 🎉", VIEW_W / 2, 240);
    ctx.font = "21px Georgia, serif";
    ctx.fillStyle = "#f4e8c8";
    ctx.fillText("The gate slams behind you. Somewhere, a farmer", VIEW_W / 2, 288);
    ctx.fillText("explains to his family that dinner is… salad.", VIEW_W / 2, 318);
  } else {
    ctx.fillStyle = "#ffb3a0";
    ctx.fillText("CAUGHT! 🍽️", VIEW_W / 2, 240);
    ctx.font = "21px Georgia, serif";
    ctx.fillStyle = "#f4e8c8";
    ctx.fillText("Farmer Bramble got his dinner after all.", VIEW_W / 2, 288);
    ctx.fillText("The gravy boat sends its regards.", VIEW_W / 2, 318);
  }
  ctx.font = "bold 26px Georgia, serif";
  ctx.fillStyle = "#e8b64c";
  ctx.fillText(`Final score: ${game.score}`, VIEW_W / 2, 366);
  ctx.font = "20px Georgia, serif";
  ctx.fillStyle = "#e8d9b0";
  ctx.fillText(`Distance: ${Math.max(0, Math.round(game.turkey.x / 20))} m · Corn & pumpkins: ${game.pickups}`, VIEW_W / 2, 398);
  ctx.font = "bold 23px Georgia, serif";
  ctx.fillStyle = "#f4e8c8";
  const pulse = 0.75 + Math.sin(game.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillText("Press ENTER or click to run again", VIEW_W / 2, 440);
  ctx.globalAlpha = 1;
}
