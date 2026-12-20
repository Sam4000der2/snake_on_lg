import { MUSIC_SAMPLE_RATE, synthesizeMusic } from './music.ts';
export { MUSIC_TITLE, MUSIC_SAMPLE_RATE, synthesizeMusic } from './music.ts';

export interface AudioPort { beep(): Promise<string>; stop(): void }
export interface GameAudioOptions { readonly music: boolean; readonly musicVolume: number; readonly effectsVolume: number }
export type SoundCue = 'countdown' | 'start' | 'eat' | 'lose' | 'win' | 'gate' | 'crush' | 'spawn';
export interface AudioLocation { readonly pan: number; readonly distance: number; readonly special: boolean }
export interface GameAudioPort extends AudioPort {
  locate?(location: AudioLocation): void;
  begin(options: GameAudioOptions): Promise<string>;
  cue(sound: SoundCue): void;
}
export function createAudio(createContext: () => AudioContext): GameAudioPort {
  let context: AudioContext | undefined;
  let musicBuffer: AudioBuffer | undefined;
  let generation = 0;
  let wantsAudio = false;
  let effectsVolume = 0.6;
  let musicSource: AudioBufferSourceNode | undefined;
  const playing = new Set<AudioScheduledSourceNode>();
  const track = (source: AudioScheduledSourceNode, volume: GainNode, panner?: StereoPannerNode) => {
    playing.add(source);
    source.onended = () => { playing.delete(source); source.disconnect(); volume.disconnect(); panner?.disconnect(); };
  };
  const tone = (frequency: number, at: number, duration: number, level: number, pan?: number) => {
    if (!context || level <= 0) return;
    const oscillator = context.createOscillator(), volume = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(level, at + 0.012);
    volume.gain.linearRampToValueAtTime(0, at + duration);
    oscillator.connect(volume);
    const panner = pan !== undefined && typeof context.createStereoPanner === 'function' ? context.createStereoPanner() : undefined;
    if (panner) { panner.pan.value = Math.max(-1, Math.min(1, pan!)); volume.connect(panner); panner.connect(context.destination); }
    else volume.connect(context.destination);
    track(oscillator, volume, panner); oscillator.start(at); oscillator.stop(at + duration + 0.01);
  };
  const stop = () => {
    generation++; wantsAudio = false;
    for (const source of playing) { try { source.stop(); } catch { /* Already ended. */ } }
    playing.clear();
    musicSource = undefined;
    if (context) void context.suspend().catch(() => undefined);
  };
  const resume = async () => {
    const request = ++generation;
    wantsAudio = true;
    context ??= createContext();
    const active = context;
    await active.resume();
    if (request !== generation) {
      if (!wantsAudio) void active.suspend().catch(() => undefined);
      return false;
    }
    return true;
  };
  return {
    stop,
    async beep() {
      try {
        if (!await resume()) return 'Testton abgebrochen.';
        tone(620, context!.currentTime, 0.22, 0.08);
        return 'Kurzer Testton ausgelöst. Hörbarkeit bitte am TV prüfen.';
      } catch { return 'Audio konnte nicht gestartet werden. Die Probe bleibt bedienbar.'; }
    },
    async begin(options) {
      stop();
      const request = generation + 1;
      effectsVolume = Math.max(0, Math.min(100, options.effectsVolume)) / 100;
      try {
        if (!await resume()) return 'Audio abgebrochen.';
        if (options.music && options.musicVolume > 0) {
          if (!musicBuffer) {
            const samples = synthesizeMusic();
            musicBuffer = context!.createBuffer(1, samples.length, MUSIC_SAMPLE_RATE);
            musicBuffer.copyToChannel(samples, 0);
          }
          const source = context!.createBufferSource(), volume = context!.createGain();
          source.buffer = musicBuffer; source.loop = true;
          musicSource = source;
          volume.gain.value = Math.max(0, Math.min(100, options.musicVolume)) / 100 * 0.3;
          source.connect(volume); volume.connect(context!.destination);
          track(source, volume); source.start();
        }
        return 'Musik und Spieleffekte bereit.';
      } catch { if (request === generation) stop(); return 'Audio nicht verfügbar. Spielen bleibt möglich.'; }
    },
    locate(location) {
      if (!context || !wantsAudio || context.state !== 'running') return;
      tone(location.special ? 659 : 523, context.currentTime, 0.065, effectsVolume * 0.045 / (1 + Math.max(0, location.distance) / 8), location.pan);
    },
    cue(sound) {
      if (sound === 'lose' || sound === 'win') {
        // A terminal cue must invalidate a resume that has not completed yet.
        generation++;
        wantsAudio = context?.state === 'running';
      }
      if (!context || !wantsAudio || context.state !== 'running') return;
      if ((sound === 'lose' || sound === 'win') && musicSource) {
        try { musicSource.stop(); } catch { /* Already ended. */ }
        musicSource = undefined;
      }
      const notes = { gate: [523, 784, 1047], crush: [196, 123], spawn: [880], countdown: [440], start: [523, 659, 784], eat: [784, 1047], lose: [330, 247, 165], win: [523, 659, 784, 1047] }[sound];
      notes.forEach((frequency, index) => tone(frequency, context!.currentTime + index * 0.075, sound === 'lose' ? 0.18 : 0.09, effectsVolume * 0.12));
    },
  };
}
