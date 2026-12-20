import { createCamera } from '../camera/index.ts';
import type { ClassicSnapshot } from '../app/index.ts';
import { paintFruit } from './fruit.ts';
import { paintItem, paintMushroom } from './objects.ts';
export function paintPerspective(ctx: CanvasRenderingContext2D, width: number, height: number, state: ClassicSnapshot, animation: number): void {
  const game = state.round.game, camera = createCamera(game, state.saved.camera, width, height);
  const sky = ctx.createLinearGradient(0, 0, 0, height); sky.addColorStop(0, '#a7dce3'); sky.addColorStop(0.55, '#f4efc6'); sky.addColorStop(1, '#759a51');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, width, height);
  const polygon = (points: Array<ReturnType<typeof camera.project>>, color: string) => {
    if (points.some(p => !p)) return;
    ctx.fillStyle = color; ctx.beginPath(); points.forEach((p, i) => { if (!i) ctx.moveTo(p!.x, p!.y); else ctx.lineTo(p!.x, p!.y); }); ctx.closePath(); ctx.fill();
  };
  for (let y = 0; y < game.config.rows; y++) for (let x = 0; x < game.config.columns; x++) {
    polygon([[x - 0.5, y - 0.5], [x + 0.5, y - 0.5], [x + 0.5, y + 0.5], [x - 0.5, y + 0.5]].map(([px, py]) => camera.project({ x: px!, y: py! })), (x + y) % 2 ? '#c1d58a' : '#cce198');
  }
  const nodes: Array<{ depth: number; draw(): void }> = [];
  const colors = { coral: '#e87b50', lime: '#83b34b', gold: '#edc253' };
  for (const cell of [...game.rules.obstacles, ...game.rules.breakables.map(c => c.position)]) {
    const p = camera.project(cell); if (!p) continue;
    const corners = [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]];
    nodes.push({ depth: p.depth, draw() {
      const lower = corners.map(([x, y]) => camera.project({ x: cell.x + x!, y: cell.y + y! }));
      const upper = corners.map(([x, y]) => camera.project({ x: cell.x + x!, y: cell.y + y! }, 0.7));
      const crate = game.rules.breakables.some(c => c.kind === 'crate' && c.position.x === cell.x && c.position.y === cell.y);
      for (let i = 0; i < 4; i++) polygon([lower[i]!, lower[(i + 1) % 4]!, upper[(i + 1) % 4]!, upper[i]!], crate ? '#a9794a' : '#948a70');
      polygon(upper, crate ? '#dab17b' : '#d4cba9');
    } });
  }
  game.snake.forEach((cell, index) => {
    if (!index && state.saved.camera === 'first') return;
    const p = camera.project(cell, cell.raised ? 0.9 : 0.35); if (!p) return;
    const previous = game.snake[index - 1];
    const other = previous && camera.project(previous, previous.raised ? 0.9 : 0.35);
    if (previous && other && Math.abs(previous.x - cell.x) + Math.abs(previous.y - cell.y) === 1 && !(state.saved.camera === 'first' && index === 1)) {
      nodes.push({ depth: Math.max(p.depth, other.depth) + 0.01, draw() {
        ctx.strokeStyle = colors[state.saved.snakeColor]; ctx.lineWidth = Math.min(height, Math.min(p.scale, other.scale) * 0.48);
        ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(other.x, other.y); ctx.stroke(); ctx.lineCap = 'butt';
      } });
    }
    nodes.push({ depth: p.depth, draw() {
      const r = Math.min(height, p.scale * (!index ? 0.45 : 0.2 + 0.15 * Math.min(1, (game.snake.length - 1 - index) / 2)));
      ctx.fillStyle = '#52734455'; ctx.beginPath(); ctx.ellipse(p.x, p.y + r * 0.4, r, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      const gradient = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, 0, p.x, p.y, r);
      gradient.addColorStop(0, '#ffe6a4'); gradient.addColorStop(0.5, colors[state.saved.snakeColor]); gradient.addColorStop(1, '#536d3c');
      ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      if (index && state.saved.snakePattern !== 'plain') {
        if (state.saved.snakePattern === 'rings') {
          ctx.strokeStyle = '#f5d274'; ctx.lineWidth = Math.max(1, r * 0.12);
          ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 0.65, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
        } else {
          ctx.fillStyle = '#596d42';
          for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(p.x + side * r * 0.38, p.y, r * 0.16, 0, Math.PI * 2); ctx.fill(); }
        }
      }
      if (!index) for (const side of [-1, 1]) {
        ctx.fillStyle = '#fff9e0'; ctx.beginPath(); ctx.arc(p.x + side * r * 0.42, p.y - r * 0.2, r * 0.22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#314936'; ctx.beginPath(); ctx.arc(p.x + side * r * 0.42, p.y - r * 0.18, r * 0.1, 0, Math.PI * 2); ctx.fill();
      }
    } });
  });
  const sprite = (cell: { x: number; y: number }, draw: (size: number) => void) => {
    const p = camera.project(cell, 0.3); if (!p) return;
    nodes.push({ depth: p.depth, draw() { const size = Math.min(height, p.scale); ctx.save(); ctx.translate(p.x - size / 2, p.y - size / 2); draw(size); ctx.restore(); } });
  };
  [game.food, ...game.extraFood].forEach((cell, i) => { if (cell) sprite(cell, size => game.mushrooms.some(c => c.x === cell.x && c.y === cell.y) ? paintMushroom(ctx, { x: 0, y: 0 }, size) : paintFruit(ctx, { x: 0, y: 0 }, size, i % 3, animation)); });
  game.items.forEach(item => sprite(item.position, size => paintItem(ctx, { x: 0, y: 0 }, item.kind, size, animation)));
  if (game.rules.exit) sprite(game.rules.exit, size => {
    ctx.fillStyle = game.gateOpen ? '#f4e289' : '#716c56'; ctx.fillRect(size * 0.1, 0, size * 0.8, size);
    ctx.fillStyle = game.gateOpen ? '#77ae50' : '#384d3d'; ctx.fillRect(size * 0.25, size * 0.15, size * 0.5, size * 0.85);
  });
  nodes.sort((a, b) => b.depth - a.depth).forEach(n => n.draw());
  if (state.round.target) {
    const p = camera.project(state.round.target); if (p) { ctx.strokeStyle = '#fff5cb'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.scale * 0.3, p.scale * 0.12, 0, 0, Math.PI * 2); ctx.stroke(); }
  }
}
