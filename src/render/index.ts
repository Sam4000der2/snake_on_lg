import { PROBE_COLUMNS, PROBE_ROWS } from '../probe/index.ts';
import type { ProbeState } from '../probe/index.ts';
import type { Cell, Direction } from '../game/index.ts';
import type { ClassicSnapshot } from '../app/index.ts';

export function createRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D ist auf diesem Gerät nicht verfügbar.');
  function board(columns: number, rows: number) {
    context!.fillStyle = '#122d27';
    context!.fillRect(0, 0, canvas.width, canvas.height);
    context!.strokeStyle = '#1c3931';
    context!.lineWidth = 1;
    const size = canvas.width / columns;
    for (let x = 0; x <= columns; x++) {
      context!.beginPath(); context!.moveTo(x * size, 0); context!.lineTo(x * size, canvas.height); context!.stroke();
    }
    for (let y = 0; y <= rows; y++) {
      context!.beginPath(); context!.moveTo(0, y * size); context!.lineTo(canvas.width, y * size); context!.stroke();
    }
    return size;
  }
  function snake(cells: readonly Cell[], direction: Direction, size: number) {
    for (let index = cells.length - 1; index >= 0; index--) {
      const cell = cells[index];
      if (!cell) continue;
      const x = (cell.x + 0.5) * size;
      const y = (cell.y + 0.5) * size;
      const next = cells[index - 1];
      if (next && Math.abs(next.x - cell.x) + Math.abs(next.y - cell.y) === 1) {
        context!.strokeStyle = '#9dcb6e'; context!.lineWidth = size * 0.78;
        context!.beginPath(); context!.moveTo(x, y); context!.lineTo((next.x + 0.5) * size, (next.y + 0.5) * size); context!.stroke();
      }
      context!.fillStyle = '#061d18';
      context!.beginPath(); context!.arc(x, y + 4, size * 0.47, 0, Math.PI * 2); context!.fill();
      context!.fillStyle = index === 0 ? '#d4f29a' : '#9dcb6e';
      context!.beginPath(); context!.arc(x, y, size * (index === 0 ? 0.49 : 0.43), 0, Math.PI * 2); context!.fill();
      if (index === 0) {
        context!.save(); context!.translate(x, y);
        context!.rotate({ right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[direction]);
        context!.fillStyle = '#153529';
        for (const eye of [-size * 0.22, size * 0.22]) {
          context!.beginPath(); context!.arc(size * 0.2, eye, size * 0.095, 0, Math.PI * 2); context!.fill();
        }
        context!.restore();
      }
    }
  }
  function overlay(title: string, subtitle: string) {
    context!.fillStyle = '#0c211bc9';
    context!.fillRect(0, 0, canvas.width, canvas.height);
    context!.textAlign = 'center';
    context!.fillStyle = '#ecf1dc'; context!.font = '600 48px sans-serif';
    context!.fillText(title, canvas.width / 2, canvas.height / 2 - 12);
    context!.fillStyle = '#b7c8b7'; context!.font = '26px sans-serif';
    context!.fillText(subtitle, canvas.width / 2, canvas.height / 2 + 38);
  }
  return {
    draw(state: ProbeState, running: boolean): void {
      const size = board(PROBE_COLUMNS, PROBE_ROWS);
      snake(state.trail, state.direction, size);
      if (!running) overlay('Bereit, wenn du es bist.', 'Bewegungsprobe starten oder fortsetzen');
    },
    drawGame(state: ClassicSnapshot): void {
      const { game, phase, countdown } = state.round;
      const size = board(game.config.columns, game.config.rows);
      snake(game.snake, game.direction, size);
      if (game.food) {
        const x = (game.food.x + 0.5) * size, y = (game.food.y + 0.5) * size;
        context.fillStyle = '#ed886e'; context.beginPath(); context.arc(x, y + 2, size * 0.34, 0, Math.PI * 2); context.fill();
        context.strokeStyle = '#cfdf9a'; context.lineWidth = 3;
        context.beginPath(); context.moveTo(x, y - size * 0.24); context.lineTo(x + 4, y - size * 0.48); context.stroke();
      }
      if (state.route === 'home' || state.route === 'settings' || state.route === 'help' || state.route === 'exit') {
        overlay('Bereit für eine Runde?', 'Mit OK starten. Jede Frucht zählt.');
      } else if (state.route === 'discard') {
        overlay('Runde angehalten', 'Bestätige deine Auswahl im Menü.');
      } else if (phase === 'ready') {
        overlay(String(countdown), state.saved.controlMode === 'pointer'
          ? 'Zeigerbewegung lenkt. Gleich geht es los.'
          : 'Steuerkreuz lenkt. Gleich geht es los.');
      } else if (phase === 'paused') {
        overlay('Pause', 'OK oder Zurück zum Fortsetzen');
      } else if (phase === 'over') {
        overlay(game.status === 'won' ? 'Geschafft!' : 'Game over', game.score + ' Punkte · Noch eine Runde?');
      }
    },
  };
}
