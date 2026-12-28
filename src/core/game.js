import { GameState, LOGICAL_HEIGHT, LOGICAL_WIDTH, MAX_DT, Palette } from './constants.js';
import { InputManager } from './input.js';
import { Renderer } from './renderer.js';
import { StateMachine } from './stateMachine.js';
import { CoveAtmosphere } from '../systems/atmosphere.js';
import { CoveEnvironment } from '../systems/environment.js';
import { RadiantSensor } from '../systems/radiantSensor.js';
import { BolometerNodeSystem } from '../systems/bolometerNodes.js';
import { HeatSourceSystem } from '../systems/heatSources.js';
import { ThermalMapHud } from '../systems/thermalMapHud.js';
import { DualBatterySystem } from '../systems/dualBattery.js';
import { LevelManager } from '../levels/levelManager.js';
import { Player } from '../entities/player.js';

/**
 * Core Game controller: owns the main loop, subsystems, and state registrations.
 */
export class Game {
  constructor(canvas) {
    this.renderer = new Renderer(canvas);
    this.input = new InputManager(canvas);
    this.atmosphere = new CoveAtmosphere();
    this.environment = new CoveEnvironment();
    this.sensor = new RadiantSensor();
    this.bolometerNodes = new BolometerNodeSystem();
    this.heatSources = new HeatSourceSystem();
    this.thermalMapHud = new ThermalMapHud();
    this.dualBattery = new DualBatterySystem();
    this.levels = new LevelManager();
    this.player = new Player(160, 380);
    this.stateMachine = new StateMachine(GameState.BOOT);

    this._rafId = null;
    this._lastTimestamp = 0;

    this._registerStates();
  }

  _registerStates() {
    this.stateMachine.register(GameState.BOOT, {
      enter: () => {
        this.stateMachine.transition(GameState.TITLE, this);
      },
    });

    this.stateMachine.register(GameState.TITLE, {
      update: (dt) => {
        this.atmosphere.update(dt);
        this.environment.update(dt);

        if (this.input.wasKeyJustPressed('Digit1')) {
          this.levels.selectLevel(0);
        } else if (this.input.wasKeyJustPressed('Digit2')) {
          this.levels.selectLevel(1);
        }

        if (
          this.input.wasKeyJustPressed('Enter') ||
          this.input.wasKeyJustPressed('Space') ||
          this.input.pointer.justPressed
        ) {
          const level = this.levels.currentLevel;
          const firstPlat = level.platforms?.[0];
          this.player.reset(firstPlat ? firstPlat.x + 60 : 160, firstPlat ? firstPlat.y : 380);
          this.bolometerNodes.loadLevel(level);
          this.heatSources.loadLevel(level);
          this.dualBattery.reset();
          this.stateMachine.transition(GameState.PLAYING, this);
        }
      },
      render: (ctx) => {
        const level = this.levels.currentLevel;
        this.atmosphere.render(ctx, level);
        this.environment.render(ctx, level);
        this._renderTitleOverlay(ctx);
      },
    });

    this.stateMachine.register(GameState.PLAYING, {
      update: (dt) => {
        const level = this.levels.currentLevel;
        this.atmosphere.update(dt);
        this.environment.update(dt);
        this.player.update(dt, this.input, level, this.dualBattery);
        this.sensor.update(dt, this.input, this.player, level);
        this.bolometerNodes.update(dt, this.sensor);
        this.heatSources.update(dt, this.sensor);
        this.dualBattery.update(dt, this.sensor);

        if (this.bolometerNodes.allActivated) {
          this.stateMachine.transition(GameState.LEVEL_COMPLETE, this);
          return;
        }

        if (
          this.input.wasKeyJustPressed('Escape') ||
          this.input.wasKeyJustPressed('KeyP')
        ) {
          this.stateMachine.transition(GameState.PAUSED, this);
        }
      },
      render: (ctx) => {
        const level = this.levels.currentLevel;
        this.atmosphere.render(ctx, level);
        this.environment.render(ctx, level);
        this.heatSources.render(ctx);
        this.bolometerNodes.render(ctx);
        this.player.render(ctx);
        this.sensor.render(ctx);
        this._renderPlayingHud(ctx, level);
        this.thermalMapHud.render(ctx, this.heatSources, this.bolometerNodes);
        this.dualBattery.render(ctx);
        this._renderPointerReticle(ctx);
      },
    });

    this.stateMachine.register(GameState.PAUSED, {
      update: () => {
        if (
          this.input.wasKeyJustPressed('Escape') ||
          this.input.wasKeyJustPressed('KeyP')
        ) {
          this.stateMachine.transition(GameState.PLAYING, this);
        } else if (this.input.wasKeyJustPressed('KeyR')) {
          this.stateMachine.transition(GameState.TITLE, this);
        }
      },
      render: (ctx) => {
        const level = this.levels.currentLevel;
        this.atmosphere.render(ctx, level);
        this.environment.render(ctx, level);
        this._renderDimOverlay(ctx, 'PAUSED', 'Press ESC or P to resume  |  R for Title');
      },
    });

    this.stateMachine.register(GameState.LEVEL_COMPLETE, {
      update: () => {
        if (this.input.wasKeyJustPressed('Enter') || this.input.wasKeyJustPressed('Space')) {
          if (this.levels.hasNextLevel()) {
            const next = this.levels.nextLevel();
            const firstPlat = next.platforms?.[0];
            this.player.reset(firstPlat ? firstPlat.x + 60 : 160, firstPlat ? firstPlat.y : 380);
            this.bolometerNodes.loadLevel(next);
            this.heatSources.loadLevel(next);
            this.dualBattery.reset();
            this.stateMachine.transition(GameState.PLAYING, this);
          } else {
            this.stateMachine.transition(GameState.TITLE, this);
          }
        }
      },
      render: (ctx) => {
        const level = this.levels.currentLevel;
        this.atmosphere.render(ctx, level);
        this.environment.render(ctx, level);
        const prompt = this.levels.hasNextLevel()
          ? 'Press ENTER for Next Level'
          : 'All Levels Complete — Press ENTER for Title';
        this._renderDimOverlay(ctx, 'LEVEL COMPLETE', prompt);
      },
    });

    this.stateMachine.register(GameState.GAME_OVER, {
      update: () => {
        if (this.input.wasKeyJustPressed('Enter') || this.input.wasKeyJustPressed('KeyR')) {
          this.stateMachine.transition(GameState.TITLE, this);
        }
      },
      render: (ctx) => {
        const level = this.levels.currentLevel;
        this.atmosphere.render(ctx, level);
        this.environment.render(ctx, level);
        this._renderDimOverlay(ctx, 'SIGNAL LOST', 'Press ENTER or R to return to Title');
      },
    });
  }

