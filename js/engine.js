/**
 * Core 8-step task-analysis state machine for the Taipei Bus 606 simulator.
 * Zero external dependencies.
 */

import { DEFAULT_SETTINGS, getActiveTrip } from './routes.js';

export const STEPS = [
  {
    id: 1,
    key: 'identify_bus',
    shortTitle: '看號碼',
    title: '看公車號碼',
    instruction: '看到 606 號公車，就點「是這台！」',
    photoSlot: 'bus_606'
  },
  {
    id: 2,
    key: 'wave_hand',
    shortTitle: '招手攔車',
    title: '招手攔車',
    instruction: '606 公車來了！點一下「舉手招手」',
    photoSlot: 'bus_stop'
  },
  {
    id: 3,
    key: 'board_bus',
    shortTitle: '排隊上車',
    title: '排隊上車',
    instruction: '車門開了！點一下前門上車',
    photoSlot: 'bus_606'
  },
  {
    id: 4,
    key: 'tap_in',
    shortTitle: '上車刷卡',
    title: '上車刷悠遊卡',
    instruction: '把悠遊卡放到感應區刷卡',
    photoSlot: 'card_reader'
  },
  {
    id: 5,
    key: 'seat_or_grip',
    shortTitle: '坐好抓穩',
    title: '找位子或抓緊扶手',
    instruction: '點一下空座位或扶手，坐好抓穩',
    photoSlot: 'bus_interior'
  },
  {
    id: 6,
    key: 'watch_marquee',
    shortTitle: '看跑馬燈',
    title: '看跑馬燈、聽廣播',
    instruction: '看跑馬燈，聽聽下一站是哪裡',
    photoSlot: 'bus_interior'
  },
  {
    id: 7,
    key: 'press_bell',
    shortTitle: '按下車鈴',
    title: '按下車鈴',
    instruction: '快到站時，按下紅色的下車鈴',
    photoSlot: 'stop_bell'
  },
  {
    id: 8,
    key: 'alight_tap_out',
    shortTitle: '下車刷卡',
    title: '等車停穩再下車刷卡',
    instruction: '等車子停好再站起來，然後刷卡下車',
    photoSlot: 'card_reader'
  }
];

export class SimulationEngine {
  /**
   * @param {Partial<typeof DEFAULT_SETTINGS>} [settings]
   * @param {(state: ReturnType<SimulationEngine['getState']>) => void} [onStateChange]
   */
  constructor(settings = {}, onStateChange = null) {
    this._onStateChange = typeof onStateChange === 'function' ? onStateChange : null;
    this._settings = { ...DEFAULT_SETTINGS, ...(settings || {}) };
    this._trip = getActiveTrip(this._settings);
    this._currentStep = 1;
    this._stepCompleted = false;
    this._completed = false;
  }

  /**
   * Returns a shallow-cloned snapshot of the current simulation state.
   */
  getState() {
    return {
      currentStep: this._currentStep,
      completed: this._completed,
      settings: { ...this._settings },
      trip: {
        ...this._trip,
        stops: [...this._trip.stops]
      },
      stepCompleted: this._stepCompleted
    };
  }

  /**
   * Merge updated settings, recompute active trip, and notify listeners.
   * @param {Partial<typeof DEFAULT_SETTINGS>} newSettings
   */
  updateSettings(newSettings = {}) {
    this._settings = {
      ...DEFAULT_SETTINGS,
      ...this._settings,
      ...(newSettings || {})
    };
    this._trip = getActiveTrip(this._settings);
    this._emit();
    return this.getState();
  }

  /**
   * Start (or restart) the simulation from step 1.
   */
  start() {
    this._currentStep = 1;
    this._stepCompleted = false;
    this._completed = false;
    this._emit();
    return this.getState();
  }

  /**
   * Reset simulation state back to step 1.
   */
  reset() {
    return this.start();
  }

  /**
   * Jump directly to a specific step (1..8).
   * @param {number} stepNum
   */
  goToStep(stepNum) {
    const target = Number(stepNum);
    if (!Number.isInteger(target) || target < 1 || target > STEPS.length) {
      return this.getState();
    }
    this._currentStep = target;
    this._stepCompleted = false;
    this._completed = false;
    this._emit();
    return this.getState();
  }

  /**
   * Mark the current step as completed. If on the final step, marks the whole ride completed.
   */
  completeCurrentStep() {
    this._stepCompleted = true;
    if (this._currentStep >= STEPS.length) {
      this._completed = true;
    }
    this._emit();
    return this.getState();
  }

  /**
   * Advance to the next step, or mark the entire simulation completed if already at the last step.
   */
  nextStep() {
    if (this._currentStep < STEPS.length) {
      this._currentStep += 1;
      this._stepCompleted = false;
      this._completed = false;
    } else {
      this._stepCompleted = true;
      this._completed = true;
    }
    this._emit();
    return this.getState();
  }

  /**
   * Returns metadata for the current step from STEPS.
   */
  getCurrentStepMeta() {
    return STEPS.find((step) => step.id === this._currentStep) || STEPS[0];
  }

  _emit() {
    if (this._onStateChange) {
      this._onStateChange(this.getState());
    }
  }
}
