import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from './constants.js';

/**
 * Centralized keyboard and pointer input manager.
 * Maps pointer coordinates into the 1280x720 logical canvas space.
 */
export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keysDown = new Set();
    this.keysJustPressed = new Set();

    this.pointer = {
      x: LOGICAL_WIDTH / 2,
      y: LOGICAL_HEIGHT / 2,
      isDown: false,
      justPressed: false,
    };

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('pointermove', this._onPointerMove);
    canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  _handleKeyDown(event) {
    if (!this.keysDown.has(event.code)) {
      this.keysJustPressed.add(event.code);
    }
    this.keysDown.add(event.code);
  }

  _handleKeyUp(event) {
    this.keysDown.delete(event.code);
  }

  _updatePointerCoords(event) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const normX = (event.clientX - rect.left) / rect.width;
    const normY = (event.clientY - rect.top) / rect.height;

    this.pointer.x = Math.max(0, Math.min(LOGICAL_WIDTH, normX * LOGICAL_WIDTH));
    this.pointer.y = Math.max(0, Math.min(LOGICAL_HEIGHT, normY * LOGICAL_HEIGHT));
  }

  _handlePointerMove(event) {
    this._updatePointerCoords(event);
  }

  _handlePointerDown(event) {
    this._updatePointerCoords(event);
    this.pointer.isDown = true;
    this.pointer.justPressed = true;
  }

  _handlePointerUp() {
    this.pointer.isDown = false;
  }

  isKeyDown(code) {
    return this.keysDown.has(code);
  }

  wasKeyJustPressed(code) {
    return this.keysJustPressed.has(code);
  }

  /**
   * Clears per-frame edge-triggered input flags.
   * Call once at the end of each game tick.
   */
  endFrame() {
    this.keysJustPressed.clear();
    this.pointer.justPressed = false;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
  }
}
