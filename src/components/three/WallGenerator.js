import * as THREE from 'three';

const SCALE = 1 / 20; // 20 canvas units = 1 three.js unit (cm → 0.05m)

export class WallGenerator {
  constructor(scene, sceneManager) {
    this.scene = scene;
    this.sm = sceneManager;
    this.wallGroup = new THREE.Group();
    this.wallGroup.name = 'walls';
    this.scene.add(this.wallGroup);
  }

  clearWalls() {
    while (this.wallGroup.children.length > 0) {
      const c = this.wallGroup.children[0];
      if (c.geometry) c.geometry.dispose();
      if (c.material) c.material.dispose();
      this.wallGroup.remove(c);
    }
  }

  hexColor(hex) {
    hex = (hex || '#888888').replace(/[^0-9a-f]/gi, '');
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    if (hex.length < 6) hex = '888888';
    return parseInt(hex, 16);
  }

  buildRooms(rooms, wallH, showWalls) {
    this.clearWalls();
    if (!rooms || !rooms.length) return;

    // Center offset
    const allX = rooms.map(r => r.x);
    const allY = rooms.map(r => r.y);
    const minX = Math.min(...allX);
    const minY = Math.min(...allY);
    const maxX = Math.max(...rooms.map(r => r.x + r.w));
    const maxY = Math.max(...rooms.map(r => r.y + r.h));
    const offX = -(minX + maxX) / 2 * SCALE;
    const offZ = -(minY + maxY) / 2 * SCALE;

    rooms.forEach(room => {
      const rx = room.x * SCALE + offX;
      const rz = room.y * SCALE + offZ;
      const rw = room.w * SCALE;
      const rd = room.h * SCALE;
      const H = wallH * SCALE;
      const floorColor = room.color || '#f0ece8';

      // Floor
      const floorGeo = new THREE.PlaneGeometry(rw, rd);
      const floorMat = new THREE.MeshLambertMaterial({ color: this.hexColor(floorColor) });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(rx + rw / 2, 0, rz + rd / 2);
      floor.receiveShadow = true;
      floor.userData = { roomId: room.id, type: 'floor' };
      this.wallGroup.add(floor);

      // Floor border
      const edgeMat = new THREE.LineBasicMaterial({ color: 0x222234 });
      const edgeGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(rx, 0.02, rz),
        new THREE.Vector3(rx + rw, 0.02, rz),
        new THREE.Vector3(rx + rw, 0.02, rz + rd),
        new THREE.Vector3(rx, 0.02, rz + rd),
        new THREE.Vector3(rx, 0.02, rz),
      ]);
      const edge = new THREE.Line(edgeGeo, edgeMat);
      this.wallGroup.add(edge);

      if (showWalls) {
        const WT = 1.4 * SCALE; // slab thickness
        const wallColor = 0xfaf8f4;
        const extColor = 0x2d3142;
        const WE = 0.9 * SCALE;

        // Interior back wall
        const bwGeo = new THREE.BoxGeometry(rw, H, 0.3 * SCALE);
        const bwMat = new THREE.MeshLambertMaterial({ color: wallColor });
        const bw = new THREE.Mesh(bwGeo, bwMat);
        bw.position.set(rx + rw / 2, H / 2, rz);
        bw.castShadow = true; bw.receiveShadow = true;
        this.wallGroup.add(bw);

        // Interior left wall
        const lwGeo = new THREE.BoxGeometry(0.3 * SCALE, H, rd);
        const lwMat = new THREE.MeshLambertMaterial({ color: 0xe4e1da });
        const lw = new THREE.Mesh(lwGeo, lwMat);
        lw.position.set(rx, H / 2, rz + rd / 2);
        lw.castShadow = true; lw.receiveShadow = true;
        this.wallGroup.add(lw);

        // Slab cap (top)
        const slabGeo = new THREE.BoxGeometry(rw + WE * 2, WT, rd + WE * 2);
        const slabMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
        const slab = new THREE.Mesh(slabGeo, slabMat);
        slab.position.set(rx + rw / 2, H + WT / 2, rz + rd / 2);
        slab.castShadow = true; slab.receiveShadow = true;
        this.wallGroup.add(slab);

        // Exterior back wall
        const ebwGeo = new THREE.BoxGeometry(rw + WE * 2, H, WE);
        const ebwMat = new THREE.MeshLambertMaterial({ color: extColor });
        const ebw = new THREE.Mesh(ebwGeo, ebwMat);
        ebw.position.set(rx + rw / 2, H / 2, rz - WE / 2);
        ebw.castShadow = true;
        this.wallGroup.add(ebw);

        // Exterior left wall
        const elwGeo = new THREE.BoxGeometry(WE, H, rd + WE * 2);
        const elwMat = new THREE.MeshLambertMaterial({ color: 0x252838 });
        const elw = new THREE.Mesh(elwGeo, elwMat);
        elw.position.set(rx - WE / 2, H / 2, rz + rd / 2);
        elw.castShadow = true;
        this.wallGroup.add(elw);
      }

      // Room label (sprite)
      this._addRoomLabel(room.nm || 'Room', rx + rw / 2, H + WT * SCALE * 2 + 0.5, rz + rd / 2);
    });
  }

  _addRoomLabel(text, x, y, z) {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.clearRect(0, 0, 256, 64);
    ctx.font = 'bold 22px system-ui,sans-serif';
    ctx.fillStyle = 'rgba(40,28,18,0.75)';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 32);
    const texture = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(x, y, z);
    sprite.scale.set(4, 1, 1);
    this.wallGroup.add(sprite);
  }

  getOffsets(rooms) {
    if (!rooms || !rooms.length) return { offX: 0, offZ: 0 };
    const minX = Math.min(...rooms.map(r => r.x));
    const minY = Math.min(...rooms.map(r => r.y));
    const maxX = Math.max(...rooms.map(r => r.x + r.w));
    const maxY = Math.max(...rooms.map(r => r.y + r.h));
    return {
      offX: -(minX + maxX) / 2 * SCALE,
      offZ: -(minY + maxY) / 2 * SCALE,
      SCALE,
    };
  }
}
