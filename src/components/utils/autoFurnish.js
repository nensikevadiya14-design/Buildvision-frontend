import { findFurniture } from '../data/furniture';
import { ROOM_FURN_MAP } from '../data/templates';

function getRoomFurnList(nm) {
  const n = (nm || '').toLowerCase();
  for (const k of Object.keys(ROOM_FURN_MAP)) {
    if (n.includes(k)) return ROOM_FURN_MAP[k];
  }
  return ['Plant Large', 'Floor Lamp'];
}

export function autoFurnishRooms(rooms, existingObjects, addObjectFn, notifyFn) {
  const validRooms = rooms.filter(r => r.w > 80 && r.h > 80);
  if (!validRooms.length) { notifyFn('Draw rooms first', 'info'); return; }

  let allObjs = [...existingObjects];

  validRooms.forEach(r => {
    const list = getRoomFurnList(r.nm || '');
    const mg = 10;
    let cx = r.x + mg, cy = r.y + mg, rowH = 0;

    list.forEach(fn => {
      const f = findFurniture(fn);
      if (!f) return;
      if (f.w > r.w - mg * 2 || f.h > r.h - mg * 2) return;
      if (cx + f.w > r.x + r.w - mg) { cx = r.x + mg; cy += rowH + mg; rowH = 0; }
      if (cy + f.h > r.y + r.h - mg) return;
      const overlap = allObjs.some(o =>
        cx < o.x + o.w + 4 && cx + f.w + 4 > o.x && cy < o.y + o.h + 4 && cy + f.h + 4 > o.y
      );
      if (!overlap) {
        const newObj = { type: 'furn', nm: f.n, n: f.n, i: f.i || '', x: cx, y: cy, w: f.w, h: f.h, c: f.c, s: f.s || 'rect', rot: 0, op: f.op || 1, h3: f.h3 || 60 };
        addObjectFn(newObj);
        allObjs.push(newObj);
        rowH = Math.max(rowH, f.h);
        cx += f.w + mg;
      }
    });
  });

  notifyFn('Auto-furnish complete!', 'success');
}
