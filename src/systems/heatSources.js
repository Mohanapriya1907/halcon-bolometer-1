import { Palette } from '../core/constants.js';

/**
 * Manages hidden heat sources inside dark chambers.
 * Sources remain invisible until discovered via radiant sensor alignment,
 * then reveal with glowing thermal effects.
 */
export class HeatSourceSystem {
  constructor() {
    this.sources = [];
    this.time = 0;
  }

  loadLevel(levelConfig) {
    this.sources = (levelConfig?.heatSources || []).map((s) => ({
      ...s,
      discovered: false,
      scanProgress: 0,
      revealAmount: 0,
    }));
  }

  _normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  update(dt, sensor) {
    this.time += dt;

    const beamLen = sensor.beamLength + sensor.focusAmount * 110;
    const beamSpread = sensor.beamSpread * (1 - sensor.focusAmount * 0.45);

    for (const src of this.sources) {
      if (src.discovered) {
        src.revealAmount = Math.min(1, src.revealAmount + dt * 2.2);
        continue;
      }

      const dx = src.x - sensor.originX;
      const dy = src.y - sensor.originY;
      const dist = Math.hypot(dx, dy);
      const maxRange = Math.min(beamLen, src.detectionRange || beamLen);
      const angleToSrc = Math.atan2(dy, dx);
      const angleDiff = Math.abs(this._normalizeAngle(angleToSrc - sensor.angle));

      const aligned = dist <= maxRange && angleDiff <= beamSpread;
      if (aligned) {
        const rate = sensor.isFocused ? 1.4 : 0.75;
        src.scanProgress = Math.min(1, src.scanProgress + rate * dt);
        if (src.scanProgress >= 1) {
          src.discovered = true;
        }
      } else {
        src.scanProgress = Math.max(0, src.scanProgress - 0.35 * dt);
      }
    }
  }

  render(ctx) {
    for (const src of this.sources) {
      if (!src.discovered) continue;
      this._renderThermalGlow(ctx, src);
    }
  }

  _renderThermalGlow(ctx, src) {
    const { x, y, intensity, revealAmount, label } = src;
    const pulse = 0.85 + 0.15 * Math.sin(this.time * 4.2 + x * 0.03);
    const radius = (34 + intensity * 22) * revealAmount * pulse;

    ctx.save();

    // Outer thermal bloom
    const grad = ctx.createRadialGradient(x, y, 2, x, y, radius);
    grad.addColorStop(0, 'rgba(255, 224, 140, 0.92)');
    grad.addColorStop(0.35, 'rgba(246, 140, 74, 0.55)');
    grad.addColorStop(0.7, 'rgba(210, 65, 55, 0.22)');
    grad.addColorStop(1, 'rgba(210, 65, 55, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Rising thermal shimmer ring
    const ringPhase = (this.time * 0.8 + x * 0.01) % 1;
    ctx.strokeStyle = Palette.amberLantern;
    ctx.globalAlpha = (1 - ringPhase) * 0.5 * revealAmount;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y - ringPhase * 18, 10 + ringPhase * 22, 0, Math.PI * 2);
    ctx.stroke();

    // Thermal label
    ctx.globalAlpha = revealAmount * 0.9;
    ctx.fillStyle = Palette.amberLantern;
    ctx.font = '500 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${label} (${Math.round(intensity * 100)}%)`, x, y + radius * 0.65 + 14);

    ctx.restore();
  }
}
