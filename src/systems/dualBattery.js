import { LOGICAL_HEIGHT, Palette } from '../core/constants.js';

/**
 * Dual-battery energy management system with two independent cells:
 * Cell A (Sensor) and Cell B (Focus), with consumption, recovery,
 * and low-battery warning animations.
 */
export class DualBatterySystem {
  constructor() {
    this.time = 0;
    this.cells = [
      { id: 'A', label: 'CELL A • SENSOR', charge: 100, maxCharge: 100, lowThreshold: 25 },
      { id: 'B', label: 'CELL B • FOCUS', charge: 100, maxCharge: 100, lowThreshold: 25 },
    ];
  }

  reset() {
    for (const cell of this.cells) {
      cell.charge = cell.maxCharge;
    }
  }

  get canFocus() {
    return this.cells[1].charge > 2;
  }

  canDash(cost = 25) {
    return this.cells[1].charge >= cost;
  }

  consumeDash(cost = 25) {
    if (!this.canDash(cost)) return false;
    this.cells[1].charge = Math.max(0, this.cells[1].charge - cost);
    return true;
  }

  update(dt, sensor) {
    this.time += dt;
    const [cellA, cellB] = this.cells;

    // Cell A: passive sensor drain when focused, slow recovery otherwise
    if (sensor.isFocused) {
      cellA.charge = Math.max(0, cellA.charge - 10 * dt);
    } else {
      cellA.charge = Math.min(cellA.maxCharge, cellA.charge + 8 * dt);
    }

    // Cell B: focus beam consumption & recovery
    if (sensor.isFocused && this.canFocus) {
      cellB.charge = Math.max(0, cellB.charge - 22 * dt);
    } else {
      cellB.charge = Math.min(cellB.maxCharge, cellB.charge + 14 * dt);
    }
  }

  render(ctx) {
    const x = 24;
    const y = LOGICAL_HEIGHT - 86;
    const boxW = 290;
    const boxH = 66;

    ctx.save();
    ctx.fillStyle = 'rgba(8, 17, 29, 0.68)';
    ctx.fillRect(x, y, boxW, boxH);

    const anyLow = this.cells.some((c) => c.charge <= c.lowThreshold);
    const warnPulse = 0.5 + 0.5 * Math.sin(this.time * 8);

    ctx.strokeStyle = anyLow
      ? `rgba(255, 95, 85, ${0.45 + warnPulse * 0.45})`
      : 'rgba(111, 231, 219, 0.25)';
    ctx.lineWidth = anyLow ? 1.8 : 1;
    ctx.strokeRect(x, y, boxW, boxH);

    this.cells.forEach((cell, idx) => {
      const rowY = y + 14 + idx * 26;
      const isLow = cell.charge <= cell.lowThreshold;
      const pct = cell.charge / cell.maxCharge;

      // Label
      ctx.textAlign = 'left';
      ctx.fillStyle = isLow && warnPulse > 0.5 ? '#ff6b6b' : Palette.textPrimary;
      ctx.font = '600 10px Inter, sans-serif';
      ctx.fillText(cell.label, x + 12, rowY + 4);

      // Numeric readout
      ctx.textAlign = 'right';
      ctx.fillStyle = isLow ? '#ff6b6b' : Palette.textMuted;
      ctx.fillText(`${Math.ceil(cell.charge)}/${cell.maxCharge}`, x + boxW - 12, rowY + 4);

      // Bar background
      const barX = x + 12;
      const barY = rowY + 9;
      const barW = boxW - 24;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fillRect(barX, barY, barW, 6);

      // Bar fill
      ctx.fillStyle = isLow
        ? `rgba(255, 95, 85, ${0.65 + warnPulse * 0.35})`
        : idx === 0
          ? Palette.tealRune
          : Palette.amberLantern;
      ctx.fillRect(barX, barY, barW * pct, 6);
    });

    ctx.restore();
  }
}
