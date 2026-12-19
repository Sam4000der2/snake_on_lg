import type { Cell, GameState, ItemKind } from '../game/index.ts';

export function paintWalls(ctx: CanvasRenderingContext2D, cells: readonly Cell[], size: number): void {
  for (const cell of cells) {
    const x = cell.x * size, y = cell.y * size;
    ctx.fillStyle = '#52734455'; ctx.fillRect(x + 2, y + 6, size - 1, size - 3);
    ctx.fillStyle = '#ad9870'; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, size - 2, size - 3, 5); ctx.fill();
    ctx.fillStyle = '#d7cba0'; ctx.fillRect(x + 4, y + 3, size - 8, size * 0.18);
    ctx.strokeStyle = '#8f7e58'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 2, y + size * 0.56); ctx.lineTo(x + size - 2, y + size * 0.56); ctx.stroke();
    ctx.fillStyle = '#73934a'; ctx.beginPath(); ctx.ellipse(x + size * 0.7, y + 4, size * 0.2, 3, -0.3, 0, Math.PI * 2); ctx.fill();
  }
}
export function paintGate(ctx: CanvasRenderingContext2D, game: GameState, size: number, animation: number): void {
  const exit = game.rules.exit; if (!exit) return;
  const x = exit.x * size, y = exit.y * size, open = game.snake.length >= game.rules.targetLength;
  ctx.fillStyle = open ? '#fff1aa' : '#9a886a'; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, size - 2, size - 2, 5); ctx.fill();
  ctx.fillStyle = open ? '#5d9d4c' : '#6e7153'; ctx.fillRect(x + 6, y + 6, size - 12, size - 9);
  ctx.strokeStyle = open ? '#fff9dc' : '#cbb686'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + size * 0.5, y + size * 0.25); ctx.lineTo(x + size * 0.5, y + size * 0.8);
  if (open) { ctx.moveTo(x + size * 0.33, y + size * 0.43); ctx.lineTo(x + size * 0.5, y + size * 0.25); ctx.lineTo(x + size * 0.67, y + size * 0.43); }
  else { ctx.moveTo(x + size * 0.25, y + size * 0.5); ctx.lineTo(x + size * 0.75, y + size * 0.5); } ctx.stroke();
  if (open) { ctx.strokeStyle = '#fff6b8'; ctx.globalAlpha = 0.5 + Math.sin(animation / 220) * 0.3; ctx.strokeRect(x - 2, y - 2, size + 4, size + 4); ctx.globalAlpha = 1; }
}
export function paintItem(ctx: CanvasRenderingContext2D, cell: Cell, kind: ItemKind, size: number, animation: number): void {
  const x = (cell.x + 0.5) * size, y = (cell.y + 0.5) * size;
  ctx.fillStyle = '#fff2bd99'; ctx.beginPath(); ctx.arc(x, y, size * 0.46, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, y - Math.sin(animation / 260)); ctx.scale(size / 33, size / 33);
  if (kind === 'clock') {
    ctx.fillStyle = '#f9e3b1'; ctx.fillRect(-4, 0, 8, 11);
    ctx.fillStyle = '#b75c7a'; ctx.beginPath(); ctx.arc(0, 1, 13, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6dc'; for (const [px, py] of [[-6, -3], [2, -7], [7, -2]]) { ctx.beginPath(); ctx.arc(px!, py!, 2.2, 0, Math.PI * 2); ctx.fill(); }
  } else if (kind === 'slow') {
    ctx.strokeStyle = '#7b8d51'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-12, 9); ctx.lineTo(12, 9); ctx.lineTo(12, 1); ctx.stroke();
    ctx.fillStyle = '#daae65'; ctx.beginPath(); ctx.arc(-2, -1, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a77745'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-2, -1, 6, 0, Math.PI * 1.8); ctx.stroke();
  } else {
    ctx.fillStyle = '#eda84c'; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const angle = -Math.PI / 2 + i * Math.PI / 5, radius = i % 2 ? 6 : 14; ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff0b5'; ctx.beginPath(); ctx.arc(-2, -3, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
