import type { GameState } from '../game/index.ts';
export function paintOverview(ctx: CanvasRenderingContext2D, game: GameState, width: number): void {
  const size = Math.min(7, 210 / game.config.columns, 170 / game.config.rows), w = size * game.config.columns, h = size * game.config.rows;
  ctx.save(); ctx.translate(width - w - 24, 24);
  ctx.fillStyle = '#123c36e8'; ctx.beginPath(); ctx.roundRect(-7, -7, w + 14, h + 14, 8); ctx.fill();
  ctx.fillStyle = '#bad481'; ctx.fillRect(0, 0, w, h);
  const dot = (cell: { x: number; y: number }, color: string) => { ctx.fillStyle = color; ctx.fillRect(cell.x * size, cell.y * size, size, size); };
  game.rules.obstacles.forEach(c => dot(c, '#796e57')); game.rules.breakables.forEach(c => dot(c.position, '#9d875a'));
  game.snake.forEach(c => dot(c, '#b24e2d'));
  [game.food, ...game.extraFood].forEach(c => { if (c) {
    ctx.fillStyle = game.mushrooms.some(m => m.x === c.x && m.y === c.y) ? '#873784' : '#f34233';
    ctx.beginPath(); ctx.arc((c.x + 0.5) * size, (c.y + 0.5) * size, size * 0.59, 0, Math.PI * 2); ctx.fill();
  } });
  game.items.forEach(c => dot(c.position, '#5e85ba')); if (game.rules.exit) dot(game.rules.exit, game.gateOpen ? '#fff7b4' : '#4d624a');
  if (game.rules.exit && game.gateOpen) {
    const { x, y } = game.rules.exit;
    ctx.strokeStyle = '#176349'; ctx.lineWidth = 2; ctx.strokeRect(x * size - 2, y * size - 2, size + 4, size + 4);
  }
  const head = game.snake[0]!;
  ctx.translate((head.x + 0.5) * size, (head.y + 0.5) * size);
  ctx.rotate({ right: 0, down: 1, left: 2, up: 3 }[game.direction] * Math.PI / 2);
  ctx.beginPath(); ctx.moveTo(size, 0); ctx.lineTo(-size * 0.72, -size * 0.85); ctx.lineTo(-size * 0.72, size * 0.85);
  ctx.closePath(); ctx.fillStyle = '#fffad0'; ctx.fill(); ctx.strokeStyle = '#183528'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
}
