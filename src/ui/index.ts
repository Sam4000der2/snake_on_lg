import type { DiagnosticSnapshot, UiCommand, ViewPort } from '../app/index.ts';
export { createClassicUi } from './classic.ts';

interface MenuItem { readonly label: string; readonly command: UiCommand }
const homeItems: readonly MenuItem[] = [
  { label: 'Bewegungsprobe starten', command: 'start' },
  { label: 'Speicher prüfen', command: 'storage' },
  { label: 'Ton prüfen', command: 'audio' },
  { label: 'Geräteinfo', command: 'info' },
  { label: 'App verlassen', command: 'exit' },
];
function content(state: DiagnosticSnapshot): { title: string; description: string; items: readonly MenuItem[] } {
  switch (state.route) {
    case 'home': return {
      title: 'Die Plattform kennenlernen',
      description: 'Prüfe deine Fernbedienung und die TV-Funktionen. Danach bauen wir auf dieser Basis das Spiel.',
      items: state.canReturn ? [...homeItems.slice(0, -1), { label: 'Zum Spiel', command: 'classic' }] : homeItems,
    };
    case 'motion': return {
      title: state.running ? 'Die Schlange hört auf dich.' : 'Eine kurze Pause.',
      description: state.message,
      items: [
        { label: state.running ? 'Pausieren' : 'Fortsetzen', command: state.running ? 'pause' : 'resume' },
        { label: 'Zurück zum Menü', command: 'home' },
      ],
    };
    case 'storage': return {
      title: 'Bleibt der Testwert erhalten?',
      description: 'Wert speichern, App schließen und neu öffnen. Der Zähler sollte erhalten bleiben.',
      items: [
        { label: 'Testwert speichern (+1)', command: 'save' },
        { label: 'Gespeicherten Wert laden', command: 'reload' },
        { label: 'Zurück zum Menü', command: 'home' },
      ],
    };
    case 'audio': return {
      title: 'Ein kleiner Klangtest.',
      description: 'Ein kurzer, leiser Ton prüft die Audiowiedergabe. Die TV-Lautstärke regelt die Fernbedienung.',
      items: [
        { label: 'Testton abspielen', command: 'beep' },
        { label: state.saved.muted ? 'Ton einschalten' : 'Stummschalten', command: 'mute' },
        { label: 'Zurück zum Menü', command: 'home' },
      ],
    };
    case 'info': return {
      title: 'Dein Gerät im Blick.',
      description: 'Firmware und installierte webOS-Version bitte zusätzlich in den TV-Einstellungen nachsehen.',
      items: [{ label: 'Zurück zum Menü', command: 'home' }],
    };
    case 'exit': return {
      title: 'App verlassen?',
      description: 'Die Bewegungsprobe bleibt angehalten. Auf dem TV wird die App geschlossen.',
      items: [
        { label: 'Zurück zum Menü', command: 'home' },
        { label: 'App jetzt schließen', command: 'confirmExit' },
      ],
    };
  }
}
function required<T extends HTMLElement>(doc: Document, id: string): T {
  const element = doc.getElementById(id);
  if (!element) throw new Error('Oberflächenelement fehlt: ' + id);
  return element as T;
}
export function createUi(doc: Document, onPointerCommand: (command: UiCommand) => void): ViewPort & {
  resize(width: number, height: number): void;
  invalidate(): void;
} {
  const stage = required(doc, 'stage');
  const menu = required(doc, 'menu');
  const title = required(doc, 'panel-title');
  const description = required(doc, 'panel-description');
  const detail = required(doc, 'panel-detail');
  const status = required(doc, 'motion-status');
  const environment = required(doc, 'environment');
  const log = required(doc, 'event-log');
  const fps = required(doc, 'fps');
  let currentItems: readonly MenuItem[] = [];
  let menuKey = '';
  let selected = 0;
  const focus = () => {
    const buttons = menu.querySelectorAll<HTMLButtonElement>('button');
    buttons.forEach((button, index) => {
      button.classList.toggle('selected', index === selected);
      button.tabIndex = index === selected ? 0 : -1;
    });
    buttons[selected]?.focus({ preventScroll: true });
  };
  return {
    invalidate(): void { menuKey = ''; },
    resize(width, height) {
      stage.style.setProperty('--scale', String(Math.min(width / 1920, height / 1080)));
    },
    update(state) {
      stage.dataset.mode = 'diagnostics';
      stage.dataset.expanded = 'false';
      required(doc, 'mode-label').textContent = 'TV-DIAGNOSE';
      required(doc, 'board-title').textContent = 'Bewegungsprobe';
      required(doc, 'control-hint').textContent = 'Steuerkreuz lenkt · OK pausiert · Zurück navigiert';
      const section = content(state);
      title.textContent = section.title;
      description.textContent = section.description;
      environment.textContent = state.platform.environment;
      status.textContent = state.running ? 'IN BEWEGUNG' : 'ANGEHALTEN';
      status.classList.toggle('active', state.running);
      fps.textContent = state.fps ? state.fps + ' FPS' : 'FPS –';
      const nextKey = state.route + ':' + state.running + ':' + state.saved.muted;
      if (nextKey !== menuKey) {
        menuKey = nextKey;
        currentItems = section.items;
        selected = 0;
        menu.replaceChildren();
        currentItems.forEach((item, index) => {
          const button = doc.createElement('button');
          button.type = 'button';
          button.dataset.command = item.command;
          button.textContent = item.label;
          button.addEventListener('focus', () => {
            selected = index;
            menu.querySelectorAll('button').forEach((entry, itemIndex) => entry.classList.toggle('selected', index === itemIndex));
          });
          button.addEventListener('click', () => onPointerCommand(item.command));
          menu.append(button);
        });
        focus();
      }
      detail.textContent = state.route === 'storage'
        ? 'Gespeicherter Testzähler: ' + state.saved.probeCount + '\n' + state.storageMessage
        : state.route === 'audio'
          ? state.audioMessage + '\n' + (state.saved.muted ? 'Ton: aus' : 'Ton: an')
          : state.route === 'info'
            ? state.platform.environment + ' · Fenster ' + state.platform.viewport +
              '\nApp-Fläche: 1920 × 1080\n' + state.platform.userAgent
            : state.route === 'exit' ? state.message
              : 'Grafik- und Eingabeprobe · 180 ms pro Schritt\nNoch keine Kollisionen oder Punkte.';
      log.replaceChildren(...(state.events.length ? state.events : ['Noch keine Tasteneingabe. Pfeile, OK und Zurück ausprobieren.']).map(text => {
        const line = doc.createElement('li');
        line.textContent = text;
        return line;
      }));
      stage.dataset.route = state.route;
      stage.dataset.running = String(state.running);
    },
    moveFocus(direction) {
      if (!currentItems.length) return;
      selected = (selected + (direction === 'up' || direction === 'left' ? -1 : 1) + currentItems.length) % currentItems.length;
      focus();
    },
    selectedCommand: () => currentItems[selected]?.command,
  };
}
