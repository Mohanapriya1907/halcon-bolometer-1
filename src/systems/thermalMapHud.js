import { LOGICAL_WIDTH, Palette } from '../core/constants.js';

/**
 * Displays thermal mapping completion percentage, heat source discovery counter,
 * bolometer node progress, and mapping completion reward.
 */
export class ThermalMapHud {
  render(ctx, heatSources, bolometerNodes) {
    const boxW = 260;
    const boxH = 74;
    const x = LOGICAL_WIDTH - boxW - 24;
    const y = 20;

    const discovered = heatSources.discoveredCount;
    const total = heatSources.totalCount;
    const percent = heatSources.mappingPercent;
    const activeNodes = bolometerNodes.nodes.filter((n) => n.activated).length;
    const totalNodes = bolometerNodes.nodes.length;

    ctx.save();
    ctx.fillStyle = 'rgba(8, 17, 29, 0.62)';
    ctx.fillRect(x, y, boxW, boxH);
    ctx.strokeStyle = heatSources.allDiscovered
      ? 'rgba(246, 184, 106, 0.55)'
      : 'rgba(111, 231, 219, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, boxW, boxH);

    // Header
    ctx.textAlign = 'left';
    ctx.fillStyle = Palette.textPrimary;
    ctx.font = '600 12px Inter, sans-serif';
    ctx.fillText(`THERMAL MAP: ${percent}%`, x + 14, y + 22);

    ctx.textAlign = 'right';
    ctx.fillStyle = heatSources.allDiscovered ? Palette.amberLantern : Palette.tealRune;
    ctx.fillText(`Sources ${discovered}/${total}`, x + boxW - 14, y + 22);

    // Progress bar
    const barX = x + 14;
    const barY = y + 32;
    const barW = boxW - 28;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(barX, barY, barW, 6);

    ctx.fillStyle = heatSources.allDiscovered ? Palette.amberLantern : Palette.tealRune;
    ctx.fillRect(barX, barY, (barW * percent) / 100, 6);

    // Footer: Nodes + Reward badge
    ctx.textAlign = 'left';
    ctx.fillStyle = Palette.textMuted;
    ctx.font = '400 11px Inter, sans-serif';
    ctx.fillText(`Nodes: ${activeNodes}/${totalNodes}`, x + 14, y + 58);

    if (heatSources.allDiscovered) {
      ctx.textAlign = 'right';
      ctx.fillStyle = Palette.amberLantern;
      ctx.font = '600 11px Inter, sans-serif';
      ctx.fillText('★ MAP COMPLETE', x + boxW - 14, y + 58);
    }

    ctx.restore();
  }
}
