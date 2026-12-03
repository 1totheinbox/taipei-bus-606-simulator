/**
 * app.js
 * Main entry point for "搭 606 號公車上下車工作分析" (市立臺北特教學校).
 */

import { audioManager } from './audio.js';
import { STEPS, SimulationEngine } from './engine.js';
import { loadSettings, getAllPhotos } from './storage.js';
import { TeacherPanel } from './teacher-panel.js';
import { renderStepScene } from './ui-steps.js';

const dom = {
  tripDirection: document.getElementById('trip-direction'),
  tripEndpoints: document.getElementById('trip-endpoints'),
  stepProgress: document.getElementById('step-progress'),
  stepBadge: document.getElementById('step-badge'),
  stepInstruction: document.getElementById('step-instruction'),
  hintBanner: document.getElementById('hint-banner'),
  hintText: document.getElementById('hint-text'),
  sceneContainer: document.getElementById('scene-container'),
  successBar: document.getElementById('success-bar'),
  successTitle: document.getElementById('success-title'),
  successSubtitle: document.getElementById('success-subtitle'),
  btnNextStep: document.getElementById('btn-next-step'),
  btnReplay: document.getElementById('btn-replay'),
  btnTeacher: document.getElementById('btn-teacher'),
  celebrationScreen: document.getElementById('celebration-screen'),
  celebrationRoute: document.getElementById('celebration-route'),
  confettiLayer: document.getElementById('confetti-layer'),
  btnRestart: document.getElementById('btn-restart'),
};

let engine = null;
let teacherPanel = null;
let customPhotos = {};
let currentCleanup = null;
let lastRenderedStep = null;
let hintTimer = null;
let celebrationShown = false;

function clearCurrentScene() {
  if (typeof currentCleanup === 'function') {
    currentCleanup();
    currentCleanup = null;
  }
}

function hideHint() {
  if (hintTimer) {
    clearTimeout(hintTimer);
    hintTimer = null;
  }
  dom.hintBanner.classList.add('is-hidden');
  dom.hintText.textContent = '';
}

function showHint(message) {
  if (hintTimer) {
    clearTimeout(hintTimer);
    hintTimer = null;
  }
  dom.hintText.textContent = message;
  dom.hintBanner.classList.remove('is-hidden');
  hintTimer = setTimeout(() => {
    dom.hintBanner.classList.add('is-hidden');
  }, 4200);
}

function hideSuccessBar() {
  dom.successBar.classList.add('is-hidden');
}

function showSuccessBar(title, subtitle) {
  dom.successTitle.textContent = title || '做得好！';
  dom.successSubtitle.textContent = subtitle || '點「下一關」繼續練習';
  dom.successBar.classList.remove('is-hidden');
}

