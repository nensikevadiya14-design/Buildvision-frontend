import { cmToDisp, cm2ToDisp } from './objectTransform';

export function drawRoom(ctx, r, selectedId, zoom, measureOn, unit) {
  const sel = selectedId === r.id;
  ctx.fillStyle = r.color || '#f0ece8';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = sel ? '#4f8aff' : '#1a1a24';
  ctx.lineWidth = sel ? 3 / zoom : 10 / zoom;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  if (!sel) {
    ctx.strokeStyle = 'rgba(255,255,255,.25)';
    ctx.lineWidth = 1 / zoom;
    ctx.strokeRect(r.x + 5 / zoom, r.y + 5 / zoom, r.w - 10 / zoom, r.h - 10 / zoom);
  }
  if (sel) drawHandles(ctx, r.x, r.y, r.w, r.h, zoom);
  const fs = 12 / zoom;
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.font = 'bold ' + fs + 'px system-ui,sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(r.nm || 'Room', r.x + r.w / 2, r.y + r.h / 2);
  if (measureOn) {
    ctx.font = (9 / zoom) + 'px system-ui,sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.fillText(cm2ToDisp(r.w * r.h, unit), r.x + r.w / 2, r.y + r.h / 2 + 14 / zoom);
    ctx.font = (10 / zoom) + 'px system-ui,sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    ctx.fillText(cmToDisp(r.w, unit), r.x + r.w / 2, r.y - 5 / zoom);
    ctx.save();
    ctx.translate(r.x - 12 / zoom, r.y + r.h / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText(cmToDisp(r.h, unit), 0, 0); ctx.restore();
    ctx.strokeStyle = 'rgba(79,138,255,.35)'; ctx.lineWidth = 1 / zoom;
    ctx.setLineDash([3 / zoom, 3 / zoom]);
    ctx.beginPath(); ctx.moveTo(r.x, r.y - 8 / zoom); ctx.lineTo(r.x + r.w, r.y - 8 / zoom); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.x - 8 / zoom, r.y); ctx.lineTo(r.x - 8 / zoom, r.y + r.h); ctx.stroke();
    ctx.setLineDash([]);
  }
}

