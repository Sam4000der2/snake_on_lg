import { createClassicApp, createDiagnosticApp } from './app/index.ts';
import { screenTarget } from './camera/index.ts';
import { createAudio } from './audio/index.ts';
import { attachInput, attachPointer } from './input/index.ts';
import { createFrameClock } from './loop/index.ts';
import { createFullscreen, createPlatform } from './platform/index.ts';
import { createRenderer } from './render/index.ts';
import { createStorage } from './storage/index.ts';
import { createClassicUi, createUi } from './ui/index.ts';

declare const __APP_VERSION__: string;

function start(): void {
  const version = document.getElementById('version');
  if (version) version.textContent = 'v' + __APP_VERSION__;
  const canvas = document.getElementById('probe');
  if (!(canvas instanceof HTMLCanvasElement)) throw new Error('Die Zeichenfläche fehlt.');
  const clock = createFrameClock();
  const platform = createPlatform(window, document);
  const display = createFullscreen(document);
  const drawing = createRenderer(canvas);
  const storage = createStorage(() => window.localStorage);
  const audio = createAudio(() => new AudioContext());
  let input: ReturnType<typeof attachInput> | undefined;
  let pointer: ReturnType<typeof attachPointer> | undefined;
  let mode: 'classic' | 'diagnostics' = 'classic';
  let classicApp: ReturnType<typeof createClassicApp>;
  let diagnosticApp: ReturnType<typeof createDiagnosticApp>;
  const diagnosticUi = createUi(document, command => {
    if (mode === 'diagnostics' && !input?.shouldIgnoreClick()) diagnosticApp.command(command);
  });
  const classicUi = createClassicUi(document, command => {
    if (mode === 'classic' && !input?.shouldIgnoreClick()) classicApp.command(command);
  });
  const resize = () => {
    diagnosticUi.resize(window.innerWidth, window.innerHeight);
    pointer?.clear();
  };
  resize();
  window.addEventListener('resize', resize);
  const active = () => mode === 'classic' ? classicApp : diagnosticApp;
  const resetTiming = () => { clock.reset(); pointer?.clear(); };
  const clearInput = () => { input?.clear(); pointer?.clear(); };
  diagnosticApp = createDiagnosticApp({
    view: diagnosticUi, drawing, storage, audio, platform, resetTiming, clearInput,
    onReturn: () => {
      mode = 'classic';
      classicUi.invalidate();
      classicApp.activate();
    },
  });
  classicApp = createClassicApp({
    view: classicUi, drawing, storage, audio, platform, display, random: Math.random, resetTiming, clearInput,
    openDiagnostics: () => {
      mode = 'diagnostics';
      diagnosticUi.invalidate();
      diagnosticApp.command('reload');
      diagnosticApp.command('home');
      clock.reset();
    },
  });
  input = attachInput(document, {
    action: action => active().input(action),
    trace: text => { if (mode === 'diagnostics') diagnosticApp.trace(text); },
  }, () => performance.now());
  pointer = attachPointer(canvas, () => {
    const state = classicApp.snapshot();
    return {
      enabled: mode === 'classic' && state.route === 'game' && state.round.phase === 'playing' && state.saved.controlMode !== 'dpad',
      follow: state.saved.controlMode === 'follow',
      sensitivity: state.saved.pointerSensitivity,
    };
  }, direction => classicApp.input({ kind: 'direction', direction, source: 'pointer' }), () => performance.now(), position => {
    const camera = classicApp.snapshot().saved.camera;
    classicApp.input({ kind: 'target', position, project: (game, point) => screenTarget(game, camera, point, canvas.width, canvas.height) });
  });
  const pauseFromPointer = () => {
    const state = classicApp.snapshot();
    if (mode === 'classic' && !input?.shouldIgnoreClick() && state.route === 'game' &&
        (state.round.phase === 'playing' || state.round.phase === 'ready')) classicApp.command('pause');
  };
  canvas.addEventListener('click', pauseFromPointer);
  const unsubscribe = platform.subscribeInactive(reason => active().inactive(reason));
  const unsubscribePointer = platform.subscribePointerReset(() => pointer?.clear());
  const fullscreenChanged = () => {
    if (!document.fullscreenElement) active().inactive('Vollbild verlassen');
    else resetTiming();
    resize();
  };
  document.addEventListener('fullscreenchange', fullscreenChanged);
  let disposed = false;
  let frameId = 0;
  let samples = 0;
  let sampleStarted: number | undefined;
  const frame = (timestamp: number) => {
    if (disposed) return;
    const timing = clock.frame(timestamp);
    if (timing.interrupted) active().inactive('Längere Bildunterbrechung');
    active().frame(timing.elapsedMs);
    pointer?.sync();
    if (!document.hidden) {
      sampleStarted ??= timestamp;
      samples++;
      if (timestamp - sampleStarted >= 1000) {
        if (mode === 'diagnostics') diagnosticApp.reportFps(samples * 1000 / (timestamp - sampleStarted));
        sampleStarted = timestamp;
        samples = 0;
      }
    } else {
      sampleStarted = undefined;
      samples = 0;
    }
    frameId = window.requestAnimationFrame(frame);
  };
  frameId = window.requestAnimationFrame(frame);
  window.addEventListener('pagehide', event => {
    if (event.persisted) {
      active().inactive('Seite im Hintergrund');
      return;
    }
    disposed = true;
    window.cancelAnimationFrame(frameId);
    input?.dispose();
    pointer?.dispose();
    canvas.removeEventListener('click', pauseFromPointer);
    unsubscribe();
    unsubscribePointer();
    document.removeEventListener('fullscreenchange', fullscreenChanged);
    classicApp.dispose();
    diagnosticApp.dispose();
    window.removeEventListener('resize', resize);
  });
}
try { start(); }
catch (error) {
  const message = error instanceof Error ? error.message : 'Unbekannter Startfehler.';
  document.body.textContent = 'Snake on LG konnte nicht starten: ' + message;
}
