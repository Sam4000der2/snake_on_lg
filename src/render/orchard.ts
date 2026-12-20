import type { ClassicSnapshot } from '../app/index.ts';
import { CLASSIC_LAYOUTS, ARENAS, LEVELS } from '../levels/index.ts';
import { paintFruit } from './fruit.ts';
import { palettes, paintSnake } from './snake.ts';
import { paintWalls } from './objects.ts';
import { boardLayout } from '../camera/index.ts';

type Context = CanvasRenderingContext2D;
function oval(ctx: Context, color: string, x: number, y: number, rx: number, ry = rx, tilt = 0) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2); ctx.fill();
}
export function landscape(ctx: Context, width: number, height: number) {
  ctx.save(); ctx.scale(width / 990, height / 594);
  const sky = ctx.createLinearGradient(0, 0, 0, 370);
  sky.addColorStop(0, '#72cdd4'); sky.addColorStop(1, '#fff0b7');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 990, 594);
  oval(ctx, '#fff6b8', 752, 115, 68);
  for (const [x, y] of [[115, 140], [470, 68], [926, 165]] as const) {
    oval(ctx, '#fffae7', x, y, 85, 15);
    oval(ctx, '#fffae7', x - 23, y - 11, 33, 22);
    oval(ctx, '#fffae7', x + 17, y - 14, 26, 30);
  }
  oval(ctx, '#6bb5a0', 180, 395, 580, 186);
  oval(ctx, '#4b9986', 780, 400, 490, 218);
  for (let x = 0; x <= 990; x += 38) oval(ctx, '#337d64', x, 323, 31, 45 + 27 * Math.sin(x));
  oval(ctx, '#a7ce61', 380, 577, 1000, 278);
  oval(ctx, '#87b944', 840, 615, 940, 248);
  for (let i = 0; i < 38; i++) {
    const x = (i * 193) % 990, y = 357 + (i * 59) % 244;
    oval(ctx, '#618f40', x, y, 4, 12, -0.5); oval(ctx, '#618f40', x + 8, y, 3, 10, 0.6);
    if (i % 3 === 0) {
      for (let j = 0; j < 5; j++) oval(ctx, '#fffae0', x + 8 * Math.sin(j * 1.257), y - 15 + 8 * Math.cos(j * 1.257), 6);
      oval(ctx, '#ffb440', x, y - 15, 5);
    }
  }
  ctx.restore();
}

function mascot(ctx: Context, state: ClassicSnapshot, time: number) {
  const palette = palettes[state.saved.snakeColor];
  const bob = 5 * Math.sin(time / 650);
  oval(ctx, '#3c6c3e66', 460, 478, 312, 50);
  // A curling tail, two coils and a raised head looking at the apple.
  const path = new Path2D('M130 413 C180 510 371 460 448 440 C648 395 655 495 397 469 C177 445 324 345 481 392 C593 413 513 319 489 287 Q466 233 521 207');
  ctx.lineCap = 'round';
  for (const [color, width] of [[palette.dark, 119], [palette.base, 108]] as const) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(path);
  }
  const belly = ctx.createLinearGradient(300, 330, 300, 510);
  belly.addColorStop(0, palette.light); belly.addColorStop(0.52, palette.base); belly.addColorStop(1, palette.dark);
  ctx.strokeStyle = belly; ctx.lineWidth = 94; ctx.stroke(path);
  if (state.saved.snakePattern !== 'plain') {
    for (const [x, y, a] of [[210, 460, 0.25], [324, 443, 0.6], [409, 472, 0], [531, 444, -0.4], [495, 301, 1.1]] as const) {
      if (state.saved.snakePattern === 'rings') oval(ctx, palette.ring, x, y, 15, 48, a);
      else for (const d of [-1, 1]) oval(ctx, palette.dark, x + d * 14, y - d * 7, 11);
    }
  }
  ctx.save(); ctx.translate(534, 210 + bob); ctx.rotate(-0.09);
  oval(ctx, palette.dark, 0, 6, 144, 107);
  oval(ctx, palette.base, 0, 0, 140, 103);
  oval(ctx, '#ffdc94', 21, 41, 106, 57);
  for (const x of [-35, 57]) {
    oval(ctx, palette.base, x, -60, 53, 65);
    const open = time % 4100 < 3960;
    oval(ctx, '#fffce6', x, -56, 44, open ? 55 : 3);
    if (open) {
      oval(ctx, '#163c36', x + 17, -48, 23, 31);
      oval(ctx, 'white', x + 23, -61, 8);
    }
  }
  oval(ctx, '#ec805e', -68, 23, 21, 11);
  for (const x of [70, 93]) oval(ctx, palette.dark, x, 18, 5, 7);
  ctx.strokeStyle = palette.dark; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-26, 36); ctx.quadraticCurveTo(9, 79, 76, 52); ctx.stroke();
  ctx.restore();
  paintFruit(ctx, { x: 4.65, y: 1.65 }, 152, 0, time);
}

export function paintMenu(ctx: Context, state: ClassicSnapshot, time: number) {
  const campaign = state.route === 'campaign';
  if (!campaign && !['custom', 'arena', 'goals', 'collisions'].includes(state.route)) {
    landscape(ctx, 990, 594);
    mascot(ctx, state, time);
    return;
  }
  const index = campaign ? state.campaignIndex % 10 : state.saved.custom.layout;
  const layoutPreview = state.saved.reference ? CLASSIC_LAYOUTS[index] : undefined;
  const arena = layoutPreview ?? (campaign ? LEVELS[state.campaignIndex]! : ARENAS[index]!);
  const { columns, rows, initialLength } = arena.config;
  const layout = boardLayout(columns, rows, 932, 470);
  ctx.fillStyle = '#224d41'; ctx.fillRect(0, 0, 990, 594);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff6ce'; ctx.font = 'bold 29px Trebuchet MS, sans-serif';
  ctx.fillText(arena.name, 495, 53);
  ctx.save(); ctx.translate(29 + layout.x, 85 + layout.y);
  const size = layout.size;
  for (let i = 0; i < rows; i++) for (let j = 0; j < columns; j++) {
    ctx.fillStyle = (i + j) % 2 ? '#a4ce73' : '#b0d97e'; ctx.fillRect(j * size, i * size, size + 0.5, size + 0.5);
  }
  if (layoutPreview) {
    const border = !campaign && state.saved.custom.wrap ? [] : layoutPreview.border.filter(c =>
      (!campaign && state.saved.custom.goal !== 'gate') || c.x !== arena.exit.x || c.y !== arena.exit.y);
    paintWalls(ctx, [...border, ...layoutPreview.interior], size);
  } else if (campaign || state.saved.custom.obstacles) paintWalls(ctx, [...arena.obstacles, ...arena.breakables.map(b => b.position)], size);
  paintSnake(ctx, Array.from({ length: initialLength }, (_, i) => ({ x: (layoutPreview?.start.x ?? initialLength - 1) - i, y: layoutPreview?.start.y ?? Math.floor(rows / 2) })),
    'right', size, state.saved.snakeColor, state.saved.snakePattern, time);
  if (campaign || state.saved.custom.goal === 'gate') {
    ctx.fillStyle = '#fff2ab'; ctx.fillRect(arena.exit.x * size, arena.exit.y * size, size, size);
    ctx.fillStyle = '#3a6342'; ctx.fillRect(arena.exit.x * size + 4, arena.exit.y * size + 4, size - 8, size - 4);
  }
  ctx.restore();
}
