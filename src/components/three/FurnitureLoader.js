import * as THREE from 'three';

const SCALE = 1 / 20;

export class FurnitureLoader {
  constructor(scene, sceneManager) {
    this.scene = scene;
    this.sm = sceneManager;
    this.furnGroup = new THREE.Group();
    this.furnGroup.name = 'furniture';
    this.scene.add(this.furnGroup);
    this.meshMap = new Map(); // objId -> Group
  }

  clearFurniture() {
    while (this.furnGroup.children.length > 0) {
      const c = this.furnGroup.children[0];
      this._disposeGroup(c);
      this.furnGroup.remove(c);
    }
    this.meshMap.clear();
  }

  _disposeGroup(g) {
    g.traverse(c => {
      if (c.geometry) c.geometry.dispose();
      if (c.material) {
        if (Array.isArray(c.material)) c.material.forEach(m => m.dispose());
        else c.material.dispose();
      }
    });
  }

  hexColor(hex) {
    hex = (hex || '#888888').replace(/[^0-9a-f]/gi, '');
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    if (hex.length < 6) hex = '888888';
    return parseInt(hex, 16);
  }

  lighten(hex, f) {
    hex = (hex || '#888888').replace(/[^0-9a-f]/gi, '');
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    const r = Math.min(255, Math.round(parseInt(hex.slice(0, 2), 16) * (1 + f)));
    const g = Math.min(255, Math.round(parseInt(hex.slice(2, 4), 16) * (1 + f)));
    const b = Math.min(255, Math.round(parseInt(hex.slice(4, 6), 16) * (1 + f)));
    return (r << 16 | g << 8 | b);
  }

  darken(hex, f) { return this.lighten(hex, -f); }

  box(w, h, d, hex, x = 0, y = 0, z = 0) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshLambertMaterial({ color: this.hexColor(hex) });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  cylinder(r, h, hex, x = 0, y = 0, z = 0) {
    const geo = new THREE.CylinderGeometry(r, r, h, 16);
    const mat = new THREE.MeshLambertMaterial({ color: this.hexColor(hex) });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = true;
    return mesh;
  }

  buildFurnitureModel(o, offX, offZ) {
    const cx = (o.x + o.w / 2) * SCALE + offX;
    const cz = (o.y + o.h / 2) * SCALE + offZ;
    const fw = o.w * SCALE, fd = o.h * SCALE;
    const col = o.c || '#c8b8a2';
    const group = new THREE.Group();
    group.userData = { objId: o.id, objType: 'furniture' };

    const fn = this._getBuilder(o.i);
    fn.call(this, group, cx, cz, fw, fd, col, o);

    group.rotation.y = -(o.rot || 0) * Math.PI / 180;
    group.position.set(cx, 0, cz);

    return group;
  }

  _getBuilder(type) {
    const builders = {
      bed: this._buildBed,
      sofa: this._buildSofa,
      chair: this._buildChair,
      table: this._buildTable,
      wardrobe: this._buildWardrobe,
      dresser: this._buildDresser,
      counter: this._buildCounter,
      island: this._buildCounter,
      fridge: this._buildFridge,
      oven: this._buildOven,
      sink: this._buildSink,
      bath: this._buildBath,
      shower: this._buildShower,
      toilet: this._buildToilet,
      plant: this._buildPlant,
      tree: this._buildTree,
      tv: this._buildTV,
      desk: this._buildDesk,
      book: this._buildBookshelf,
      lamp: this._buildLamp,
      fan: this._buildFan,
      rug: this._buildRug,
      washer: this._buildWasher,
      cabinet: this._buildCabinet,
      stool: this._buildStool,
      pool: this._buildPool,
      fire: this._buildFireplace,
      door: this._buildDoor,
      window: this._buildWindow,
    };
    return builders[type] || this._buildGeneric;
  }

