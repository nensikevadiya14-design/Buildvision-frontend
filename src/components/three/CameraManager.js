import * as THREE from 'three';

export class CameraManager {
  constructor(width, height) {
    this.camera = new THREE.PerspectiveCamera(50, width / height, 1, 20000);
    this.camera.position.set(0, 800, 800);
    this.camera.lookAt(0, 0, 0);
    this.width = width;
    this.height = height;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  reset() {
    this.camera.position.set(0, 800, 800);
    this.camera.lookAt(0, 0, 0);
  }
}
