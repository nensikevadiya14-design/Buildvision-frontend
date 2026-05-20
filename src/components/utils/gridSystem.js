export function snapToGrid(val, snapSize, enabled) {
  if (!enabled) return val;
  return Math.round(val / snapSize) * snapSize;
}

export function worldPos(clientX, clientY, canvasRect, panX, panY, zoom, snapSize, snapOn) {
  const rx = clientX - canvasRect.left;
  const ry = clientY - canvasRect.top;
  const wx = (rx - panX) / zoom;
  const wy = (ry - panY) / zoom;
  return {
    x: snapOn ? Math.round(wx / snapSize) * snapSize : wx,
    y: snapOn ? Math.round(wy / snapSize) * snapSize : wy,
    rx: wx,
    ry: wy,
  };
}

export function drawGrid(ctx, cw, ch, panX, panY, zoom, snapSize, darkMode) {
  ctx.clearRect(0, 0, cw, ch);

  // Background fill — dark or light
  ctx.fillStyle = darkMode ? '#1a1c24' : '#eef0f5';
  ctx.fillRect(0, 0, cw, ch);

  if (!snapSize) return;

  const s = snapSize * zoom;
  if (s < 4) return; // too zoomed out to show grid

  const ox = ((panX % s) + s) % s;
  const oy = ((panY % s) + s) % s;

  // Fine grid lines
  ctx.strokeStyle = darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
  ctx.lineWidth = 1;
  for (let x = ox; x < cw; x += s) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke();
  }
  for (let y = oy; y < ch; y += s) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke();
  }

  // Major grid lines (every 5 cells)
  const ms = s * 5;
  const mox = ((panX % ms) + ms) % ms;
  const moy = ((panY % ms) + ms) % ms;
  ctx.strokeStyle = darkMode ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.09)';
  for (let x = mox; x < cw; x += ms) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke();
  }
  for (let y = moy; y < ch; y += ms) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke();
  }
}