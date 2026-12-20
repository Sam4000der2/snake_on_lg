import { progressPage } from './progress.ts';
import { baseMs } from '../play/index.ts';
import type { ClassicCommand, ClassicSnapshot, ClassicViewPort } from '../app/index.ts';
import { CAMERA_NAMES, CONTROL_NAMES, DIFFICULTY_NAMES, SNAKE_COLOR_NAMES, SNAKE_PATTERN_NAMES } from '../settings/index.ts';
import { objective, rulePage } from './rules.ts';
import { LEVELS } from '../levels/index.ts';

interface MenuItem { readonly command: ClassicCommand; readonly label: string }
function section(state: ClassicSnapshot): { title: string; description: string; detail: string; items: readonly MenuItem[] } {
  const back: MenuItem = { command: 'home', label: 'Hauptmenü' };
  const modes: MenuItem[] = [
    { command: 'start', label: 'Classic spielen' },
    { command: 'campaign', label: 'Abenteuer · Level ' + (Math.floor(state.saved.adventureLevel / 10) + 1) + ' · Arena ' + (state.saved.adventureLevel % 10 + 1) },
    { command: 'custom', label: 'Benutzerdefiniert' },
  ];
  switch (state.route) {
    case 'newGame': return {
      title: 'Neues Spiel', description: 'Wähle deinen Spielmodus.',
      detail: 'Classic · Sammle Früchte und überlebe möglichst lange.\n\nAbenteuer · Spiele mit Tor und Zeitlimit oder entspannt mit Fruchtziel.\n\nBenutzerdefiniert · Bestimme Karte, Regeln und Ziel.',
      items: [...modes, back],
    };
    case 'profile': case 'tiers': case 'records': case 'load': case 'instructions': return progressPage(state);
    case 'home': return {
      title: 'Hauptmenü', description: '',
      detail: state.saved.legacyHighScores ? 'Archiv bis 0.2 · ' + Math.max(...Object.values(state.saved.legacyHighScores)) + ' Punkte' : '',
      items: [
        ...(Object.keys(state.saved.slots).length ? [{ command: 'load' as const, label: 'Fortsetzen' }] : []),
        ...(state.saved.reference ? [{ command: 'newGame' as const, label: 'Neues Spiel' }] : modes),
        { command: 'settings', label: 'Einstellungen' },
        { command: 'help', label: 'So wird gespielt' }, { command: 'records', label: 'Bestwerte' }, { command: 'diagnostics', label: 'TV-Diagnose' },
        { command: 'exit', label: 'App verlassen' },
      ],
    };
    case 'game': {
      const phase = state.round.phase;
      if (phase === 'over') return {
        title: state.round.game.status === 'won' ? state.round.mode === 'adventure' ? 'Arena geschafft!' : 'Geschafft!' : 'Eine Runde geht noch.',
        description: state.round.game.status === 'won' ? state.round.mode === 'adventure' ? state.round.levelIndex === LEVELS.length - 1 ? 'Alle fünf Level-Stufen geschafft! Ego-Kamera freigeschaltet.' : 'Der nächste Garten wartet auf dich.' : state.round.game.rules.goal === 'endless' ? 'Alle Felder gefüllt.' : 'Ziel erreicht · ' + objective(state) :
          ({ wall: 'Die Wand war im Weg.', self: 'Du hast deinen eigenen Körper getroffen.', obstacle: 'Eine Gartenmauer war im Weg.', time: 'Die Zeit ist abgelaufen.', trapped: 'Du bist in einer Sackgasse gelandet.' }[state.round.game.collision ?? 'wall']),
        detail: 'Ergebnis: ' + state.round.game.score + ' Punkte.\n' + state.storageMessage,
        items: [
          ...(state.round.mode === 'adventure' && state.round.game.status === 'won' && state.round.levelIndex < LEVELS.length - 1 ? [{ command: 'nextLevel' as const, label: 'Nächster Garten' }] : []),
          { command: 'start', label: 'Erneut spielen' },
          ...(state.round.mode === 'adventure' && !state.round.relaxed && state.round.game.status === 'lost' ?
            [{ command: 'relaxed' as const, label: 'Entspannt versuchen' }] : []),
          ...(state.round.mode === 'custom' ? [{ command: 'custom' as const, label: 'Regeln ändern' }] : []), back,
        ],
      };
      return {
        title: phase === 'paused' ? 'Eine kurze Pause.' : phase === 'ready' ? 'Gleich geht es los.' : state.round.mode === 'adventure' ? state.round.levelName : state.round.mode === 'custom' ? 'Deine Runde' : 'Classic',
        description: phase === 'paused' ? state.message || 'Die Runde wartet auf dich.' :
          phase === 'ready' && state.message.startsWith('Torbonus') ? state.message :
          state.round.game.rules.goal !== 'endless' ? objective(state) :
            'Früchte sammeln und wachsen. OK oder Zurück pausiert.',
        detail: phase === 'paused' ? 'Fortsetzen beginnt mit einem neuen Countdown.' :
          state.round.mode === 'custom' ? 'Körper · ' + (state.round.game.rules.cutOnBite ? 'Kürzen' : 'Spielende') +
            '     Wand · ' + (state.round.game.rules.stunOnWall ? 'Betäubung' : 'Spielende') +
            '\nFutter · ' + ({ 1: 'Classic', 5: 'Plenty', 10: 'Eden' }[state.round.game.rules.maxFood] ?? '') +
            '     Wachstum · ' + (state.round.game.rules.growth === 'random' ? 'Zufall' : 'Classic') +
            '\nPower-ups · ' + (state.round.game.rules.items ? 'an' : 'aus') +
            '     Boost · ' + (state.round.speedUp ? 'an' : 'aus') +
            '     Hindernisse · ' + (state.round.custom.obstacles ? 'an' : 'aus') +
            '\nRanddurchgang · ' + (state.round.game.rules.wrap ? 'an' : 'aus') :
          'Steuerung: ' + CONTROL_NAMES[state.saved.controlMode] + (state.saved.controlMode === 'pointer' ? ' · Empfindlichkeit ' + state.saved.pointerSensitivity + '/5' : ''),
        items: [
          { command: phase === 'paused' ? 'resume' : 'pause', label: phase === 'paused' ? 'Fortsetzen' : 'Pausieren' },
          ...(phase === 'paused' ? [{ command: 'saveHome' as const, label: 'Speichern und zurück' }] : []),
          { command: 'restart', label: 'Neu starten' }, back,
          ...(phase === 'paused' && state.practice ? [{ command: 'grow' as const, label: 'Wachsen' },
            ...(state.round.mode === 'adventure' ? [{ command: 'skip' as const, label: 'Arena überspringen' }] : [])] : []),
          ...(phase === 'paused' ? [{ command: 'fullscreen' as const, label: state.saved.fullscreen ? 'Vollbild: an' : 'Vollbild: aus' }] : []),
        ],
      };
    }
    case 'settings': return {
      title: 'Einstellungen',
      description: 'Steuerkreuz, Zeigerbewegung oder direkt dem Zeiger folgen. Empfindlichkeit gilt für Zeigerbewegungen.',
      detail: baseMs(state.saved.difficulty, state.saved.reference) + ' ms pro Schritt · ' +
        (state.saved.reference ? 'Abenteuer mit Boost, Classic ohne Boost.' : 'TV-Arcade mit schnellem Grundtempo.'),
      items: [
        { command: 'difficulty', label: 'Tempo: ' + DIFFICULTY_NAMES[state.saved.difficulty] },
        { command: 'controls', label: 'Steuerung: ' + CONTROL_NAMES[state.saved.controlMode] },
        { command: 'sensitivity', label: 'Zeiger-Empfindlichkeit: ' + state.saved.pointerSensitivity + '/5' },
        { command: 'speedUp', label: (state.saved.reference ? 'Boost bei Custom-Vorgabe: ' : 'Beschleunigen beim Halten: ') + (state.saved.speedUp ? 'an' : 'aus') },
        { command: 'mute', label: state.saved.muted ? 'Ton: aus' : 'Ton: an' },
        { command: 'presentation', label: 'Bild und Ton' },
        { command: 'reference', label: 'Spielweise: ' + (state.saved.reference ? 'Klassisch' : 'TV-Arcade') }, back,
      ],
    };
    case 'presentation': return {
      title: 'Bild und Ton',
      description: '',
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
    case 'campaign': case 'custom': case 'collisions': case 'arena': case 'goals': return rulePage(state);
    case 'help': return {
      title: 'So wird gespielt',
      description: 'OK oder Zurück pausiert. In der Verfolgeransicht mit Links und Rechts abbiegen.',
      detail: 'Classic · 5 Punkte pro Frucht. Meide Körper und Wände.\n\nAbenteuer · Entspannt Früchte sammeln oder die Ziellänge erreichen und ins angezeigte Tor fahren.\n\nPilz stoppt und kürzt. Schnecke und Blitz ändern das Tempo. Serum erlaubt einen Biss, Pfeil eine Brücke, Wirbel kehrt um, Diät kürzt.\n\nUmschließe Steine und Kisten mit acht Körperfeldern.',
      items: [{ command: 'instructions', label: 'Runden und Ziele' }, back],
    };
    case 'replace': return {
      title: 'Spielstand ersetzen?',
      description: 'Eine neue Runde ersetzt den gespeicherten Stand in diesem Modus.',
      detail: 'Deine Bestwerte und freigeschalteten Level bleiben erhalten.',
      items: [{ command: 'cancel', label: 'Spielstand behalten' }, { command: 'confirmReplace', label: 'Neue Runde starten' }],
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
      const playing = state.route === 'game' || state.route === 'discard';
      const custom = ['custom', 'arena', 'goals', 'collisions'].includes(state.route);
      const preview = custom || state.route === 'campaign';
      stage.dataset.preview = String(!playing);
      required(doc, 'mode-label').textContent = playing ? (state.round.relaxed ? 'ABENTEUER · ENTSPANNT' : modeName.toUpperCase()) :
        custom && state.route !== 'custom' ? 'BENUTZERDEFINIERT' : state.route === 'presentation' ? 'EINSTELLUNGEN' : '';
      required(doc, 'environment').textContent = DIFFICULTY_NAMES[playing ? state.round.difficulty : state.saved.difficulty] + '  /  ' + CAMERA_NAMES[state.saved.camera];
      required(doc, 'board-title').textContent = playing ? modeName : preview ? 'Arenavorschau' : 'Obstgarten';
      required(doc, 'control-hint').textContent = state.saved.controlMode === 'follow' ? 'Zeiger folgen · OK pausiert · Zurück navigiert' : state.saved.controlMode === 'pointer'
        ? 'Zeigerbewegung über dem Spielfeld lenkt · OK pausiert'
        : ((state.saved.camera === 'top' || state.saved.camera === 'fixed') ? 'Steuerkreuz lenkt' + (state.round.speedUp ? ' · Halten beschleunigt' : '') :
          'Links/Rechts drehen' + (state.round.speedUp ? ' · Hoch halten beschleunigt' : '')) + ' · OK pausiert';
      if (!playing) required(doc, 'control-hint').textContent = '↑ ↓  Auswählen          OK  Bestätigen          Zurück  Menüebene';
      if (playing && state.round.game.rules.reference && state.round.mode === 'classic' && state.saved.controlMode === 'dpad')
        required(doc, 'control-hint').textContent = (['fixed', 'top'].includes(state.saved.camera) ? 'Steuerkreuz lenkt' : 'Links/Rechts drehen') + ' · OK pausiert';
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
        (state.round.mode === 'adventure' ? 'Level ' + (Math.floor(state.round.levelIndex / 10) + 1) + '/5 · Arena ' + (state.round.levelIndex % 10 + 1) + '/10 · ' : '') + objective(state),
        state.round.remainingMs !== null ? 'Zeit ' + remaining : '',
        state.round.game.stunMs > 0 ? 'Stillstand ' + (state.round.game.stunMs / 1000).toFixed(1) + ' s' : state.round.game.effect === 'slow' ? 'Schnecke ' + Math.ceil(state.round.game.effectMs / 1000) + ' s' : state.round.game.effect === 'fast' ? 'Blitz ' + Math.ceil(state.round.game.effectMs / 1000) + ' s' : state.round.boosting ? 'Beschleunigt' : '',
        state.round.game.serum ? 'Serum bereit' : '', state.round.game.arrow ? 'Pfeil bereit' : '', state.round.game.snake.some(c => c.raised) ? 'Körperbrücke' : '',
      ].filter(Boolean).join(' · ') : '';
      status.textContent = phase === 'ready' ? 'START IN ' + state.round.countdown :
        phase === 'playing' ? 'SPIELT' : phase === 'paused' ? 'PAUSE' :
          phase === 'over' ? state.round.game.status === 'won' ? 'GESCHAFFT' : 'GAME OVER' : 'BEREIT';
      status.classList.toggle('active', phase === 'playing');
      const next = [state.route, state.letter, state.draft, state.campaignIndex, state.saved.reference, phase, state.saved.difficulty, state.saved.muted, state.pending, state.round.mode, state.saved.adventureLevel, JSON.stringify(state.saved.custom)].join(':');
      const nextKey = next + ':' + state.saved.controlMode + ':' + state.saved.pointerSensitivity + ':' +
        [state.saved.snakeColor, state.saved.snakePattern, state.saved.music, state.saved.musicVolume, state.saved.effectsVolume, state.saved.fullscreen, state.saved.camera, state.saved.overview, state.saved.adventureCompleted, state.saved.speedUp].join(':');
      if (nextKey === key) return;
      key = nextKey;
      const nextPage = [state.route, phase, state.pending].join(':');
      const prior = pageKey.split(':')[0];
      const selectedCommand = pageKey === nextPage ? items[selected]?.command :
        state.route === 'custom' && ['arena', 'collisions', 'goals'].includes(prior!) ? prior :
          state.route === 'settings' && prior === 'presentation' ? 'presentation' : undefined;
      pageKey = nextPage;
      items = page.items;
      selected = Math.max(0, items.findIndex(item => item.command === selectedCommand));
      menu.replaceChildren();
      items.forEach((item, index) => {
        const button = doc.createElement('button');
        button.type = 'button';
        button.dataset.command = item.command;
        const [name, value] = item.label.split(': ');
        button.setAttribute('aria-label', item.label);
        const label = doc.createElement('span');
        label.textContent = name!;
        button.append(label);
        if (value) {
          const choice = doc.createElement('strong');
          choice.textContent = value;
          button.append(choice);
        } else if (item.label !== 'Zurück' && ['newGame', 'records', 'load', 'tiers', 'settings', 'presentation', 'arena', 'collisions', 'goals', 'custom', 'campaign', 'help', 'diagnostics'].includes(item.command)) {
          button.classList.add('submenu');
        }
        button.addEventListener('focus', () => {
          selected = index;
          menu.querySelectorAll('button').forEach((entry, itemIndex) => entry.classList.toggle('selected', itemIndex === index));
        });
        button.addEventListener('mousemove', () => button.focus({ preventScroll: true }));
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
