import { describe, it, expect, vi, afterEach } from 'vitest';
import { SoundEngine } from '../../src/sound-engine';
class Context {
  state = 'suspended';
  currentTime = 10;
  destination = {};
  sources: any[] = [];
  async resume() {
    this.state = 'running';
  }
  async suspend() {
    this.state = 'suspended';
  }
  async close() {
    this.state = 'closed';
  }
  createDynamicsCompressor() {
    return {
      threshold: { value: 0 },
      knee: { value: 0 },
      ratio: { value: 0 },
      attack: { value: 0 },
      release: { value: 0 },
      connect: vi.fn(),
    };
  }
  createGain() {
    return {
      gain: {
        setTargetAtTime: vi.fn(),
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        cancelAndHoldAtTime: vi.fn(),
      },
      connect: vi.fn(),
      disconnect: vi.fn(),
    };
  }
  createBufferSource() {
    const source = { start: vi.fn(), stop: vi.fn(), connect: vi.fn(), disconnect: vi.fn() };
    this.sources.push(source);
    return source;
  }
  async decodeAudioData() {
    return { duration: 48 };
  }
}
afterEach(() => vi.unstubAllGlobals());
function setup() {
  vi.stubGlobal('window', { AudioContext: Context });
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) })),
  );
  return new SoundEngine();
}
describe('bounded audio lifecycle', () => {
  it('does no work before gesture and deduplicates unchanged scenes', async () => {
    const e = setup();
    await e.scene('home', 1986);
    expect(fetch).not.toHaveBeenCalled();
    await e.unlock();
    await e.scene('home', 1986);
    await e.scene('home', 1986);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect((e.context as any).sources).toHaveLength(2);
  });
  it('stops both fading and current loops on suspension', async () => {
    const e = setup();
    await e.unlock();
    await e.scene('home', 1986);
    await e.scene('wall', 2026);
    const sources = (e.context as any).sources;
    await e.suspend();
    expect(e.context?.state).toBe('suspended');
    for (const s of sources) expect(s.stop).toHaveBeenLastCalledWith();
  });
  it('discards late downloads after mute', async () => {
    const e = setup();
    await e.unlock();
    const releases: (() => void)[] = [];
    vi.stubGlobal(
      'fetch',
      () =>
        new Promise((resolve) => {
          releases.push(() => resolve({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) }));
        }),
    );
    const pending = e.scene('home', 1986);
    e.enabled = false;
    await e.suspend();
    for (const release of releases) release();
    await pending;
    expect((e.context as any).sources).toHaveLength(0);
  });
  it('fails missing assets without locking out a later retry', async () => {
    const e = setup();
    await e.unlock();
    vi.stubGlobal('fetch', async () => ({ ok: false }));
    await expect(e.scene('home', 1986)).rejects.toThrow();
    vi.stubGlobal('fetch', async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) }));
    await e.scene('home', 1986);
    expect((e.context as any).sources).toHaveLength(2);
  });
  it('ignores an obsolete download failure after reconnect starts another scene', async () => {
    const e = setup();
    await e.unlock();
    let rejectOld!: (reason: Error) => void;
    vi.stubGlobal('fetch', (url: string) =>
      url.includes('descent')
        ? new Promise((_, reject) => {
            rejectOld = reject;
          })
        : Promise.resolve({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) }),
    );
    const old = e.scene('home', 1986);
    await e.suspend();
    await e.unlock();
    await e.scene('wall', 2026);
    rejectOld(new Error('Connection lost'));
    await expect(old).resolves.toBeUndefined();
    await e.scene('wall', 2026);
    expect(e.context?.state).toBe('running');
    expect((e.context as any).sources).toHaveLength(2);
  });
  it('does not discard an intentional click immediately after a hover', async () => {
    // A fast Node worker may start within the hover startup throttle window.
    // Hold an explicit clock after startup so this tests hover-then-click behavior.
    const clock = vi.spyOn(performance, 'now').mockReturnValue(1000);
    try {
      const e = setup();
      await e.unlock();
      await e.effect('hover');
      await e.effect('confirm');
      expect((e.context as any).sources).toHaveLength(2);
    } finally {
      clock.mockRestore();
    }
  });
  it('keeps decoded score cached while interface effects are used', async () => {
    const e = setup();
    await e.unlock();
    await e.scene('home', 1986);
    for (const sound of ['select', 'tab', 'settings', 'confirm']) await e.effect(sound);
    await e.scene('wall', 2026);
    await e.scene('home', 1986);
    expect(fetch).toHaveBeenCalledTimes(8);
  });
});
