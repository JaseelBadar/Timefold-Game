export type Cue = 'home' | 'lobby' | 'power' | 'wall' | 'door' | 'exit' | 'won';
export class SoundEngine {
  context?: AudioContext;
  music?: GainNode;
  effects?: GainNode;
  private limiter?: DynamicsCompressorNode;
  private cache = new Map<string, AudioBuffer>();
  private pending = new Map<string, Promise<AudioBuffer>>();
  private voices = new Set<AudioBufferSourceNode>();
  private musicSources = new Set<AudioBufferSourceNode>();
  private beds: { source: AudioBufferSourceNode; gain: GainNode }[] = [];
  private generation = 0;
  private key = '';
  private lastEffect = 0;
  enabled = false;
  musicVolume = 0.3;
  effectsVolume = 0.55;
  async unlock() {
    const Constructor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Constructor) throw new Error('Audio is unavailable in this browser.');
    if (!this.context) {
      this.context = new Constructor();
      this.music = this.context.createGain();
      this.effects = this.context.createGain();
      this.limiter = this.context.createDynamicsCompressor();
      this.limiter.threshold.value = -8;
      this.limiter.knee.value = 3;
      this.limiter.ratio.value = 20;
      this.limiter.attack.value = 0.002;
      this.limiter.release.value = 0.18;
      this.music.connect(this.limiter);
      this.effects.connect(this.limiter);
      this.limiter.connect(this.context.destination);
      this.volumes(this.musicVolume, this.effectsVolume);
    }
    await this.context.resume();
    if (this.context.state !== 'running') throw new Error('Tap Sound on to try again.');
    this.enabled = true;
  }
  volumes(music: number, effects: number) {
    this.musicVolume = music;
    this.effectsVolume = effects;
    if (!this.context) return;
    this.music?.gain.setTargetAtTime(music, this.context.currentTime, 0.08);
    this.effects?.gain.setTargetAtTime(effects, this.context.currentTime, 0.03);
  }
  private async buffer(name: string) {
    if (this.cache.has(name)) return this.cache.get(name)!;
    if (this.pending.has(name)) return this.pending.get(name)!;
    const task = (async () => {
      const response = await fetch(`/audio/${name}.wav`);
      if (!response.ok) throw new Error('Sound could not load. Tap Sound on to retry.');
      const buffer = await this.context!.decodeAudioData(await response.arrayBuffer());
      if (this.cache.size >= 5) this.cache.delete(this.cache.keys().next().value!);
      this.cache.set(name, buffer);
      return buffer;
    })();
    this.pending.set(name, task);
    try {
      return await task;
    } finally {
      this.pending.delete(name);
    }
  }
  async scene(cue: Cue, era: number) {
    if (!this.enabled || !this.context || this.context.state !== 'running') return;
    const key = `${cue}-${era}`;
    if (key === this.key) return;
    this.key = key;
    const generation = ++this.generation;
    try {
      const buffers = await Promise.all([this.buffer(cue), this.buffer(String(era))]);
      if (generation !== this.generation || !this.enabled) return;
      const now = this.context.currentTime;
      for (const bed of this.beds) {
        bed.gain.gain.cancelAndHoldAtTime(now);
        bed.gain.gain.linearRampToValueAtTime(0, now + 2.4);
        bed.source.stop(now + 2.5);
      }
      // Bound retiring voices even if chapters are changed repeatedly during a fade.
      while (this.musicSources.size > 2) {
        const oldest = this.musicSources.values().next().value!;
        oldest.stop();
        this.musicSources.delete(oldest);
      }
      this.beds = buffers.map((buffer, i) => {
        const source = this.context!.createBufferSource(),
          gain = this.context!.createGain();
        source.buffer = buffer;
        source.loop = true;
        source.connect(gain);
        gain.connect(this.music!);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(i ? 0.55 : 1, now + 2.4);
        source.start(now, cue === 'won' ? 0 : now % buffer.duration);
        this.musicSources.add(source);
        source.onended = () => {
          this.musicSources.delete(source);
          source.disconnect();
          gain.disconnect();
        };
        return { source, gain };
      });
    } catch (error) {
      if (generation === this.generation) this.key = '';
      throw error;
    }
  }
  async effect(name: string) {
    if (!this.enabled || this.context?.state !== 'running' || !this.effectsVolume) return;
    const now = performance.now();
    if (now - this.lastEffect < 80 || this.voices.size >= 5) return;
    this.lastEffect = now;
    const generation = this.generation;
    try {
      const buffer = await this.buffer(name);
      if (
        !this.enabled ||
        this.context?.state !== 'running' ||
        generation !== this.generation ||
        this.voices.size >= 5
      )
        return;
      const source = this.context.createBufferSource();
      source.buffer = buffer;
      source.connect(this.effects!);
      this.voices.add(source);
      source.onended = () => {
        this.voices.delete(source);
        source.disconnect();
      };
      source.start();
    } catch {
      /* A missing incidental sound must never interrupt a puzzle. */
    }
  }
  async suspend() {
    this.generation++;
    this.key = '';
    for (const source of this.musicSources) {
      try {
        source.stop();
      } catch {
        /* Already stopped. */
      }
    }
    this.beds = [];
    this.musicSources.clear();
    for (const source of this.voices) {
      try {
        source.stop();
      } catch {
        /* Already stopped. */
      }
    }
    this.voices.clear();
    if (this.context?.state === 'running') await this.context.suspend();
  }
  async dispose() {
    await this.suspend();
    await this.context?.close();
  }
}
