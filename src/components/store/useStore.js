import { create } from 'zustand';
import { autoFurnishRooms as _autoFurnishUtil } from '../utils/autoFurnish';
import {
  loadLatestProject,
  createProject,
  saveProject as apiSaveProject,
  saveObjects as apiSaveObjects,
  saveRooms as apiSaveRooms,
  saveSettings as apiSaveSettings,
} from '../../services/api';

let _idCounter = 0;
export function uid() {
  return 'id_' + (++_idCounter) + '_' + Date.now();
}

const MAX_HISTORY = 60;

function snapState(state) {
  return JSON.stringify({ rooms: state.rooms, objects: state.objects, walls: state.walls });
}

function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

const debouncedSaveObjects = debounce(async (projectId, objects) => {
  if (!projectId) return;
  try { await apiSaveObjects(projectId, objects); } catch {}
}, 1500);

const debouncedSaveRooms = debounce(async (projectId, rooms) => {
  if (!projectId) return;
  try { await apiSaveRooms(projectId, rooms); } catch {}
}, 1500);

const debouncedSaveAll = debounce(async (projectId, data) => {
  if (!projectId) return;
  try { await apiSaveProject(projectId, data); } catch {}
}, 2000);

const useStore = create((set, get) => ({
  // ─── UI State ─────────────────────────────────────────
  view: '2d', tool: 'select', zoom: 1, panX: 0, panY: 0,
  gridOn: true, snapOn: true, snapSize: 20, measureOn: true, unit: 'm', darkMode: true,
  rooms: [], objects: [], walls: [], selectedId: null,
  mode3: 'orbit', sel3Id: null, showWalls: true, showCeil: false, wallH: 240,
  lightAmbient: 0.6, sunAngle: 45, mini3dOn: true,
  hist: [], hIdx: -1,
  projectName: 'My Apartment',
  projectStyle: '1BHK',
  sidebarOpen: false, sidebarPanel: null,
  notifications: [],
  _fitScreen: null,

  // ─── DB State ─────────────────────────────────────────
  projectId: null,
  dbStatus: 'idle',     // 'idle' | 'saving' | 'saved' | 'error'
  dbConnected: false,

  // ─── Setters ─────────────────────────────────────────
  setView: (v) => set({ view: v }),
  setTool: (t) => set({ tool: t }),
  setZoom: (z) => set({ zoom: Math.max(0.15, Math.min(6, z)) }),
  setPan: (x, y) => set({ panX: x, panY: y }),
  setGridOn: (v) => set({ gridOn: v }),
  setSnapOn: (v) => set({ snapOn: v }),
  setMeasureOn: (v) => set({ measureOn: v }),
  setUnit: (u) => { set({ unit: u }); get()._autoSaveSettings(); },
  setDarkMode: (v) => { set({ darkMode: v }); get()._autoSaveSettings(); },
  setSelectedId: (id) => set({ selectedId: id }),
  setMode3: (m) => set({ mode3: m }),
  setSel3Id: (id) => set({ sel3Id: id }),
  setShowWalls: (v) => set({ showWalls: v }),
  setShowCeil: (v) => set({ showCeil: v }),
  setWallH: (v) => { set({ wallH: v }); get()._autoSaveSettings(); },
  setLightAmbient: (v) => { set({ lightAmbient: v }); get()._autoSaveSettings(); },
  setSunAngle: (v) => { set({ sunAngle: v }); get()._autoSaveSettings(); },
  setMini3dOn: (v) => set({ mini3dOn: v }),
  setProjectStyle: (v) => set({ projectStyle: v }),
  setProjectName: (n) => {
    set({ projectName: n });
    const s = get();
    if (s.projectId) {
      debouncedSaveAll(s.projectId, {
        name: n, rooms: s.rooms, objects: s.objects, walls: s.walls,
        settings: s._buildSettings(),
      });
    }
  },

  openSidebar: (panel) => set({ sidebarOpen: true, sidebarPanel: panel }),
  closeSidebar: () => set({ sidebarOpen: false, sidebarPanel: null }),

  notify: (msg, type = 'info') => {
    const id = uid();
    set(s => ({ notifications: [{ id, msg, type }, ...s.notifications] }));
    setTimeout(() => { set(s => ({ notifications: s.notifications.filter(n => n.id !== id) })); }, 2700);
  },

  // ─── Rooms ────────────────────────────────────────────
  addRoom: (room) => {
    get().pushHistory();
    set(s => ({ rooms: [...s.rooms, { ...room, id: room.id || uid() }] }));
    const s = get(); debouncedSaveRooms(s.projectId, s.rooms);
  },
  updateRoom: (id, patch) => {
    set(s => ({ rooms: s.rooms.map(r => r.id === id ? { ...r, ...patch } : r) }));
    const s = get(); debouncedSaveRooms(s.projectId, s.rooms);
  },
  deleteRoom: (id) => {
    get().pushHistory();
    set(s => ({ rooms: s.rooms.filter(r => r.id !== id), selectedId: s.selectedId === id ? null : s.selectedId }));
    const s = get(); debouncedSaveRooms(s.projectId, s.rooms);
  },

  // ─── Objects (Furniture) ──────────────────────────────
  addObject: (obj) => {
    set(s => ({ objects: [...s.objects, { ...obj, id: obj.id || uid() }] }));
    const s = get(); debouncedSaveObjects(s.projectId, s.objects);
  },
  updateObject: (id, patch) => {
    set(s => ({ objects: s.objects.map(o => o.id === id ? { ...o, ...patch } : o) }));
    const s = get(); debouncedSaveObjects(s.projectId, s.objects);
  },
  deleteObject: (id) => {
    get().pushHistory();
    set(s => ({
      objects: s.objects.filter(o => o.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
      sel3Id: s.sel3Id === id ? null : s.sel3Id,
    }));
    const s = get(); debouncedSaveObjects(s.projectId, s.objects);
  },

  // ─── Walls ────────────────────────────────────────────
  addWall: (wall) => {
    get().pushHistory();
    set(s => ({ walls: [...s.walls, { ...wall, id: wall.id || uid() }] }));
    const s = get();
    debouncedSaveAll(s.projectId, { name: s.projectName, rooms: s.rooms, objects: s.objects, walls: s.walls, settings: s._buildSettings() });
  },
  deleteWall: (id) => {
    get().pushHistory();
    set(s => ({ walls: s.walls.filter(w => w.id !== id) }));
    const s = get();
    debouncedSaveAll(s.projectId, { name: s.projectName, rooms: s.rooms, objects: s.objects, walls: s.walls, settings: s._buildSettings() });
  },

  // ─── Scene ────────────────────────────────────────────
  clearAll: () => {
    get().pushHistory();
    set({ rooms: [], objects: [], walls: [], selectedId: null, sel3Id: null });
    const s = get();
    if (s.projectId) {
      apiSaveProject(s.projectId, { name: s.projectName, rooms: [], objects: [], walls: [], settings: s._buildSettings() }).catch(() => {});
    }
  },
  setScene: (rooms, objects, walls) => {
    set({ rooms, objects, walls, selectedId: null, sel3Id: null });
    const s = get();
    if (s.projectId) {
      debouncedSaveAll(s.projectId, { name: s.projectName, rooms, objects, walls, settings: s._buildSettings() });
    }
  },

  // ─── History ──────────────────────────────────────────
  pushHistory: () => {
    const s = get();
    const snap = snapState(s);
    let hist = s.hist.slice(0, s.hIdx + 1);
    hist.push(snap);
    if (hist.length > MAX_HISTORY) hist.shift();
    set({ hist, hIdx: hist.length - 1 });
  },
  undo: () => {
    const s = get();
    if (s.hIdx <= 0) return;
    const idx = s.hIdx - 1;
    const data = JSON.parse(s.hist[idx]);
    set({ ...data, hIdx: idx });
    debouncedSaveAll(s.projectId, { name: s.projectName, ...data, settings: s._buildSettings() });
  },
  redo: () => {
    const s = get();
    if (s.hIdx >= s.hist.length - 1) return;
    const idx = s.hIdx + 1;
    const data = JSON.parse(s.hist[idx]);
    set({ ...data, hIdx: idx });
    debouncedSaveAll(s.projectId, { name: s.projectName, ...data, settings: s._buildSettings() });
  },

  getSel: () => {
    const s = get();
    if (!s.selectedId) return null;
    return s.objects.find(o => o.id === s.selectedId)
      || s.rooms.find(r => r.id === s.selectedId)
      || s.walls.find(w => w.id === s.selectedId)
      || null;
  },
  updateSel: (patch) => {
    const s = get();
    if (!s.selectedId) return;
    if (s.objects.find(o => o.id === s.selectedId)) s.updateObject(s.selectedId, patch);
    else if (s.rooms.find(r => r.id === s.selectedId)) s.updateRoom(s.selectedId, patch);
  },

  autoFurnish: () => {
    const s = get();
    s.pushHistory();
    _autoFurnishUtil(s.rooms, s.objects, s.addObject, s.notify);
  },

  checkCollisions: () => {
    const s = get();
    const objs = s.objects;
    let count = 0;
    objs.forEach((a, i) => objs.forEach((b, j) => {
      if (j <= i) return;
      if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) count++;
    }));
    if (count === 0) s.notify('No collisions! Layout looks good. ✓', 'success');
    else s.notify(`${count} furniture overlap${count > 1 ? 's' : ''} detected!`, 'warn');
  },

  // ─── Settings builder ─────────────────────────────────
  _buildSettings: () => {
    const s = get();
    return { unit: s.unit, darkMode: s.darkMode, gridOn: s.gridOn, snapOn: s.snapOn, wallH: s.wallH, lightAmbient: s.lightAmbient, sunAngle: s.sunAngle };
  },

  _autoSaveSettings: debounce(async () => {
    const s = useStore.getState();
    if (!s.projectId) return;
    try { await apiSaveSettings(s.projectId, s._buildSettings()); } catch {}
  }, 1000),

  // ─── Manual Save (Ctrl+S) ─────────────────────────────
  saveProject: async (img) => {
    const s = get();
    set({ dbStatus: 'saving' });
    try {
      // Calculate budget on save
      const { computeCosts } = await import('../utils/costEstimator');
      const { grandMin, gstMin, grouped, civilBreakdown } = computeCosts(s.rooms, s.objects);
      const totalBudget = grandMin + gstMin;

      // Transform grouped objects and civil breakdown into a single budget items list
      const budgetItems = [];
      
      // Add Furniture
      Object.keys(grouped).forEach(name => {
        const g = grouped[name];
        budgetItems.push({
          name: name,
          price: g.lo,
          quantity: g.qty,
          category: 'Furniture & Fittings'
        });
      });

      // Add Civil Work
      civilBreakdown.forEach(item => {
        budgetItems.push({
          name: item.label,
          price: item.cost,
          quantity: 1,
          category: 'Civil & Interior'
        });
      });

      if (s.projectId) {
        await apiSaveProject(s.projectId, {
          name: s.projectName, rooms: s.rooms, objects: s.objects, walls: s.walls,
          style: s.projectStyle,
          budget: totalBudget,
          items: budgetItems,
          settings: s._buildSettings(),
          img: img || undefined
        });
      } else {
        const result = await createProject({
          name: s.projectName, rooms: s.rooms, objects: s.objects, walls: s.walls,
          style: s.projectStyle,
          budget: totalBudget,
          items: budgetItems,
          settings: s._buildSettings(),
          img: img || undefined
        });
        set({ projectId: result.project._id });
        localStorage.setItem('sf_proj_id', result.project._id);
      }
      localStorage.setItem('sf_proj', JSON.stringify({
        rooms: s.rooms, objects: s.objects, walls: s.walls,
        name: s.projectName, projectId: get().projectId,
        img: img || undefined
      }));
      set({ dbStatus: 'saved' });
      s.notify('Project saved to database ✓', 'success');
      setTimeout(() => set({ dbStatus: 'idle' }), 2000);
    } catch {
      set({ dbStatus: 'error' });
      s.notify('DB save failed — saved locally as backup', 'warn');
      try { localStorage.setItem('sf_proj', JSON.stringify({ rooms: s.rooms, objects: s.objects, walls: s.walls, name: s.projectName })); } catch {}
      setTimeout(() => set({ dbStatus: 'idle' }), 3000);
    }
  },

  // ─── Load from MongoDB on startup ─────────────────────
  loadFromDB: async (notify) => {
    try {
      const result = await loadLatestProject('guest');
      if (result.project) {
        const p = result.project;
        set({
          projectId: p._id,
          projectName: p.name || 'My Apartment',
          rooms: p.rooms || [],
          objects: p.objects || [],
          walls: p.walls || [],
          dbConnected: true,
          unit: p.settings?.unit ?? 'm',
          darkMode: p.settings?.darkMode ?? true,
          gridOn: p.settings?.gridOn ?? true,
          snapOn: p.settings?.snapOn ?? true,
          wallH: p.settings?.wallH ?? 240,
          lightAmbient: p.settings?.lightAmbient ?? 0.6,
          sunAngle: p.settings?.sunAngle ?? 45,
        });
        localStorage.setItem('sf_proj_id', p._id);
        if (notify) notify('Project loaded from database ✓', 'success');
        return true;
      }
      set({ dbConnected: true });
      return false;
    } catch (err) {
      console.warn('[DB] Could not load from server:', err.message);
      set({ dbConnected: false });
      return false;
    }
  },
  // ─── Template Loader ───────────────────────────────────
  loadTemplate: (category) => {
    const s = get();
    const name = category || 'Living Room';
    
    let rooms = [];
    let objects = [];
    let projName = `New ${name} Design`;

    if (name === 'Living Room' || name === 'All') {
      rooms = [{ id: uid(), x: 100, y: 100, w: 700, h: 500, nm: 'Living Room', color: '#f0ece0' }];
      objects = [
        { id: uid(), type: 'furn', n: 'Sofa 3-seat', nm: 'Sofa 3-seat', i: 'sofa', x: 250, y: 150, w: 200, h: 90, rot: 0, c: '#444', s: 'rect', op: 1, h3: 80 },
        { id: uid(), type: 'furn', n: 'Coffee Table', nm: 'Coffee Table', i: 'table', x: 300, y: 280, w: 100, h: 60, rot: 0, c: '#888', s: 'rect', op: 1, h3: 40 },
        { id: uid(), type: 'furn', n: 'TV Stand', nm: 'TV Stand', i: 'tv', x: 280, y: 110, w: 140, h: 40, rot: 0, c: '#333', s: 'rect', op: 1, h3: 50 },
        { id: uid(), type: 'furn', n: 'Rug Large', nm: 'Rug Large', i: 'rug', x: 220, y: 140, w: 260, h: 220, rot: 0, c: '#dccdbe', s: 'rect', op: 0.5, h3: 2 },
        { id: uid(), type: 'furn', n: 'Armchair', nm: 'Armchair', i: 'sofa', x: 160, y: 260, w: 80, h: 80, rot: 90, c: '#555', s: 'rect', op: 1, h3: 70 },
        { id: uid(), type: 'furn', n: 'Plant Large', nm: 'Plant Large', i: 'plant', x: 120, y: 110, w: 60, h: 60, rot: 0, c: '#2d5a27', s: 'circle', op: 1, h3: 120 },
        { id: uid(), type: 'furn', n: 'Floor Lamp', nm: 'Floor Lamp', i: 'table', x: 620, y: 110, w: 40, h: 40, rot: 0, c: '#ffd700', s: 'circle', op: 1, h3: 150 },
      ];
    } else if (name === 'Bedroom') {
      rooms = [{ id: uid(), x: 200, y: 100, w: 500, h: 500, nm: 'Master Bedroom', color: '#e8ecf0' }];
      objects = [
        { id: uid(), type: 'furn', n: 'King Bed', nm: 'King Bed', i: 'bed', x: 320, y: 200, w: 180, h: 200, rot: 0, c: '#eee', s: 'rect', op: 1, h3: 60 },
        { id: uid(), type: 'furn', n: 'Nightstand', nm: 'Nightstand', i: 'table', x: 270, y: 200, w: 40, h: 40, rot: 0, c: '#888', s: 'rect', op: 1, h3: 45 },
        { id: uid(), type: 'furn', n: 'Nightstand', nm: 'Nightstand', i: 'table', x: 510, y: 200, w: 40, h: 40, rot: 0, c: '#888', s: 'rect', op: 1, h3: 45 },
        { id: uid(), type: 'furn', n: 'Wardrobe Large', nm: 'Wardrobe Large', i: 'wardrobe', x: 220, y: 440, w: 200, h: 50, rot: 0, c: '#666', s: 'rect', op: 1, h3: 210 },
        { id: uid(), type: 'furn', n: 'Dresser', nm: 'Dresser', i: 'wardrobe', x: 580, y: 300, w: 100, h: 50, rot: 90, c: '#777', s: 'rect', op: 1, h3: 90 },
      ];
    } else if (name === 'Kitchen') {
      rooms = [{ id: uid(), x: 150, y: 100, w: 600, h: 450, nm: 'Kitchen', color: '#f8f0e8' }];
      objects = [
        { id: uid(), type: 'furn', n: 'Counter L-shape', nm: 'Counter L-shape', i: 'wardrobe', x: 160, y: 110, w: 250, h: 150, rot: 0, c: '#fff', s: 'rect', op: 1, h3: 90 },
        { id: uid(), type: 'furn', n: 'Refrigerator', nm: 'Refrigerator', i: 'wardrobe', x: 420, y: 110, w: 70, h: 70, rot: 0, c: '#ccc', s: 'rect', op: 1, h3: 180 },
        { id: uid(), type: 'furn', n: 'Dining Table 4', nm: 'Dining Table 4', i: 'table', x: 250, y: 320, w: 140, h: 90, rot: 0, c: '#a0522d', s: 'rect', op: 1, h3: 75 },
        { id: uid(), type: 'furn', n: 'Sink', nm: 'Sink', i: 'sink', x: 160, y: 190, w: 60, h: 40, rot: 0, c: '#87ceeb', s: 'rect', op: 1, h3: 85 },
      ];
    }

    s.setScene(rooms, objects, []);
    s.setProjectName(projName);
    s.notify(`${name} template loaded with proper styling!`, 'success');
    setTimeout(() => s._fitScreen?.(), 150);
  },
}));

export default useStore;
