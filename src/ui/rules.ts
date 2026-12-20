import type { ClassicCommand, ClassicSnapshot } from '../app/index.ts';
import { CLASSIC_LAYOUTS, ARENAS, GOAL_NAMES, LEVELS, rulesForLevel } from '../levels/index.ts';

export interface MenuPage {
  title: string;
  description: string;
  detail: string;
  items: readonly { command: ClassicCommand; label: string }[];
}
function side(cell: { x: number; y: number } | null, columns: number) {
  if (!cell) return '';
  return cell.x === 0 ? 'links' : cell.x === columns - 1 ? 'rechts' : cell.y === 0 ? 'oben' : 'unten';
}
export function rulePage(state: ClassicSnapshot): MenuPage {
  const c = state.saved.custom, back = { command: 'custom' as const, label: 'Zurück' };
  const home = { command: 'home' as const, label: 'Hauptmenü' };
  const goal = GOAL_NAMES[c.goal] + (c.goalValue ? ' · ' + c.goalValue : '');
  const time = c.seconds ? c.seconds + ' s' : 'ohne';
  const flag = (on: boolean) => on ? 'an' : 'aus';
  const bite = c.cutOnBite ? 'Kürzen' : 'Spielende', wall = c.stunOnWall ? 'Betäubung' : 'Spielende';
  const level = LEVELS[state.campaignIndex]!;
  switch (state.route) {
    case 'campaign': return {
      title: 'Abenteuer', description: level.name + ' · Standard · Tor ' + (state.saved.reference ? side(CLASSIC_LAYOUTS[level.arena]!.exit, level.config.columns) : 'oben rechts'),
      detail: 'Beide Varianten schalten die nächste Arena frei.\n' +
        (state.campaignIndex === 0 && state.saved.controlMode === 'dpad'
          ? 'Entspannt · Nach Frucht 2 ' + (['fixed', 'top'].includes(state.saved.camera) ? '↓ nach unten' : '→ nach rechts') + ' abbiegen.'
          : 'Entspannt zählt jede Frucht, auch nach einem Biss.'),
      items: [
        { command: 'relaxed', label: 'Entspannt: ' + rulesForLevel(state.campaignIndex, true).goalValue + ' Früchte · ohne Zeitlimit' },
        { command: 'adventure', label: 'Standard: Länge ' + level.targetLength + ' + Tor · ' + level.seconds + ' s' },
        { command: 'tiers', label: 'Level auswählen' },
        ...(state.campaignIndex ? [
          { command: 'relaxedRestart' as const, label: 'Entspannt von vorne' },
          { command: 'newAdventure' as const, label: 'Standard von vorne' },
        ] : []), home,
      ],
    };
    case 'arena': return {
      title: 'Arena & Futter', description: 'Die Vorschau zeigt die gewählte Karte.',
      detail: 'Ein Pilz stoppt und kürzt die Schlange. Er gehört zum Futter und kann auch ohne Power-ups erscheinen.',
      items: [
        { command: 'customLayout', label: 'Karte: ' + ARENAS[c.layout]!.name },
        { command: 'customFruits', label: 'Früchte: ' + ({ 1: 'Classic · 1', 3: 'Plenty · 2–5', 5: 'Eden · 5–10' }[c.fruits] ?? '') },
        { command: 'customGrowth', label: 'Wachstum: ' + (c.growth === 'random' ? 'Zufall · 1–5' : 'Classic · 1') },
        { command: 'customObstacles', label: 'Hindernisse: ' + flag(c.obstacles) },
        { command: 'customItems', label: 'Power-ups: ' + flag(c.items) },
        { command: 'customSpeed', label: 'Beschleunigen: ' + (c.speedUp === null ? 'Wie eingestellt' : flag(c.speedUp)) }, back,
      ],
    };
    case 'collisions': return {
      title: 'Kollisionen', description: 'Wähle die Folgen für jeden Treffer getrennt.',
      detail: 'Bei Betäubung hast du eine Sekunde zum Abbiegen. Der Randdurchgang verbindet gegenüberliegende Seiten.',
      items: [
        { command: 'customCut', label: 'Eigener Körper: ' + bite },
        { command: 'customStun', label: 'Wand & Hindernis: ' + wall },
        { command: 'customWrap', label: 'Randdurchgang: ' + flag(c.wrap) }, back,
      ],
    };
    case 'goals': return {
      title: 'Rundenziel', description: 'OK wechselt den ausgewählten Wert.',
      detail: ({
        endless: 'Spiele auf Bestwert. Mit Zeitlimit endet die Runde nach Ablauf.',
        length: 'Du gewinnst sofort beim Erreichen der Ziellänge.',
        fruit: 'Jede normale Frucht zählt einmal. Kürzen kostet keine Früchte.',
        score: 'Früchte, Power-ups und zerstörte Hindernisse bringen Punkte.',
        gate: 'Erreiche die Ziellänge und fahre durch das leuchtende Tor.',
      })[c.goal],
      items: [
        { command: 'customGoal', label: 'Ziel: ' + GOAL_NAMES[c.goal] },
        ...(c.goalValue ? [{ command: 'customValue' as const, label: (c.goal === 'gate' ? 'Ziellänge' : GOAL_NAMES[c.goal]) + ': ' + c.goalValue }] : []),
        { command: 'customTime', label: 'Zeitlimit: ' + time }, back,
      ],
    };
    default: return {
      title: 'Benutzerdefiniert', description: ARENAS[c.layout]!.name + ' · ' + goal,
      detail: 'Körper · ' + bite + '     Wand · ' + wall + '\nZeitlimit · ' + time + '     Randdurchgang · ' + flag(c.wrap),
      items: [
        { command: 'startCustom', label: 'Runde starten' },
        { command: 'arena', label: 'Arena & Futter' },
        { command: 'collisions', label: 'Kollisionen' },
        { command: 'goals', label: 'Rundenziel' },
        { command: 'customRandom', label: 'Zufallsrunde starten' }, home,
      ],
    };
  }
}

export function objective({ round }: ClassicSnapshot) {
  const { game } = round, { goal, goalValue } = game.rules;
  switch (goal) {
    case 'gate': {
      const where = game.rules.reference ? side(game.rules.exit, game.config.columns) : 'oben rechts';
      return game.gateOpen ? 'Tor offen · ' + where + ' einfahren' : 'Länge ' + game.snake.length + '/' + goalValue + ' · Tor ' + where;
    }
    case 'fruit': return 'Früchte ' + game.fruitEaten + '/' + goalValue;
    case 'length': return 'Länge ' + game.snake.length + '/' + goalValue;
    case 'score': return 'Punkte ' + game.score + '/' + goalValue;
    default: return 'Länge ' + game.snake.length;
  }
}
