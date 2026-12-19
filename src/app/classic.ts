import type { AudioPort } from '../audio/index.ts';
import type { GameConfig, RandomSource } from '../game/index.ts';
import type { Direction } from '../game/index.ts';
import type { InputAction } from '../input/index.ts';
import type { PlatformPort } from '../platform/index.ts';
import { createClassicSession } from '../play/index.ts';
import type { PlaySnapshot } from '../play/index.ts';
import { DIFFICULTIES, POINTER_SENSITIVITIES } from '../settings/index.ts';
import type { SavedData, StoragePort } from '../storage/index.ts';

export type ClassicRoute = 'home' | 'game' | 'settings' | 'help' | 'discard' | 'exit';
export type ClassicCommand = 'start' | 'pause' | 'resume' | 'restart' | 'home' |
  'settings' | 'difficulty' | 'controls' | 'sensitivity' | 'mute' | 'help' | 'diagnostics' | 'exit' |
  'confirmExit' | 'confirmDiscard' | 'cancel';
export interface ClassicSnapshot {
  readonly route: ClassicRoute;
  readonly round: PlaySnapshot;
  readonly saved: SavedData;
  readonly storageMessage: string;
  readonly message: string;
  readonly pending: 'restart' | 'home' | null;
}
export interface ClassicViewPort {
  update(snapshot: ClassicSnapshot): void;
  moveFocus(direction: Direction, repeat?: boolean): void;
  selectedCommand(): ClassicCommand | undefined;
}
export interface ClassicDrawingPort {
  drawGame(snapshot: ClassicSnapshot): void;
}
export interface ClassicDependencies {
  readonly view: ClassicViewPort;
  readonly drawing: ClassicDrawingPort;
  readonly storage: StoragePort;
  readonly audio: AudioPort;
  readonly platform: PlatformPort;
  readonly random: RandomSource;
  readonly config?: GameConfig;
  readonly resetTiming: () => void;
  readonly clearInput: () => void;
  readonly openDiagnostics: () => void;
}
export function createClassicApp(ports: ClassicDependencies) {
  const session = createClassicSession(ports.random, ports.config);
  const loaded = ports.storage.load();
  let saved = loaded.data;
  let storageMessage = loaded.message;
  let route: ClassicRoute = 'home';
  let pending: ClassicSnapshot['pending'] = null;
  let message = '';
  const snapshot = (): ClassicSnapshot => ({ route, round: session.snapshot(), saved, storageMessage, message, pending });
  const refresh = () => ports.view.update(snapshot());
  const silence = () => { ports.audio.stop(); ports.resetTiming(); };
  const save = (data: SavedData) => {
    const result = ports.storage.save(data);
    saved = result.data;
    storageMessage = result.message;
  };
  const recordScore = () => {
    const round = session.snapshot();
    if (round.game.score > saved.highScores[round.difficulty]) {
      save({ ...saved, highScores: { ...saved.highScores, [round.difficulty]: round.game.score } });
    }
  };
  const start = () => {
    silence();
    session.start(saved.difficulty);
    route = 'game';
    pending = null;
    message = '';
    refresh();
  };
  const pause = (reason: string) => {
    session.pause();
    silence();
    message = reason;
    refresh();
  };
  const home = () => {
    recordScore();
    session.leave();
    silence();
    route = 'home';
    pending = null;
    message = '';
    refresh();
  };
  const isLive = () => {
    const phase = session.snapshot().phase;
    return phase === 'playing' || phase === 'ready' || phase === 'paused';
  };
  const command = (value: ClassicCommand): void => {
    switch (value) {
      case 'start': if (route === 'home' || (route === 'game' && session.snapshot().phase === 'over')) start(); return;
      case 'pause': if (route === 'game' && isLive()) pause('Runde pausiert.'); return;
      case 'resume':
        if (route !== 'game' || session.snapshot().phase !== 'paused') return;
        silence(); session.resume(); message = ''; refresh(); return;
      case 'restart':
      case 'home':
        if (route === 'game' && isLive()) {
          session.pause(); silence();
          route = 'discard'; pending = value === 'restart' ? 'restart' : 'home';
          message = 'Die laufende Runde wird verworfen.';
          refresh();
        } else if (value === 'restart' && route === 'game') start();
        else if (value === 'home' && route !== 'discard') home();
        return;
      case 'confirmDiscard':
        if (route !== 'discard' || pending === null) return;
        if (pending === 'restart') start(); else home();
        return;
      case 'cancel':
        if (route === 'discard') { route = 'game'; pending = null; message = 'Runde bleibt pausiert.'; refresh(); }
        else if (route === 'exit') home();
        return;
      case 'settings':
      case 'help':
        if (route !== 'home') return;
        route = value; message = ''; refresh(); return;
      case 'difficulty': {
        if (route !== 'settings') return;
        const index = DIFFICULTIES.indexOf(saved.difficulty);
        const difficulty = DIFFICULTIES[(index + 1) % DIFFICULTIES.length] ?? 'normal';
        save({ ...saved, difficulty }); refresh(); return;
      }
      case 'mute':
        if (route !== 'settings') return;
        ports.audio.stop(); save({ ...saved, muted: !saved.muted }); refresh(); return;
      case 'controls':
        if (route !== 'settings') return;
        save({ ...saved, controlMode: saved.controlMode === 'dpad' ? 'pointer' : 'dpad' }); refresh(); return;
      case 'sensitivity': {
        if (route !== 'settings') return;
        const index = POINTER_SENSITIVITIES.indexOf(saved.pointerSensitivity);
        const pointerSensitivity = POINTER_SENSITIVITIES[(index + 1) % POINTER_SENSITIVITIES.length] ?? 3;
        save({ ...saved, pointerSensitivity }); refresh(); return;
      }
      case 'diagnostics':
        if (route !== 'home') return;
        silence(); ports.openDiagnostics(); return;
      case 'exit':
        if (route !== 'home') return;
        route = 'exit'; message = ''; silence(); refresh(); return;
      case 'confirmExit':
        if (route !== 'exit') return;
        silence(); message = ports.platform.requestExit(); refresh(); return;
    }
  };
  refresh();
  return {
    snapshot,
    command,
    activate(): void {
      const current = ports.storage.load();
      saved = current.data; storageMessage = current.message;
      home();
    },
    input(action: InputAction): void {
      const phase = session.snapshot().phase;
      if (action.kind === 'direction') {
        if (route === 'game' && (phase === 'playing' || phase === 'ready')) {
          const source = action.source === 'pointer' ? 'pointer' : 'dpad';
          if (saved.controlMode === source) session.turn(action.direction, action.repeat ?? false);
        } else if (action.source !== 'pointer') ports.view.moveFocus(action.direction, action.repeat ?? false);
      } else if (action.kind === 'confirm') {
        if (route === 'game' && (phase === 'playing' || phase === 'ready')) command('pause');
        else {
          const selected = ports.view.selectedCommand();
          if (selected) command(selected);
        }
      } else {
        if (route === 'home') command('exit');
        else if (route === 'discard' || route === 'exit') command('cancel');
        else if (route === 'game') command(phase === 'paused' ? 'resume' : phase === 'over' ? 'home' : 'pause');
        else command('home');
      }
    },
    inactive(reason: string): void {
      session.pause(); silence(); ports.clearInput();
      if (route === 'game' || route === 'discard') message = reason + '. Bitte ausdrücklich fortsetzen.';
      refresh();
    },
    frame(elapsedMs: number): void {
      const before = session.snapshot();
      const events = session.advance(elapsedMs);
      const after = session.snapshot();
      if (events.length) recordScore();
      if (after.phase === 'paused' && before.phase !== 'paused') {
        silence(); ports.clearInput(); message = 'Bildunterbrechung. Bitte ausdrücklich fortsetzen.';
      }
      if (before.game !== after.game || before.phase !== after.phase || before.countdown !== after.countdown || events.length) refresh();
      ports.drawing.drawGame(snapshot());
    },
    dispose(): void { session.pause(); silence(); ports.clearInput(); },
  };
}
