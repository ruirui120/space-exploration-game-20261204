import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repository = fileURLToPath(new URL('./', import.meta.url));
const handIn = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const limits: DossierCaps = {
  game_max_bytes: 48 * 1024 ** 2,
  game_max_files: 993,
  game_path_max_bytes: 1000,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  text_max_bytes: 160 * 1024
};

function packExpedition(destination: string) {
  mkdirSync(destination, { recursive: true });
  for (const collection of ['game', 'screenshots']) {
    const source = join(repository, collection);
    cpSync(source, join(destination, collection), { recursive: true });
  }
  const dossier = buildDossier(destination, limits);
  writeFileSync(join(destination, 'dossier.json'), dossier);
  console.log(`Packed Brinewake into ${destination} (${dossier.byteLength} dossier bytes).`);
}

packExpedition(handIn);
