import { LEVELS } from './levelData.js';

/**
 * Manages level selection, active level state, and progression across
 * the two playable levels.
 */
export class LevelManager {
  constructor() {
    this.levels = LEVELS;
    this.currentIndex = 0;
  }

  get currentLevel() {
    return this.levels[this.currentIndex];
  }

  get totalLevels() {
    return this.levels.length;
  }

  selectLevel(index) {
    if (index < 0 || index >= this.levels.length) {
      throw new Error(`Invalid level index: ${index}`);
    }
    this.currentIndex = index;
    return this.currentLevel;
  }

  hasNextLevel() {
    return this.currentIndex + 1 < this.levels.length;
  }

  nextLevel() {
    if (!this.hasNextLevel()) return null;
    this.currentIndex += 1;
    return this.currentLevel;
  }
}
