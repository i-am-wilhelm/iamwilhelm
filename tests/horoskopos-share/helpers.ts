/** Test helpers: the engine as a module (built fresh from public/machines/natal/), and charts cast from its library. */
import { buildEngineModule } from '../../scripts/horoskopos-engine-module.mjs';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { EngineChart, Natal } from '../../src/scripts/horoskopos/share/engine.ts';

// `node --test` runs every test file in a process of its own, all at once,
// and three of them come through here. Were they all to write the engine to
// worker/gen/, one could import the file just as another had emptied it to
// write it again, and get a module with no exports. So each process builds
// the engine into a folder of its own, imports it, and clears the folder
// away. (It is named .mjs because that folder has no package.json to say the
// file is a module.)
const dir = mkdtempSync(join(tmpdir(), 'horoskopos-engine-'));
const mod = await import(pathToFileURL(buildEngineModule(join(dir, 'horoskopos-engine.mjs'))).href)
  .finally(() => rmSync(dir, { recursive: true, force: true }));
export const natal = mod.natal as Natal & {
  figById(id: string): Record<string, unknown>;
  M: { specOf(f: unknown, hsys?: string): Record<string, unknown> };
  C: Natal['C'] & { cast(spec: unknown): EngineChart; davison(a: EngineChart, b: EngineChart, hsys?: string): EngineChart };
  L: { FIGURES: Array<{ id: string; name: string; t?: number[] }>; PAIRS: string[][] };
};

export function cast(id: string, hsys = 'P'): EngineChart {
  return natal.C.cast(natal.M.specOf(natal.figById(id), hsys));
}
export const FIGURES = natal.L.FIGURES.map((f) => f.id);
