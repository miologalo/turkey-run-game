// Turkey Run — the entrypoint. It hands the game in: it copies game/ and
// screenshots/ from this repository into the output directory and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22 standard library only; no network, no secrets, deterministic:
// running it twice writes the same bytes both times.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTreeInto(sourceDir: string, targetDir: string): void {
  mkdirSync(targetDir, { recursive: true });
  cpSync(sourceDir, targetDir, { recursive: true });
}

function fail(message: string): never {
  console.error(`turkey-run: ${message}`);
  process.exit(1);
}

const gameDir = join(repoRoot, 'game');
const shotsDir = join(repoRoot, 'screenshots');
if (!existsSync(gameDir)) fail('game/ is missing from the repository');
if (!existsSync(shotsDir)) fail('screenshots/ is missing from the repository');
if (!existsSync(join(gameDir, 'index.html'))) fail('game/index.html is missing');

// Start from a clean output directory so a second run writes exactly the
// same files as the first.
rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });
copyTreeInto(gameDir, join(outputDir, 'game'));
copyTreeInto(shotsDir, join(outputDir, 'screenshots'));

// The dossier must be byte for byte what buildDossier writes from the
// handed-in files, so it is built after the copy, from the output itself.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

const gameFiles = JSON.parse(readFileSync(join(outputDir, 'dossier.json'), 'utf8'));
console.log(`turkey-run: wrote ${outputDir} (dossier ${dossier.length} bytes)`);
void gameFiles;
