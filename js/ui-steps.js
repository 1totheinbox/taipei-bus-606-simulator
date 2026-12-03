/**
 * ui-steps.js
 * Renders and manages all 8 interactive steps for the Taipei Bus 606 simulator.
 * Every step returns a cleanup() function to prevent timer/listener leaks.
 */

import { audioManager } from './audio.js';
import {
  renderPhotoFrame,
  svgBusStop,
  svgBus606,
  svgCardReader,
  svgEasyCard,
  svgBusInterior,
  svgStopBell,
} from './svg-scenes.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Shared EasyCard Tap / Pointer-Drag interaction for Step 4 (上車刷卡) and Step 8B (下車刷卡).
 */
function mountCardInteraction({
  container,
  mode = 'both',
  customPhotos = {},
  successLabel = '上車刷卡成功',
  onSuccess,
  showHint,
}) {
  const cleanups = [];
  let done = false;

  const modeHintText =
    mode === 'tap'
      ? '點一下「悠遊卡」或「感應區」就可以刷卡'
      : mode === 'drag'
        ? '壓住悠遊卡，拖到右邊的感應區刷卡'
        : '可以把悠遊卡拖到感應區，也可以直接點一下感應區';

  container.innerHTML = `
    <div class="step-layout">
      <div class="card-mode-hint">${escapeHtml(modeHintText)}</div>
      <div class="card-arena">
        <div class="card-zone-box">
          <div id="easycard-item" class="easycard-draggable" role="button" tabindex="0" aria-label="悠遊卡 愛心卡">
            ${svgEasyCard()}
          </div>
        </div>

        <div id="drag-guide" class="drag-arrow-guide">
          <div class="drag-arrow-icon" aria-hidden="true">➔</div>
          <div>${mode === 'tap' ? '點一下刷卡' : '放到感應區'}</div>
        </div>

        <div class="card-zone-box">
          <div id="reader-dropzone" class="reader-dropzone target-pulse" role="button" tabindex="0" aria-label="悠遊卡感應區">
            <div id="reader-photo-wrap" class="reader-photo-wrap">
              ${renderPhotoFrame('card_reader', customPhotos, svgCardReader({ state: 'idle' }), '悠遊卡刷卡機')}
            </div>
            <div id="reader-status" class="reader-status-pill">請刷卡</div>
          </div>
        </div>
      </div>
    </div>
  `;

  const cardEl = container.querySelector('#easycard-item');
  const dropzoneEl = container.querySelector('#reader-dropzone');
  const readerWrap = container.querySelector('#reader-photo-wrap');
  const statusEl = container.querySelector('#reader-status');
  const dragGuide = container.querySelector('#drag-guide');

  function triggerSuccess() {
    if (done) return;
    done = true;

    audioManager.playCardBeep();
    dropzoneEl.classList.remove('target-pulse', 'is-hovered');
    dropzoneEl.classList.add('is-success');
    cardEl.classList.remove('is-dragging');
    cardEl.classList.add('is-snapped');
    cardEl.style.transform = '';

    readerWrap.innerHTML = renderPhotoFrame(
      'card_reader',
      customPhotos,
      svgCardReader({ state: 'success' }),
      successLabel
    );
    statusEl.textContent = `✓ ${successLabel}`;
    statusEl.classList.add('is-success');

    onSuccess();
  }

  function isOverDropzone(clientX, clientY) {
    const rect = dropzoneEl.getBoundingClientRect();
    const pad = 28;
    return (
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad
    );
  }

  function rectsOverlap(a, b) {
    return !(
      a.right < b.left - 16 ||
      a.left > b.right + 16 ||
      a.bottom < b.top - 16 ||
      a.top > b.bottom + 16
    );
  }

  // Direct tap on dropzone
  const onDropzoneClick = () => {
    if (done) return;
    if (mode === 'drag') {
      audioManager.playGentleHint();
      showHint('壓住悠遊卡，慢慢拖到感應區喔！');
      audioManager.speak('壓住悠遊卡，慢慢拖到感應區喔');
      dragGuide.classList.add('target-pulse');
      return;
    }
    triggerSuccess();
  };
  dropzoneEl.addEventListener('click', onDropzoneClick);
  cleanups.push(() => dropzoneEl.removeEventListener('click', onDropzoneClick));

  // Pointer Events for smooth tablet drag + tap
  let dragging = false;
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let movedDist = 0;

  const onPointerDown = (e) => {
    if (done) return;
    if (mode === 'tap') {
      triggerSuccess();
      return;
    }
    dragging = true;
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    movedDist = 0;
    cardEl.classList.add('is-dragging');
    try {
      cardEl.setPointerCapture(pointerId);
    } catch (_) {
      // Ignore if synthetic event has no active pointer
    }
  };

  const onPointerMove = (e) => {
    if (!dragging || done) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    movedDist = Math.max(movedDist, Math.hypot(dx, dy));
    cardEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.04)`;

    const hovered =
      isOverDropzone(e.clientX, e.clientY) ||
      rectsOverlap(cardEl.getBoundingClientRect(), dropzoneEl.getBoundingClientRect());
    dropzoneEl.classList.toggle('is-hovered', hovered);
  };

  const onPointerUp = (e) => {
    if (!dragging || done) return;
    dragging = false;
    cardEl.classList.remove('is-dragging');
    dropzoneEl.classList.remove('is-hovered');

    try {
      if (pointerId !== null) cardEl.releasePointerCapture(pointerId);
    } catch (_) {
      // Ignore
    }

    const droppedOnReader =
      isOverDropzone(e.clientX, e.clientY) ||
      rectsOverlap(cardEl.getBoundingClientRect(), dropzoneEl.getBoundingClientRect());

    if (droppedOnReader) {
      triggerSuccess();
      return;
    }

    // Was it a tap on the card itself?
    if (movedDist < 16) {
      cardEl.style.transform = '';
      if (mode === 'both' || mode === 'tap') {
        triggerSuccess();
      } else {
        audioManager.playGentleHint();
        showHint('壓住悠遊卡，慢慢拖到感應區喔！');
        audioManager.speak('壓住悠遊卡，慢慢拖到感應區喔');
      }
      return;
    }

    // Released elsewhere -> gently snap back
    cardEl.style.transform = '';
    audioManager.playGentleHint();
    showHint('再試一次，把悠遊卡放到感應區上面喔！');
  };

  cardEl.addEventListener('pointerdown', onPointerDown);
  cardEl.addEventListener('pointermove', onPointerMove);
  cardEl.addEventListener('pointerup', onPointerUp);
  cardEl.addEventListener('pointercancel', onPointerUp);

  cleanups.push(() => {
    cardEl.removeEventListener('pointerdown', onPointerDown);
    cardEl.removeEventListener('pointermove', onPointerMove);
    cardEl.removeEventListener('pointerup', onPointerUp);
    cardEl.removeEventListener('pointercancel', onPointerUp);
  });

  // Keyboard accessibility
  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerSuccess();
    }
  };
  dropzoneEl.addEventListener('keydown', onKeyDown);
  cardEl.addEventListener('keydown', onKeyDown);
  cleanups.push(() => {
    dropzoneEl.removeEventListener('keydown', onKeyDown);
    cardEl.removeEventListener('keydown', onKeyDown);
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}

/**
 * Step 1: 看公車號碼
 */
function renderStep1(container, ctx) {
  const { trip, customPhotos, showHint, onStepComplete } = ctx;
  const busQueue = ['279', '685', '606'];
  let queueIndex = 0;
  let currentBus = busQueue[0];
  let done = false;
  const timers = [];

  container.innerHTML = `
    <div class="step-layout">
      <div class="road-header-row">
        <div class="target-reminder-pill">
          <span>我們要搭：</span>
          <span class="highlight-num">606</span>
          <span>號公車</span>
        </div>
        <div id="step1-bus-status" class="current-bus-pill">
          目前進站：<strong id="step1-current-num">279</strong> 號
        </div>
      </div>

      <div class="road-stage">
        <div class="road-lane-dashes"></div>
        <div class="road-stop-pole">
          ${svgBusStop(trip.origin)}
        </div>
        <div id="step1-bus-mover" class="bus-mover">
          ${svgBus606({ busNumber: currentBus })}
        </div>
      </div>

      <div class="step-controls-row">
        <button type="button" id="btn-is-this-bus" class="action-btn-primary">
          <span>🚌</span>
          <span>是這台！</span>
        </button>
      </div>
    </div>
  `;

  const moverEl = container.querySelector('#step1-bus-mover');
  const numEl = container.querySelector('#step1-current-num');
  const btnEl = container.querySelector('#btn-is-this-bus');

  function schedule(fn, ms) {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function showBus(busNum) {
    if (done) return;
    currentBus = busNum;
    numEl.textContent = busNum;
    moverEl.classList.remove('is-at-stop', 'is-leaving');
    if (busNum === '606') {
      moverEl.innerHTML = `
        <div class="bus-photo-mover-frame">
          ${renderPhotoFrame('bus_606', customPhotos, svgBus606({ busNumber: '606', subtitle: '大都會客運' }), '606 號公車')}
        </div>
      `;
    } else {
      moverEl.innerHTML = svgBus606({
        busNumber: busNum,
        subtitle: '臺北市公車',
      });
    }

    // Trigger slide-in to stop
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!done) moverEl.classList.add('is-at-stop');
      });
    });

    if (busNum === '606') {
      btnEl.classList.add('target-pulse');
    } else {
      btnEl.classList.remove('target-pulse');
    }

    // Hold clearly at stop, then depart and bring next bus
    const holdTime = busNum === '606' ? 5200 : 3400;
    schedule(() => {
      if (done) return;
      moverEl.classList.remove('is-at-stop');
      moverEl.classList.add('is-leaving');
      schedule(() => {
        if (done) return;
        queueIndex = (queueIndex + 1) % busQueue.length;
        showBus(busQueue[queueIndex]);
      }, 950);
    }, holdTime);
  }

  const onBtnClick = () => {
    if (done) return;
    if (currentBus === '606') {
      done = true;
      timers.forEach((id) => clearTimeout(id));
      btnEl.disabled = true;
      btnEl.classList.remove('target-pulse');
      moverEl.classList.remove('is-leaving');
      moverEl.classList.add('is-at-stop');
      audioManager.playSuccess();
      audioManager.speak('答對了！這就是 606 號公車');
      onStepComplete({
        title: '答對了！這就是 606 號公車！',
        subtitle: '你看得很仔細，點「下一關」準備招手攔車',
      });
    } else {
      audioManager.playGentleHint();
      showHint(`這台是 ${currentBus} 號，不是 606，再等一下喔！`);
      audioManager.speak('這台不是 606，再等一下');
    }
  };

  btnEl.addEventListener('click', onBtnClick);
  showBus(busQueue[0]);

  return () => {
    done = true;
    timers.forEach((id) => clearTimeout(id));
    btnEl.removeEventListener('click', onBtnClick);
  };
}

/**
 * Step 2: 招手攔車
 */
function renderStep2(container, ctx) {
  const { trip, customPhotos, onStepComplete } = ctx;
  let done = false;
  const timers = [];

  container.innerHTML = `
    <div class="step-layout">
      <div class="wave-stage-grid">
        <div class="wave-stop-card">
          ${renderPhotoFrame('bus_stop', customPhotos, svgBusStop(trip.origin), `${trip.origin} 公車站`)}
          <div id="wave-hand-badge" class="wave-badge-overlay is-hidden" aria-hidden="true">✋ 招手中！</div>
        </div>

        <div class="road-stage wave-road-stage">
          <div class="road-lane-dashes"></div>
          <div id="step2-bus-mover" class="bus-mover is-approaching">
            <div class="bus-photo-mover-frame">
              ${renderPhotoFrame('bus_606', customPhotos, svgBus606({ busNumber: '606', doorOpen: false }), '606 公車來了')}
            </div>
          </div>
        </div>
      </div>

      <div class="step-controls-row">
        <button type="button" id="btn-wave-hand" class="action-btn-primary action-btn-orange target-pulse">
          <span>✋</span>
          <span>舉手招手</span>
        </button>
      </div>
    </div>
  `;

  const btnEl = container.querySelector('#btn-wave-hand');
  const waveBadge = container.querySelector('#wave-hand-badge');
  const moverEl = container.querySelector('#step2-bus-mover');

  const onWave = () => {
    if (done) return;
    done = true;
    btnEl.disabled = true;
    btnEl.classList.remove('target-pulse');
    waveBadge.classList.remove('is-hidden');

    // Bus slows down and pulls up to stop
    moverEl.classList.remove('is-approaching');
    moverEl.classList.add('is-at-stop');

    const id = setTimeout(() => {
      moverEl.innerHTML = `
        <div class="bus-photo-mover-frame">
          ${renderPhotoFrame('bus_606', customPhotos, svgBus606({ busNumber: '606', doorOpen: true, highlightDoor: true }), '606 公車已停妥開門')}
        </div>
      `;
      audioManager.playSuccess();
      audioManager.speak('太棒了！公車停下來開門了');
      onStepComplete({
        title: '太棒了！606 公車停下來了！',
        subtitle: '前門已經打開，準備排隊上車',
      });
    }, 750);
    timers.push(id);
  };

  btnEl.addEventListener('click', onWave);

  return () => {
    done = true;
    timers.forEach((id) => clearTimeout(id));
    btnEl.removeEventListener('click', onWave);
  };
}

/**
 * Step 3: 排隊上車
 */
function renderStep3(container, ctx) {
  const { customPhotos, showHint, onStepComplete } = ctx;
  let done = false;

  container.innerHTML = `
    <div class="step-layout">
      <div class="boarding-scene-wrap">
        <div id="boarding-bus-card" class="boarding-bus-card">
          ${renderPhotoFrame('bus_606', customPhotos, svgBus606({ busNumber: '606', doorOpen: true, highlightDoor: true }), '606 公車前門已開')}
          <button type="button" id="door-hotspot" class="boarding-door-hotspot target-pulse" aria-label="點一下前門上車">
            <span class="boarding-arrow-badge">點這裡上車 ↓</span>
          </button>
        </div>

        <div class="step-controls-row">
          <button type="button" id="btn-board-front" class="action-btn-primary">
            <span>🚶</span>
            <span>從前門排隊上車</span>
          </button>
        </div>
      </div>
    </div>
  `;

  const busCard = container.querySelector('#boarding-bus-card');
  const hotspot = container.querySelector('#door-hotspot');
  const btnBoard = container.querySelector('#btn-board-front');

  const succeed = (e) => {
    if (e) e.stopPropagation();
    if (done) return;
    done = true;
    hotspot.disabled = true;
    btnBoard.disabled = true;
    hotspot.classList.remove('target-pulse');
    audioManager.playSuccess();
    audioManager.speak('很棒喔！安全排隊上車了');
    onStepComplete({
      title: '排隊上車成功！',
      subtitle: '接下來準備刷悠遊卡喔',
    });
  };

  const onBodyClick = (e) => {
    if (done) return;
    if (e.target.closest('#door-hotspot')) return;
    audioManager.playGentleHint();
    showHint('從前面亮起來的前門上車喔！');
    audioManager.speak('從前面亮起來的前門上車喔');
    hotspot.classList.add('target-pulse');
  };

  hotspot.addEventListener('click', succeed);
  btnBoard.addEventListener('click', succeed);
  busCard.addEventListener('click', onBodyClick);

  return () => {
    done = true;
    hotspot.removeEventListener('click', succeed);
    btnBoard.removeEventListener('click', succeed);
    busCard.removeEventListener('click', onBodyClick);
  };
}

/**
 * Step 4: 上車刷悠遊卡
 */
function renderStep4(container, ctx) {
  const { settings, customPhotos, showHint, onStepComplete } = ctx;
  return mountCardInteraction({
    container,
    mode: settings.cardInteractionMode || 'both',
    customPhotos,
    successLabel: '上車刷卡成功',
    showHint,
    onSuccess: () => {
      audioManager.speak('嗶！上車刷卡成功');
      onStepComplete({
        title: '嗶！上車刷卡成功！',
        subtitle: '收好悠遊卡，準備找位子或抓扶手',
      });
    },
  });
}

/**
 * Step 5: 找位子或抓緊扶手
 */
function renderStep5(container, ctx) {
  const { customPhotos, onStepComplete } = ctx;
  let done = false;

  container.innerHTML = `
    <div class="step-layout">
      <div class="interior-grid">
        <div id="interior-visual" class="interior-photo-wrap">
          ${renderPhotoFrame('bus_interior', customPhotos, svgBusInterior(), '公車車廂')}
        </div>

        <div class="interior-choices">
          <button type="button" id="btn-choose-seat" class="choice-card-btn target-pulse">
            <span class="choice-emoji" aria-hidden="true">🪑</span>
            <div>
              <div class="choice-title">坐空座位</div>
              <div class="choice-desc">找到空位子坐下來</div>
            </div>
          </button>

          <button type="button" id="btn-choose-grip" class="choice-card-btn target-pulse">
            <span class="choice-emoji" aria-hidden="true">🤝</span>
            <div>
              <div class="choice-title">抓緊扶手</div>
              <div class="choice-desc">雙手抓穩黃色扶手或拉環</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  `;

  const visualWrap = container.querySelector('#interior-visual');
  const seatBtn = container.querySelector('#btn-choose-seat');
  const gripBtn = container.querySelector('#btn-choose-grip');

  function choose(type) {
    if (done) return;
    done = true;
    seatBtn.disabled = true;
    gripBtn.disabled = true;
    seatBtn.classList.remove('target-pulse');
    gripBtn.classList.remove('target-pulse');

    const isSeat = type === 'seat';
    (isSeat ? seatBtn : gripBtn).classList.add('is-selected');

    visualWrap.innerHTML = renderPhotoFrame(
      'bus_interior',
      customPhotos,
      svgBusInterior({
        seatSelected: isSeat,
        gripSelected: !isSeat,
        moving: true,
      }),
      '公車安全行駛中'
    );

    const msg = isSeat ? '坐好了！公車出發囉！' : '抓穩了！公車出發囉！';
    audioManager.playSuccess();
    audioManager.speak(msg);
    onStepComplete({
      title: msg,
      subtitle: '行車時保持坐好或抓穩，注意看跑馬燈喔',
    });
  }

  const onSeat = () => choose('seat');
  const onGrip = () => choose('grip');
  seatBtn.addEventListener('click', onSeat);
  gripBtn.addEventListener('click', onGrip);

  return () => {
    done = true;
    seatBtn.removeEventListener('click', onSeat);
    gripBtn.removeEventListener('click', onGrip);
  };
}

/**
 * Step 6: 看跑馬燈、聽廣播
 */
function renderStep6(container, ctx) {
  const { trip, customPhotos, onStepComplete } = ctx;
  const stops = trip.stops && trip.stops.length >= 2 ? trip.stops : ['市立臺北特教學校', '蘭雅國中'];
  const destIndex = typeof trip.destIndex === 'number' ? trip.destIndex : stops.length - 1;
  let currentIndex = 0;
  let done = false;
  const timers = [];

  container.innerHTML = `
    <div class="step-layout">
      <div class="led-marquee-shell" role="status" aria-live="polite">
        <span class="led-dir-tag">606 ${escapeHtml(trip.direction)}</span>
        <div id="step6-led-text" class="led-text-display">出發站：${escapeHtml(stops[0])}</div>
      </div>

      <div class="dest-reminder-card">
        <span>📍 你要下車的站：</span>
        <span>${escapeHtml(trip.destination)}</span>
      </div>

      <div id="step6-stops-track" class="route-stops-track"></div>

      <div class="interior-photo-wrap" style="height: 155px;">
        ${renderPhotoFrame('bus_interior', customPhotos, svgBusInterior({ moving: true }), '公車行駛中，注意站名')}
      </div>
    </div>
  `;

  const ledTextEl = container.querySelector('#step6-led-text');
  const trackEl = container.querySelector('#step6-stops-track');

  function renderTrack() {
    trackEl.innerHTML = stops
      .map((name, idx) => {
        const cls = [
          'stop-node',
          idx < currentIndex ? 'is-passed' : '',
          idx === currentIndex ? 'is-current' : '',
          idx === destIndex ? 'is-dest' : '',
        ]
          .filter(Boolean)
          .join(' ');
        return `
          <div class="${cls}">
            <div class="stop-dot"></div>
            <div class="stop-name">${escapeHtml(name)}</div>
          </div>
        `;
      })
      .join('');
  }

  function advanceStop() {
    if (done) return;
    currentIndex += 1;
    renderTrack();

    const stopName = stops[currentIndex] || trip.destination;
    if (currentIndex >= destIndex) {
      done = true;
      ledTextEl.textContent = `即將抵達：${trip.destination}`;
      ledTextEl.classList.add('is-arriving');
      audioManager.playSuccess();
      audioManager.speak(`下一站，${trip.destination}，快到站了！準備按下車鈴`);
      onStepComplete({
        title: `快到「${trip.destination}」了！`,
        subtitle: '點「下一關」，準備按下車鈴',
      });
      return;
    }

    ledTextEl.textContent = `下一站：${stopName}`;
    audioManager.speak(`下一站，${stopName}`);

    const id = setTimeout(advanceStop, 2500);
    timers.push(id);
  }

  renderTrack();
  const startTimer = setTimeout(advanceStop, 1800);
  timers.push(startTimer);

  return () => {
    done = true;
    timers.forEach((id) => clearTimeout(id));
  };
}

/**
 * Step 7: 按下車鈴
 */
function renderStep7(container, ctx) {
  const { trip, customPhotos, showHint, hideHint, onStepComplete } = ctx;
  const stops = trip.stops && trip.stops.length >= 2 ? trip.stops : ['市立臺北特教學校', '蘭雅國中'];
  const destIndex = typeof trip.destIndex === 'number' ? trip.destIndex : stops.length - 1;
  const prevStop = stops[Math.max(0, destIndex - 1)] || stops[0];

  let approachingDest = false;
  let done = false;
  const timers = [];

  container.innerHTML = `
    <div class="step-layout">
      <div class="led-marquee-shell" role="status" aria-live="polite">
        <span class="led-dir-tag">606 ${escapeHtml(trip.direction)}</span>
        <div id="step7-led-text" class="led-text-display">目前經過：${escapeHtml(prevStop)}</div>
      </div>

      <div class="dest-reminder-card">
        <span>📍 你要下車的站：</span>
        <span>${escapeHtml(trip.destination)}</span>
      </div>

      <div class="bell-stage-grid">
        <div id="bell-photo-wrap" class="bell-photo-wrap">
          ${renderPhotoFrame('stop_bell', customPhotos, svgStopBell({ pressed: false, glowing: false }), '車內紅色下車鈴')}
        </div>

        <div class="bell-action-wrap">
          <button type="button" id="btn-stop-bell" class="btn-stop-bell" aria-label="按下車鈴">
            <span>🔔</span>
            <span>下車鈴</span>
          </button>
          <div id="bell-indicator" class="bell-indicator-pill">等待快到站再按</div>
        </div>
      </div>
    </div>
  `;

  const ledTextEl = container.querySelector('#step7-led-text');
  const bellWrap = container.querySelector('#bell-photo-wrap');
  const bellBtn = container.querySelector('#btn-stop-bell');
  const indicatorEl = container.querySelector('#bell-indicator');

  // Approach destination after ~2.4s so student experiences waiting and then pressing on arrival
  const approachTimer = setTimeout(() => {
    if (done) return;
    approachingDest = true;
    if (typeof hideHint === 'function') hideHint();
    ledTextEl.textContent = `即將抵達：${trip.destination}`;
    ledTextEl.classList.add('is-arriving');
    bellBtn.classList.add('target-pulse');
    indicatorEl.textContent = `快到「${trip.destination}」了！現在按下車鈴`;
    bellWrap.innerHTML = renderPhotoFrame(
      'stop_bell',
      customPhotos,
      svgStopBell({ pressed: false, glowing: true }),
      '快到站了，請按下車鈴'
    );
    audioManager.speak(`下一站，${trip.destination}，請按下紅色的下車鈴`);
  }, 2400);
  timers.push(approachTimer);

  const onBellPress = () => {
    if (done) return;
    if (!approachingDest) {
      audioManager.playGentleHint();
      showHint('還沒到站喔，再等一下！');
      audioManager.speak('還沒到站喔，再等一下');
      return;
    }

    done = true;
    bellBtn.disabled = true;
    bellBtn.classList.remove('target-pulse');
    bellBtn.classList.add('is-lit');
    indicatorEl.textContent = '🔔 已按下車鈴';
    indicatorEl.classList.add('is-lit');

    bellWrap.innerHTML = renderPhotoFrame(
      'stop_bell',
      customPhotos,
      svgStopBell({ pressed: true, glowing: true }),
      '已按下車鈴'
    );

    audioManager.playStopBell();
    const speakId = setTimeout(() => {
      audioManager.speak('太棒了！已經按下車鈴了');
    }, 350);
    timers.push(speakId);

    onStepComplete({
      title: '噹—！已按下車鈴！',
      subtitle: '司機知道了，等公車停穩再下車',
    });
  };

  bellBtn.addEventListener('click', onBellPress);

  return () => {
    done = true;
    timers.forEach((id) => clearTimeout(id));
    bellBtn.removeEventListener('click', onBellPress);
  };
}

/**
 * Step 8: Sub-phase A (等車停穩) -> Sub-phase B (下車刷卡) -> Celebration
 */
function renderStep8(container, ctx) {
  const { settings, customPhotos, showHint, onAllComplete } = ctx;
  let phaseBCleanup = null;
  let stopped = false;
  let unmounted = false;
  const timers = [];

  container.innerHTML = `
    <div class="step-layout">
      <div id="step8-phase-a" class="stopping-card">
        <div id="speed-pill" class="speedometer-pill">30 km/h</div>
        <div class="stop-progress-bar" aria-label="公車減速進度">
          <div id="stop-progress-fill" class="stop-progress-fill"></div>
        </div>
        <div id="door-status-lamp" class="door-status-lamp">
          ✋ 公車正在減速，等車子停好再站起來
        </div>
        <button type="button" id="btn-wait-stop" class="action-btn-primary action-btn-blue">
          <span>請等車停穩…</span>
        </button>
      </div>
    </div>
  `;

  const speedPill = container.querySelector('#speed-pill');
  const progressFill = container.querySelector('#stop-progress-fill');
  const doorLamp = container.querySelector('#door-status-lamp');
  const waitBtn = container.querySelector('#btn-wait-stop');

  const onEarlyClick = () => {
    if (stopped || unmounted) return;
    audioManager.playGentleHint();
    showHint('車子還沒停穩喔，再等一下再站起來！');
    audioManager.speak('車子還沒停穩喔，再等一下');
  };
  waitBtn.addEventListener('click', onEarlyClick);

  const totalTicks = 10; // 10 * 250ms = 2.5s
  let tick = 0;

  const intervalId = setInterval(() => {
    if (unmounted) return;
    tick += 1;
    const ratio = Math.min(1, tick / totalTicks);
    const speed = Math.max(0, Math.round(30 * (1 - ratio)));
    speedPill.textContent = `${speed} km/h`;
    progressFill.style.width = `${Math.round(ratio * 100)}%`;

    if (tick >= totalTicks) {
      clearInterval(intervalId);
      stopped = true;
      speedPill.textContent = '0 km/h · 已停穩';
      speedPill.classList.add('is-stopped');
      doorLamp.textContent = '✅ 車門已開啟！現在可以刷卡下車';
      doorLamp.classList.add('is-open');
      waitBtn.disabled = true;
      waitBtn.textContent = '準備下車刷卡…';

      audioManager.playSuccess();
      audioManager.speak('車停好了，現在可以站起來刷卡下車');

      const nextPhaseTimer = setTimeout(() => {
        if (unmounted) return;
        phaseBCleanup = mountCardInteraction({
          container,
          mode: settings.cardInteractionMode || 'both',
          customPhotos,
          successLabel: '下車刷卡成功',
          showHint,
          onSuccess: () => {
            const celebrateTimer = setTimeout(() => {
              if (!unmounted) onAllComplete();
            }, 650);
            timers.push(celebrateTimer);
          },
        });
      }, 850);
      timers.push(nextPhaseTimer);
    }
  }, 250);

  return () => {
    unmounted = true;
    clearInterval(intervalId);
    timers.forEach((id) => clearTimeout(id));
    waitBtn.removeEventListener('click', onEarlyClick);
    if (typeof phaseBCleanup === 'function') {
      phaseBCleanup();
    }
  };
}

/**
 * Dispatcher for rendering the active step (1..8).
 * Returns a cleanup() function.
 */
export function renderStepScene(stepNum, container, ctx) {
  switch (stepNum) {
    case 1:
      return renderStep1(container, ctx);
    case 2:
      return renderStep2(container, ctx);
    case 3:
      return renderStep3(container, ctx);
    case 4:
      return renderStep4(container, ctx);
    case 5:
      return renderStep5(container, ctx);
    case 6:
      return renderStep6(container, ctx);
    case 7:
      return renderStep7(container, ctx);
    case 8:
      return renderStep8(container, ctx);
    default:
      return renderStep1(container, ctx);
  }
}
