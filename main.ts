// main.ts — the hand-in program for Gobble Run: The Great Thanksgiving Escape.
//
// What it does, and all it does:
//   1. copies this repository's game/ and screenshots/ into the output
//      directory (MAKEFUN_OUTPUT_DIR when set, else /output), and
//   2. writes dossier.json there with buildDossier from the kit's own
//      vendor/makefun-game.ts, under the scorer's caps, so the dossier the
//      gate rebuilds from those same files matches byte for byte.
//
// Standard library only, deterministic: the copy walks each tree in sorted
// order and writes nothing that depends on the clock or the machine, so two
// runs hand in the same bytes.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function handIn() {
  mkdirSync(out, { recursive: true });
  for (const part of ["game", "screenshots"]) {
    cpSync(join(here, part), join(out, part), { recursive: true });
  }
  // The scorer's caps: only text_max_bytes shapes the dossier's bytes; the
  // rest refuse, here, an entry the scorer itself would refuse (more than 4
  // screenshots or one over 256 KiB; more than 993 entries or 48 MiB under
  // game/; a path under game/ over 1,000 bytes).
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log("gobble-run: handed in game/ + screenshots/ + dossier.json (" + dossier.length + " bytes) to " + out);
}

handIn();
