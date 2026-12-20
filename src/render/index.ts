import { boardLayout } from '../camera/index.ts';
import { paintPerspective } from './scene.ts';
import { paintOverview } from './overview.ts';
import { PROBE_COLUMNS, PROBE_ROWS } from '../probe/index.ts';
import type { ProbeState } from '../probe/index.ts';
import type { ClassicSnapshot } from '../app/index.ts';
import { CONTROL_NAMES } from '../settings/index.ts';
import { paintGarden } from './garden.ts';
import { paintSnake } from './snake.ts';
import { paintFruit } from './fruit.ts';
import { paintGate, paintItem, paintMushroom, paintWalls } from './objects.ts';

export function createRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D ist auf diesem Gerät nicht verfügbar.');
  const background = canvas.ownerDocument.createElement('canvas');
  background.width = canvas.width; background.height = canvas.height;
  let backgroundKey = '';
  let animation = 0, lastScore = 0, celebration = 1000;
  const board = (columns: number, rows: number) => {
    const layout = boardLayout(columns, rows, canvas.width, canvas.height), key = columns + ':' + rows;
    if (key !== backgroundKey) {
      background.width = Math.round(layout.width); background.height = Math.round(layout.height);
      const cached = background.getContext('2d'); if (!cached) throw new Error('Canvas 2D fehlt.');
      paintGarden(cached, background.width, background.height, columns, rows); backgroundKey = key;
    }
    ctx.fillStyle = '#a8c277'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(background, layout.x, layout.y, layout.width, layout.height);
    return layout;
  };
  const overlay = (title: string, subtitle: string) => {
    ctx.fillStyle = '#334d3655'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const width = Math.min(canvas.width - 80, 650);
    ctx.fillStyle = '#fff6dbed'; ctx.beginPath(); ctx.roundRect((canvas.width - width) / 2, canvas.height / 2 - 88, width, 170, 24); ctx.fill();
    ctx.textAlign = 'center'; ctx.fillStyle = '#38533a'; ctx.font = 'bold 46px Trebuchet MS, sans-serif';
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 12);
    ctx.fillStyle = '#647957'; ctx.font = '23px Trebuchet MS, sans-serif';
    ctx.fillText(subtitle, canvas.width / 2, canvas.height / 2 + 38);
  };
  return {
    draw(state: ProbeState, running: boolean): void {
      const layout = board(PROBE_COLUMNS, PROBE_ROWS), size = layout.size;
      ctx.save(); ctx.translate(layout.x, layout.y);
      paintSnake(ctx, state.trail, state.direction, size, 'lime', 'plain', 0);
      ctx.restore();
      if (!running) overlay('Bereit, wenn du es bist.', 'Bewegungsprobe starten oder fortsetzen');
    },
    drawGame(state: ClassicSnapshot, elapsedMs = 0): void {
      const { game, phase, countdown, target } = state.round;
      const moving = phase === 'playing' || phase === 'ready' || phase === 'idle';
      if (moving && Number.isFinite(elapsedMs)) { animation += Math.max(0, Math.min(250, elapsedMs)); celebration += Math.max(0, elapsedMs); }
      const preview = !['game', 'discard'].includes(state.route);
      const layout = board(preview ? 30 : game.config.columns, preview ? 18 : game.config.rows), size = layout.size;
      if (preview) {
        const demo = [{ x: 18, y: 9 }, { x: 17, y: 9 }, { x: 16, y: 9 }, { x: 15, y: 9 }, { x: 14, y: 9 },
          { x: 14, y: 10 }, { x: 14, y: 11 }, { x: 13, y: 11 }, { x: 12, y: 11 }, { x: 11, y: 11 }, { x: 10, y: 11 },
          { x: 9, y: 11 }, { x: 9, y: 10 }, { x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }];
        paintSnake(ctx, demo, 'right', size * 1, state.saved.snakeColor, state.saved.snakePattern, animation);
        for (let i = 0; i < 3; i++) paintFruit(ctx, { x: 10 + i * 6, y: 6 - i % 2 }, size, i, animation + i * 300);
        ctx.textAlign = 'center'; ctx.font = 'bold 44px Trebuchet MS, sans-serif'; ctx.fillStyle = '#476b39';
        ctx.fillText('Willkommen im Obstgarten', canvas.width / 2, 100);
        ctx.font = '24px Trebuchet MS, sans-serif'; ctx.fillStyle = '#69874a';
        ctx.fillText('Eine kleine Schlange. Ein großer Appetit.', canvas.width / 2, 140);
        return;
      }
      if (state.saved.camera !== 'top') paintPerspective(ctx, canvas.width, canvas.height, state, animation);
      else {
        ctx.save(); ctx.translate(layout.x, layout.y);
        paintWalls(ctx, game.rules.obstacles, size);
        paintWalls(ctx, game.rules.breakables.map(c => c.position), size);
        for (const block of game.rules.breakables) {
          ctx.strokeStyle = block.kind === 'crate' ? '#7e5738' : '#eee0bd'; ctx.lineWidth = 2;
          ctx.strokeRect(block.position.x * size + 5, block.position.y * size + 5, size - 10, size - 10);
        }
        paintGate(ctx, game, size, animation);
        paintSnake(ctx, game.snake, game.direction, size, state.saved.snakeColor, state.saved.snakePattern, animation);
        [game.food, ...game.extraFood].forEach((cell, index) => { if (cell) {
          if (game.mushrooms.some(c => c.x === cell.x && c.y === cell.y)) paintMushroom(ctx, cell, size);
          else paintFruit(ctx, cell, size, index % 3, animation);
        } });
        game.items.forEach(item => paintItem(ctx, item.position, item.kind, size, animation));
        for (const cell of game.snake.filter(c => c.raised)) { ctx.strokeStyle = '#f9edab'; ctx.lineWidth = 3; ctx.strokeRect(cell.x * size, cell.y * size, size, size); }
        if (target) {
          ctx.strokeStyle = '#fff9dd'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc((target.x + 0.5) * size, (target.y + 0.5) * size, size * 0.4, 0, Math.PI * 2); ctx.stroke();
        }
        if (game.score > lastScore) celebration = 0;
        lastScore = game.score;
        if (celebration < 600 && game.snake[0]) {
          const center = game.snake[0], spread = celebration / 25;
          ctx.fillStyle = '#fff4a8';
          for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc((center.x + 0.5) * size + Math.cos(i * Math.PI / 3) * spread,
            (center.y + 0.5) * size + Math.sin(i * Math.PI / 3) * spread, 3 * (1 - celebration / 600), 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.restore();
      }
      if (state.saved.camera !== 'top' && state.saved.overview) paintOverview(ctx, game, canvas.width);
      if (state.saved.fullscreen && (state.route === 'discard' || phase === 'paused' || phase === 'over')) {
        ctx.fillStyle = '#334d3655'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else if (state.route === 'discard') overlay('Runde angehalten', 'Bestätige deine Auswahl im Menü.');
      else if (phase === 'ready') overlay(String(countdown), CONTROL_NAMES[state.saved.controlMode] + ' · Gleich geht es los.');
      else if (phase === 'paused') overlay('Verschnaufpause', 'OK oder Zurück zum Fortsetzen');
      else if (phase === 'over') overlay(game.status === 'won' ? 'Geschafft!' : 'Eine Runde geht noch!', game.score + ' Punkte · Dein Garten wartet.');
    },
  };
}
