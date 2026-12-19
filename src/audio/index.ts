export interface AudioPort {
  beep(): Promise<string>;
  stop(): void;
}
export function createAudio(createContext: () => AudioContext): AudioPort {
  let context: AudioContext | undefined;
  let generation = 0;
  let wantsAudio = false;
  const playing = new Set<OscillatorNode>();
  return {
    async beep() {
      const request = ++generation;
      wantsAudio = true;
      try {
        context ??= createContext();
        const activeContext = context;
        await activeContext.resume();
        if (request !== generation) {
          if (!wantsAudio) void activeContext.suspend().catch(() => undefined);
          return 'Testton abgebrochen.';
        }
        const oscillator = activeContext.createOscillator();
        const volume = activeContext.createGain();
        const start = activeContext.currentTime;
        oscillator.frequency.value = 620;
        volume.gain.setValueAtTime(0, start);
        volume.gain.linearRampToValueAtTime(0.08, start + 0.02);
        volume.gain.linearRampToValueAtTime(0, start + 0.22);
        oscillator.connect(volume);
        volume.connect(activeContext.destination);
        playing.add(oscillator);
        oscillator.onended = () => {
          playing.delete(oscillator);
          oscillator.disconnect();
          volume.disconnect();
        };
        oscillator.start(start);
        oscillator.stop(start + 0.24);
        return 'Kurzer Testton ausgelöst. Hörbarkeit bitte am TV prüfen.';
      } catch {
        return 'Audio konnte nicht gestartet werden. Die Probe bleibt bedienbar.';
      }
    },
    stop() {
      generation++;
      wantsAudio = false;
      for (const oscillator of playing) {
        try { oscillator.stop(); } catch { /* The scheduled stop may already have fired. */ }
      }
      playing.clear();
      if (context) void context.suspend().catch(() => undefined);
    },
  };
}
