import { createCamera } from '../camera/index.ts';
import type { ClassicSnapshot } from '../app/index.ts';
import { landscape } from './orchard.ts';
import { palettes } from './snake.ts';
import { paintFruit } from './fruit.ts';
import { paintGate, paintItem, paintMushroom } from './objects.ts';
export function paintPerspective(ctx: CanvasRenderingContext2D, width: number, height: number, state: ClassicSnapshot, animation: number): void {
  const game = state.round.game, camera = createCamera(game, state.saved.camera, width, height, state.round.previous, state.round.progress);
  ctx.save();
  ctx.translate(0, -height * 0.21); landscape(ctx, width, height * 1.21);
  ctx.restore();
  const polygon = (points: Array<ReturnType<typeof camera.project>>, color: string) => {
    if (points.some(p => !p)) return;
    ctx.fillStyle = color; ctx.beginPath(); points.forEach((p, i) => { if (!i) ctx.moveTo(p!.x, p!.y); else ctx.lineTo(p!.x, p!.y); }); ctx.closePath(); ctx.fill();
  };
  // Share tile corners across the board. The rim marks the actual collision boundary.
  const { columns, rows } = game.config;
  const row = (y: number) => Array.from({ length: columns + 1 }, (_, x) => camera.project({ x: x - 0.5, y: y - 0.5 }));
  let top = row(0);
  for (let y = 0; y < rows; y++) {
    const bottom = row(y + 1);
    for (let x = 0; x < columns; x++) {
      const corners = [top[x]!, top[x + 1]!, bottom[x + 1]!, bottom[x]!];
      if (corners.every(p => !p || p.x < 0) || corners.every(p => !p || p.x > width) ||
          corners.every(p => !p || p.y > height)) continue;
      polygon(corners, (x + y) % 2 ? '#a4ce73' : '#b0d97e');
      if (corners.every(p => p)) {
        ctx.lineWidth = 1; ctx.strokeStyle = ctx.fillStyle; ctx.stroke();
        const rim = (i: number, j: number) => {
          const a = corners[i]!, b = corners[j]!;
          ctx.strokeStyle = game.rules.wrap ? '#77e6ce' : '#f0914e';
          ctx.lineWidth = Math.max(2, 0.09 * a.scale);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        };
        if (!x) rim(0, 3);
        if (!y) rim(0, 1);
        if (x === columns - 1) rim(1, 2);
        if (y === rows - 1) rim(2, 3);
      }
    }
    top = bottom;
  }
  const nodes: Array<{ depth: number; draw(): void }> = [];
  const palette = palettes[state.saved.snakeColor];
  for (const cell of [...game.rules.obstacles, ...game.rules.breakables.map(c => c.position)]) {
    const p = camera.project(cell); if (!p) continue;
    const corners = [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]];
    nodes.push({ depth: p.depth, draw() {
      const lower = corners.map(([x, y]) => camera.project({ x: cell.x + x!, y: cell.y + y! }));
      const upper = corners.map(([x, y]) => camera.project({ x: cell.x + x!, y: cell.y + y! }, 0.7));
      const block = game.rules.breakables.find(c => c.position.x === cell.x && c.position.y === cell.y);
      const crate = block?.kind === 'crate';
      for (let i = 0; i < 4; i++) polygon([lower[i]!, lower[(i + 1) % 4]!, upper[(i + 1) % 4]!, upper[i]!], crate ? '#a9794a' : '#948a70');
      polygon(upper, crate ? '#eaaf67' : block ? '#c1c9bf' : '#e5d6a8');
      if (upper.every(p => p)) {
        ctx.lineWidth = Math.max(1, p.scale * 0.045); ctx.strokeStyle = crate ? '#8a542e' : '#ab9365'; ctx.stroke();
        if (block) {
          ctx.beginPath();
          for (let i = 0; i < 2; i++) {
            ctx.moveTo(upper[i]!.x, upper[i]!.y); ctx.lineTo(upper[i + 2]!.x, upper[i + 2]!.y);
          }
          ctx.strokeStyle = crate ? '#a46536' : '#75877c'; ctx.stroke();
        }
      }
    } });
  }
  game.snake.forEach((_, index) => {
    const cell = camera.segment(index);
    if (!index && state.saved.camera === 'first') return;
    const p = camera.project(cell, cell.raised ? 0.9 : 0.35); if (!p) return;
    const previous = index ? camera.segment(index - 1) : undefined;
    const other = previous && camera.project(previous, previous.raised ? 0.9 : 0.35);
    if (previous && other && Math.abs(previous.x - cell.x) + Math.abs(previous.y - cell.y) <= 1.01 && !(state.saved.camera === 'first' && index === 1)) {
      nodes.push({ depth: Math.max(p.depth, other.depth) + 0.01, draw() {
        ctx.strokeStyle = palette.base; ctx.lineWidth = Math.min(height, Math.min(p.scale, other.scale) * 0.59);
        ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(other.x, other.y); ctx.stroke(); ctx.lineCap = 'butt';
      } });
    }
    nodes.push({ depth: p.depth, draw() {
      const r = Math.min(height, p.scale * (!index ? 0.49 : 0.22 + 0.18 * Math.min(1, (game.snake.length - 1 - index) / 2)));
      ctx.fillStyle = '#52734455'; ctx.beginPath(); ctx.ellipse(p.x, p.y + r * 0.4, r, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      const gradient = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, 0, p.x, p.y, r);
      gradient.addColorStop(0, palette.light);
      gradient.addColorStop(0.6, index % 3 === 1 && state.saved.snakePattern === 'rings' ? palette.ring : palette.base);
      gradient.addColorStop(1, palette.dark);
      ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      if (index && state.saved.snakePattern === 'spots') {
        ctx.fillStyle = palette.dark;
        for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(p.x + side * r * 0.38, p.y, r * 0.16, 0, Math.PI * 2); ctx.fill(); }
      }
      if (!index) for (const side of [-1, 1]) {
        ctx.fillStyle = '#fff9e0'; ctx.beginPath(); ctx.arc(p.x + side * r * 0.42, p.y - r * 0.46, r * 0.37, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#183930'; ctx.beginPath(); ctx.arc(p.x + side * r * 0.42, p.y - r * 0.59, r * 0.18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x + side * r * 0.42 + r * 0.055, p.y - r * 0.65, r * 0.065, 0, Math.PI * 2); ctx.fill();
      }
    } });
  });
  const sprite = (cell: { x: number; y: number }, draw: (size: number) => void) => {
    const p = camera.project(cell, 0.3); if (!p) return;
    nodes.push({ depth: p.depth, draw() { const size = Math.min(height, p.scale); ctx.save(); ctx.translate(p.x - size / 2, p.y - size / 2); draw(size); ctx.restore(); } });
  };
  [game.food, ...game.extraFood].forEach((cell, i) => { if (cell) sprite(cell, size => game.mushrooms.some(c => c.x === cell.x && c.y === cell.y) ? paintMushroom(ctx, { x: 0, y: 0 }, size) : paintFruit(ctx, { x: 0, y: 0 }, size, i % 3, animation)); });
  game.items.forEach(item => sprite(item.position, size => paintItem(ctx, { x: 0, y: 0 }, item.kind, size, animation)));
  if (game.rules.exit) sprite(game.rules.exit, size => paintGate(ctx, game, size, animation, { x: 0, y: 0 }));
  nodes.sort((a, b) => b.depth - a.depth).forEach(n => n.draw());
  if (state.round.target) {
    const point = state.round.cursor;
    const p = point ? { x: point.x * width, y: point.y * height } : camera.project(state.round.target);
    if (p) {
      ctx.strokeStyle = '#fff5cb'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, p.y, 16, 9, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
}
