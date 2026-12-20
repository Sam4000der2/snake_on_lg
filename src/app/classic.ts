import type { GameAudioPort } from '../audio/index.ts';
import type { GameConfig, GameMode, RandomSource } from '../game/index.ts';
import type { Direction } from '../game/index.ts';
import type { InputAction } from '../input/index.ts';
import type { FullscreenPort, PlatformPort } from '../platform/index.ts';
import { createClassicSession } from '../play/index.ts';
import type { PlaySnapshot } from '../play/index.ts';
import { CAMERA_MODES, CONTROL_MODES, DIFFICULTIES, POINTER_SENSITIVITIES, SNAKE_COLORS, SNAKE_PATTERNS, VOLUME_STEPS } from '../settings/index.ts';
import type { SavedData, StoragePort } from '../storage/index.ts';
import { ARENAS, GOALS, GOAL_VALUES, LEVELS, randomCustom } from '../levels/index.ts';

export type ClassicRoute = 'newGame' | 'replace' | 'tiers' | 'records' | 'load' | 'profile' | 'instructions' | 'campaign' | 'arena' | 'collisions' | 'goals' | 'home' | 'game' | 'settings' | 'presentation' | 'custom' | 'help' | 'discard' | 'exit';
export type ClassicCommand = 'newGame' | 'confirmReplace' | 'tiers' | 'tier1' | 'tier2' | 'tier3' | 'tier4' | 'tier5' |
  'records' | 'profile' | 'letter' | 'addLetter' | 'erase' | 'applyName' | 'grow' | 'skip' |
  'load' | 'loadClassic' | 'loadAdventure' | 'loadCustom' | 'saveHome' | 'reference' | 'instructions' | 'start' | 'pause' | 'resume' | 'restart' | 'home' |
  'settings' | 'difficulty' | 'controls' | 'sensitivity' | 'mute' | 'help' | 'diagnostics' | 'exit' |
  'confirmExit' | 'confirmDiscard' | 'cancel' | 'presentation' | 'music' | 'musicVolume' | 'effectsVolume' | 'snakeColor' | 'snakePattern' | 'fullscreen' |
  'campaign' | 'relaxed' | 'relaxedRestart' | 'arena' | 'collisions' | 'goals' | 'customSpeed' | 'customCut' | 'customStun' | 'customGoal' | 'customValue' |
  'adventure' | 'newAdventure' | 'nextLevel' | 'custom' | 'startCustom' | 'customLayout' | 'customFruits' | 'customObstacles' | 'customItems' | 'customWrap' | 'customTime' | 'customRandom' | 'customGrowth' | 'camera' | 'overview' | 'speedUp';
