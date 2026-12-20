import type { Cell, Direction } from '../game/index.ts';
import type { SnakeColor, SnakePattern } from '../settings/index.ts';

export const palettes = {
  coral: { base: '#dd6848', light: '#ffac72', dark: '#8b3e31', ring: '#f5cb67' },
  lime: { base: '#6f9d41', light: '#c4e979', dark: '#365e32', ring: '#f3d479' },
  gold: { base: '#e4b139', light: '#ffe28b', dark: '#966528', ring: '#a47eb9' },
};
export function paintSnake(ctx: CanvasRenderingContext2D, cells: readonly Cell[], direction: Direction,
  size: number, color: SnakeColor, pattern: SnakePattern, animation: number): void {
  const palette = palettes[color];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let index = cells.length - 1; index >= 0; index--) {
    const cell = cells[index]; if (!cell) continue;
    const x = (cell.x + 0.5) * size, y = (cell.y + 0.5) * size;
    const radius = size * (index === 0 ? 0.48 : Math.min(0.39, 0.18 + (cells.length - 1 - index) * 0.1));
    const next = cells[index - 1];
    if (next && Math.abs(next.x - cell.x) + Math.abs(next.y - cell.y) === 1) {
      ctx.strokeStyle = '#52733b45'; ctx.lineWidth = radius * 2.05;
      ctx.beginPath(); ctx.moveTo(x + 2, y + 5); ctx.lineTo((next.x + 0.5) * size + 2, (next.y + 0.5) * size + 5); ctx.stroke();
      ctx.strokeStyle = palette.base; ctx.lineWidth = radius * 1.9;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo((next.x + 0.5) * size, (next.y + 0.5) * size); ctx.stroke();
    }
    ctx.fillStyle = '#52733b50'; ctx.beginPath(); ctx.ellipse(x + 2, y + 5, radius, radius * 0.82, 0, 0, Math.PI * 2); ctx.fill();
    const shine = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.4, 1, x, y, radius * 1.1);
    shine.addColorStop(0, palette.light);
    shine.addColorStop(0.6, pattern === 'rings' && index > 0 && index % 3 === 1 ? palette.ring : palette.base);
    shine.addColorStop(1, palette.dark);
    ctx.fillStyle = shine; ctx.beginPath(); ctx.ellipse(x, y, radius, radius * 0.94, 0, 0, Math.PI * 2); ctx.fill();
    if (index > 0 && pattern === 'spots') {
      ctx.fillStyle = palette.dark + 'a0';
      for (const offset of [-0.13, 0.13]) { ctx.beginPath(); ctx.arc(x + offset * size, y - size * 0.08, size * 0.07, 0, Math.PI * 2); ctx.fill(); }
    }
    if (index === 0) {
      ctx.save(); ctx.translate(x, y);
      ctx.rotate({ right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[direction]);
      const blink = animation % 4300 > 4140;
      for (const eye of [-0.24, 0.24]) {
        ctx.fillStyle = '#fff9df'; ctx.beginPath(); ctx.ellipse(size * 0.12, size * eye, size * 0.19, size * (blink ? 0.035 : 0.2), 0, 0, Math.PI * 2); ctx.fill();
        if (!blink) {
          ctx.fillStyle = '#233b30'; ctx.beginPath(); ctx.arc(size * 0.19, size * eye, size * 0.085, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(size * 0.21, size * (eye - 0.03), size * 0.025, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.strokeStyle = palette.dark; ctx.lineWidth = size * 0.045;
      ctx.beginPath(); ctx.arc(size * 0.24, 0, size * 0.1, -0.8, 0.8); ctx.stroke();
      ctx.fillStyle = '#f6bc83'; ctx.beginPath(); ctx.ellipse(-size * 0.12, size * 0.29, size * 0.1, size * 0.045, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}
