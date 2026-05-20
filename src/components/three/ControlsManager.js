export class ControlsManager {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;
    this.theta = 0.52;
    this.phi = 0.55;
    this.dist = 1200;
    this.panX = 0;
    this.panY = -60;
    this.fov = 0.70;
    this.isDown = false;
    this.isRightDown = false;
    this.lastX = 0;
    this.lastY = 0;
    this._onMouseDown = this._onMouseDown.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onMouseUp = this._onMouseUp.bind(this);
    this._onWheel = this._onWheel.bind(this);
    this._onContextMenu = this._onContextMenu.bind(this);
  }

  connect() {
    this.domElement.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mousemove', this._onMouseMove);
    window.addEventListener('mouseup', this._onMouseUp);
    this.domElement.addEventListener('wheel', this._onWheel, { passive: false });
    this.domElement.addEventListener('contextmenu', this._onContextMenu);
  }

  disconnect() {
    this.domElement.removeEventListener('mousedown', this._onMouseDown);
    window.removeEventListener('mousemove', this._onMouseMove);
    window.removeEventListener('mouseup', this._onMouseUp);
    this.domElement.removeEventListener('wheel', this._onWheel);
    this.domElement.removeEventListener('contextmenu', this._onContextMenu);
  }

  _onMouseDown(e) {
    if (e.button === 0) { this.isDown = true; }
    if (e.button === 2) { this.isRightDown = true; }
    this.lastX = e.clientX; this.lastY = e.clientY;
  }

  _onMouseMove(e) {
    const dx = e.clientX - this.lastX;
    const dy = e.clientY - this.lastY;
    this.lastX = e.clientX; this.lastY = e.clientY;
    if (this.isDown) {
      this.theta -= dx * 0.005;
      this.phi = Math.max(0.10, Math.min(1.35, this.phi - dy * 0.005));
      this._updateCamera();
    }
    if (this.isRightDown) {
      this.panX += dx * 0.7;
      this.panY -= dy * 0.7;
      this._updateCamera();
    }
  }

  _onMouseUp() { this.isDown = false; this.isRightDown = false; }
  _onContextMenu(e) { e.preventDefault(); }

  _onWheel(e) {
    e.preventDefault();
    this.dist = Math.max(100, Math.min(5000, this.dist + e.deltaY * 0.7));
    this._updateCamera();
  }

  _updateCamera() {
    if (!this.camera) return;
    const sinPhi = Math.sin(this.phi);
    const cosPhi = Math.cos(this.phi);
    const sinTheta = Math.sin(this.theta);
    const cosTheta = Math.cos(this.theta);
    this.camera.position.x = this.dist * sinPhi * sinTheta + this.panX;
    this.camera.position.y = this.dist * cosPhi + this.panY;
    this.camera.position.z = this.dist * sinPhi * cosTheta;
    this.camera.lookAt(this.panX, this.panY, 0);
  }

  reset() {
    this.theta = 0.52; this.phi = 0.55; this.dist = 1200;
    this.panX = 0; this.panY = -60;
    this._updateCamera();
  }

  update() { this._updateCamera(); }
}
