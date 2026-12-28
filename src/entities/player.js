import { LOGICAL_WIDTH, Palette } from '../core/constants.js';

/**
 * Fantasy explorer character operating the Halcyon Bolometer.
 * Supports smooth WASD / Arrow-key movement, acceleration, deceleration,
 * procedural sprite animations, and platform/boundary collision.
 */
export class Player {
  constructor(x = 160, y = 380) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;

    this.width = 28;
    this.height = 46;

    // Movement tuning
    this.accel = 1650;
    this.decel = 1400;
    this.maxSpeed = 270;
    this.gravity = 1150;
    this.jumpSpeed = 470;

    this.facing = 1; // 1 = right, -1 = left
    this.onGround = false;
    this.animTime = 0;
    this.state = 'idle'; // 'idle' | 'run' | 'jump' | 'dash'

    // Dash tuning
    this.dashSpeed = 680;
    this.dashDuration = 0.18;
    this.dashCooldown = 0.65;
    this.dashEnergyCost = 25;
    this.dashTimer = 0;
    this.dashCooldownTimer = 0;
    this.dashTrail = [];
  }

  reset(x = 160, y = 380) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = false;
    this.animTime = 0;
    this.state = 'idle';
    this.dashTimer = 0;
    this.dashCooldownTimer = 0;
    this.dashTrail = [];
  }

  update(dt, input, levelConfig, dualBattery = null) {
    this.animTime += dt;
    if (this.dashCooldownTimer > 0) {
      this.dashCooldownTimer = Math.max(0, this.dashCooldownTimer - dt);
    }

    // Fade existing dash trail
    for (let i = this.dashTrail.length - 1; i >= 0; i--) {
      this.dashTrail[i].alpha -= dt * 4.5;
      if (this.dashTrail[i].alpha <= 0) {
        this.dashTrail.splice(i, 1);
      }
    }

    // 1. Horizontal input (WASD + Arrow keys)
    let moveDir = 0;
    if (input.isKeyDown('KeyA') || input.isKeyDown('ArrowLeft')) moveDir -= 1;
    if (input.isKeyDown('KeyD') || input.isKeyDown('ArrowRight')) moveDir += 1;

    // 1b. High-speed Dash activation (Shift or Space)
    const dashPressed =
      input.wasKeyJustPressed('ShiftLeft') ||
      input.wasKeyJustPressed('ShiftRight') ||
      input.wasKeyJustPressed('Space');

    if (
      dashPressed &&
      this.dashTimer <= 0 &&
      this.dashCooldownTimer <= 0 &&
      (!dualBattery || dualBattery.consumeDash(this.dashEnergyCost))
    ) {
      const dir = moveDir !== 0 ? moveDir : this.facing;
      this.facing = dir;
      this.vx = dir * this.dashSpeed;
      this.vy = 0;
      this.dashTimer = this.dashDuration;
      this.dashCooldownTimer = this.dashCooldown;
    }

    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      this.dashTrail.push({ x: this.x, y: this.y, facing: this.facing, alpha: 0.55 });
    } else if (moveDir !== 0) {
      this.facing = moveDir;
      this.vx += moveDir * this.accel * dt;
      if (Math.abs(this.vx) > this.maxSpeed) {
        this.vx = Math.sign(this.vx) * this.maxSpeed;
      }
    } else {
      // Smooth deceleration
      const drop = this.decel * dt;
      if (Math.abs(this.vx) <= drop) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * drop;
      }
    }

    // 2. Jump input (W, ArrowUp)
    const jumpPressed =
      input.wasKeyJustPressed('KeyW') ||
      input.wasKeyJustPressed('ArrowUp');

    if (jumpPressed && this.onGround) {
      this.vy = -this.jumpSpeed;
      this.onGround = false;
    }

    // 3. Apply gravity (reduced during dash)
    if (this.dashTimer <= 0) {
      this.vy += this.gravity * dt;
    }

    // 4. Integrate & resolve collisions
    const prevBottom = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Horizontal playable boundary clamping
    const minX = 28;
    const maxX = LOGICAL_WIDTH - 28;
    if (this.x < minX) {
      this.x = minX;
      this.vx = 0;
    } else if (this.x > maxX) {
      this.x = maxX;
      this.vx = 0;
    }

    // Platform top-surface collision
    this.onGround = false;
    const halfW = this.width * 0.45;
    const platforms = levelConfig?.platforms || [];

    if (this.vy >= 0) {
      for (const plat of platforms) {
        const withinX = this.x + halfW > plat.x && this.x - halfW < plat.x + plat.width;
        const crossedTop = prevBottom <= plat.y + 6 && this.y >= plat.y;
        if (withinX && crossedTop) {
          this.y = plat.y;
          this.vy = 0;
          this.onGround = true;
          break;
        }
      }
    }

    // Cove floor / shallow tide boundary
    const floorY = (levelConfig?.waterY ?? 470) + 14;
    if (this.y >= floorY) {
      this.y = floorY;
      this.vy = 0;
      this.onGround = true;
    }

    // Ceiling clamp
    if (this.y - this.height < 24) {
      this.y = 24 + this.height;
      if (this.vy < 0) this.vy = 0;
    }

    // 5. Animation state
    if (this.dashTimer > 0) {
      this.state = 'dash';
    } else if (!this.onGround) {
      this.state = 'jump';
    } else if (Math.abs(this.vx) > 15) {
      this.state = 'run';
    } else {
      this.state = 'idle';
    }
  }

  render(ctx) {
    // Render dash afterimage trails
    for (const ghost of this.dashTrail) {
      ctx.save();
      ctx.translate(ghost.x, ghost.y);
      ctx.scale(ghost.facing, 1);
      ctx.globalAlpha = ghost.alpha * 0.55;
      ctx.fillStyle = Palette.tealRune;
      ctx.beginPath();
      ctx.moveTo(-9, -34);
      ctx.lineTo(9, -34);
      ctx.lineTo(12, -13);
      ctx.lineTo(-12, -13);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.facing, 1);

    const bob =
      this.state === 'run'
        ? Math.abs(Math.sin(this.animTime * 14)) * 3
        : this.state === 'idle'
          ? Math.sin(this.animTime * 3) * 1.5
          : 0;

    const stride = this.state === 'run' ? Math.sin(this.animTime * 14) * 7 : 0;

    // Subtle ground shadow
    if (this.onGround) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Legs
    ctx.strokeStyle = '#182838';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -14 - bob);
    ctx.lineTo(-4 - stride, -2);
    ctx.moveTo(4, -14 - bob);
    ctx.lineTo(4 + stride, -2);
    ctx.stroke();

    // Bolometer satchel / backpack
    ctx.fillStyle = '#3d2c22';
    ctx.fillRect(-13, -32 - bob, 8, 15);
    ctx.fillStyle = Palette.tealRune;
    ctx.beginPath();
    ctx.arc(-9, -24 - bob, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Explorer cloak / tunic
    ctx.fillStyle = '#244759';
    ctx.beginPath();
    ctx.moveTo(-9, -34 - bob);
    ctx.lineTo(9, -34 - bob);
    ctx.lineTo(12, -13 - bob);
    ctx.lineTo(-12, -13 - bob);
    ctx.closePath();
    ctx.fill();

    // Head & explorer hood
    ctx.fillStyle = '#e7d5c0';
    ctx.beginPath();
    ctx.arc(1, -40 - bob, 7.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1b3647';
    ctx.beginPath();
    ctx.arc(0, -41 - bob, 8.5, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();

    // Handheld Bolometer wand / sensor
    ctx.strokeStyle = '#c89b54';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(5, -25 - bob);
    ctx.lineTo(19, -29 - bob);
    ctx.stroke();

    // Glowing bolometer crystal tip
    const tipGlow = 0.75 + 0.25 * Math.sin(this.animTime * 6);
    ctx.fillStyle = Palette.tealRune;
    ctx.globalAlpha = tipGlow;
    ctx.beginPath();
    ctx.arc(20, -29 - bob, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
