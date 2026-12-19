export function paintGarden(ctx: CanvasRenderingContext2D, width: number, height: number, columns: number, rows: number): void {
  const size = width / columns;
  ctx.fillStyle = '#c9df92'; ctx.fillRect(0, 0, width, height);
  for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
    ctx.fillStyle = (x + y) % 2 ? '#c9df92' : '#d0e59e';
    ctx.fillRect(x * size, y * size, size, size);
    const seed = (x * 53 + y * 97 + x * y * 7) % 37;
    if (seed < 5) {
      ctx.strokeStyle = '#b2cf7d'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo((x + 0.3) * size, (y + 0.68) * size);
      ctx.lineTo((x + 0.23) * size, (y + 0.5) * size);
      ctx.moveTo((x + 0.3) * size, (y + 0.68) * size);
      ctx.lineTo((x + 0.38) * size, (y + 0.43) * size); ctx.stroke();
    }
    if (seed === 6) {
      ctx.fillStyle = '#eaf2be'; ctx.beginPath(); ctx.ellipse((x + 0.8) * size, (y + 0.4) * size, 2.8, 1.5, 0.3, 0, Math.PI * 2); ctx.fill();
    }
  }
  const light = ctx.createLinearGradient(0, 0, width, height);
  light.addColorStop(0, '#fff3b230'); light.addColorStop(1, '#54784110');
  ctx.fillStyle = light; ctx.fillRect(0, 0, width, height);
}
