import { Palette } from '../core/constants.js';

/**
 * Manages the two-node tidepool-eddy bolometer system:
 * detection ranges, radiant sensor charging, activation feedback,
 * and inter-node connection indicators.
 */
export class BolometerNodeSystem {
  constructor() {
    this.nodes = [];
    this.time = 0;
  }

  loadLevel(levelConfig) {
    this.nodes = (levelConfig?.nodes || []).map((n) => ({
      ...n,
      charge: 0,
      activated: false,
      isTargeted: false,
      pulseTimer: 0,
    }));
  }

  get allActivated() {
    return this.nodes.length > 0 && this.nodes.every((n) => n.activated);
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

    for (const node of this.nodes) {
      const dx = node.x - sensor.originX;
      const dy = node.y - sensor.originY;
      const dist = Math.hypot(dx, dy);
      const angleToNode = Math.atan2(dy, dx);
      const angleDiff = Math.abs(this._normalizeAngle(angleToNode - sensor.angle));

      node.isTargeted = dist <= beamLen && angleDiff <= beamSpread;

      if (!node.activated) {
        if (node.isTargeted) {
          const chargeRate = sensor.isFocused ? 0.95 : 0.45;
          node.charge = Math.min(1, node.charge + chargeRate * dt);
          if (node.charge >= 1) {
            node.activated = true;
            node.pulseTimer = 1.0;
          }
        } else {
          node.charge = Math.max(0, node.charge - 0.25 * dt);
        }
      } else if (node.pulseTimer > 0) {
        node.pulseTimer = Math.max(0, node.pulseTimer - dt * 1.4);
      }
    }
  }

  render(ctx) {
    if (this.nodes.length === 0) return;

    this._renderConnections(ctx);
    for (const node of this.nodes) {
      this._renderNode(ctx, node);
    }
  }

  _renderConnections(ctx) {
    if (this.nodes.length < 2) return;
    const [a, b] = this.nodes;
    const activeCount = (a.activated ? 1 : 0) + (b.activated ? 1 : 0);

    ctx.save();
    ctx.beginPath();
    const midX = (a.x + b.x) * 0.5;
    const midY = (a.y + b.y) * 0.5 - 32 + Math.sin(this.time * 2.2) * 6;
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(midX, midY, b.x, b.y);

    if (activeCount === 2) {
      ctx.strokeStyle = Palette.tealRune;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.85;
    } else if (activeCount === 1) {
      ctx.strokeStyle = Palette.amberLantern;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.globalAlpha = 0.65;
    } else {
      ctx.strokeStyle = 'rgba(141, 169, 184, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 8]);
    }
    ctx.stroke();
    ctx.restore();
  }

  _renderNode(ctx, node) {
    const { x, y, radius, detectionRange, charge, activated, isTargeted, pulseTimer, label } = node;
    ctx.save();

    // 1. Detection range ring
    ctx.strokeStyle = activated
      ? 'rgba(111, 231, 219, 0.35)'
      : isTargeted
        ? 'rgba(246, 184, 106, 0.45)'
        : 'rgba(141, 169, 184, 0.18)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(x, y, detectionRange, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Activation shockwave ripple
    if (pulseTimer > 0) {
      ctx.strokeStyle = Palette.tealRune;
      ctx.globalAlpha = pulseTimer;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, radius + (1 - pulseTimer) * 58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // 3. Node core
    ctx.fillStyle = activated ? Palette.tealRune : isTargeted ? Palette.amberLantern : '#1b3448';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = activated ? '#ffffff' : 'rgba(111, 231, 219, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 4. Charge progress arc
    if (!activated && charge > 0) {
      ctx.strokeStyle = Palette.amberLantern;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(x, y, radius + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge);
      ctx.stroke();
    }

    // 5. Node label
    ctx.fillStyle = activated ? Palette.tealRune : Palette.textMuted;
    ctx.font = '500 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + radius + 18);

    ctx.restore();
  }
}