export interface ClassicSnapshot {
  readonly route: ClassicRoute;
  readonly campaignIndex: number;
  readonly practice: boolean;
  readonly letter: string;
  readonly draft: string;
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
  drawGame(snapshot: ClassicSnapshot, elapsedMs: number): void;
}
export interface ClassicDependencies {
  readonly view: ClassicViewPort;
  readonly drawing: ClassicDrawingPort;
  readonly storage: StoragePort;
  readonly audio: GameAudioPort;
  readonly display: FullscreenPort;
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
  let replacement: { route: ClassicRoute; value: ClassicCommand; mode: GameMode } | null = null;
  let pending: ClassicSnapshot['pending'] = null;
  let message = '';
  let audioRun = 0;
  let disposed = false;
  let displayRun = 0;
  let locatorMs = 0;
  let roundCustom = saved.custom;
  let campaignIndex = saved.adventureLevel, practice = false;
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789# -_';
  let letterIndex = 0, draft = '';
  const snapshot = (): ClassicSnapshot => ({ route, campaignIndex, practice, draft, letter: alphabet[letterIndex]!, round: session.snapshot(), saved, storageMessage, message, pending });
  const refresh = () => ports.view.update(snapshot());
  const silence = () => { audioRun++; ports.audio.stop(); ports.resetTiming(); };
  const beginAudio = () => {
    if (saved.muted) return;
    const request = audioRun;
    void ports.audio.begin(saved).then(() => {
      if (request === audioRun && !disposed && session.snapshot().phase === 'ready') ports.audio.cue('countdown');
    });
  };
  const save = (data: SavedData) => {
    const result = ports.storage.save(data);
    if (result.ok || result.data === data) saved = result.data;
    storageMessage = result.message;
  };
  const recordScore = () => {
    const { game, mode, difficulty } = session.snapshot();
    const category = mode === 'classic' ? difficulty : mode;
    const best = mode === 'classic' ? saved.highScores[difficulty] : saved.modeHighScores[mode];
    if (!game.score || game.score < best || (game.score === best && game.status === 'running')) return;
    const dates = { ...saved.dates, [category]: Date.now() };
    if (mode === 'classic') save({ ...saved, dates, highScores: { ...saved.highScores, [difficulty]: game.score } });
    else save({ ...saved, dates, modeHighScores: { ...saved.modeHighScores, [mode]: game.score } });
  };
  const storeRound = () => {
    const round = session.snapshot();
    if (round.phase === 'idle' || round.phase === 'over') return;
    save({ ...saved, slots: { ...saved.slots, [round.mode]: session.checkpoint() } });
  };
  const dropSlot = (mode: GameMode) => {
    if (!saved.slots[mode]) return;
    const slots = { ...saved.slots };
    delete slots[mode];
    save({ ...saved, slots });
  };
  const start = (mode: GameMode = session.snapshot().mode,
    levelIndex = session.snapshot().phase === 'idle' ? saved.adventureLevel : session.snapshot().levelIndex,
    carryScore = 0, relaxed = session.snapshot().phase !== 'idle' && session.snapshot().relaxed,
    custom = session.snapshot().phase === 'idle' ? saved.custom : roundCustom, boosts?: number) => {
    const old = session.snapshot();
    const reference = old.phase === 'idle' ? saved.reference : old.reference;
    dropSlot(mode);
    silence();
    locatorMs = 0;
    session.setSpeedUp(mode === 'custom' ? custom.speedUp ?? saved.speedUp : reference ? mode === 'adventure' : saved.speedUp);
    roundCustom = custom;
    session.start(old.phase === 'idle' ? saved.difficulty : old.difficulty, {
      mode, levelIndex, custom, relaxed, reference, ...(boosts === undefined ? {} : { boosts }),
    }, carryScore);
    route = 'game';
    pending = null;
    message = '';
    beginAudio();
    if (saved.fullscreen) void ports.display.setFullscreen(true);
    refresh();
  };
  const pause = (reason: string) => {
    session.pause();
    storeRound();
    silence();
    message = reason;
    refresh();
  };
  const home = () => {
    if (session.snapshot().phase !== 'idle') recordScore();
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
    if (route === 'replace') {
      if (!replacement || (value !== 'confirmReplace' && value !== 'cancel')) return;
      const request = replacement;
      route = request.route;
      replacement = null;
      if (value === 'confirmReplace') { dropSlot(request.mode); command(request.value); }
      else refresh();
      return;
    }
    const mode = (route === 'home' || route === 'newGame') && value === 'start' ? 'classic' :
      (route === 'campaign' || route === 'home') && ['adventure', 'newAdventure', 'relaxed', 'relaxedRestart'].includes(value) ? 'adventure' :
      route === 'custom' && (value === 'startCustom' || value === 'customRandom') ? 'custom' : null;
    if (mode && saved.slots[mode]) {
      replacement = { route, value, mode };
      route = 'replace'; refresh(); return;
    }
    switch (value) {
      case 'newGame':
        if (route === 'home') { route = 'newGame'; refresh(); }
        return;
      case 'reference':
        if (route === 'settings') { save({ ...saved, reference: !saved.reference }); refresh(); }
        return;
      case 'load': case 'records':
        if (route === 'home' || route === 'profile') { route = value; message = ''; refresh(); }
        return;
      case 'profile':
        if (route === 'records') { draft = ''; letterIndex = 0; route = 'profile'; refresh(); }
        return;
      case 'letter': case 'addLetter': case 'erase': case 'applyName':
        if (route !== 'profile') return;
        if (value === 'letter') letterIndex = (letterIndex + 1) % alphabet.length;
        if (value === 'addLetter' && draft.length < 24) draft += alphabet[letterIndex];
        if (value === 'erase') draft = draft.slice(0, -1);
        if (value === 'applyName' && draft.trim()) {
          if (draft === '#12345') save({ ...saved, adventureLevel: Math.max(40, saved.adventureLevel) });
          else if (draft === '#fpCam') save({ ...saved, adventureCompleted: true });
          else if (draft === '#120178') practice = !practice;
          else save({ ...saved, player: draft.trim() });
          route = 'records'; message = 'Übernommen.';
        }
        refresh(); return;
      case 'grow': case 'skip': {
        const round = session.snapshot();
        if (!practice || route !== 'game' || round.phase !== 'paused') return;
        if (value === 'grow') { session.grow(); storeRound(); refresh(); }
        else if (round.mode === 'adventure') start('adventure', round.levelIndex === 49 ? 40 : round.levelIndex + 1, round.game.score);
        return;
      }
      case 'saveHome':
        if (route === 'game' && session.snapshot().phase === 'paused') { storeRound(); home(); }
        return;
      case 'loadClassic': case 'loadAdventure': case 'loadCustom': {
        const data = saved.slots[value === 'loadClassic' ? 'classic' : value === 'loadAdventure' ? 'adventure' : 'custom'];
        if (!data || route !== 'load') return;
        silence(); locatorMs = 0; roundCustom = data.custom;
        session.restore(data); route = 'game'; pending = null; message = '';
        if (saved.fullscreen) void ports.display.setFullscreen(true);
        beginAudio(); refresh(); return;
      }
      case 'instructions':
        if (route === 'help') { route = 'instructions'; refresh(); }
        return;
      case 'tiers':
        if (route === 'campaign') { route = 'tiers'; refresh(); }
        return;
      case 'tier1': case 'tier2': case 'tier3': case 'tier4': case 'tier5': {
        const level = (Number(value.slice(-1)) - 1) * 10;
        if (route === 'tiers' && level <= saved.adventureLevel) {
          campaignIndex = level; route = 'campaign'; refresh();
        }
        return;
      }
      case 'start': if (route === 'home' || route === 'newGame') start('classic'); else if (route === 'game' && session.snapshot().phase === 'over') start(); return;
      case 'campaign': if (route === 'home' || route === 'newGame' || route === 'tiers') { campaignIndex = saved.adventureLevel; route = 'campaign'; refresh(); } return;
      case 'adventure': case 'newAdventure': case 'relaxed': case 'relaxedRestart':
        if (route === 'game' && session.snapshot().phase === 'over' && session.snapshot().mode === 'adventure' && value === 'relaxed') {
          start('adventure', session.snapshot().levelIndex, 0, true);
        } else if (route === 'campaign' || route === 'home') {
          start('adventure', value === 'newAdventure' || value === 'relaxedRestart' ? 0 : route === 'home' ? saved.adventureLevel : campaignIndex, 0,
            value === 'relaxed' || value === 'relaxedRestart');
        }
        return;
      case 'nextLevel': {
        const round = session.snapshot();
        if (route === 'game' && round.mode === 'adventure' && round.game.status === 'won' && round.levelIndex < LEVELS.length - 1) start('adventure', round.levelIndex + 1, round.game.score);
        return;
      }
      case 'custom':
        if (route === 'game' && session.snapshot().phase === 'over' && session.snapshot().mode === 'custom') home();
        if (['home', 'newGame', 'arena', 'goals', 'collisions'].includes(route)) { route = 'custom'; refresh(); }
        return;
      case 'arena': case 'collisions': case 'goals':
        if (route === 'custom') { route = value; refresh(); }
        return;
      case 'startCustom': if (route === 'custom') start('custom'); return;
      case 'customRandom':
        if (route === 'custom') {
          const random = randomCustom(ports.random);
          if (saved.reference) {
            const { layout, fruits, growth, obstacles, items } = random;
            save({ ...saved, custom: { ...saved.custom, layout, fruits, growth, obstacles, items } });
            start('custom');
          } else start('custom', 0, 0, false, random);
        }
        return;
      case 'customSpeed': case 'customCut': case 'customStun': case 'customGoal': case 'customValue':
      case 'customGrowth': case 'customLayout': case 'customFruits': case 'customObstacles': case 'customItems': case 'customWrap': case 'customTime': {
        if (!['arena', 'collisions', 'goals'].includes(route)) return;
        const current = saved.custom;
        const cycle = (values: readonly number[], currentValue: number) => values[(values.indexOf(currentValue) + 1) % values.length]!;
        const goal = GOALS[(GOALS.indexOf(current.goal) + 1) % GOALS.length]!;
        const custom = { ...current,
          ...(value === 'customGoal' ? { goal, goalValue: GOAL_VALUES[goal][0]! } : {}),
          ...(value === 'customValue' ? { goalValue: cycle(GOAL_VALUES[current.goal], current.goalValue) } : {}),
          ...(value === 'customSpeed' ? { speedUp: current.speedUp === null ? true : current.speedUp ? false : null } : {}),
          ...(value === 'customCut' ? { cutOnBite: !current.cutOnBite } : {}),
          ...(value === 'customStun' ? { stunOnWall: !current.stunOnWall } : {}),
          ...(value === 'customLayout' ? { layout: (current.layout + 1) % ARENAS.length } : {}),
          ...(value === 'customGrowth' ? { growth: current.growth === 'classic' ? 'random' as const : 'classic' as const } : {}),
          ...(value === 'customFruits' ? { fruits: cycle([1, 3, 5], current.fruits) } : {}),
          ...(value === 'customTime' ? { seconds: cycle([0, 60, 120, 180], current.seconds) } : {}),
          ...(value === 'customObstacles' ? { obstacles: !current.obstacles } : {}),
          ...(value === 'customItems' ? { items: !current.items } : {}),
          ...(value === 'customWrap' ? { wrap: !current.wrap } : {}),
        };
        save({ ...saved, custom }); refresh(); return;
      }
      case 'pause': if (route === 'game' && isLive()) pause('Runde pausiert.'); return;
      case 'resume':
        if (route !== 'game' || session.snapshot().phase !== 'paused') return;
        silence(); session.resume(); message = ''; beginAudio(); refresh(); return;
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
        if (pending === 'restart') start(); else { dropSlot(session.snapshot().mode); home(); }
        return;
      case 'cancel':
        if (route === 'discard') { route = 'game'; pending = null; message = 'Runde bleibt pausiert.'; refresh(); }
        else if (route === 'exit') home();
        return;
      case 'settings':
        if (route !== 'home' && route !== 'presentation') return;
        route = 'settings'; message = ''; refresh(); return;
      case 'help':
        if (route !== 'home' && route !== 'instructions') return;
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
        save({ ...saved, controlMode: CONTROL_MODES[(CONTROL_MODES.indexOf(saved.controlMode) + 1) % CONTROL_MODES.length] ?? 'dpad' }); refresh(); return;
      case 'presentation':
        if (route !== 'settings') return;
        route = 'presentation'; message = ''; refresh(); return;
      case 'camera': {
        if (route !== 'presentation') return;
        const cameras = CAMERA_MODES.filter(c => (c !== 'first' || saved.adventureCompleted) &&
          (c !== 'fixed' || saved.reference || saved.camera === 'fixed'));
        save({ ...saved, camera: cameras[(cameras.indexOf(saved.camera) + 1) % cameras.length]! }); refresh(); return;
      }
      case 'overview':
        if (route !== 'presentation') return;
        save({ ...saved, overview: !saved.overview }); refresh(); return;
      case 'speedUp':
        if (route !== 'settings') return;
        save({ ...saved, speedUp: !saved.speedUp }); refresh(); return;
      case 'music':
        if (route !== 'presentation') return;
        save({ ...saved, music: !saved.music }); refresh(); return;
      case 'musicVolume':
      case 'effectsVolume': {
        if (route !== 'presentation') return;
        const index = VOLUME_STEPS.findIndex(level => level === saved[value]);
        save({ ...saved, [value]: VOLUME_STEPS[(index + 1) % VOLUME_STEPS.length] ?? 40 }); refresh(); return;
      }
      case 'snakeColor':
        if (route !== 'presentation') return;
        save({ ...saved, snakeColor: SNAKE_COLORS[(SNAKE_COLORS.indexOf(saved.snakeColor) + 1) % SNAKE_COLORS.length] ?? 'coral' }); refresh(); return;
      case 'snakePattern':
        if (route !== 'presentation') return;
        save({ ...saved, snakePattern: SNAKE_PATTERNS[(SNAKE_PATTERNS.indexOf(saved.snakePattern) + 1) % SNAKE_PATTERNS.length] ?? 'rings' }); refresh(); return;
      case 'fullscreen': {
        if (route !== 'presentation' && !(route === 'game' && session.snapshot().phase === 'paused')) return;
        save({ ...saved, fullscreen: !saved.fullscreen });
        const requestedRoute = route;
        const request = ++displayRun;
        void ports.display.setFullscreen(saved.fullscreen).then(result => {
          if (!disposed && request === displayRun && route === requestedRoute) { message = result; refresh(); }
        });
        ports.resetTiming(); refresh(); return;
      }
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
      if (action.kind === 'hold') {
        if (route === 'game' && saved.controlMode === 'dpad' && (action.direction === null || phase === 'playing' || phase === 'ready')) {
          const before = session.snapshot().boosting;
          if (saved.camera === 'top' || saved.camera === 'fixed') session.hold(action.direction);
          else session.boost(action.direction === 'up');
          if (before !== session.snapshot().boosting) refresh();
        }
      } else if (action.kind === 'target') {
        if (saved.controlMode === 'follow') session.setTarget(action.position, action.project);
      } else if (action.kind === 'direction') {
        if (route === 'game' && (phase === 'playing' || phase === 'ready')) {
          const source = action.source === 'pointer' ? 'pointer' : 'dpad';
          if (saved.controlMode === source) {
            if (saved.camera === 'top' || saved.camera === 'fixed' || source === 'pointer') session.turn(action.direction, action.repeat ?? false);
            else if (action.direction === 'left' || action.direction === 'right') session.turnRelative(action.direction === 'left' ? -1 : 1, action.repeat ?? false);
          }
        } else if (route === 'profile' && (action.direction === 'left' || action.direction === 'right')) {
          letterIndex = (letterIndex + (action.direction === 'right' ? 1 : -1) + alphabet.length) % alphabet.length; refresh();
        } else if (action.source !== 'pointer') ports.view.moveFocus(action.direction, action.repeat ?? false);
      } else if (action.kind === 'confirm') {
        if (route === 'game' && (phase === 'playing' || phase === 'ready')) command('pause');
        else {
          const selected = ports.view.selectedCommand();
          if (selected) command(selected);
        }
      } else {
        if (route === 'home') command('exit');
        else if (route === 'discard' || route === 'exit' || route === 'replace') command('cancel');
        else if (route === 'game') command(phase === 'paused' ? 'resume' : phase === 'over' ? 'home' : 'pause');
        else if (saved.reference && (route === 'campaign' || route === 'custom')) { route = 'newGame'; refresh(); }
        else if (route === 'tiers') command('campaign');
        else if (route === 'profile') command('records');
        else if (route === 'instructions') command('help');
        else command(route === 'presentation' ? 'settings' : ['arena', 'collisions', 'goals'].includes(route) ? 'custom' : 'home');
      }
    },
    inactive(reason: string): void {
      session.pause(); storeRound(); silence(); ports.clearInput();
      if (route === 'game' || route === 'discard') message = reason + '. Bitte ausdrücklich fortsetzen.';
      refresh();
    },
    frame(elapsedMs: number): void {
      const before = session.snapshot();
      const events = session.advance(elapsedMs);
      const after = session.snapshot();
      if (after.phase === 'over' && before.phase !== 'over') dropSlot(after.mode);
      if (events.length) recordScore();
      if (events.some(event => event.type === 'levelCompleted')) {
        save({ ...saved, adventureCompleted: saved.adventureCompleted || after.levelIndex === LEVELS.length - 1, adventureLevel: Math.max(saved.adventureLevel, Math.min(LEVELS.length - 1, after.levelIndex + 1)) });
      }
      if (!saved.muted) {
        if (after.phase === 'playing') {
          locatorMs += elapsedMs;
          if (locatorMs >= 1500) {
            locatorMs = 0;
            const head = after.game.snake[0]!, targets = [...after.game.items.map(i => ({ ...i.position, special: true })), ...[after.game.food, ...after.game.extraFood].filter(c => c !== null).map(c => ({ ...c, special: false }))];
            targets.sort((a, b) => Math.hypot(a.x - head.x, a.y - head.y) - Math.hypot(b.x - head.x, b.y - head.y));
            const target = targets[0];
            if (target) {
              const dx = target.x - head.x, dy = target.y - head.y, distance = Math.hypot(dx, dy);
              const side = saved.camera === 'top' || saved.camera === 'fixed' ? dx : after.game.direction === 'up' ? dx : after.game.direction === 'down' ? -dx : after.game.direction === 'right' ? dy : -dy;
              ports.audio.locate?.({ pan: side / Math.max(1, distance), distance, special: target.special });
            }
          }
        }
        if (before.countdown !== after.countdown && after.phase === 'ready') ports.audio.cue('countdown');
        if (before.phase === 'ready' && after.phase === 'playing') ports.audio.cue('start');
        for (const event of events) {
          if (event.type === 'gateOpened') ports.audio.cue('gate');
          else if (event.type === 'spawn') ports.audio.cue('spawn');
          else if (event.type === 'destroyed') ports.audio.cue('crush');
          else if (event.type === 'foodEaten' || event.type === 'itemCollected') ports.audio.cue('eat');
          else if (event.type === 'gameOver') ports.audio.cue('lose');
          else if (event.type === 'boardCompleted' || event.type === 'levelCompleted' || event.type === 'goalCompleted') ports.audio.cue('win');
        }
      }
      if (after.game.rules.reference && events.some(e => e.type === 'levelCompleted')) {
        const next = after.levelIndex === LEVELS.length - 1 ? 40 : after.levelIndex + 1;
        start('adventure', next, after.game.score, false, roundCustom, next % 10 ? after.boosts : undefined);
        message = 'Torbonus +' + after.bonus + ' · ' + LEVELS[next]!.name;
        storeRound(); refresh(); return;
      }
      if (after.phase === 'paused' && before.phase !== 'paused') {
        storeRound(); silence(); ports.clearInput(); message = 'Bildunterbrechung. Bitte ausdrücklich fortsetzen.';
      }
      if (before.game !== after.game || before.boosting !== after.boosting || before.phase !== after.phase || before.countdown !== after.countdown ||
          Math.ceil((before.remainingMs ?? 0) / 1000) !== Math.ceil((after.remainingMs ?? 0) / 1000) || before.game.stunMs !== after.game.stunMs || events.length) refresh();
      ports.drawing.drawGame(snapshot(), elapsedMs);
    },
    dispose(): void { disposed = true; session.pause(); storeRound(); silence(); ports.clearInput(); },
  };
}
