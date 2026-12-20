import type { ClassicCommand, ClassicSnapshot, ClassicViewPort } from '../app/index.ts';
import { CAMERA_NAMES, CONTROL_NAMES, DIFFICULTY_NAMES, MOVE_INTERVALS, SNAKE_COLOR_NAMES, SNAKE_PATTERN_NAMES } from '../settings/index.ts';
import { ARENAS, LEVELS } from '../levels/index.ts';

interface MenuItem { readonly command: ClassicCommand; readonly label: string }
function section(state: ClassicSnapshot): { title: string; description: string; detail: string; items: readonly MenuItem[] } {
  const back: MenuItem = { command: 'home', label: 'Hauptmenü' };
  switch (state.route) {
    case 'home': return {
      title: 'Kleiner Garten. Großer Appetit.',
      description: 'Ein sonniger Obstgarten, saftige Früchte und eine ziemlich hungrige Schlange. Bereit für eine Runde?',
      detail: 'Frucht für Frucht zum Bestwert.\nDeine Schlange, dein Tempo, deine Steuerung.' + (state.saved.legacyHighScores ? '\nBestwerte bis 0.2: ' + Math.max(...Object.values(state.saved.legacyHighScores)) + ' · archiviert' : ''),
      items: [
        { command: 'start', label: 'Classic spielen' },
        { command: 'adventure', label: 'Abenteuer · Level ' + (Math.floor(state.saved.adventureLevel / 10) + 1) + ' · Arena ' + (state.saved.adventureLevel % 10 + 1) },
        ...(state.saved.adventureLevel ? [{ command: 'newAdventure' as const, label: 'Abenteuer von vorne' }] : []),
        { command: 'custom', label: 'Benutzerdefiniert' }, { command: 'settings', label: 'Einstellungen' },
        { command: 'help', label: 'So wird gespielt' }, { command: 'diagnostics', label: 'TV-Diagnose' },
        { command: 'exit', label: 'App verlassen' },
      ],
    };
    case 'game': {
      const phase = state.round.phase;
      if (phase === 'over') return {
        title: state.round.game.status === 'won' ? state.round.mode === 'adventure' ? 'Das Gartentor ist offen!' : 'Das ganze Feld gehört dir.' : 'Eine Runde geht noch.',
        description: state.round.game.status === 'won' ? state.round.mode === 'adventure' ? state.round.levelIndex === LEVELS.length - 1 ? 'Alle fünf Level-Stufen geschafft! Ego-Kamera freigeschaltet.' : 'Der nächste Garten wartet auf dich.' : 'Alle Felder gefüllt. Geschafft!' :
          ({ wall: 'Die Wand war im Weg.', self: 'Du hast deinen eigenen Körper getroffen.', obstacle: 'Eine Gartenmauer war im Weg.', time: 'Die Zeit ist abgelaufen.', trapped: 'Du bist in einer Sackgasse gelandet.' }[state.round.game.collision ?? 'wall']),
        detail: 'Ergebnis: ' + state.round.game.score + ' Punkte.\n' + state.storageMessage,
        items: [
          ...(state.round.mode === 'adventure' && state.round.game.status === 'won' && state.round.levelIndex < LEVELS.length - 1 ? [{ command: 'nextLevel' as const, label: 'Nächster Garten' }] : []),
          { command: 'start', label: 'Erneut spielen' }, back,
        ],
      };
      return {
        title: phase === 'paused' ? 'Eine kurze Pause.' : phase === 'ready' ? 'Gleich geht es los.' : state.round.mode === 'adventure' ? state.round.levelName : 'Immer der nächsten Frucht nach.',
        description: phase === 'paused' ? state.message || 'Die Runde wartet auf dich.' :
          phase === 'ready' ? 'Drei, zwei, eins. Danach bewegt sich die Schlange.' : state.round.mode === 'adventure' ? 'Wachse auf ' + state.round.game.rules.targetLength + ' Segmente. Erreiche dann das Gartentor, bevor die Zeit abläuft.' : state.saved.controlMode === 'follow' ? 'Die Schlange folgt dem Zeiger im Spielfeld. OK oder Zurück pausiert.' : state.saved.controlMode === 'pointer' ? 'Zeiger über dem Spielfeld bewegen. OK oder Zurück pausiert.' : 'Steuerkreuz lenkt. OK oder Zurück pausiert.',
        detail: phase === 'paused' ? 'Fortsetzen beginnt mit einem neuen Countdown.' :
          'Steuerung: ' + CONTROL_NAMES[state.saved.controlMode] + (state.saved.controlMode === 'pointer' ? ' · Empfindlichkeit ' + state.saved.pointerSensitivity + '/5' : ''),
        items: [
          { command: phase === 'paused' ? 'resume' : 'pause', label: phase === 'paused' ? 'Fortsetzen' : 'Pausieren' },
          { command: 'restart', label: 'Neu starten' }, back,
          ...(phase === 'paused' ? [{ command: 'fullscreen' as const, label: state.saved.fullscreen ? 'Vollbild: an' : 'Vollbild: aus' }] : []),
        ],
      };
    }
    case 'settings': return {
      title: 'Deine Steuerung. Dein Tempo.',
      description: 'Steuerkreuz, Zeigerbewegung oder direkt dem Zeiger folgen. Empfindlichkeit gilt für Zeigerbewegungen.',
      detail: MOVE_INTERVALS[state.saved.difficulty] + ' ms pro Schritt.\n' + state.storageMessage,
      items: [
        { command: 'difficulty', label: 'Tempo: ' + DIFFICULTY_NAMES[state.saved.difficulty] },
        { command: 'controls', label: 'Steuerung: ' + CONTROL_NAMES[state.saved.controlMode] },
        { command: 'sensitivity', label: 'Zeiger-Empfindlichkeit: ' + state.saved.pointerSensitivity + '/5' },
        { command: 'speedUp', label: 'Beschleunigen beim Halten: ' + (state.saved.speedUp ? 'an' : 'aus') },
        { command: 'mute', label: state.saved.muted ? 'Ton: aus' : 'Ton: an' },
        { command: 'presentation', label: 'Bild und Ton' }, back,
      ],
    };
    case 'presentation': return {
      title: 'Mach den Garten zu deinem.',
      description: 'Farbe und Muster ändern nur das Aussehen. Im Vollbild gehört die Bühne dem Spielfeld.',
      detail: 'Musik: Greensleeves · Traditional (gemeinfrei).\n' + (state.saved.muted ? 'Gesamter Ton ist ausgeschaltet.\n' : '') + (state.message || state.storageMessage) + (state.saved.adventureCompleted ? '\nEgo-Kamera freigeschaltet.' : '\nEgo-Kamera: nach Level 5, Arena 10.'),
      items: [
        { command: 'camera', label: 'Kamera: ' + CAMERA_NAMES[state.saved.camera] },
        { command: 'overview', label: 'Übersicht: ' + (state.saved.overview ? 'an' : 'aus') },
        { command: 'snakeColor', label: 'Schlange: ' + SNAKE_COLOR_NAMES[state.saved.snakeColor] },
        { command: 'snakePattern', label: 'Muster: ' + SNAKE_PATTERN_NAMES[state.saved.snakePattern] },
        { command: 'fullscreen', label: state.saved.fullscreen ? 'Vollbild: an' : 'Vollbild: aus' },
        { command: 'music', label: state.saved.music ? 'Musik: an' : 'Musik: aus' },
        { command: 'musicVolume', label: 'Musiklautstärke: ' + state.saved.musicVolume + ' %' },
        { command: 'effectsVolume', label: 'Effektlautstärke: ' + state.saved.effectsVolume + ' %' },
        { command: 'settings', label: 'Zurück zu Einstellungen' },
      ],
    };
    case 'custom': return {
      title: 'Dein Garten. Deine Regeln.',
      description: 'Karte, Früchte, Mauern und Extras einstellen – oder eine zufällige Kombination ausprobieren.',
      detail: 'Classic-Kollisionen: Wand und Körper beenden die Runde.\nPilz: Stopp und Kürzung · Schnecke/Blitz: Tempo · Serum: Biss · Pfeil: Brücke · Wirbel: Umkehr · Diät: Kürzen.',
      items: [
        { command: 'startCustom', label: 'Runde starten' },
        { command: 'customLayout', label: 'Karte: ' + ARENAS[state.saved.custom.layout]!.name },
        { command: 'customFruits', label: 'Früchte: ' + ({ 1: 'Classic · 1', 3: 'Plenty · 2–5', 5: 'Eden · 5–10' }[state.saved.custom.fruits] ?? '') },
        { command: 'customGrowth', label: 'Wachstum: ' + (state.saved.custom.growth === 'random' ? 'Zufall · 1–5' : 'Classic · 1') },
        { command: 'customObstacles', label: 'Hindernisse: ' + (state.saved.custom.obstacles ? 'an' : 'aus') },
        { command: 'customItems', label: 'Power-ups: ' + (state.saved.custom.items ? 'an' : 'aus') },
        { command: 'customWrap', label: 'Randdurchgang: ' + (state.saved.custom.wrap ? 'an' : 'aus') },
        { command: 'customTime', label: 'Zeitlimit: ' + (state.saved.custom.seconds ? state.saved.custom.seconds + ' s' : 'ohne') },
        { command: 'customRandom', label: 'Zufällige Einstellungen' }, back,
      ],
    };
    case 'help': return {
      title: 'Vier Richtungen reichen.',
      description: 'Bei „Zeiger folgen“ wird die Cursorposition zum Ziel. Die Schlange fährt weiter und kreist nach Ankunft; keine Garantie für einen freien Weg.',
      detail: 'Classic: Frucht +5 Punkte / +1 Segment.\nAbenteuer: Ziellänge erreichen, dann ins Tor.\nAbenteuer: Wandkontakt wirft zurück; Körperbiss kürzt. Sackgasse/Zeitablauf verliert.\nPilz: Stopp und Kürzung · Schnecke/Blitz: Tempo · Serum: Biss · Pfeil: Brücke · Wirbel: Umkehr · Diät: Kürzen.\nBenutzerdefiniert: deine Regeln wählen.\nAcht Körpernachbarn zerstören Steine/Kisten.\nDraufsicht: vier Richtungen; Verfolger/Ego: links/rechts drehen, hoch beschleunigen.\nOK / Zurück: Pause oder Fortsetzen.',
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
      stage.dataset.expanded = String(state.saved.fullscreen && (state.route === 'game' || state.route === 'discard'));
      stage.dataset.skin = state.saved.snakeColor;
      stage.dataset.camera = state.saved.camera;
      const modeName = state.round.mode === 'classic' ? 'Classic' : state.round.mode === 'adventure' ? 'Abenteuer' : 'Benutzerdefiniert';
      required(doc, 'mode-label').textContent = state.route === 'home' ? 'DREI WEGE DURCH DEN GARTEN' : modeName.toUpperCase();
      required(doc, 'board-title').textContent = modeName;
      required(doc, 'control-hint').textContent = state.saved.controlMode === 'follow' ? 'Zeiger folgen · OK pausiert · Zurück navigiert' : state.saved.controlMode === 'pointer'
        ? 'Zeigerbewegung über dem Spielfeld lenkt · OK pausiert'
        : state.saved.camera === 'top' ? 'Steuerkreuz lenkt · Halten beschleunigt · OK pausiert' : 'Links/Rechts drehen · Hoch halten beschleunigt · OK pausiert';
      required(doc, 'environment').textContent = modeName + ' · ' + DIFFICULTY_NAMES[state.saved.difficulty];
      title.textContent = page.title;
      description.textContent = page.description;
      detail.textContent = page.detail;
      const difficulty = state.round.phase === 'idle' ? state.saved.difficulty : state.round.difficulty;
      score.textContent = String(state.route === 'game' || state.route === 'discard' ? state.round.game.score : 0);
      best.textContent = String(state.round.mode === 'classic' ? state.saved.highScores[difficulty] : state.saved.modeHighScores[state.round.mode]);
      tempo.textContent = DIFFICULTY_NAMES[difficulty];
      required(doc, 'game-direction').textContent = { up: '↑', down: '↓', left: '←', right: '→' }[state.round.game.direction];
      const phase = state.round.phase;
      const seconds = Math.ceil((state.round.remainingMs ?? 0) / 1000);
      const remaining = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
      required(doc, 'round-info').textContent = state.route === 'game' || state.route === 'discard' ? [
        state.round.mode === 'adventure' ? 'Level ' + (Math.floor(state.round.levelIndex / 10) + 1) + '/5 · Arena ' + (state.round.levelIndex % 10 + 1) + '/10' + ' · Länge ' + state.round.game.snake.length + '/' + state.round.game.rules.targetLength : 'Länge ' + state.round.game.snake.length,
        state.round.remainingMs !== null ? 'Zeit ' + remaining : '',
        state.round.game.stunMs > 0 ? 'Stillstand ' + (state.round.game.stunMs / 1000).toFixed(1) + ' s' : state.round.game.effect === 'slow' ? 'Schnecke ' + Math.ceil(state.round.game.effectMs / 1000) + ' s' : state.round.game.effect === 'fast' ? 'Blitz ' + Math.ceil(state.round.game.effectMs / 1000) + ' s' : state.round.boosting ? 'Beschleunigt' : '',
        state.round.game.serum ? 'Serum bereit' : '', state.round.game.arrow ? 'Pfeil bereit' : '', state.round.game.snake.some(c => c.raised) ? 'Körperbrücke' : '',
      ].filter(Boolean).join(' · ') : 'Äpfel, Birnen & Kirschen · Ein sonniger Garten voller Möglichkeiten';
      status.textContent = phase === 'ready' ? 'START IN ' + state.round.countdown :
        phase === 'playing' ? 'SPIELT' : phase === 'paused' ? 'PAUSE' :
          phase === 'over' ? state.round.game.status === 'won' ? 'GESCHAFFT' : 'GAME OVER' : 'BEREIT';
      status.classList.toggle('active', phase === 'playing');
      const next = [state.route, phase, state.saved.difficulty, state.saved.muted, state.pending, state.round.mode, state.saved.adventureLevel, JSON.stringify(state.saved.custom)].join(':');
      const nextKey = next + ':' + state.saved.controlMode + ':' + state.saved.pointerSensitivity + ':' +
        [state.saved.snakeColor, state.saved.snakePattern, state.saved.music, state.saved.musicVolume, state.saved.effectsVolume, state.saved.fullscreen, state.saved.camera, state.saved.overview, state.saved.adventureCompleted, state.saved.speedUp].join(':');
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
