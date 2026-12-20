import type { AudioPort } from '../audio/index.ts';
import type { InputAction } from '../input/index.ts';
import type { PlatformInfo, PlatformPort } from '../platform/index.ts';
import { createProbe, PROBE_INTERVAL_MS, stepProbe } from '../probe/index.ts';
import type { Direction, ProbeState } from '../probe/index.ts';
import type { SavedData, StoragePort } from '../storage/index.ts';
export { createClassicApp } from './classic.ts';
export type { ClassicSnapshot, ClassicCommand, ClassicViewPort, ClassicDrawingPort } from './classic.ts';

export type Route = 'home' | 'motion' | 'storage' | 'audio' | 'info' | 'exit';
export type UiCommand = 'start' | 'pause' | 'resume' | 'home' | 'storage' |
  'save' | 'reload' | 'audio' | 'beep' | 'mute' | 'info' | 'exit' | 'confirmExit' | 'classic';
export interface DiagnosticSnapshot {
  readonly route: Route;
  readonly running: boolean;
  readonly message: string;
  readonly saved: SavedData;
  readonly storageMessage: string;
  readonly audioMessage: string;
  readonly events: readonly string[];
  readonly platform: PlatformInfo;
  readonly fps: number;
  readonly canReturn: boolean;
}
export interface ViewPort {
  update(snapshot: DiagnosticSnapshot): void;
  moveFocus(direction: Direction): void;
  selectedCommand(): UiCommand | undefined;
}
export interface DrawingPort {
  draw(state: ProbeState, running: boolean): void;
}
export interface DiagnosticDependencies {
  readonly view: ViewPort;
  readonly drawing: DrawingPort;
  readonly storage: StoragePort;
  readonly audio: AudioPort;
  readonly platform: PlatformPort;
  readonly resetTiming: () => void;
  readonly clearInput: () => void;
  readonly onReturn?: () => void;
}
export function createDiagnosticApp(ports: DiagnosticDependencies) {
  const initial = ports.storage.load();
  let state: DiagnosticSnapshot = {
    route: 'home', running: false, message: 'Bereit für die erste TV-Probe.',
    saved: initial.data, storageMessage: initial.message,
    audioMessage: 'OK auf „Testton“ gibt Audio frei.',
    events: [], platform: ports.platform.info(), fps: 0, canReturn: Boolean(ports.onReturn),
  };
  let probe = createProbe();
  let accumulatedMs = 0;
  let audioRequest = 0;
  const refresh = () => ports.view.update(state);
  const stop = () => {
    accumulatedMs = 0;
    audioRequest++;
    ports.audio.stop();
    ports.resetTiming();
    state = { ...state, running: false };
  };
  const navigate = (route: Route) => {
    stop();
    state = { ...state, route, platform: ports.platform.info() };
    refresh();
  };
  const run = (restart: boolean) => {
    stop();
    if (restart) probe = createProbe();
    state = { ...state, route: 'motion', running: true, message: 'Steuerkreuz lenkt. OK oder Zurück pausiert.' };
    refresh();
  };
  const command = (value: UiCommand): void => {
    switch (value) {
      case 'classic': stop(); ports.onReturn?.(); return;
      case 'start': run(true); return;
      case 'resume': run(false); return;
      case 'pause':
        stop();
        state = { ...state, message: 'Manuell pausiert. Fortsetzen startet ohne Nachholbewegung.' };
        refresh();
        return;
      case 'home': navigate('home'); return;
      case 'storage': navigate('storage'); return;
      case 'audio': navigate('audio'); return;
      case 'info': navigate('info'); return;
      case 'exit': navigate('exit'); return;
      case 'confirmExit':
        stop();
        state = { ...state, message: ports.platform.requestExit() };
        refresh();
        return;
      case 'save': {
        const saved = { ...state.saved, probeCount: state.saved.probeCount + 1 };
        const result = ports.storage.save(saved);
        state = { ...state, saved: result.data, storageMessage: result.message };
        refresh();
        return;
      }
      case 'reload': {
        const result = ports.storage.load();
        state = { ...state, saved: result.data, storageMessage: result.message };
        refresh();
        return;
      }
      case 'mute': {
        ports.audio.stop();
        audioRequest++;
        const result = ports.storage.save({ ...state.saved, muted: !state.saved.muted });
        state = { ...state, saved: result.data, storageMessage: result.message,
          audioMessage: result.data.muted ? 'Ton stummgeschaltet.' : 'Ton eingeschaltet.' };
        refresh();
        return;
      }
      case 'beep': {
        if (state.saved.muted) {
          state = { ...state, audioMessage: 'Ton ist stummgeschaltet.' };
          refresh();
          return;
        }
        const request = ++audioRequest;
        void ports.audio.beep().then(message => {
          if (request !== audioRequest || state.route !== 'audio') return;
          state = { ...state, audioMessage: message };
          refresh();
        });
        return;
      }
    }
  };
  refresh();
  return {
    command,
    snapshot: () => state,
    probe: () => probe,
    input(action: InputAction): void {
      if (action.kind === 'hold') return;
      if (action.kind === 'target') return;
      if (action.kind === 'direction') {
        if (state.route === 'motion' && state.running) probe = { ...probe, direction: action.direction };
        else ports.view.moveFocus(action.direction);
      } else if (action.kind === 'confirm') {
        if (state.route === 'motion' && state.running) command('pause');
        else {
          const selected = ports.view.selectedCommand();
          if (selected) command(selected);
        }
      } else {
        if (state.route === 'home') command(state.canReturn ? 'classic' : 'exit');
        else if (state.route === 'motion') command(state.running ? 'pause' : 'resume');
        else command('home');
      }
    },
    inactive(reason: string): void {
      stop();
      ports.clearInput();
      state = { ...state, message: reason + '. Bitte ausdrücklich fortsetzen.',
        audioMessage: 'Audio angehalten.' };
      refresh();
    },
    trace(text: string): void {
      state = { ...state, events: [text, ...state.events].slice(0, 5) };
      refresh();
    },
    frame(elapsedMs: number): void {
      if (state.running) {
        accumulatedMs += elapsedMs;
        while (accumulatedMs >= PROBE_INTERVAL_MS) {
          probe = stepProbe(probe);
          accumulatedMs -= PROBE_INTERVAL_MS;
        }
      }
      ports.drawing.draw(probe, state.running);
    },
    reportFps(fps: number): void {
      state = { ...state, fps: Math.round(fps) };
      refresh();
    },
    dispose(): void { stop(); ports.clearInput(); },
  };
}
