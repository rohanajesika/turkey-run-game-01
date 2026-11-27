// hazards.js — collision checks between the turkey and the farm's dangers.
// Pure functions over the world and the turkey: oven flame jets, swinging
// carving-knife blades, and the pickups that pay for all this running.

import { GROUND_Y } from "./world.js";
import { TURKEY_W, TURKEY_H } from "./turkey.js";

function turkeyBox(turkey) {
  const shrink = turkey.ducking ? 16 : 4;
  return {
    left: turkey.x + 8,
    right: turkey.x + TURKEY_W - 8,
    top: turkey.y + shrink,
    bottom: turkey.y + TURKEY_H,
    cx: turkey.cx,
    cy: turkey.cy,
  };
}

// The oven's flame jet is a cone of fire above the oven mouth while it jets.
export function ovenBurns(world, oven, turkey, time) {
  const state = world.ovenState(oven, time);
  if (state.mode !== "jet") return false;
  const box = turkeyBox(turkey);
  const flameLeft = oven.x - 6;
  const flameRight = oven.x + 96;
  const flameTop = GROUND_Y - 215;
  return box.right > flameLeft && box.left < flameRight && box.bottom > flameTop;
}

// A swinging knife hurts at its blade: the last third of its length.
export function knifeCuts(world, knife, turkey, time) {
  const tip = world.knifeTip(knife, time);
  const box = turkeyBox(turkey);
  // Sample three points along the blade's cutting third.
  const angle = world.knifeAngle(knife, time);
  for (const f of [0.72, 0.86, 1]) {
    const px = knife.x + Math.sin(angle) * knife.length * f;
    const py = knife.pivotY + Math.cos(angle) * knife.length * f;
    if (px > box.left - 8 && px < box.right + 8 && py > box.top - 8 && py < box.bottom + 8) return true;
  }
  void tip;
  return false;
}

// Collect whatever the turkey runs through; returns the points earned.
export function collectPickups(world, turkey, sound) {
  const box = turkeyBox(turkey);
  let points = 0;
  for (const corn of world.corns) {
    if (corn.taken) continue;
    const r = corn.kind === "pumpkin" ? 30 : 20;
    if (Math.abs(corn.x - box.cx) < r + 26 && Math.abs(corn.y - box.cy) < r + 30) {
      corn.taken = true;
      if (corn.kind === "pumpkin") { points += 150; sound.pumpkin(); }
      else { points += 50; sound.chime(); }
    }
  }
  return points;
}

// Any hazard touching the turkey this frame?
export function hazardHit(world, turkey, time) {
  for (const oven of world.ovens) if (ovenBurns(world, oven, turkey, time)) return "oven";
  for (const knife of world.knives) if (knifeCuts(world, knife, turkey, time)) return "knife";
  return null;
}