function renderProgressBar(state) {
  dom.stepProgress.innerHTML = STEPS.map((step) => {
    const isDone =
      state.completed ||
      step.id < state.currentStep ||
      (step.id === state.currentStep && state.stepCompleted);
    const isActive = !state.completed && step.id === state.currentStep;
    const classes = [
      'progress-item',
      isDone ? 'is-done' : '',
      isActive ? 'is-active' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return `
      <div class="${classes}" aria-current="${isActive ? 'step' : 'false'}">
        <span class="progress-num">${isDone ? '✓' : step.id}</span>
        <span class="progress-label">${step.shortTitle}</span>
      </div>
    `;
  }).join('');
}

function renderTripHeader(trip) {
  dom.tripDirection.textContent = trip.direction;
  dom.tripEndpoints.textContent = `${trip.origin} ➔ ${trip.destination}`;
}

function spawnConfetti() {
  const colors = ['#22C55E', '#3B82F6', '#F59E0B', '#EC4899', '#EA580C', '#A855F7'];
  const pieces = [];
  for (let i = 0; i < 36; i += 1) {
    const left = Math.round((i / 36) * 100);
    const delay = ((i * 0.13) % 2.4).toFixed(2);
    const duration = (2.6 + (i % 5) * 0.45).toFixed(2);
    const color = colors[i % colors.length];
    pieces.push(
      `<div class="confetti-piece" style="left:${left}%;background:${color};animation-delay:${delay}s;animation-duration:${duration}s;"></div>`
    );
  }
  dom.confettiLayer.innerHTML = pieces.join('');
}

function showCelebration(trip) {
  if (celebrationShown) return;
  celebrationShown = true;
  clearCurrentScene();
  hideHint();
  hideSuccessBar();

  dom.celebrationRoute.textContent = `${trip.origin} ➔ ${trip.destination}（${trip.direction}）`;
  spawnConfetti();
  dom.celebrationScreen.classList.remove('is-hidden');

  audioManager.playCelebration();
  audioManager.speak('太棒了！你成功搭完 606 公車了！');
}

function hideCelebration() {
  celebrationShown = false;
  dom.celebrationScreen.classList.add('is-hidden');
  dom.confettiLayer.innerHTML = '';
}

function mountCurrentStep(state, { speakInstruction = true } = {}) {
  clearCurrentScene();
  hideHint();
  hideSuccessBar();

  const meta = engine.getCurrentStepMeta();
  lastRenderedStep = state.currentStep;

  dom.stepBadge.textContent = `第 ${meta.id} 關`;
  dom.stepInstruction.textContent = meta.instruction;

  if (speakInstruction) {
    audioManager.speak(meta.instruction);
  }

  currentCleanup = renderStepScene(state.currentStep, dom.sceneContainer, {
    settings: state.settings,
    trip: state.trip,
    customPhotos,
    showHint,
    hideHint,
    onStepComplete: ({ title, subtitle } = {}) => {
      hideHint();
      engine.completeCurrentStep();
      if (state.currentStep < STEPS.length) {
        showSuccessBar(title, subtitle);
      }
    },
    onAllComplete: () => {
      hideHint();
      engine.completeCurrentStep();
    },
  });
}

function handleStateChange(state) {
  renderTripHeader(state.trip);
  renderProgressBar(state);

  if (state.completed) {
    showCelebration(state.trip);
    return;
  }

  if (celebrationShown) {
    hideCelebration();
  }

  // Only re-mount the interactive scene when entering a new step
  if (state.currentStep !== lastRenderedStep) {
    mountCurrentStep(state, { speakInstruction: true });
  }
}

async function init() {
  const [settings, photos] = await Promise.all([loadSettings(), getAllPhotos()]);
  customPhotos = photos || {};
  audioManager.setTtsEnabled(Boolean(settings.ttsEnabled));

  engine = new SimulationEngine(settings, handleStateChange);

  teacherPanel = new TeacherPanel({
    onSettingsChanged: (newSettings) => {
      audioManager.setTtsEnabled(Boolean(newSettings.ttsEnabled));
      const updatedState = engine.updateSettings(newSettings);
      if (!updatedState.completed) {
        mountCurrentStep(updatedState, { speakInstruction: false });
      }
    },
    onPhotosChanged: (allPhotos) => {
      customPhotos = allPhotos || {};
      const state = engine.getState();
      if (!state.completed) {
        mountCurrentStep(state, { speakInstruction: false });
      }
    },
  });

  // Persistent Header Controls
  dom.btnReplay.addEventListener('click', () => {
    const meta = engine.getCurrentStepMeta();
    if (audioManager.lastSpokenText) {
      audioManager.replay();
    } else if (meta && meta.instruction) {
      audioManager.speak(meta.instruction);
    }
  });

  dom.btnTeacher.addEventListener('click', () => {
    audioManager.stopSpeech();
    teacherPanel.open();
  });

  dom.btnNextStep.addEventListener('click', () => {
    audioManager.stopSpeech();
    engine.nextStep();
  });

  dom.btnRestart.addEventListener('click', () => {
    audioManager.stopSpeech();
    hideCelebration();
    lastRenderedStep = null;
    engine.reset();
  });

  // Start at Step 1
  engine.start();
}

init().catch((err) => {
  console.error('Failed to initialize Taipei Bus 606 Simulator:', err);
});