export function drawObject(ctx, o, selectedId, zoom) {
  ctx.save();
  const ocx = o.x + o.w / 2, ocy = o.y + o.h / 2;
  ctx.translate(ocx, ocy); ctx.rotate((o.rot || 0) * Math.PI / 180);
  const sel = selectedId === o.id;
  ctx.globalAlpha = o.op || 1;
  const hw = o.w / 2, hh = o.h / 2;
  if (o.s === 'circle') {
    ctx.beginPath(); ctx.arc(0, 0, Math.max(0.1, o.w / 2), 0, Math.PI * 2);
    ctx.fillStyle = o.c || '#ccc'; ctx.fill();
    if (sel) { ctx.globalAlpha = 1; ctx.strokeStyle = '#4f8aff'; ctx.lineWidth = 2 / zoom; ctx.stroke(); }
  } else if (o.s === 'door') {
    const doorColor = sel ? '#4f8aff' : '#5d4037';
    const leafWidth = 4 / zoom;
    // Frame/Threshold
    ctx.strokeStyle = sel ? '#4f8aff' : 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1 / zoom;
    ctx.beginPath(); ctx.moveTo(-hw, -hh); ctx.lineTo(hw, -hh); ctx.stroke();
    // Door Leaf (Thick)
    ctx.fillStyle = doorColor;
    ctx.fillRect(-hw, -hh, leafWidth, o.w); // Vertical leaf when open
    // Swing Arc
    ctx.strokeStyle = 'rgba(60,80,200,0.4)'; ctx.lineWidth = 1 / zoom; ctx.setLineDash([4/zoom, 3/zoom]);
    ctx.beginPath(); ctx.arc(-hw, -hh, o.w, 0, Math.PI / 2); ctx.stroke(); ctx.setLineDash([]);
    // Handle
    ctx.fillStyle = '#ffd700'; 
    ctx.beginPath(); ctx.arc(-hw + leafWidth/2, -hh + o.w * 0.8, 2/zoom, 0, Math.PI*2); ctx.fill();

  } else if (o.s === 'door-double') {
    const doorColor = sel ? '#4f8aff' : '#5d4037';
    const leafWidth = 4 / zoom;
    const halfW = o.w / 2;
    // Frame
    ctx.strokeStyle = sel ? '#4f8aff' : 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1 / zoom;
    ctx.beginPath(); ctx.moveTo(-hw, -hh); ctx.lineTo(hw, -hh); ctx.stroke();
    // Leaves
    ctx.fillStyle = doorColor;
    ctx.fillRect(-hw, -hh, leafWidth, halfW); // Left leaf
    ctx.fillRect(hw - leafWidth, -hh, leafWidth, halfW); // Right leaf
    // Swings
    ctx.strokeStyle = 'rgba(60,80,200,0.4)'; ctx.lineWidth = 1 / zoom; ctx.setLineDash([4/zoom, 3/zoom]);
    ctx.beginPath(); ctx.arc(-hw, -hh, halfW, 0, Math.PI / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(hw, -hh, halfW, Math.PI / 2, Math.PI); ctx.stroke();
    ctx.setLineDash([]);
    // Handles
    ctx.fillStyle = '#ffd700';
    ctx.beginPath(); ctx.arc(-hw + leafWidth/2, -hh + halfW * 0.8, 1.5/zoom, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(hw - leafWidth/2, -hh + halfW * 0.8, 1.5/zoom, 0, Math.PI*2); ctx.fill();
  } else if (o.s === 'window') {
    ctx.fillStyle = 'rgba(180,210,240,.35)'; ctx.fillRect(-hw, -hh, o.w, o.h);
    ctx.strokeStyle = sel ? '#4f8aff' : '#2a4060'; ctx.lineWidth = 3 / zoom; ctx.strokeRect(-hw, -hh, o.w, o.h);
    ctx.lineWidth = 1 / zoom; ctx.strokeStyle = 'rgba(60,100,160,.5)';
    ctx.beginPath(); ctx.moveTo(0, -hh); ctx.lineTo(0, hh); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-hw, 0); ctx.lineTo(hw, 0); ctx.stroke();
  } else if (o.s === 'sliding') {
    ctx.fillStyle = 'rgba(168,184,200,.25)'; ctx.fillRect(-hw, -hh, o.w, o.h);
    ctx.strokeStyle = sel ? '#4f8aff' : '#2a4060'; ctx.lineWidth = 3 / zoom; ctx.strokeRect(-hw, -hh, o.w, o.h);
    ctx.lineWidth = 1.5 / zoom; ctx.strokeStyle = 'rgba(60,100,160,.4)';
    ctx.strokeRect(-hw + 4 / zoom, -hh + 2 / zoom, Math.max(0, o.w / 2 - 4 / zoom), Math.max(0, o.h - 4 / zoom));
  } else {
    ctx.fillStyle = o.c || '#ccc'; ctx.fillRect(-hw, -hh, o.w, o.h);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = sel ? '#4f8aff' : 'rgba(0,0,0,.18)'; ctx.lineWidth = (sel ? 2 : 1) / zoom;
    ctx.strokeRect(-hw, -hh, o.w, o.h);
    drawFurnitureSymbol(ctx, o, hw, hh, zoom);
  }
  ctx.globalAlpha = 1;
  if (sel) drawHandles(ctx, -hw, -hh, o.w, o.h, zoom);
  ctx.restore();
}

function drawFurnitureSymbol(ctx, o, hw, hh, zoom) {
  const sym = o.i || '';
  // Guard helpers — prevent negative values being passed to canvas APIs
  const clamp = (v) => Math.max(0.1, v);  // radii must be > 0
  const pos   = (v) => Math.max(0,   v);  // rect w/h must be >= 0
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1 / zoom; ctx.fillStyle = 'rgba(0,0,0,.35)';

  if (sym === 'bed') {
    const pw = pos(o.w / 2 - 6 / zoom);
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    ctx.fillRect(-hw + 4 / zoom, -hh + 4 / zoom, pw, o.h * .35);
    ctx.fillRect(2 / zoom,       -hh + 4 / zoom, pw, o.h * .35);
    ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 1 / zoom;
    ctx.strokeRect(-hw + 4 / zoom, -hh + 4 / zoom, pw, o.h * .35);
    ctx.strokeRect(2 / zoom,       -hh + 4 / zoom, pw, o.h * .35);
    ctx.beginPath(); ctx.moveTo(-hw, hh - o.h * .4); ctx.lineTo(hw, hh - o.h * .4); ctx.stroke();

  } else if (sym === 'sofa') {
    ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(-hw, -hh, o.w, o.h * .3);
    const seats = Math.max(1, Math.round(o.w / 70));
    const sw = o.w / seats;
    for (let si = 0; si < seats; si++) {
      ctx.fillStyle = 'rgba(255,255,255,.2)';
      ctx.fillRect(-hw + si * sw + 2 / zoom, -hh + o.h * .3 + 2 / zoom, pos(sw - 4 / zoom), o.h * .6);
    }
    ctx.fillStyle = 'rgba(0,0,0,.1)';
    ctx.fillRect(-hw,           -hh + o.h * .3, 6 / zoom, o.h * .7);
    ctx.fillRect(hw - 6 / zoom, -hh + o.h * .3, 6 / zoom, o.h * .7);

  } else if (sym === 'table') {
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1 / zoom;
    ctx.beginPath(); ctx.moveTo(-hw + 6 / zoom, -hh + 6 / zoom); ctx.lineTo(hw - 6 / zoom, hh - 6 / zoom); ctx.stroke();
    ctx.beginPath(); ctx.moveTo( hw - 6 / zoom, -hh + 6 / zoom); ctx.lineTo(-hw + 6 / zoom, hh - 6 / zoom); ctx.stroke();

  } else if (sym === 'wardrobe') {
    ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 1 / zoom;
    ctx.beginPath(); ctx.moveTo(0, -hh); ctx.lineTo(0, hh); ctx.stroke();
    if (o.w / 4 > 0.1) {
      ctx.beginPath(); ctx.arc(-hw / 2, hh, o.w / 4, Math.PI,       Math.PI * 1.5); ctx.stroke();
      ctx.beginPath(); ctx.arc( hw / 2, hh, o.w / 4, Math.PI * 1.5, Math.PI * 2);   ctx.stroke();
    }

  } else if (sym === 'plant') {
    const pr = clamp(Math.min(hw, hh) - 4 / zoom);
    ctx.beginPath(); ctx.arc(0, 0, pr, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(80,160,90,.35)'; ctx.fill();
    ctx.strokeStyle = 'rgba(60,120,70,.5)'; ctx.lineWidth = 1 / zoom; ctx.stroke();

  } else if (sym === 'bath') {
    const bw = pos(o.w - 12 / zoom), bh = pos(o.h - 12 / zoom);
    ctx.fillStyle = 'rgba(200,230,255,.5)';
    ctx.fillRect(-hw + 6 / zoom, -hh + 6 / zoom, bw, bh);
    ctx.strokeStyle = 'rgba(80,130,200,.4)'; ctx.lineWidth = 1.5 / zoom;
    ctx.strokeRect(-hw + 6 / zoom, -hh + 6 / zoom, bw, bh);

  } else if (sym === 'toilet') {
    ctx.fillStyle = 'rgba(240,240,255,.8)';
    ctx.fillRect(-hw + 3 / zoom, -hh + 3 / zoom, pos(o.w - 6 / zoom), o.h * .35);
    ctx.fillStyle = 'rgba(220,230,255,.6)';
    const tr1 = clamp(o.w / 2 - 4 / zoom);
    const tr2 = clamp(o.h * .38);
    ctx.beginPath(); ctx.ellipse(0, hh - o.h * .22, tr1, tr2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(100,120,200,.4)'; ctx.lineWidth = 1 / zoom; ctx.stroke();

  } else if (sym === 'sink') {
    ctx.fillStyle = 'rgba(210,230,255,.6)';
    const sr1 = clamp(o.w / 2 - 6 / zoom);
    const sr2 = clamp(o.h / 2 - 6 / zoom);
    ctx.beginPath(); ctx.ellipse(0, 0, sr1, sr2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,130,200,.4)'; ctx.lineWidth = 1 / zoom; ctx.stroke();

  } else if (sym === 'rug') {
    const rw = pos(o.w - 16 / zoom), rh = pos(o.h - 16 / zoom);
    ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 1 / zoom;
    ctx.strokeRect(-hw + 8 / zoom, -hh + 8 / zoom, rw, rh);

  } else if (sym === 'tv') {
    const tw = pos(o.w - 8 / zoom), th = pos(o.h - 6 / zoom);
    ctx.fillStyle = 'rgba(20,20,30,.6)';
    ctx.fillRect(-hw + 4 / zoom, -hh + 3 / zoom, tw, th);

  } else {
    const fs2 = Math.max(8, Math.min(o.w * .12, 11)) / zoom;
    ctx.font = 'bold ' + fs2 + 'px system-ui,sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(o.nm || '', 0, 0);
  }
}

function drawHandles(ctx, x, y, w, h, zoom) {
  const hs = 7 / zoom;
  ctx.setLineDash([5 / zoom, 3 / zoom]); ctx.strokeStyle = '#4f8aff'; ctx.lineWidth = 1.5 / zoom;
  ctx.strokeRect(x, y, w, h); ctx.setLineDash([]);
  [[x, y], [x + w, y], [x, y + h], [x + w, y + h],
   [x + w / 2, y], [x + w / 2, y + h], [x, y + h / 2], [x + w, y + h / 2]].forEach(pt => {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#4f8aff'; ctx.lineWidth = 1.5 / zoom;
    ctx.beginPath(); ctx.rect(pt[0] - hs / 2, pt[1] - hs / 2, hs, hs); ctx.fill(); ctx.stroke();
  });
}

export function drawWall(ctx, w, selectedId, zoom) {
  ctx.save();
  ctx.strokeStyle = selectedId === w.id ? '#4f8aff' : '#2a2d3a';
  ctx.lineWidth = (w.t || 10) / zoom; ctx.lineCap = 'square';
  ctx.beginPath(); ctx.moveTo(w.x1, w.y1); ctx.lineTo(w.x2, w.y2); ctx.stroke();
  ctx.restore();
}

export function drawMeasureLine(ctx, from, toX, toY, zoom) {
  ctx.save(); ctx.strokeStyle = '#ff6b6b'; ctx.lineWidth = 1.5 / zoom;
  ctx.setLineDash([5 / zoom, 3 / zoom]);
  ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(toX, toY); ctx.stroke();
  ctx.setLineDash([]);
  const d = Math.sqrt((toX - from.x) ** 2 + (toY - from.y) ** 2);
  ctx.font = (11 / zoom) + 'px system-ui,sans-serif'; ctx.fillStyle = '#ff6b6b'; ctx.textAlign = 'center';
  ctx.fillText((d / 20).toFixed(2) + 'm', (from.x + toX) / 2, (from.y + toY) / 2 - 7 / zoom);
  ctx.restore();
}

export function drawTempRoom(ctx, start, endX, endY, zoom) {
  const x = Math.min(start.x, endX), y = Math.min(start.y, endY);
  const w = Math.abs(endX - start.x), h = Math.abs(endY - start.y);
  ctx.fillStyle = 'rgba(79,138,255,.07)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#4f8aff'; ctx.lineWidth = 1.8 / zoom;
  ctx.setLineDash([6 / zoom, 3 / zoom]); ctx.strokeRect(x, y, w, h); ctx.setLineDash([]);
  ctx.font = (11 / zoom) + 'px system-ui,sans-serif'; ctx.fillStyle = '#4f8aff'; ctx.textAlign = 'center';
  ctx.fillText((w / 20).toFixed(1) + 'm', x + w / 2, y - 5 / zoom);
  ctx.fillText((h / 20).toFixed(1) + 'm', x + w + 15 / zoom, y + h / 2);
}
