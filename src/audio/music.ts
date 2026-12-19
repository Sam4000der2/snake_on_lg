// Traditional Greensleeves, public-domain melody. Own simplified plucked arrangement.
// Provenance and public-domain evidence: docs/MUSIC.md, THIRD_PARTY.md.
export const MUSIC_TITLE = 'Greensleeves · Traditional (gemeinfrei)';
export const MUSIC_SAMPLE_RATE = 22050;
type Note = readonly [midi: number, eighths: number];
const melody: readonly Note[] = [
  [69, 1], [72, 2], [74, 1], [76, 1.5], [77, 0.5], [76, 1],
  [74, 2], [71, 1], [67, 1.5], [69, 0.5], [71, 1],
  [72, 2], [69, 1], [69, 1.5], [68, 0.5], [69, 1],
  [71, 2], [68, 1], [64, 2], [69, 1],
  [72, 2], [74, 1], [76, 1.5], [77, 0.5], [76, 1],
  [74, 2], [71, 1], [67, 1.5], [69, 0.5], [71, 1],
  [72, 1.5], [71, 0.5], [69, 1], [68, 1.5], [66, 0.5], [68, 1], [69, 5],
  [79, 3], [79, 1.5], [77, 0.5], [76, 1],
  [74, 2], [71, 1], [67, 1.5], [69, 0.5], [71, 1],
  [72, 2], [69, 1], [69, 1.5], [68, 0.5], [69, 1], [71, 2], [68, 1], [64, 3],
  [79, 3], [79, 1.5], [77, 0.5], [76, 1],
  [74, 2], [71, 1], [67, 1.5], [69, 0.5], [71, 1],
  [72, 1.5], [71, 0.5], [69, 1], [68, 1.5], [66, 0.5], [68, 1], [69, 5], [0, 1],
];
export function synthesizeMusic(sampleRate = MUSIC_SAMPLE_RATE): Float32Array {
  if (!Number.isInteger(sampleRate) || sampleRate < 8000 || sampleRate > 48000) throw new RangeError('Invalid sample rate.');
  const eighth = 60 / 112 / 2;
  const duration = melody.reduce((sum, note) => sum + note[1] * eighth, 0);
  const samples = new Float32Array(Math.ceil(duration * sampleRate));
  const add = (midi: number, start: number, length: number, level: number) => {
    if (!midi) return;
    const frequency = 440 * 2 ** ((midi - 69) / 12);
    const offset = Math.round(start * sampleRate);
    const count = Math.min(Math.floor(length * sampleRate), samples.length - offset);
    for (let i = 0; i < count; i++) {
      const t = i / sampleRate;
      const fade = Math.min(1, t / 0.008, (length - t) / 0.035);
      const wave = Math.sin(t * frequency * Math.PI * 2) + 0.22 * Math.sin(t * frequency * Math.PI * 4);
      samples[offset + i] = (samples[offset + i] ?? 0) + wave * Math.max(0, fade) * Math.exp(-t * 3.2) * level;
    }
  };
  let time = 0;
  for (const [midi, length] of melody) { add(midi, time, length * eighth * 0.95, 0.32); time += length * eighth; }
  const roots = [45, 48, 43, 40, 45, 48, 40, 45];
  for (let beat = 0; beat * eighth < duration; beat += 2) {
    const root = roots[Math.floor(beat / 6) % roots.length] ?? 45;
    add(root + (beat % 6 === 0 ? 0 : 7), beat * eighth, eighth * 1.8, 0.16);
  }
  return samples;
}
