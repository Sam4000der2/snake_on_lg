import { PROBE_COLUMNS, PROBE_ROWS } from '../probe/index.ts';
import type { ProbeState } from '../probe/index.ts';

export function createRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D ist auf diesem Gerät nicht verfügbar.');
  const size = canvas.width / PROBE_COLUMNS;
  return {
    draw(state: ProbeState, running: boolean): void {
      context.fillStyle = '#122d27';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = '#1c3931';
      context.lineWidth = 1;
      for (let x = 0; x <= PROBE_COLUMNS; x++) {
        context.beginPath(); context.moveTo(x * size, 0); context.lineTo(x * size, canvas.height); context.stroke();
      }
      for (let y = 0; y <= PROBE_ROWS; y++) {
        context.beginPath(); context.moveTo(0, y * size); context.lineTo(canvas.width, y * size); context.stroke();
      }
      for (let index = state.trail.length - 1; index >= 0; index--) {
        const cell = state.trail[index];
        if (!cell) continue;
        const x = (cell.x + 0.5) * size;
        const y = (cell.y + 0.5) * size;
        context.fillStyle = '#061d18';
        context.beginPath(); context.arc(x, y + 5, size * 0.48, 0, Math.PI * 2); context.fill();
        context.fillStyle = index === 0 ? '#d4f29a' : '#9dcb6e';
        context.beginPath(); context.arc(x, y, size * (index === 0 ? 0.49 : 0.43), 0, Math.PI * 2); context.fill();
        if (index === 0) {
          context.save(); context.translate(x, y);
          const angle = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[state.direction];
          context.rotate(angle);
          context.fillStyle = '#153529';
          for (const eye of [-8, 8]) {
            context.beginPath(); context.arc(7, eye, 3.2, 0, Math.PI * 2); context.fill();
          }
          context.restore();
        }
      }
      if (!running) {
        context.fillStyle = '#0c211bb8';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = '#ecf1dc';
        context.textAlign = 'center';
        context.font = '600 38px sans-serif';
        context.fillText('Bereit, wenn du es bist.', canvas.width / 2, canvas.height / 2 - 14);
        context.font = '26px sans-serif';
        context.fillStyle = '#b7c8b7';
        context.fillText('Bewegungsprobe starten oder fortsetzen', canvas.width / 2, canvas.height / 2 + 34);
      }
    },
  };
}
