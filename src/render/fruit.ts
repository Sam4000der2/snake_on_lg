import type { Cell } from '../game/index.ts';

export function paintFruit(ctx: CanvasRenderingContext2D, cell: Cell, size: number, kind: number, animation: number): void {
  const x = (cell.x + 0.5) * size, ground = (cell.y + 0.5) * size;
  const y = ground - Math.sin(animation / 340) * 1.8;
  ctx.fillStyle = '#54723b50'; ctx.beginPath(); ctx.ellipse(x + 1, ground + size * 0.33, size * 0.34, size * 0.13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 33, size / 33);
  const gradient = ctx.createRadialGradient(-4, -6, 1, 0, 0, 15);
  gradient.addColorStop(0, kind === 1 ? '#f5ec80' : '#ffae78');
  gradient.addColorStop(0.5, kind === 1 ? '#bad05e' : kind === 2 ? '#e65469' : '#f16848');
  gradient.addColorStop(1, kind === 1 ? '#648b40' : '#a7383d');
  ctx.fillStyle = gradient;
  if (kind === 1) {
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.bezierCurveTo(-7, -13, -5, -4, -10, 2);
    ctx.bezierCurveTo(-17, 15, 16, 16, 10, 2); ctx.bezierCurveTo(5, -5, 7, -13, 0, -13); ctx.fill();
  } else if (kind === 2) {
    for (const offset of [-7, 7]) { ctx.beginPath(); ctx.arc(offset, 4, 7.5, 0, Math.PI * 2); ctx.fill(); }
  } else {
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.bezierCurveTo(-18, -17, -17, 15, 0, 12);
    ctx.bezierCurveTo(17, 15, 18, -17, 0, -9); ctx.fill();
  }
  ctx.strokeStyle = '#725337'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(kind === 2 ? -7 : 0, kind === 2 ? 0 : -9); ctx.quadraticCurveTo(-2, -13, 3, -17);
  if (kind === 2) { ctx.moveTo(7, 0); ctx.quadraticCurveTo(3, -10, 3, -17); } ctx.stroke();
  ctx.fillStyle = '#5b943c'; ctx.beginPath(); ctx.ellipse(7, -13, 6, 2.8, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff4beac'; ctx.beginPath(); ctx.ellipse(-5, kind === 2 ? 2 : -3, 2, 4, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
