import * as THREE from 'three';

export class SceneManager {
  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xeceef4);
    this.meshes = new Map();
    this.roomMeshes = new Map();
  }

  dispose() {
    this.scene.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
        else obj.material.dispose();
      }
    });
  }

  clearScene() {
    while (this.scene.children.length > 0) {
      const child = this.scene.children[0];
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
      this.scene.remove(child);
    }
    this.meshes.clear();
    this.roomMeshes.clear();
  }

  addLight(type, params) {
    let light;
    if (type === 'ambient') {
      light = new THREE.AmbientLight(params.color || 0xffffff, params.intensity || 0.6);
    } else if (type === 'directional') {
      light = new THREE.DirectionalLight(params.color || 0xffffff, params.intensity || 1.2);
      if (params.position) light.position.set(...params.position);
      if (params.castShadow) {
        light.castShadow = true;
        light.shadow.mapSize.width = 2048;
        light.shadow.mapSize.height = 2048;
        light.shadow.camera.near = 0.5;
        light.shadow.camera.far = 5000;
        light.shadow.camera.left = -1000;
        light.shadow.camera.right = 1000;
        light.shadow.camera.top = 1000;
        light.shadow.camera.bottom = -1000;
      }
    } else if (type === 'hemisphere') {
      light = new THREE.HemisphereLight(params.skyColor || 0xffffff, params.groundColor || 0x888888, params.intensity || 0.4);
    }
    if (light) this.scene.add(light);
    return light;
  }

  setupLights() {
    this.ambientLight = this.addLight('ambient', { intensity: 0.7 });
    this.sunLight = this.addLight('directional', {
      color: 0xfff5e0, intensity: 1.4,
      position: [800, 1200, 600],
      castShadow: true,
    });
    this.addLight('hemisphere', { skyColor: 0xddeeff, groundColor: 0x886644, intensity: 0.3 });
  }

  updateLighting(ambient, sunAngle) {
    if (this.ambientLight) this.ambientLight.intensity = ambient;
    if (this.sunLight) {
      const rad = (sunAngle * Math.PI) / 180;
      this.sunLight.position.set(Math.cos(rad) * 800, 1200, Math.sin(rad) * 600);
    }
  }

  hexToRgb(hex) {
    hex = (hex || '#888888').replace(/[^0-9a-f]/gi, '');
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    return parseInt(hex, 16);
  }

  lightenHex(hex, factor) {
    hex = (hex || '#888888').replace(/[^0-9a-f]/gi, '');
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    const r = Math.min(255, Math.round(parseInt(hex.slice(0, 2), 16) * (1 + factor)));
    const g = Math.min(255, Math.round(parseInt(hex.slice(2, 4), 16) * (1 + factor)));
    const b = Math.min(255, Math.round(parseInt(hex.slice(4, 6), 16) * (1 + factor)));
    return (r << 16 | g << 8 | b);
  }

  darkenHex(hex, factor) {
    return this.lightenHex(hex, -factor);
  }

  createBox(w, h, d, color, x = 0, y = 0, z = 0) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshLambertMaterial({ color: this.hexToRgb(color) });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  createGroup() {
    return new THREE.Group();
  }
}