  _buildBed(g, cx, cz, fw, fd, col) {
    // Frame
    g.add(this.box(fw, 0.8 * SCALE, fd, '#7a6555'));
    // Mattress
    g.add(this.box(fw - 0.3 * SCALE, 0.7 * SCALE, fd - 0.4 * SCALE, '#e8e0d4', 0, 0.8 * SCALE));
    // Headboard
    g.add(this.box(fw, 2.9 * SCALE, 0.6 * SCALE, '#5a3820', 0, 0, -fd / 2 + 0.25 * SCALE));
    // Duvet
    const duvCols = ['#7a8fa8', '#9e8878', '#7a9060', '#a07858'];
    const dc = duvCols[Math.abs(Math.round(cx * 100)) % 4];
    g.add(this.box(fw - 0.5 * SCALE, 0.35 * SCALE, fd * 0.52, dc, 0, 1.5 * SCALE, fd * 0.06));
    // Pillows
    g.add(this.box(fw * 0.38, 0.4 * SCALE, fd * 0.17, '#f5f0ea', -fw * 0.21, 1.5 * SCALE, -fd * 0.27));
    g.add(this.box(fw * 0.38, 0.4 * SCALE, fd * 0.17, '#f0ece6', fw * 0.21, 1.5 * SCALE, -fd * 0.27));
  }

  _buildSofa(g, cx, cz, fw, fd, col) {
    const aw = 0.65 * SCALE;
    // Seat
    g.add(this.box(fw, 0.9 * SCALE, fd, col, 0, 0.5 * SCALE));
    // Backrest
    g.add(this.box(fw, 2.1 * SCALE, 0.6 * SCALE, this.hexColor(col) ? col : col, 0, 1.4 * SCALE, -fd / 2 + 0.3 * SCALE));
    // Armrests
    g.add(this.box(aw, 1.9 * SCALE, fd, this.darken(col, 0.1) ? col : col, -fw / 2 + aw / 2, 1.4 * SCALE));
    g.add(this.box(aw, 1.9 * SCALE, fd, col, fw / 2 - aw / 2, 1.4 * SCALE));
    // Cushions
    const seats = Math.max(1, Math.round(fw * 20 / 78));
    const sw = (fw - aw * 2) / seats;
    for (let i = 0; i < seats; i++) {
      const sx = -fw / 2 + aw + (i + 0.5) * sw;
      g.add(this.box(sw - 0.2 * SCALE, 0.65 * SCALE, fd - 0.9 * SCALE, '#d0b898', sx, 1.4 * SCALE, 0.25 * SCALE));
    }
  }

