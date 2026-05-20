// ── Furniture type → room keyword mapping ─────────────────────────────────
const FURN_TYPE_TO_ROOM = {
  sofa:    ['living', 'hall', 'lounge', 'drawing', 'studio'],
  chair:   ['living', 'dining', 'office', 'study', 'hall', 'kids'],
  table:   ['living', 'dining', 'kitchen', 'office', 'study', 'hall'],
  tv:      ['living', 'hall', 'bedroom', 'studio'],
  fire:    ['living', 'hall', 'lounge'],
  rug:     ['living', 'bedroom', 'hall', 'studio'],
  mat:     ['living', 'bedroom', 'hall', 'studio'],
  bed:     ['bedroom', 'master', 'kids', 'studio'],
  wardrobe:['bedroom', 'master', 'kids', 'dressing'],
  dresser: ['bedroom', 'master', 'dressing'],
  lamp:    ['bedroom', 'living', 'hall', 'study', 'office'],
  fan:     ['bedroom', 'living', 'hall'],
  counter: ['kitchen', 'pantry'],
  island:  ['kitchen', 'pantry'],
  fridge:  ['kitchen', 'pantry'],
  oven:    ['kitchen', 'pantry'],
  stool:   ['kitchen', 'bar', 'dining'],
  bath:    ['bathroom', 'bath', 'master bath', 'en suite'],
  shower:  ['bathroom', 'bath', 'shower', 'toilet', 'master bath'],
  toilet:  ['bathroom', 'toilet', 'wc', 'bath', 'master bath'],
  sink:    ['bathroom', 'kitchen', 'toilet', 'bath', 'utility', 'master bath'],
  washer:  ['utility', 'bathroom', 'laundry', 'bath'],
  rack:    ['bathroom', 'utility', 'laundry', 'bath'],
  desk:    ['office', 'study', 'bedroom', 'kids'],
  book:    ['office', 'study', 'living', 'library'],
  cabinet: ['office', 'study', 'kitchen', 'utility'],
  board:   ['office', 'study', 'meeting'],
  printer: ['office', 'study'],
  box:     ['kids', 'bedroom', 'playroom'],
  pool:    ['garden', 'outdoor', 'terrace', 'balcony', 'patio'],
  tree:    ['garden', 'outdoor', 'balcony', 'terrace', 'patio'],
  shrub:   ['garden', 'outdoor', 'balcony', 'terrace', 'patio'],
  grill:   ['garden', 'outdoor', 'terrace', 'patio'],
  // door/window go nearest to a wall — just use first available room
  door:    null,
  window:  null,
  plant:   null, // plants go anywhere
};

function findBestRoom(furnType, rooms, selectedRoomId) {
  if (!rooms.length) return null;

  // 1. If user has a room selected, use it
  if (selectedRoomId) {
    const sel = rooms.find(r => r.id === selectedRoomId);
    if (sel) return sel;
  }

  // 2. Match room name keywords to furniture type
  const keywords = FURN_TYPE_TO_ROOM[furnType];
  if (keywords) {
    for (const kw of keywords) {
      const match = rooms.find(r => (r.nm || '').toLowerCase().includes(kw));
      if (match) return match;
    }
  }

  // 3. Fallback: largest room
  return rooms.reduce((a, b) => (b.w * b.h > a.w * a.h ? b : a), rooms[0]);
}

function findFreeSpot(f, room, objects) {
  const mg = 10;
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 12; col++) {
      const tx = room.x + mg + col * (f.w + mg);
      const ty = room.y + mg + row * (f.h + mg);
      if (tx + f.w > room.x + room.w - mg) break;
      if (ty + f.h > room.y + room.h - mg) continue;
      const overlap = objects.some(o =>
        tx < o.x + o.w + 4 && tx + f.w + 4 > o.x &&
        ty < o.y + o.h + 4 && ty + f.h + 4 > o.y
      );
      if (!overlap) return { x: tx, y: ty };
    }
  }
  return { x: room.x + mg, y: room.y + mg };
}

export function placeInRoom(f, rooms, objects, selectedRoomId) {
  if (!rooms.length) return { x: 200, y: 200 };
  const room = findBestRoom(f.i, rooms, selectedRoomId);
  if (!room) return { x: 200, y: 200 };
  const spot = findFreeSpot(f, room, objects);
  return { ...spot, room };
}

export { FURN_TYPE_TO_ROOM };