import { afterEach, describe, expect, it, vi } from 'vitest';
import { preferredSceneQuality } from '../../src/scene-quality';
afterEach(() => vi.unstubAllGlobals());
function device(value: object, saved: string | null = null) {
  vi.stubGlobal('navigator', value);
  vi.stubGlobal('localStorage', { getItem: () => saved });
}
describe('local visual quality fallback', () => {
  it('honours a deliberate override on a constrained device', () => {
    device({ deviceMemory: 2, hardwareConcurrency: 2, connection: { saveData: true } }, 'full');
    expect(preferredSceneQuality()).toBe('full');
  });
  it('reduces optional lighting for memory, CPU or data-saving hints', () => {
    for (const value of [
      { deviceMemory: 4 },
      { hardwareConcurrency: 4 },
      { connection: { saveData: true } },
    ]) {
      device(value);
      expect(preferredSceneQuality()).toBe('simple');
    }
  });
  it('keeps the full scene when capability hints are unavailable', () => {
    device({});
    expect(preferredSceneQuality()).toBe('full');
  });
  it('survives unavailable storage and ignores invalid saved values', () => {
    device({}, 'invalid');
    expect(preferredSceneQuality()).toBe('full');
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('Storage blocked');
      },
    });
    expect(preferredSceneQuality()).toBe('full');
  });
});