  _buildChair(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 0.6 * SCALE, fd, col, 0, 0.9 * SCALE));
    g.add(this.box(fw, 1.8 * SCALE, 0.5 * SCALE, col, 0, 0.6 * SCALE, -fd / 2 + 0.25 * SCALE));
    // Legs
    [[-fw / 2 + 0.25 * SCALE, -fd / 2 + 0.25 * SCALE],
     [fw / 2 - 0.25 * SCALE, -fd / 2 + 0.25 * SCALE],
     [-fw / 2 + 0.25 * SCALE, fd / 2 - 0.25 * SCALE],
     [fw / 2 - 0.25 * SCALE, fd / 2 - 0.25 * SCALE]].forEach(([x, z]) => {
      g.add(this.box(0.3 * SCALE, 0.9 * SCALE, 0.3 * SCALE, '#2a1a0a', x, 0, z));
    });
  }

  _buildTable(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 0.3 * SCALE, fd, col, 0, 3.5 * SCALE));
    [[-fw / 2 + 0.35 * SCALE, -fd / 2 + 0.35 * SCALE],
     [fw / 2 - 0.35 * SCALE, -fd / 2 + 0.35 * SCALE],
     [-fw / 2 + 0.35 * SCALE, fd / 2 - 0.35 * SCALE],
     [fw / 2 - 0.35 * SCALE, fd / 2 - 0.35 * SCALE]].forEach(([x, z]) => {
      g.add(this.box(0.35 * SCALE, 3.5 * SCALE, 0.35 * SCALE, this.darken(col, 0.2) ? col : col, x, 0, z));
    });
  }

  _buildWardrobe(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 10.75 * SCALE, fd, col));
    g.add(this.box(fw + 0.2 * SCALE, 0.4 * SCALE, fd + 0.15 * SCALE, col, 0, 10.75 * SCALE));
    const nd = Math.max(2, Math.round(fw * 20 / 80));
    for (let i = 0; i < nd; i++) {
      const hx = -fw / 2 + (i + 0.5) * (fw / nd) + fw / (nd * 5);
      g.add(this.box(0.25 * SCALE, 0.25 * SCALE, 0.1 * SCALE, '#d8c090', hx, 5 * SCALE, -fd / 2 + 0.1 * SCALE));
    }
  }

  _buildDresser(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 4.25 * SCALE, fd, col));
    [1.25, 2.5, 3.6].forEach(y => {
      g.add(this.box(fw, 0.1 * SCALE, fd - 0.1 * SCALE, this.darken(col, 0.12) ? col : col, 0, y * SCALE));
    });
    g.add(this.box(fw * 0.35, 0.2 * SCALE, 0.15 * SCALE, '#d0c090', 0, 4.25 * SCALE, -fd / 2 + 0.08 * SCALE));
  }

  _buildCounter(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 4.1 * SCALE, fd, '#c0b8a0'));
    g.add(this.box(fw + 0.1 * SCALE, 0.4 * SCALE, fd + 0.1 * SCALE, col, 0, 4.1 * SCALE));
  }

  _buildFridge(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 9.25 * SCALE, fd, '#d4d4d4'));
    g.add(this.box(fw, 0.15 * SCALE, fd, '#a0a0a0', 0, 6 * SCALE));
    g.add(this.box(0.2 * SCALE, 2.75 * SCALE, 0.25 * SCALE, '#a8a8a8', fw / 2 - 0.2 * SCALE, 3 * SCALE, -fd / 4));
    g.add(this.box(0.2 * SCALE, 1.4 * SCALE, 0.25 * SCALE, '#a8a8a8', fw / 2 - 0.2 * SCALE, 7 * SCALE, -fd / 4));
  }

  _buildOven(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 4.5 * SCALE, fd, '#c0c0b8'));
    g.add(this.box(fw - 0.2 * SCALE, 1.1 * SCALE, fd - 0.2 * SCALE, '#282828', 0, 3.1 * SCALE));
    [[-fw * 0.22, -fd * 0.22], [fw * 0.22, -fd * 0.22],
     [-fw * 0.22, fd * 0.22], [fw * 0.22, fd * 0.22]].forEach(([x, z]) => {
      g.add(this.cylinder(0.14 * SCALE, 0.15 * SCALE, '#1a1a1a', x, 4.5 * SCALE, z));
    });
  }

  _buildSink(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 4.25 * SCALE, fd, '#c8c8d0'));
    g.add(this.box(fw + 0.1 * SCALE, 0.3 * SCALE, fd + 0.1 * SCALE, '#d8d8e0', 0, 4.25 * SCALE));
    g.add(this.box(fw - 0.7 * SCALE, 0.5 * SCALE, fd - 0.6 * SCALE, '#b8c8d8', 0, 3.75 * SCALE));
    g.add(this.cylinder(0.15 * SCALE, 1.1 * SCALE, '#b8b8c0', 0, 4.55 * SCALE, -fd * 0.2));
  }

  _buildBath(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 2.75 * SCALE, fd, '#e0eaf2'));
    g.add(this.box(fw - 0.7 * SCALE, 2.3 * SCALE, fd - 0.6 * SCALE, '#a8c8e0', 0, 0.5 * SCALE));
    g.add(this.cylinder(0.15 * SCALE, 0.5 * SCALE, '#c0c0c8', 0, 2.75 * SCALE, -fd / 2 + 0.4 * SCALE));
  }

  _buildShower(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 0.4 * SCALE, fd, '#d8e4ec'));
    // Glass panels (transparent)
    const glassMat = new THREE.MeshLambertMaterial({ color: 0xa8c8e0, transparent: true, opacity: 0.25 });
    const frontGeo = new THREE.BoxGeometry(fw, 11 * SCALE, 0.05 * SCALE);
    const front = new THREE.Mesh(frontGeo, glassMat);
    front.position.set(0, 5.5 * SCALE, -fd / 2);
    g.add(front);
    const sideGeo = new THREE.BoxGeometry(0.05 * SCALE, 11 * SCALE, fd);
    const side = new THREE.Mesh(sideGeo, glassMat.clone());
    side.position.set(-fw / 2, 5.5 * SCALE, 0);
    g.add(side);
    g.add(this.cylinder(0.2 * SCALE, 1 * SCALE, '#b0b8c0', fw * 0.4, 11 * SCALE, -fd * 0.25));
  }

  _buildToilet(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw * 0.82, 2.1 * SCALE, fd * 0.38, '#eeeeee', 0, 0, -fd * 0.3));
    g.add(this.box(fw * 0.82, 0.2 * SCALE, fd * 0.4, '#e4e4e4', 0, 2.1 * SCALE, -fd * 0.3));
    g.add(this.box(fw * 0.85, 0.25 * SCALE, fd * 0.55, '#e8e8e8', 0, 2.1 * SCALE, fd * 0.14));
    g.add(this.box(fw * 0.8, 2.1 * SCALE, fd * 0.5, '#e4e4e4', 0, 0, fd * 0.14));
  }

  _buildPlant(g, cx, cz, fw, fd, col) {
    const pr = fw * 0.45;
    g.add(this.box(pr, 1.4 * SCALE, pr, '#c87840'));
    g.add(this.box(pr + 0.3 * SCALE, 0.3 * SCALE, pr + 0.3 * SCALE, '#b86830', 0, 1.4 * SCALE));
    g.add(this.cylinder(0.12 * SCALE, 1.1 * SCALE, '#3a6028', 0, 1.7 * SCALE));
    g.add(this.cylinder(fw * 0.52, 0.9 * SCALE, col, 0, 2.95 * SCALE));
    g.add(this.cylinder(fw * 0.38, 0.75 * SCALE, this.lighten(col, 0.1) ? col : col, fw * 0.15, 3.8 * SCALE, fw * 0.1));
  }

  _buildTree(g, cx, cz, fw, fd, col) {
    g.add(this.cylinder(0.4 * SCALE, 4 * SCALE, '#6a4020'));
    g.add(this.cylinder(fw * 0.4, 3.5 * SCALE, '#2a7020', 0, 4 * SCALE));
    g.add(this.cylinder(fw * 0.3, 3 * SCALE, '#309028', 0, 7 * SCALE));
    g.add(this.cylinder(fw * 0.175, 2.5 * SCALE, '#38a030', 0, 9.5 * SCALE));
  }

  _buildTV(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw * 0.18, 0.4 * SCALE, fd * 0.6, '#2a2a2a'));
    g.add(this.box(fw * 0.32, 0.2 * SCALE, fd * 0.88, '#1a1a1a', 0, 0.4 * SCALE));
    g.add(this.box(fw, fd * 0.06, fd, '#1c1c1c', 0, 0.6 * SCALE));
    g.add(this.box(fw - 0.6 * SCALE, fd * 0.06, fd - 0.6 * SCALE, '#1a2848', 0, 0.9 * SCALE));
    // Power LED
    const ledGeo = new THREE.BoxGeometry(0.2 * SCALE, 0.2 * SCALE, 0.15 * SCALE);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x00dd44 });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(fw / 2 - 0.45 * SCALE, 0.6 * SCALE, fd / 2 - 0.2 * SCALE);
    g.add(led);
  }

  _buildDesk(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 0.35 * SCALE, fd, col, 0, 3.5 * SCALE));
    [[-fw / 2 + 0.3 * SCALE, -fd / 2 + 0.3 * SCALE],
     [fw / 2 - 0.3 * SCALE, -fd / 2 + 0.3 * SCALE],
     [-fw / 2 + 0.3 * SCALE, fd / 2 - 0.3 * SCALE],
     [fw / 2 - 0.3 * SCALE, fd / 2 - 0.3 * SCALE]].forEach(([x, z]) => {
      g.add(this.box(0.35 * SCALE, 3.5 * SCALE, 0.35 * SCALE, this.darken(col, 0.2) ? col : col, x, 0, z));
    });
    g.add(this.box(fw * 0.45, 1.7 * SCALE, 0.2 * SCALE, '#1c1c1c', -fw * 0.15, 3.85 * SCALE, -fd * 0.28));
  }

  _buildBookshelf(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 10 * SCALE, fd, col));
    const bookCols = ['#c03030', '#3060c0', '#309050', '#c09020', '#902060', '#208060'];
    const bw = 0.7 * SCALE;
    [0, 1, 2].forEach(shelf => {
      let bx = -fw / 2 + 0.3 * SCALE;
      for (let bi = 0; bx + bw < fw / 2 - 0.2 * SCALE && bi < 8; bi++, bx += bw + 0.1 * SCALE) {
        const bc = bookCols[bi % bookCols.length];
        g.add(this.box(bw, 2.1 * SCALE, fd - 0.4 * SCALE, bc, bx + bw / 2 - 0, shelf * 2.5 * SCALE + 0.3 * SCALE));
      }
    });
  }

  _buildLamp(g, cx, cz, fw, fd, col) {
    g.add(this.cylinder(fw * 0.2, 0.6 * SCALE, '#b8a070'));
    g.add(this.cylinder(0.15 * SCALE, 7 * SCALE, '#a89060', 0, 0.6 * SCALE));
    g.add(this.cylinder(fw * 0.425, 1.1 * SCALE, '#e8d090', 0, 7.6 * SCALE));
    // Glow
    const glowGeo = new THREE.SphereGeometry(fw * 0.3, 8, 8);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xffd050, transparent: true, opacity: 0.18 });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.set(0, 7 * SCALE, 0);
    g.add(glow);
  }

  _buildFan(g, cx, cz, fw, fd, col) {
    const wallH = 12; // default 240/20
    g.add(this.cylinder(0.125 * SCALE, 1.4 * SCALE, '#c0b090', 0, wallH - 1.9 * SCALE));
    g.add(this.cylinder(0.65 * SCALE, 0.9 * SCALE, '#c0b080', 0, wallH - 2.9 * SCALE));
    // Blades
    [[fw * 0.45, 0], [0, fw * 0.45], [-fw * 0.45, 0], [0, -fw * 0.45]].forEach(([dx, dz]) => {
      const bw2 = Math.abs(dx) > 0 ? fw * 0.78 : 0.8 * SCALE;
      const bd = Math.abs(dz) > 0 ? fw * 0.78 : 0.8 * SCALE;
      g.add(this.box(bw2, 0.2 * SCALE, bd, '#d0b870', dx * 0.5, wallH - 2.5 * SCALE, dz * 0.5));
    });
    // Light
    const lgeo = new THREE.SphereGeometry(0.35 * SCALE, 8, 8);
    const lmat = new THREE.MeshBasicMaterial({ color: 0xfff8e0, transparent: true, opacity: 0.85 });
    const lb = new THREE.Mesh(lgeo, lmat);
    lb.position.set(0, (wallH - 3.5) * SCALE, 0);
    g.add(lb);
  }

  _buildRug(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 0.15 * SCALE, fd, col, 0, 0.05 * SCALE));
  }

  _buildWasher(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 4.25 * SCALE, fd, '#d0d8e0'));
    g.add(this.cylinder(fw * 0.275, 1.4 * SCALE, '#a8b8c8', -0.2 * SCALE, 1.1 * SCALE));
    g.add(this.cylinder(fw * 0.175, 0.9 * SCALE, '#788898', -0.2 * SCALE, 1.9 * SCALE));
  }

  _buildCabinet(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 5.5 * SCALE, fd, col));
    g.add(this.box(fw - 0.1 * SCALE, 0.15 * SCALE, fd - 0.1 * SCALE, col, 0, 2.75 * SCALE));
    g.add(this.box(fw * 0.15, 0.4 * SCALE, 0.2 * SCALE, '#d0c090', 0, 1.4 * SCALE, -fd / 2 + 0.1 * SCALE));
    g.add(this.box(fw * 0.15, 0.4 * SCALE, 0.2 * SCALE, '#d0c090', 0, 4.15 * SCALE, -fd / 2 + 0.1 * SCALE));
  }

  _buildStool(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw * 0.85, 0.4 * SCALE, fd * 0.85, col, 0, 3.6 * SCALE));
    [[-fw * 0.3, -fd * 0.3], [fw * 0.3, -fd * 0.3],
     [-fw * 0.3, fd * 0.3], [fw * 0.3, fd * 0.3]].forEach(([x, z]) => {
      g.add(this.box(0.3 * SCALE, 3.6 * SCALE, 0.3 * SCALE, '#3a2a1a', x, 0, z));
    });
  }

  _buildPool(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 0.4 * SCALE, fd, '#c0d8e8'));
    const waterMat = new THREE.MeshLambertMaterial({ color: 0x3090c0, transparent: true, opacity: 0.7 });
    const waterGeo = new THREE.BoxGeometry(fw - 0.4 * SCALE, 0.2 * SCALE, fd - 0.4 * SCALE);
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.set(0, 0.4 * SCALE + 0.1 * SCALE, 0);
    g.add(water);
  }

  _buildFireplace(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 5 * SCALE, fd, col));
    g.add(this.box(fw - 0.8 * SCALE, 3.5 * SCALE, fd - 0.4 * SCALE, '#1a1a1a', 0, 0.5 * SCALE));
    g.add(this.box(fw - 1 * SCALE, 2 * SCALE, fd - 0.6 * SCALE, '#cc4400', 0, 0.5 * SCALE));
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.85 });
    const flameGeo = new THREE.ConeGeometry(fw * 0.2, 2 * SCALE, 6);
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(0, 2.1 * SCALE, 0);
    g.add(flame);
  }

  _buildDoor(g, cx, cz, fw, fd, col) {
    g.add(this.box(fw, 11 * SCALE, fd, '#8a5c30'));
    g.add(this.box(fw - 0.8 * SCALE, 3.2 * SCALE, fd - 0.5 * SCALE, '#9a6c40', 0, 0.4 * SCALE));
    g.add(this.box(fw - 0.8 * SCALE, 4.4 * SCALE, fd - 0.5 * SCALE, '#9a6c40', 0, 3.8 * SCALE));
    g.add(this.cylinder(0.25 * SCALE, 0.5 * SCALE, '#d8c090', fw / 2 - 0.7 * SCALE, 5.5 * SCALE, -fd / 2 + 0.1 * SCALE));
  }

  _buildWindow(g, cx, cz, fw, fd, col) {
    const wY = 1.4 * SCALE; // 28cm from floor
    const wH = 2.3 * SCALE; // 46cm tall
    g.add(this.box(fw, wH, fd, '#e0d8c8', 0, wY));
    const glassMat = new THREE.MeshLambertMaterial({ color: 0xa8c8e0, transparent: true, opacity: 0.55 });
    const gGeo = new THREE.BoxGeometry(fw * 0.44, wH - 0.25 * SCALE, fd - 0.4 * SCALE);
    const gl1 = new THREE.Mesh(gGeo, glassMat);
    gl1.position.set(-fw * 0.26, wY + wH / 2, 0);
    const gl2 = new THREE.Mesh(gGeo.clone(), glassMat.clone());
    gl2.position.set(fw * 0.26, wY + wH / 2, 0);
    g.add(gl1); g.add(gl2);
    g.add(this.box(fw * 0.06, wH, fd - 0.2 * SCALE, '#e0d8c8', 0, wY));
  }

  _buildGeneric(g, cx, cz, fw, fd, col, o) {
    const h3 = (o.h3 || 60) * SCALE;
    g.add(this.box(fw, h3, fd, col));
  }

  buildAll(objects, offX, offZ) {
    this.clearFurniture();
    objects.forEach(o => {
      const group = this.buildFurnitureModel(o, offX, offZ);
      group.position.set(
        (o.x + o.w / 2) * SCALE + offX,
        0,
        (o.y + o.h / 2) * SCALE + offZ
      );
      group.rotation.y = -(o.rot || 0) * Math.PI / 180;
      this.furnGroup.add(group);
      this.meshMap.set(o.id, group);
    });
  }

  highlightObject(id, sel3Id) {
    this.meshMap.forEach((group, objId) => {
      const isSelected = objId === sel3Id;
      group.traverse(c => {
        if (c.isMesh && c.material) {
          c.material.emissive = new THREE.Color(isSelected ? 0x2244aa : 0x000000);
          c.material.emissiveIntensity = isSelected ? 0.3 : 0;
        }
      });
    });
  }

  getMeshById(id) {
    return this.meshMap.get(id);
  }
}
