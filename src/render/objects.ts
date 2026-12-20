import type { Cell, GameState, ItemKind } from '../game/index.ts';
export function paintWalls(ctx: CanvasRenderingContext2D, cells: readonly Cell[], size: number): void {
  for (const cell of cells) {
    const x = cell.x * size, y = cell.y * size;
    ctx.fillStyle = '#52734455'; ctx.fillRect(x + 2, y + 6, size - 1, size - 3);
    ctx.fillStyle = '#ad9870'; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, size - 2, size - 3, 5); ctx.fill();
    ctx.fillStyle = '#d7cba0'; ctx.fillRect(x + 4, y + 3, size - 8, size * 0.18);
    ctx.strokeStyle = '#8f7e58'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 2, y + size * 0.56); ctx.lineTo(x + size - 2, y + size * 0.56); ctx.stroke();
  }
}
export function paintGate(ctx: CanvasRenderingContext2D, game: GameState, size: number, animation: number, exit = game.rules.exit): void {
  if (!exit) return;
  const x = exit.x * size, y = exit.y * size, open = game.gateOpen;
  if (open) {
    ctx.fillStyle = '#ffe54977'; ctx.beginPath(); ctx.arc(x + size / 2, y + size / 2, size * (0.8 + 0.12 * Math.sin(animation / 210)), 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = open ? '#fff1aa' : '#9a886a'; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, size - 2, size - 2, 5); ctx.fill();
  ctx.fillStyle = open ? '#5d9d4c' : '#6e7153'; ctx.fillRect(x + 6, y + 6, size - 12, size - 9);
  ctx.strokeStyle = open ? '#fff9dc' : '#cbb686'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + size * 0.5, y + size * 0.25); ctx.lineTo(x + size * 0.5, y + size * 0.8);
  if (open) { ctx.moveTo(x + size * 0.33, y + size * 0.43); ctx.lineTo(x + size * 0.5, y + size * 0.25); ctx.lineTo(x + size * 0.67, y + size * 0.43); }
  else { ctx.moveTo(x + size * 0.25, y + size * 0.5); ctx.lineTo(x + size * 0.75, y + size * 0.5); } ctx.stroke();
  if (open) { ctx.strokeStyle = '#fff6b8'; ctx.globalAlpha = 0.5 + Math.sin(animation / 220) * 0.3; ctx.strokeRect(x - 2, y - 2, size + 4, size + 4); ctx.globalAlpha = 1; }
}
export function paintMushroom(ctx: CanvasRenderingContext2D, cell: Cell, size: number): void {
  ctx.save(); ctx.translate((cell.x + 0.5) * size, (cell.y + 0.5) * size); ctx.scale(size / 33, size / 33);
  ctx.fillStyle = '#f9e3b1'; ctx.fillRect(-4, 0, 8, 11);
  ctx.fillStyle = '#b75c7a'; ctx.beginPath(); ctx.arc(0, 1, 13, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff6dc'; for (const [px, py] of [[-6, -3], [2, -7], [7, -2]]) { ctx.beginPath(); ctx.arc(px!, py!, 2.2, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
}
export function paintItem(ctx: CanvasRenderingContext2D, cell: Cell, kind: ItemKind, size: number, animation: number): void {
  const x = (cell.x + 0.5) * size, y = (cell.y + 0.5) * size;
  ctx.fillStyle = '#fff2bd99'; ctx.beginPath(); ctx.arc(x, y, size * 0.46, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, y - Math.sin(animation / 260)); ctx.scale(size / 33, size / 33);
  if (kind === 'slow') {
    ctx.strokeStyle = '#7b8d51'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-12, 9); ctx.lineTo(12, 9); ctx.lineTo(12, 1); ctx.stroke();
    ctx.fillStyle = '#daae65'; ctx.beginPath(); ctx.arc(-2, -1, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a77745'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-2, -1, 6, 0, Math.PI * 1.8); ctx.stroke();
  } else if (kind === 'serum' || kind === 'diet') {
    ctx.fillStyle = kind === 'serum' ? '#e5bc53' : '#8cc8da'; ctx.beginPath(); ctx.moveTo(-4, -13); ctx.lineTo(4, -13); ctx.lineTo(4, -5); ctx.lineTo(11, 10); ctx.lineTo(-11, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff8d8'; ctx.fillRect(-3, -2, 6, 3);
    ctx.strokeStyle = '#54644c'; ctx.lineWidth = 2; ctx.stroke();
  } else if (kind === 'twister') {
    ctx.strokeStyle = '#6397bb'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 10, 0.4, Math.PI * 1.8); ctx.stroke();
    ctx.fillStyle = '#6397bb'; ctx.beginPath(); ctx.moveTo(10, -8); ctx.lineTo(1, -8); ctx.lineTo(8, 0); ctx.fill();
  } else if (kind === 'arrow') {
    ctx.strokeStyle = '#d37658'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-10, 8); ctx.quadraticCurveTo(-5, -12, 9, -7); ctx.stroke();
    ctx.fillStyle = '#d37658'; ctx.beginPath(); ctx.moveTo(13, -7); ctx.lineTo(3, -14); ctx.lineTo(4, -1); ctx.fill();
  } else {
    ctx.fillStyle = '#eed35d'; ctx.beginPath(); ctx.moveTo(1, -14); ctx.lineTo(-10, 2); ctx.lineTo(-1, 2); ctx.lineTo(-4, 14); ctx.lineTo(11, -4); ctx.lineTo(2, -4); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
