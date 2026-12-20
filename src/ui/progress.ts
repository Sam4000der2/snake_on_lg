import type { ClassicCommand, ClassicSnapshot } from '../app/index.ts';
import { DIFFICULTIES, DIFFICULTY_NAMES } from '../settings/index.ts';
import type { MenuPage } from './rules.ts';

const date = (timestamp: number) => timestamp ? new Date(timestamp).toLocaleDateString('de-DE') : '–';
export function progressPage(state: ClassicSnapshot): MenuPage {
  const { saved, route } = state;
  const home = { command: 'home' as const, label: 'Hauptmenü' };
  switch (route) {
    case 'load': return {
      title: 'Fortsetzen', description: 'Die Runde startet nach dem Countdown mit deinem gespeicherten Stand.',
      items: [...(['classic', 'adventure', 'custom'] as const).flatMap(mode => {
        const s = saved.slots[mode];
        if (!s) return [];
        const name = mode === 'classic' ? 'Classic' : mode === 'custom' ? 'Benutzerdefiniert' :
          'Abenteuer · ' + (Math.floor(s.levelIndex / 10) + 1) + ' / ' + (s.levelIndex % 10 + 1);
        const command: ClassicCommand = mode === 'classic' ? 'loadClassic' : mode === 'adventure' ? 'loadAdventure' : 'loadCustom';
        return [{ command, label: name + ': ' + s.game.score + ' Punkte' }];
      }), home], detail: 'Ein neues Spiel im selben Modus ersetzt den Spielstand.',
    };
    case 'tiers': return {
      title: 'Level auswählen', description: 'Beginne eine freigeschaltete Stufe bei Arena 1.',
      items: [...Array.from({ length: 5 }, (_, i) => ({
        command: ('tier' + (i + 1)) as ClassicCommand,
        label: 'Level ' + (i + 1) + ': ' + (saved.adventureLevel >= 10 * i ? 'Spielen' : 'Gesperrt'),
      })), { command: 'campaign', label: 'Zurück' }],
      detail: 'Schließe alle zehn Arenen eines Levels ab, um das nächste freizuschalten.',
    };
    case 'profile': return {
      title: 'Spielername', description: state.draft || 'Neuen Namen eingeben',
      detail: 'Links und Rechts wechseln das Zeichen. Mit OK hinzufügen. Bis zu 24 Zeichen.',
      items: [{ command: 'addLetter', label: 'Hinzufügen: ' + (state.letter === ' ' ? 'Leerzeichen' : state.letter) },
        { command: 'letter', label: 'Nächstes Zeichen' }, { command: 'erase', label: 'Letztes Zeichen löschen' },
        { command: 'applyName', label: 'Übernehmen' }, { command: 'records', label: 'Zurück' }],
    };
    case 'instructions': return {
      title: 'Runden und Ziele', description: 'Für eine gemütliche Runde wähle Abenteuer → Entspannt.',
      detail: 'Standard · Folge der Toranzeige nach Erreichen der Ziellänge. Zwei Punkte pro zusätzlichem Segment und ein Punkt je voller Restminute im klassischen Regelwerk.\n\nBenutzerdefiniert · Wähle Futter und Wachstum, lege die Folgen eines Treffers fest und entscheide, wann die Runde endet.\n\nFortsetzen · Pausiere und wähle „Speichern und zurück“. Jeder Modus hat einen eigenen Platz.',
      items: [{ command: 'help', label: 'Zurück' }],
    };
    default: {
      const row = (name: string, value: number, when: number) => name + '   ·   ' + value + '   ·   ' + date(when);
      return {
        title: 'Bestwerte', description: saved.player + (state.practice ? ' · Übungsmodus' : ''),
        detail: [...DIFFICULTIES.map(d => row('Classic · ' + DIFFICULTY_NAMES[d], saved.highScores[d], saved.dates[d])),
          row('Abenteuer', saved.modeHighScores.adventure, saved.dates.adventure),
          row('Benutzerdefiniert', saved.modeHighScores.custom, saved.dates.custom)].join('\n\n'),
        items: [{ command: 'profile', label: 'Spielername ändern' }, home],
      };
    }
  }
}
