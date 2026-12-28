import { LOGICAL_WIDTH } from '../core/constants.js';

/**
 * Renders and animates the fantasy sheltered cove environment:
 * dark chambers, rocky platforms, tidepools, glowing aquatic plants,
 * mysterious crystals, and environmental particles.
 */
export class CoveEnvironment {
  constructor() {
    this.time = 0;
    this.motes = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 157) % LOGICAL_WIDTH,
      y: 260 + ((i * 73) % 340),
      size: 1.2 + (i % 3) * 0.6,
      riseSpeed: 8 + (i % 4) * 4,
      phase: i * 0.85,
      alpha: 0.2 + (i % 3) * 0.14,
    }));
  }

  update(dt) {
    this.time += dt;
    for (const mote of this.motes) {
      mote.y -= mote.riseSpeed * dt;
      mote.x += Math.sin(this.time * 1.3 + mote.phase) * 10 * dt;
      if (mote.y < 220) {
        mote.y = 620;
      }
    }
  }

  render(ctx, levelConfig) {
    if (!levelConfig) return;

    this._renderDarkChambers(ctx, levelConfig.chambers || []);
    this._renderPlatforms(ctx, levelConfig.platforms || []);
    this._renderTidepools(ctx, levelConfig.tidepools || []);
    this._renderAquaticPlants(ctx, levelConfig.plants || []);
    this._renderCrystals(ctx, levelConfig.crystals || []);
    this._renderEnvironmentalMotes(ctx, levelConfig.accentGlow || '#6fe7db');
  }

  _renderDarkChambers(ctx, chambers) {
    for (const chamber of chambers) {
      const { x, y, width, height, archRadius, depthColor } = chamber;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x, y + height);
      ctx.lineTo(x, y + archRadius);
      ctx.quadraticCurveTo(x + width * 0.5, y - archRadius * 0.35, x + width, y + archRadius);
      ctx.lineTo(x + width, y + height);
      ctx.closePath();

      const grad = ctx.createLinearGradient(x, y, x, y + height);
      grad.addColorStop(0, depthColor || '#04080f');
      grad.addColorStop(1, 'rgba(6, 13, 22, 0.92)');
      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle rim highlight along the chamber arch
      ctx.strokeStyle = 'rgba(130, 210, 220, 0.14)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderPlatforms(ctx, platforms) {
    for (const plat of platforms) {
      const { x, y, width, height, mossColor } = plat;
      ctx.save();

      // Main rocky body
      const rockGrad = ctx.createLinearGradient(x, y, x, y + height);
      rockGrad.addColorStop(0, '#1a2d3d');
      rockGrad.addColorStop(1, '#0b1520');
      ctx.fillStyle = rockGrad;

      ctx.beginPath();
      ctx.moveTo(x + 8, y);
      ctx.lineTo(x + width - 8, y);
      ctx.lineTo(x + width, y + 10);
      ctx.lineTo(x + width - 12, y + height);
      ctx.lineTo(x + 12, y + height);
      ctx.lineTo(x, y + 10);
      ctx.closePath();
      ctx.fill();

      // Mossy / wet mineral top rim
      ctx.fillStyle = mossColor || '#1f4e52';
      ctx.fillRect(x + 8, y, width - 16, 5);

      ctx.strokeStyle = 'rgba(155, 225, 230, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 10, y + 1);
      ctx.lineTo(x + width - 10, y + 1);
      ctx.stroke();

      ctx.restore();
    }
  }

  _renderTidepools(ctx, tidepools) {
    for (const pool of tidepools) {
      const { x, y, width, height, glowColor } = pool;
      const cx = x + width * 0.5;
      const cy = y + height * 0.5;
      const pulse = 0.65 + 0.35 * Math.sin(this.time * 2.1 + x * 0.02);

      ctx.save();
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, width * 0.55);
      grad.addColorStop(0, glowColor);
      grad.addColorStop(1, 'rgba(10, 28, 42, 0.25)');
      ctx.globalAlpha = 0.45 * pulse;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, width * 0.5, height * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Animated concentric ripple
      const ripplePhase = (this.time * 0.6 + x * 0.01) % 1;
      ctx.globalAlpha = (1 - ripplePhase) * 0.45;
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(
        cx,
        cy,
        width * 0.18 + ripplePhase * width * 0.28,
        height * 0.2 + ripplePhase * height * 0.25,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderAquaticPlants(ctx, plants) {
    for (const cluster of plants) {
      const { x, y, count, height, color } = cluster;
      ctx.save();
      for (let i = 0; i < count; i++) {
        const offsetX = (i - (count - 1) / 2) * 9;
        const frondH = height * (0.75 + (i % 3) * 0.16);
        const sway = Math.sin(this.time * 1.8 + i * 0.9 + x * 0.03) * 8;

        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(x + offsetX, y);
        ctx.quadraticCurveTo(
          x + offsetX + sway * 0.5,
          y - frondH * 0.55,
          x + offsetX + sway,
          y - frondH
        );
        ctx.stroke();

        // Bioluminescent tip bulb
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(x + offsetX + sway, y - frondH, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _renderCrystals(ctx, crystals) {
    for (const crystal of crystals) {
      const { x, y, scale, color, shards } = crystal;
      const pulse = 0.7 + 0.3 * Math.sin(this.time * 2.4 + x * 0.04);

      ctx.save();
      // Soft ambient aura
      const aura = ctx.createRadialGradient(x, y - 18 * scale, 2, x, y - 18 * scale, 48 * scale);
      aura.addColorStop(0, color);
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = 0.32 * pulse;
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(x, y - 18 * scale, 48 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Faceted crystal shards
      ctx.globalAlpha = 0.9;
      for (let i = 0; i < shards; i++) {
        const angle = (i - (shards - 1) / 2) * 0.28;
        const h = (26 + (i % 2) * 12) * scale;
        const w = 7 * scale;

        ctx.save();
        ctx.translate(x + (i - (shards - 1) / 2) * 5 * scale, y);
        ctx.rotate(angle);

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(-w * 0.5, 0);
        ctx.lineTo(-w * 0.35, -h * 0.7);
        ctx.lineTo(0, -h);
        ctx.lineTo(w * 0.35, -h * 0.7);
        ctx.lineTo(w * 0.5, 0);
        ctx.closePath();
        ctx.fill();

        // Inner bright facet
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.beginPath();
        ctx.moveTo(0, -h);
        ctx.lineTo(w * 0.22, -h * 0.65);
        ctx.lineTo(0, -h * 0.15);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  }

  _renderEnvironmentalMotes(ctx, color) {
    ctx.save();
    for (const mote of this.motes) {
      const pulse = 0.55 + 0.45 * Math.sin(this.time * 2.0 + mote.phase);
      ctx.fillStyle = color;
      ctx.globalAlpha = mote.alpha * pulse;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
