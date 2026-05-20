export function hitTest(wx, wy, objects, rooms) {
  for (let i = objects.length - 1; i >= 0; i--) {
    const o = objects[i];
    if (wx >= o.x && wx <= o.x + o.w && wy >= o.y && wy <= o.y + o.h) return o;
  }
  for (let i = rooms.length - 1; i >= 0; i--) {
    const r = rooms[i];
    if (wx >= r.x && wx <= r.x + r.w && wy >= r.y && wy <= r.y + r.h) return r;
  }
  return null;
}

export function fitToScreen(rooms, objects, cw, ch) {
  const all = [...rooms, ...objects];
  if (!all.length) return { zoom: 1, panX: cw * 0.12, panY: ch * 0.12 };

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  all.forEach(o => {
    minX = Math.min(minX, o.x); minY = Math.min(minY, o.y);
    maxX = Math.max(maxX, o.x + o.w); maxY = Math.max(maxY, o.y + o.h);
  });
  const pw = maxX - minX, ph = maxY - minY, mg = 60;
  const zoom = Math.min((cw - mg * 2) / pw, (ch - mg * 2) / ph, 3);
  return {
    zoom,
    panX: (cw - pw * zoom) / 2 - minX * zoom,
    panY: (ch - ph * zoom) / 2 - minY * zoom,
  };
}

export function cmToDisp(cm, unit) {
  if (unit === 'ft') {
    const ft = cm / 30.48;
    return ft.toFixed(1) + "'";
  }
  return (cm / 20).toFixed(1) + 'm';
}

export function cm2ToDisp(cm2, unit) {
  if (unit === 'ft') return (cm2 / 400 * 10.764).toFixed(1) + ' sqft';
  return (cm2 / 400).toFixed(1) + ' m²';
}