  _renderTitleOverlay(ctx) {
    ctx.fillStyle = 'rgba(7, 13, 20, 0.42)';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = Palette.tealRune;
    ctx.font = '600 14px Inter, sans-serif';
    ctx.fillText('PHASE 01  •  SHELTERED COVE', LOGICAL_WIDTH / 2, 225);

    ctx.fillStyle = Palette.textPrimary;
    ctx.font = '700 54px Cinzel, serif';
    ctx.fillText('HALCYON BOLOMETER', LOGICAL_WIDTH / 2, 285);

    const level = this.levels.currentLevel;
    ctx.fillStyle = Palette.amberLantern;
    ctx.font = '500 18px Inter, sans-serif';
    ctx.fillText(
      `Level ${level.index} of ${this.levels.totalLevels}: ${level.name} — ${level.subtitle}`,
      LOGICAL_WIDTH / 2,
      340
    );

    ctx.fillStyle = Palette.textMuted;
    ctx.font = '400 15px Inter, sans-serif';
    ctx.fillText(level.description, LOGICAL_WIDTH / 2, 372);

    ctx.fillStyle = Palette.textPrimary;
    ctx.font = '600 16px Inter, sans-serif';
    ctx.fillText('Click or Press ENTER / SPACE to Enter Cove', LOGICAL_WIDTH / 2, 445);

    ctx.fillStyle = Palette.textMuted;
    ctx.font = '400 13px Inter, sans-serif';
    ctx.fillText('Press 1 or 2 to switch levels', LOGICAL_WIDTH / 2, 476);
  }

  _renderPlayingHud(ctx, level) {
    ctx.fillStyle = 'rgba(8, 17, 29, 0.55)';
    ctx.fillRect(24, 20, 340, 56);
    ctx.strokeStyle = 'rgba(111, 231, 219, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(24, 20, 340, 56);

    ctx.textAlign = 'left';
    ctx.fillStyle = Palette.textPrimary;
    ctx.font = '600 15px Cinzel, serif';
    ctx.fillText(`Level ${level.index}: ${level.name}`, 40, 44);

    ctx.fillStyle = Palette.textMuted;
    ctx.font = '400 12px Inter, sans-serif';
    ctx.fillText(`${level.subtitle}  •  ESC to Pause`, 40, 64);
  }

  _renderPointerReticle(ctx) {
    const { x, y } = this.input.pointer;
    ctx.save();
    ctx.strokeStyle = Palette.tealRune;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fillStyle = Palette.amberLantern;
    ctx.fill();
    ctx.restore();
  }

  _renderDimOverlay(ctx, heading, subtitle) {
    ctx.fillStyle = 'rgba(7, 13, 20, 0.65)';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = Palette.textPrimary;
    ctx.font = '700 40px Cinzel, serif';
    ctx.fillText(heading, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 12);

    ctx.fillStyle = Palette.textMuted;
    ctx.font = '400 16px Inter, sans-serif';
    ctx.fillText(subtitle, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 28);
  }

  start() {
    this.stateMachine.start(this);
    this._lastTimestamp = performance.now();
    this._rafId = requestAnimationFrame((ts) => this._loop(ts));
  }

  _loop(timestamp) {
    const rawDt = (timestamp - this._lastTimestamp) / 1000;
    this._lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0), MAX_DT);

    this.stateMachine.update(dt, this);

    this.renderer.beginFrame();
    this.stateMachine.render(this.renderer.ctx, this);

    this.input.endFrame();
    this._rafId = requestAnimationFrame((ts) => this._loop(ts));
  }

  destroy() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
    }
    this.input.destroy();
    this.renderer.destroy();
  }
}
