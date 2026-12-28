import { ASPECT_RATIO, LOGICAL_HEIGHT, LOGICAL_WIDTH } from './constants.js';

/**
 * Responsive Canvas2D renderer.
 * Maintains a 16:9 logical coordinate space (1280x720) with crisp DPR scaling.
 */
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = 1;

    this._onResize = this.resize.bind(this);
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  resize() {
    const parent = this.canvas.parentElement;
    const availW = parent ? parent.clientWidth - 24 : window.innerWidth - 24;
    const availH = parent ? parent.clientHeight - 24 : window.innerHeight - 24;

    let cssW = Math.max(320, availW);
    let cssH = cssW / ASPECT_RATIO;

    if (cssH > availH) {
      cssH = Math.max(180, availH);
      cssW = cssH * ASPECT_RATIO;
    }

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.style.width = `${Math.floor(cssW)}px`;
    this.canvas.style.height = `${Math.floor(cssH)}px`;
    this.canvas.width = Math.floor(LOGICAL_WIDTH * this.dpr);
    this.canvas.height = Math.floor(LOGICAL_HEIGHT * this.dpr);
  }

  beginFrame() {
    const { ctx, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  }

  destroy() {
    window.removeEventListener('resize', this._onResize);
  }
}
