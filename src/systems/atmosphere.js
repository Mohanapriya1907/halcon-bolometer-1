import { LOGICAL_HEIGHT, LOGICAL_WIDTH, Palette } from '../core/constants.js';

/**
 * Renders the fantasy sheltered cove atmosphere:
 * twilight sky, celestial glow, distant sea stacks, animated cove water,
 * and drifting bioluminescent spores.
 */
export class CoveAtmosphere {
  constructor() {
    this.time = 0;
    this.spores = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 197) % LOGICAL_WIDTH,
      y: 120 + ((i * 89) % (LOGICAL_HEIGHT - 220)),
      radius: 1.2 + (i % 3) * 0.7,
      speedX: 6 + (i % 5) * 3,
      phase: i * 0.7,
      alpha: 0.25 + (i % 4) * 0.15,
    }));
  }

  update(dt) {
    this.time += dt;
    for (const spore of this.spores) {
      spore.x += spore.speedX * dt;
      spore.y += Math.sin(this.time * 1.4 + spore.phase) * 8 * dt;
      if (spore.x > LOGICAL_WIDTH + 12) {
        spore.x = -12;
      }
    }
  }

  render(ctx, levelConfig = null) {
    const skyTop = levelConfig?.skyTop || Palette.skyTop;
    const skyMid = levelConfig?.skyMid || Palette.skyMid;
    const skyHorizon = levelConfig?.skyHorizon || Palette.skyHorizon;
    const waterY = levelConfig?.waterY ?? 470;
    const accentGlow = levelConfig?.accentGlow || Palette.tealRune;

    // 1. Twilight sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, waterY);
    skyGrad.addColorStop(0, skyTop);
    skyGrad.addColorStop(0.58, skyMid);
    skyGrad.addColorStop(1, skyHorizon);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, waterY);

    // 2. Moon / celestial halo
    const moonX = levelConfig?.moonX ?? 940;
    const moonY = levelConfig?.moonY ?? 155;
    const halo = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 180);
    halo.addColorStop(0, 'rgba(215, 244, 238, 0.36)');
    halo.addColorStop(0.45, 'rgba(111, 231, 219, 0.10)');
    halo.addColorStop(1, 'rgba(111, 231, 219, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 180, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = Palette.moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 24, 0, Math.PI * 2);
    ctx.fill();

    // 3. Distant sheltered cove cliffs & sea stacks
    ctx.fillStyle = Palette.cliffFar;
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.lineTo(0, 250);
    ctx.lineTo(130, 220);
    ctx.lineTo(260, 290);
    ctx.lineTo(390, 345);
    ctx.lineTo(520, waterY);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(760, waterY);
    ctx.lineTo(880, 330);
    ctx.lineTo(1030, 245);
    ctx.lineTo(1160, 210);
    ctx.lineTo(LOGICAL_WIDTH, 240);
    ctx.lineTo(LOGICAL_WIDTH, waterY);
    ctx.closePath();
    ctx.fill();

    // Foreground rocky cove framing
    ctx.fillStyle = Palette.cliffNear;
    ctx.beginPath();
    ctx.moveTo(0, waterY + 20);
    ctx.lineTo(0, 340);
    ctx.lineTo(95, 385);
    ctx.lineTo(175, waterY + 20);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(1110, waterY + 20);
    ctx.lineTo(1185, 370);
    ctx.lineTo(LOGICAL_WIDTH, 325);
    ctx.lineTo(LOGICAL_WIDTH, waterY + 20);
    ctx.closePath();
    ctx.fill();

    // 4. Sheltered cove water
    const waterGrad = ctx.createLinearGradient(0, waterY, 0, LOGICAL_HEIGHT);
    waterGrad.addColorStop(0, Palette.waterSurface);
    waterGrad.addColorStop(1, Palette.waterDeep);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, waterY, LOGICAL_WIDTH, LOGICAL_HEIGHT - waterY);

    // Animated moon & crystal water reflections
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const y = waterY + 10 + i * 18;
      const sway = Math.sin(this.time * 1.7 + i * 0.65) * (6 + i * 1.4);
      const w = Math.max(10, 44 - i * 2.5);
      ctx.fillStyle = 'rgba(215, 244, 238, 0.16)';
      ctx.fillRect(moonX - w * 0.5 + sway, y, w, 3);
    }
    if (levelConfig?.crystals) {
      for (const crystal of levelConfig.crystals) {
        for (let i = 0; i < 5; i++) {
          const y = waterY + 14 + i * 16;
          const sway = Math.sin(this.time * 2.1 + i + crystal.x * 0.02) * 5;
          ctx.fillStyle = crystal.color;
          ctx.globalAlpha = 0.16 - i * 0.025;
          ctx.fillRect(crystal.x - 10 + sway, y, 20 - i * 2, 2.5);
        }
      }
    }
    ctx.restore();

    // Subtle animated water shimmer lines
    ctx.strokeStyle = Palette.waterShimmer;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 10; i++) {
      const y = waterY + 18 + i * 22;
      const offset = Math.sin(this.time * 1.1 + i * 0.8) * 18;
      const width = 90 + (i % 4) * 45;
      const x = ((i * 173 + 120) % (LOGICAL_WIDTH - 220)) + offset;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + width, y);
      ctx.stroke();
    }

    // Soft volumetric moonlight beam
    ctx.save();
    const beamGrad = ctx.createLinearGradient(moonX, moonY, moonX - 140, waterY + 60);
    beamGrad.addColorStop(0, 'rgba(215, 244, 238, 0.08)');
    beamGrad.addColorStop(1, 'rgba(111, 231, 219, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(moonX - 30, moonY + 10);
    ctx.lineTo(moonX + 30, moonY + 10);
    ctx.lineTo(moonX + 120, waterY + 80);
    ctx.lineTo(moonX - 240, waterY + 80);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 5. Drifting bioluminescent spores
    for (const spore of this.spores) {
      const pulse = 0.65 + 0.35 * Math.sin(this.time * 2.2 + spore.phase);
      ctx.fillStyle = accentGlow;
      ctx.globalAlpha = spore.alpha * pulse;
      ctx.beginPath();
      ctx.arc(spore.x, spore.y, spore.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
