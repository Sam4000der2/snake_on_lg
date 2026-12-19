import { createDiagnosticApp } from './app/index.ts';
import { createAudio } from './audio/index.ts';
import { attachInput } from './input/index.ts';
import { createFrameClock } from './loop/index.ts';
import { createPlatform } from './platform/index.ts';
import { createRenderer } from './render/index.ts';
import { createStorage } from './storage/index.ts';
import { createUi } from './ui/index.ts';

declare const __APP_VERSION__: string;

function start(): void {
  const version = document.getElementById('version');
  if (version) version.textContent = 'P0 · ' + __APP_VERSION__;
  const canvas = document.getElementById('probe');
  if (!(canvas instanceof HTMLCanvasElement)) throw new Error('Die Zeichenfläche fehlt.');
  const clock = createFrameClock();
  const platform = createPlatform(window, document);
  let input: ReturnType<typeof attachInput> | undefined;
  let app: ReturnType<typeof createDiagnosticApp>;
  const ui = createUi(document, command => {
    if (!input?.shouldIgnoreClick()) app.command(command);
  });
  const resize = () => ui.resize(window.innerWidth, window.innerHeight);
  resize();
  window.addEventListener('resize', resize);
  app = createDiagnosticApp({
    view: ui,
    drawing: createRenderer(canvas),
    storage: createStorage(() => window.localStorage),
    audio: createAudio(() => new AudioContext()),
    platform,
    resetTiming: () => clock.reset(),
    clearInput: () => input?.clear(),
  });
  input = attachInput(document, { action: action => app.input(action), trace: text => app.trace(text) }, () => performance.now());
  const unsubscribe = platform.subscribeInactive(reason => app.inactive(reason));
  let disposed = false;
  let frameId = 0;
  let samples = 0;
  let sampleStarted: number | undefined;
  const frame = (timestamp: number) => {
    if (disposed) return;
    const timing = clock.frame(timestamp);
    if (timing.interrupted) app.inactive('Längere Bildunterbrechung');
    app.frame(timing.elapsedMs);
    if (!document.hidden) {
      sampleStarted ??= timestamp;
      samples++;
      if (timestamp - sampleStarted >= 1000) {
        app.reportFps(samples * 1000 / (timestamp - sampleStarted));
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
      app.inactive('Seite im Hintergrund');
      return;
    }
    disposed = true;
    window.cancelAnimationFrame(frameId);
    input?.dispose();
    unsubscribe();
    app.dispose();
    window.removeEventListener('resize', resize);
  });
}
try { start(); }
catch (error) {
  const message = error instanceof Error ? error.message : 'Unbekannter Startfehler.';
  document.body.textContent = 'Snake on LG konnte nicht starten: ' + message;
}
