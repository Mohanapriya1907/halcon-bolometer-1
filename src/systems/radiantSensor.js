import { Palette } from '../core/constants.js';

/**
 * Aim-driven radiant sensor system for the Halcyon Bolometer.
 * Supports smooth mouse + keyboard rotation, volumetric light beams,
 * directional indicators, and crystal/tidepool targeting feedback.
 */
export class RadiantSensor {
  constructor() {
    this.originX = 0;
    this.originY = 0;
    this.angle = 0;
    this.targetAngle = 0;
    this.lastPointerX = null;
    this.lastPointerY = null;
    this.useKeyboardAim = false;

    this.beamLength = 340;
    this.beamSpread = 0.24; // radians half-angle
    this.isFocused = false;
    this.focusAmount = 0; // 0..1 smooth transition
    this.lockedTarget = null;
    this.time = 0;
  }

  _normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  _lerpAngle(current, target, t) {
    const diff = this._normalizeAngle(target - current);
    return current + diff * Math.min(1, t);
  }

  update(dt, input, player, levelConfig) {
    this.time += dt;
    this.originX = player.x + player.facing * 18;
    this.originY = player.y - 29;

    // Detect mouse movement to switch back to pointer aiming
    const px = input.pointer.x;
    const py = input.pointer.y;
    if (
      this.lastPointerX !== null &&
      (Math.abs(px - this.lastPointerX) > 1.5 || Math.abs(py - this.lastPointerY) > 1.5)
    ) {
      this.useKeyboardAim = false;
    }
    this.lastPointerX = px;
    this.lastPointerY = py;

    // Keyboard rotation (Q/E or J/L)
    let rotDir = 0;
    if (input.isKeyDown('KeyQ') || input.isKeyDown('KeyJ')) rotDir -= 1;
    if (input.isKeyDown('KeyE') || input.isKeyDown('KeyL')) rotDir += 1;

    if (rotDir !== 0) {
      this.useKeyboardAim = true;
      this.targetAngle = this._normalizeAngle(this.targetAngle + rotDir * 2.4 * dt);
    } else if (!this.useKeyboardAim) {
      this.targetAngle = Math.atan2(py - this.originY, px - this.originX);
    }

    // Smooth rotation
    this.angle = this._lerpAngle(this.angle, this.targetAngle, 14 * dt);

    // Focus / active scan (Left click or F)
    this.isFocused = input.pointer.isDown || input.isKeyDown('KeyF');
    const targetFocus = this.isFocused ? 1 : 0;
    this.focusAmount += (targetFocus - this.focusAmount) * Math.min(1, 10 * dt);

    // Targeting feedback against crystals & tidepools
    this.lockedTarget = this._findLockedTarget(levelConfig);
  }

  _findLockedTarget(levelConfig) {
    if (!levelConfig) return null;

    const effectiveLength = this.beamLength + this.focusAmount * 110;
    const effectiveSpread = this.beamSpread * (1 - this.focusAmount * 0.45);
    let best = null;
    let bestDist = Infinity;

    const candidates = [
      ...(levelConfig.crystals || []).map((c) => ({
        x: c.x,
        y: c.y - 16 * (c.scale || 1),
        color: c.color,
        kind: 'crystal',
      })),
      ...(levelConfig.tidepools || []).map((p) => ({
        x: p.x + p.width * 0.5,
        y: p.y + p.height * 0.5,
        color: p.glowColor,
        kind: 'tidepool',
      })),
    ];

    for (const item of candidates) {
      const dx = item.x - this.originX;
      const dy = item.y - this.originY;
      const dist = Math.hypot(dx, dy);
      if (dist > effectiveLength || dist < 12) continue;

      const angleToItem = Math.atan2(dy, dx);
      const angleDiff = Math.abs(this._normalizeAngle(angleToItem - this.angle));
      if (angleDiff <= effectiveSpread && dist < bestDist) {
        bestDist = dist;
        best = { ...item, dist };
      }
    }

    return best;
  }

  render(ctx) {
    const length = this.beamLength + this.focusAmount * 110;
    const spread = this.beamSpread * (1 - this.focusAmount * 0.45);
    const beamColor = this.lockedTarget ? this.lockedTarget.color : Palette.tealRune;

    ctx.save();

    // 1. Volumetric light beam cone
    const endX = this.originX + Math.cos(this.angle) * length;
    const endY = this.originY + Math.sin(this.angle) * length;
    const grad = ctx.createLinearGradient(this.originX, this.originY, endX, endY);
    grad.addColorStop(0, this.isFocused ? 'rgba(111, 231, 219, 0.38)' : 'rgba(111, 231, 219, 0.22)');
    grad.addColorStop(0.6, 'rgba(111, 231, 219, 0.08)');
    grad.addColorStop(1, 'rgba(111, 231, 219, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(this.originX, this.originY);
    ctx.arc(this.originX, this.originY, length, this.angle - spread, this.angle + spread);
    ctx.closePath();
    ctx.fill();

    // 2. Crisp center sensor ray
    ctx.strokeStyle = beamColor;
    ctx.globalAlpha = 0.35 + this.focusAmount * 0.4;
    ctx.lineWidth = 1.5 + this.focusAmount * 1.5;
    ctx.beginPath();
    ctx.moveTo(this.originX, this.originY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // 3. Directional arc indicator near wand
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = Palette.amberLantern;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(this.originX, this.originY, 22, this.angle - 0.35, this.angle + 0.35);
    ctx.stroke();

    // 4. Targeting feedback ring on locked crystal/tidepool
    if (this.lockedTarget) {
      const { x, y, color } = this.lockedTarget;
      const pulse = 1 + 0.14 * Math.sin(this.time * 8);
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 18 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}
