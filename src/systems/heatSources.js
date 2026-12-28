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

  get discoveredCount() {
    return this.sources.filter((s) => s.discovered).length;
  }

  get totalCount() {
    return this.sources.length;
  }

  get mappingPercent() {
    if (this.sources.length === 0) return 100;
    return Math.round((this.discoveredCount / this.totalCount) * 100);
  }

  get allDiscovered() {
    return this.sources.length > 0 && this.discoveredCount === this.totalCount;
  }

  _getThermalColors(intensity) {
    if (intensity >= 0.95) {
      return { core: 'rgba(255, 240, 180, 0.95)', mid: 'rgba(255, 95, 70, 0.6)', outer: 'rgba(180, 30, 50, 0.22)', label: '#ff7b5c' };
    }
    if (intensity >= 0.88) {
      return { core: 'rgba(255, 224, 140, 0.92)', mid: 'rgba(246, 140, 74, 0.55)', outer: 'rgba(210, 65, 55, 0.20)', label: Palette.amberLantern };
    }
    return { core: 'rgba(215, 250, 235, 0.9)', mid: 'rgba(111, 231, 219, 0.5)', outer: 'rgba(55, 160, 185, 0.18)', label: Palette.tealRune };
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
    const colors = this._getThermalColors(intensity);

    ctx.save();

    // Progressive chamber area illumination
    const chamberGlow = ctx.createRadialGradient(x, y, 10, x, y, 130 * revealAmount);
    chamberGlow.addColorStop(0, colors.outer);
    chamberGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = chamberGlow;
    ctx.beginPath();
    ctx.arc(x, y, 130 * revealAmount, 0, Math.PI * 2);
    ctx.fill();

    // Outer thermal bloom
    const grad = ctx.createRadialGradient(x, y, 2, x, y, radius);
    grad.addColorStop(0, colors.core);
    grad.addColorStop(0.35, colors.mid);
    grad.addColorStop(0.7, colors.outer);
    grad.addColorStop(1, 'rgba(210, 65, 55, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Rising thermal shimmer ring
    const ringPhase = (this.time * 0.8 + x * 0.01) % 1;
    ctx.strokeStyle = colors.label;
    ctx.globalAlpha = (1 - ringPhase) * 0.5 * revealAmount;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y - ringPhase * 18, 10 + ringPhase * 22, 0, Math.PI * 2);
    ctx.stroke();

    // Thermal label
    ctx.globalAlpha = revealAmount * 0.9;
    ctx.fillStyle = colors.label;
    ctx.font = '500 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${label} (${Math.round(intensity * 100)}%)`, x, y + radius * 0.65 + 14);

    ctx.restore();
  }
}
