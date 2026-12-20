import type { GameState } from '../game/index.ts';
export function paintOverview(ctx: CanvasRenderingContext2D, game: GameState, width: number): void {
  const size = Math.min(7, 210 / game.config.columns, 170 / game.config.rows), w = size * game.config.columns, h = size * game.config.rows;
  ctx.save(); ctx.translate(width - w - 24, 24);
  ctx.fillStyle = '#fff6dbed'; ctx.fillRect(-6, -6, w + 12, h + 12);
  ctx.fillStyle = '#bad481'; ctx.fillRect(0, 0, w, h);
  const dot = (cell: { x: number; y: number }, color: string) => { ctx.fillStyle = color; ctx.fillRect(cell.x * size, cell.y * size, size, size); };
  game.rules.obstacles.forEach(c => dot(c, '#796e57')); game.rules.breakables.forEach(c => dot(c.position, '#9d875a'));
  game.snake.forEach(c => dot(c, '#c85d44')); if (game.snake[0]) dot(game.snake[0], '#fff0bd');
  [game.food, ...game.extraFood].forEach(c => { if (c) dot(c, '#53793d'); });
  game.items.forEach(c => dot(c.position, '#5e85ba')); if (game.rules.exit) dot(game.rules.exit, game.gateOpen ? '#fff7b4' : '#4d624a');
  ctx.restore();
}
