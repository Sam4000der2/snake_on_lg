import type { ClassicCommand, ClassicSnapshot, ClassicViewPort } from '../app/index.ts';
import { CONTROL_NAMES, DIFFICULTY_NAMES, MOVE_INTERVALS } from '../settings/index.ts';

interface MenuItem { readonly command: ClassicCommand; readonly label: string }
function section(state: ClassicSnapshot): { title: string; description: string; detail: string; items: readonly MenuItem[] } {
  const back: MenuItem = { command: 'home', label: 'Hauptmenü' };
  switch (state.route) {
    case 'home': return {
      title: 'Noch ein Apfel. Noch ein Punkt.',
      description: 'Sammle Früchte, lass die Schlange wachsen und finde deinen Weg. Wähle deine Steuerung in den Einstellungen.',
      detail: 'Jede Frucht gibt 10 Punkte. Wände und der eigene Körper beenden die Runde.',
      items: [
        { command: 'start', label: 'Spielen' }, { command: 'settings', label: 'Einstellungen' },
        { command: 'help', label: 'So wird gespielt' }, { command: 'diagnostics', label: 'TV-Diagnose' },
        { command: 'exit', label: 'App verlassen' },
      ],
    };
    case 'game': {
      const phase = state.round.phase;
      if (phase === 'over') return {
        title: state.round.game.status === 'won' ? 'Das ganze Feld gehört dir.' : 'Eine Runde geht noch.',
        description: state.round.game.status === 'won' ? 'Alle Felder gefüllt. Geschafft!' :
          state.round.game.collision === 'wall' ? 'Die Wand war im Weg.' : 'Du hast deinen eigenen Körper getroffen.',
        detail: 'Ergebnis: ' + state.round.game.score + ' Punkte.\n' + state.storageMessage,
        items: [{ command: 'start', label: 'Erneut spielen' }, back],
      };
      return {
        title: phase === 'paused' ? 'Eine kurze Pause.' : phase === 'ready' ? 'Gleich geht es los.' : 'Immer der nächsten Frucht nach.',
        description: phase === 'paused' ? state.message || 'Die Runde wartet auf dich.' :
          phase === 'ready' ? 'Drei, zwei, eins. Danach bewegt sich die Schlange.' : state.saved.controlMode === 'pointer' ? 'Zeiger über dem Spielfeld bewegen. OK oder Zurück pausiert.' : 'Steuerkreuz lenkt. OK oder Zurück pausiert.',
        detail: phase === 'paused' ? 'Fortsetzen beginnt mit einem neuen Countdown.' :
          'Steuerung: ' + CONTROL_NAMES[state.saved.controlMode] + (state.saved.controlMode === 'pointer' ? ' · Empfindlichkeit ' + state.saved.pointerSensitivity + '/5' : ''),
        items: [
          { command: phase === 'paused' ? 'resume' : 'pause', label: phase === 'paused' ? 'Fortsetzen' : 'Pausieren' },
          { command: 'restart', label: 'Neu starten' }, back,
        ],
      };
    }
    case 'settings': return {
      title: 'Deine Steuerung. Dein Tempo.',
      description: 'Steuerkreuz oder Zeigerbewegung wählen. Empfindlichkeit 1 reagiert ruhig, 5 auf kleine Bewegungen.',
      detail: MOVE_INTERVALS[state.saved.difficulty] + ' ms pro Schritt.\n' + state.storageMessage,
      items: [
        { command: 'difficulty', label: 'Tempo: ' + DIFFICULTY_NAMES[state.saved.difficulty] },
        { command: 'controls', label: 'Steuerung: ' + CONTROL_NAMES[state.saved.controlMode] },
        { command: 'sensitivity', label: 'Zeiger-Empfindlichkeit: ' + state.saved.pointerSensitivity + '/5' },
        { command: 'mute', label: state.saved.muted ? 'Ton: aus' : 'Ton: an' }, back,
      ],
    };
    case 'help': return {
      title: 'Vier Richtungen reichen.',
      description: 'Steuerung in Einstellungen wählen. Beim Zeiger eine deutliche Bewegung über dem Spielfeld machen; die erste Position dient als Ausgangspunkt.',
      detail: 'Direktes Umdrehen ist gesperrt.\nFrucht: +10 Punkte, +1 Segment.\nWand oder Körper: Game over.\nOK / Zurück: Pause oder Fortsetzen.\nMenüs: immer per Steuerkreuz oder Zeiger.',
      items: [back],
    };
    case 'discard': return {
      title: state.pending === 'restart' ? 'Von vorne anfangen?' : 'Zum Hauptmenü zurück?',
      description: 'Diese Runde wird dabei beendet. Dein gespeicherter Bestwert bleibt erhalten.',
      detail: state.message,
      items: [
        { command: 'cancel', label: 'Runde behalten' },
        { command: 'confirmDiscard', label: state.pending === 'restart' ? 'Neu starten' : 'Runde verlassen' },
      ],
    };
    case 'exit': return {
      title: 'App verlassen?',
      description: 'Auf dem TV wird die App geschlossen. Bestwerte und Einstellungen bleiben gespeichert.',
      detail: state.message,
      items: [{ command: 'cancel', label: 'Zurück zum Menü' }, { command: 'confirmExit', label: 'App jetzt schließen' }],
    };
  }
}
function required(doc: Document, id: string): HTMLElement {
  const element = doc.getElementById(id);
  if (!element) throw new Error('Oberflächenelement fehlt: ' + id);
  return element;
}
export function createClassicUi(doc: Document, onPointerCommand: (command: ClassicCommand) => void): ClassicViewPort & { invalidate(): void } {
  const stage = required(doc, 'stage');
  const menu = required(doc, 'menu');
  const title = required(doc, 'panel-title');
  const description = required(doc, 'panel-description');
  const detail = required(doc, 'panel-detail');
  const status = required(doc, 'motion-status');
  const score = required(doc, 'score');
  const best = required(doc, 'best');
  const tempo = required(doc, 'game-tempo');
  let key = '';
  let pageKey = '';
  let items: readonly MenuItem[] = [];
  let selected = 0;
  let lastMove = -Infinity;
  const focus = () => {
    const buttons = menu.querySelectorAll<HTMLButtonElement>('button');
    buttons.forEach((button, index) => {
      button.classList.toggle('selected', index === selected);
      button.tabIndex = index === selected ? 0 : -1;
    });
    buttons[selected]?.focus({ preventScroll: true });
  };
  return {
    invalidate(): void { key = ''; pageKey = ''; },
    update(state) {
      const page = section(state);
      stage.dataset.mode = 'classic';
      stage.dataset.route = state.route;
      stage.dataset.phase = state.round.phase;
      stage.dataset.running = String(state.round.phase === 'playing');
      required(doc, 'mode-label').textContent = 'CLASSIC';
      required(doc, 'board-title').textContent = 'Classic';
      required(doc, 'control-hint').textContent = state.saved.controlMode === 'pointer'
        ? 'Zeigerbewegung über dem Spielfeld lenkt · OK pausiert'
        : 'Steuerkreuz lenkt · OK pausiert · Zurück navigiert';
      required(doc, 'environment').textContent = 'Classic · ' + DIFFICULTY_NAMES[state.saved.difficulty];
      title.textContent = page.title;
      description.textContent = page.description;
      detail.textContent = page.detail;
      const difficulty = state.round.phase === 'idle' ? state.saved.difficulty : state.round.difficulty;
      score.textContent = String(state.route === 'game' || state.route === 'discard' ? state.round.game.score : 0);
      best.textContent = String(state.saved.highScores[difficulty]);
      tempo.textContent = DIFFICULTY_NAMES[difficulty];
      required(doc, 'game-direction').textContent = { up: '↑', down: '↓', left: '←', right: '→' }[state.round.game.direction];
      const phase = state.round.phase;
      status.textContent = phase === 'ready' ? 'START IN ' + state.round.countdown :
        phase === 'playing' ? 'SPIELT' : phase === 'paused' ? 'PAUSE' :
          phase === 'over' ? state.round.game.status === 'won' ? 'GESCHAFFT' : 'GAME OVER' : 'BEREIT';
      status.classList.toggle('active', phase === 'playing');
      const next = [state.route, phase, state.saved.difficulty, state.saved.muted, state.pending].join(':');
      const nextKey = next + ':' + state.saved.controlMode + ':' + state.saved.pointerSensitivity;
      if (nextKey === key) return;
      key = nextKey;
      const nextPage = [state.route, phase, state.pending].join(':');
      const selectedCommand = pageKey === nextPage ? items[selected]?.command : undefined;
      pageKey = nextPage;
      items = page.items;
      selected = Math.max(0, items.findIndex(item => item.command === selectedCommand));
      menu.replaceChildren();
      items.forEach((item, index) => {
        const button = doc.createElement('button');
        button.type = 'button';
        button.dataset.command = item.command;
        button.textContent = item.label;
        button.addEventListener('focus', () => {
          selected = index;
          menu.querySelectorAll('button').forEach((entry, itemIndex) => entry.classList.toggle('selected', itemIndex === index));
        });
        button.addEventListener('mouseenter', () => button.focus({ preventScroll: true }));
        button.addEventListener('click', () => onPointerCommand(item.command));
        menu.append(button);
      });
      focus();
    },
    moveFocus(direction, repeat = false): void {
      const now = performance.now();
      if (!items.length || (repeat && now - lastMove < 140)) return;
      lastMove = now;
      selected = (selected + (direction === 'up' || direction === 'left' ? -1 : 1) + items.length) % items.length;
      focus();
    },
    selectedCommand: () => items[selected]?.command,
  };
}
