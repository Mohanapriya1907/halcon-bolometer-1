/**
 * Centralized finite state machine for high-level game flow.
 */
export class StateMachine {
  constructor(initialState) {
    this.states = new Map();
    this.currentStateName = null;
    this.currentState = null;
    this.initialState = initialState;
  }

  register(name, handlers) {
    this.states.set(name, handlers);
  }

  start(context) {
    if (this.initialState) {
      this.transition(this.initialState, context);
    }
  }

  transition(nextStateName, context = {}, payload = null) {
    const nextState = this.states.get(nextStateName);
    if (!nextState) {
      throw new Error(`Unknown game state: ${nextStateName}`);
    }

    if (this.currentState && typeof this.currentState.exit === 'function') {
      this.currentState.exit(context);
    }

    this.currentStateName = nextStateName;
    this.currentState = nextState;

    if (typeof this.currentState.enter === 'function') {
      this.currentState.enter(context, payload);
    }
  }

  update(dt, context) {
    if (this.currentState && typeof this.currentState.update === 'function') {
      this.currentState.update(dt, context);
    }
  }

  render(ctx, context) {
    if (this.currentState && typeof this.currentState.render === 'function') {
      this.currentState.render(ctx, context);
    }
  }
}
