import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { filmForScreen, type FilmScreen } from '../../src/FilmBackdrop';
import type { Timeline } from '../../shared/protocol';

describe('shipped film catalog', () => {
  it('has verified, bounded media for every screen and era, with separate phone encodings', () => {
    const manifest = JSON.parse(readFileSync('public/motion/manifest.json', 'utf8')) as {
      scene: string;
      variant: string;
      bytes: number;
      sha256: string;
      size: number[];
      frames: number;
    }[];
    const scenes = new Set([
      'create',
      'join',
      'relay',
      'settings',
      'recovery',
      'paused',
      'opening-1986',
      'opening-2026',
      'opening-2066',
    ]);
    for (const era of [1986, 2026, 2066] as Timeline[])
      for (const screen of [
        'home',
        'lobby',
        'power',
        'wall',
        'door',
        'exit',
        'won',
      ] as FilmScreen[])
        scenes.add(filmForScreen(screen, era));
    const files = [...scenes].flatMap((scene) =>
      ['desktop', 'phone'].map((variant) => `${scene}-${variant}.mp4`),
    );
    expect(
      readdirSync('public/motion')
        .filter((file) => file.endsWith('.mp4'))
        .sort(),
    ).toEqual(files.sort());
    expect(manifest).toHaveLength(files.length);
    expect(new Set(manifest.map((r) => `${r.scene}-${r.variant}`)).size).toBe(files.length);
    for (const record of manifest) {
      const bytes = readFileSync(`public/motion/${record.scene}-${record.variant}.mp4`);
      expect(bytes.length).toBe(record.bytes);
      expect(bytes.length).toBeLessThan(4_000_000);
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(record.sha256);
      expect(record.size).toEqual(record.variant === 'phone' ? [720, 1280] : [1920, 1080]);
      expect(record.frames).toBe(192);
    }
    expect(manifest.reduce((sum, r) => sum + r.bytes, 0)).toBeLessThan(90_000_000);
  });
});
