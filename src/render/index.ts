import { PROBE_COLUMNS, PROBE_ROWS } from '../probe/index.ts';
import type { ProbeState } from '../probe/index.ts';
import type { ClassicSnapshot } from '../app/index.ts';
import { CONTROL_NAMES } from '../settings/index.ts';
import { paintGarden } from './garden.ts';
import { paintSnake } from './snake.ts';
import { paintFruit } from './fruit.ts';
import { paintGate, paintItem, paintWalls } from './objects.ts';
import { LEVELS } from '../levels/index.ts';

export function createRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D ist auf diesem Gerät nicht verfügbar.');
  const background = canvas.ownerDocument.createElement('canvas');
  background.width = canvas.width; background.height = canvas.height;
  let backgroundKey = '';
  let animation = 0, lastScore = 0, celebration = 1000;
  const board = (columns: number, rows: number) => {
    const key = columns + ':' + rows;
    if (key !== backgroundKey) {
      const cached = background.getContext('2d');
      if (!cached) throw new Error('Canvas 2D fehlt.');
      paintGarden(cached, canvas.width, canvas.height, columns, rows); backgroundKey = key;
    }
    ctx.drawImage(background, 0, 0); return canvas.width / columns;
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
      const size = board(PROBE_COLUMNS, PROBE_ROWS);
      paintSnake(ctx, state.trail, state.direction, size, 'lime', 'plain', 0);
      if (!running) overlay('Bereit, wenn du es bist.', 'Bewegungsprobe starten oder fortsetzen');
    },
    drawGame(state: ClassicSnapshot, elapsedMs = 0): void {
      const { game, phase, countdown, target } = state.round;
      const moving = phase === 'playing' || phase === 'ready' || phase === 'idle';
      if (moving && Number.isFinite(elapsedMs)) { animation += Math.max(0, Math.min(250, elapsedMs)); celebration += Math.max(0, elapsedMs); }
      const size = board(game.config.columns, game.config.rows);
      const preview = !['game', 'discard'].includes(state.route);
      if (preview) {
        if (state.route === 'custom' && state.saved.custom.obstacles) paintWalls(ctx, LEVELS[state.saved.custom.layout]!.obstacles, size);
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
      paintWalls(ctx, game.rules.obstacles, size);
      paintGate(ctx, game, size, animation);
      paintSnake(ctx, game.snake, game.direction, size, state.saved.snakeColor, state.saved.snakePattern, animation);
      if (game.food) paintFruit(ctx, game.food, size, Math.floor(game.score / 10) % 3, animation);
      game.extraFood.forEach((cell, index) => paintFruit(ctx, cell, size, (Math.floor(game.score / 10) + index + 1) % 3, animation));
      if (game.item) paintItem(ctx, game.item.position, game.item.kind, size, animation);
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
      if (state.saved.fullscreen && (state.route === 'discard' || phase === 'paused' || phase === 'over')) {
        ctx.fillStyle = '#334d3655'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else if (state.route === 'discard') overlay('Runde angehalten', 'Bestätige deine Auswahl im Menü.');
      else if (phase === 'ready') overlay(String(countdown), CONTROL_NAMES[state.saved.controlMode] + ' · Gleich geht es los.');
      else if (phase === 'paused') overlay('Verschnaufpause', 'OK oder Zurück zum Fortsetzen');
      else if (phase === 'over') overlay(game.status === 'won' ? 'Geschafft!' : 'Eine Runde geht noch!', game.score + ' Punkte · Dein Garten wartet.');
    },
  };
}
