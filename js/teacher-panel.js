import { DEFAULT_ROUTES, PHOTO_SLOTS, DEFAULT_SETTINGS } from './routes.js';
import {
  loadSettings,
  saveSettings,
  resetSettings,
  compressImageFile,
  savePhoto,
  getAllPhotos,
  deletePhoto,
  clearAllPhotos,
} from './storage.js';

const STYLE_ELEMENT_ID = 'teacher-panel-styles';

const BUILTIN_DEFAULT_PHOTOS = {
  bus_606: './assets/bus-606.jpg',
  bus_stop: './assets/bus-stop-ntse.jpg',
};

const PANEL_STYLES = `
.tp-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(17, 24, 39, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
  font-family: "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Heiti TC", sans-serif;
  color: #111827;
  touch-action: manipulation;
}

.tp-modal {
  background: #ffffff;
  color: #111827;
  width: 100%;
  max-width: 820px;
  max-height: 92vh;
  border-radius: 8px;
  box-shadow: none;
  border: 2px solid #cbd5e1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

.tp-modal--pin {
  max-width: 480px;
}

.tp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 20px 24px;
  background: #f8fafc;
  border-bottom: 2px solid #cbd5e1;
  flex-shrink: 0;
}

.tp-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 32px;
  color: #111827;
  letter-spacing: 0.01em;
}

.tp-subtitle {
  margin: 4px 0 0;
  font-size: 16px;
  line-height: 24px;
  color: #475569;
  font-weight: 600;
}

.tp-close-icon {
  min-width: 56px;
  min-height: 56px;
  border-radius: 8px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #475569;
  font-size: 24px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.tp-close-icon:hover {
  background: #f8fafc;
  color: #111827;
}

.tp-close-icon:focus-visible,
.tp-close-icon:active {
  outline: none;
  border: 3px solid #1d4ed8;
}

.tp-body {
  padding: 24px;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  flex: 1 1 auto;
  background: #ffffff;
}

/* PIN Screen */
.tp-pin-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 4px 0;
}

.tp-pin-dots {
  display: flex;
  gap: 20px;
  justify-content: center;
  padding: 8px 0;
}

.tp-pin-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid #cbd5e1;
  background: #ffffff;
}

.tp-pin-dot.is-filled {
  background: #1d4ed8;
  border-color: #1d4ed8;
}

.tp-pin-message {
  min-height: 32px;
  width: 100%;
  max-width: 340px;
  box-sizing: border-box;
  font-size: 20px;
  font-weight: 700;
  line-height: 28px;
  color: #92400e;
  background: #fef3c7;
  border: 2px solid #92400e;
  border-radius: 8px;
  padding: 8px 16px;
  text-align: center;
}

.tp-pin-message.is-empty {
  visibility: hidden;
  background: transparent;
  border-color: transparent;
}

.tp-keypad {
  display: grid;
  grid-template-columns: repeat(3, minmax(72px, 1fr));
  gap: 20px;
  width: 100%;
  max-width: 340px;
}

.tp-key {
  min-width: 72px;
  min-height: 72px;
  border-radius: 8px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #111827;
  font-size: 28px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: manipulation;
}

.tp-key:hover {
  background: #f8fafc;
}

.tp-key:active,
.tp-key:focus-visible {
  outline: none;
  border: 3px solid #1d4ed8;
  background: #f8fafc;
}

.tp-key--action {
  font-size: 20px;
  font-weight: 700;
  background: #f8fafc;
  color: #111827;
}

.tp-pin-footer {
  width: 100%;
  max-width: 340px;
}

.tp-btn-cancel {
  width: 100%;
  min-height: 72px;
  border-radius: 8px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #111827;
  font-size: 24px;
  font-weight: 700;
  cursor: pointer;
}

.tp-btn-cancel:hover {
  background: #f8fafc;
}

.tp-btn-cancel:active,
.tp-btn-cancel:focus-visible {
  outline: none;
  border: 3px solid #1d4ed8;
}

/* Settings Sections */
.tp-status-banner {
  margin-bottom: 20px;
  padding: 14px 18px;
  border-radius: 8px;
  background: #dcfce7;
  border: 2px solid #15803d;
  color: #15803d;
  font-size: 20px;
  font-weight: 700;
  line-height: 28px;
}

.tp-status-banner.is-warn {
  background: #fef3c7;
  border-color: #92400e;
  color: #92400e;
}

.tp-status-banner.is-hidden {
  display: none;
}

.tp-section {
  background: #f8fafc;
  border: 2px solid #cbd5e1;
  border-radius: 8px;
  padding: 20px 24px;
  margin-bottom: 24px;
}

.tp-section:last-child {
  margin-bottom: 0;
}

.tp-section-title {
  margin: 0 0 18px;
  font-size: 22px;
  font-weight: 700;
  line-height: 32px;
  color: #111827;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.tp-route-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.tp-choice-card {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 72px;
  padding: 14px 18px;
  border-radius: 8px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #111827;
  cursor: pointer;
  box-sizing: border-box;
}

.tp-choice-card:hover {
  background: #f8fafc;
}

.tp-choice-card.is-selected {
  border: 3px solid #1d4ed8;
  background: #1d4ed8;
  color: #ffffff;
}

.tp-choice-card input[type="radio"] {
  width: 24px;
  height: 24px;
  margin: 0;
  accent-color: #1d4ed8;
  flex-shrink: 0;
}

.tp-choice-card.is-selected input[type="radio"] {
  accent-color: #ffffff;
}

.tp-choice-title {
  font-size: 20px;
  font-weight: 700;
  color: #111827;
  line-height: 28px;
}

.tp-choice-desc {
  font-size: 16px;
  color: #475569;
  margin-top: 4px;
  line-height: 24px;
}

.tp-choice-card.is-selected .tp-choice-title,
.tp-choice-card.is-selected .tp-choice-desc {
  color: #ffffff;
}

.tp-stops-preview {
  background: #ffffff;
  border: 2px solid #cbd5e1;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
}

.tp-stops-label {
  font-size: 16px;
  font-weight: 700;
  color: #475569;
  margin-bottom: 10px;
}

.tp-stops-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 700;
  color: #111827;
}

.tp-stop-pill {
  padding: 6px 12px;
  border-radius: 4px;
  background: #f8fafc;
  border: 2px solid #cbd5e1;
  color: #111827;
}

.tp-stop-pill.is-origin {
  background: #dcfce7;
  border-color: #15803d;
  color: #15803d;
}

.tp-stop-pill.is-dest {
  background: #fef3c7;
  border-color: #92400e;
  color: #92400e;
}

.tp-stop-arrow {
  color: #475569;
  font-weight: 700;
}

.tp-field-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}

.tp-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tp-label {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
}

.tp-input {
  min-height: 60px;
  padding: 12px 16px;
  border-radius: 8px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #111827;
  font-size: 20px;
  font-weight: 600;
  line-height: 28px;
  box-sizing: border-box;
  user-select: text;
  -webkit-user-select: text;
}

.tp-input::placeholder {
  color: #64748b;
}

.tp-input:focus {
  outline: none;
  border: 3px solid #1d4ed8;
}

.tp-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  min-height: 72px;
  padding: 16px 18px;
  border-radius: 8px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.tp-toggle-btn {
  min-width: 128px;
  min-height: 72px;
  padding: 0 20px;
  border-radius: 8px;
  border: 2px solid #15803d;
  background: #15803d;
  color: #ffffff;
  font-size: 22px;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
}

.tp-toggle-btn[aria-pressed="false"] {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #111827;
}

.tp-toggle-btn:focus-visible {
  outline: none;
  border: 3px solid #1d4ed8;
}

.tp-difficulty-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Photos Section */
.tp-photo-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 20px;
}

.tp-photo-card {
  background: #ffffff;
  border: 2px solid #cbd5e1;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.tp-photo-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.tp-photo-name {
  font-size: 18px;
  font-weight: 700;
  line-height: 26px;
  color: #111827;
}

.tp-photo-badge {
  font-size: 16px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 4px;
  background: #f1f5f9;
  border: 2px solid #cbd5e1;
  color: #475569;
  white-space: nowrap;
}

.tp-photo-badge.is-custom {
  background: #dcfce7;
  border-color: #15803d;
  color: #15803d;
}

.tp-photo-badge.is-builtin {
  background: #ffffff;
  border-color: #1d4ed8;
  color: #1d4ed8;
}

.tp-photo-preview {
  width: 100%;
  height: 140px;
  border-radius: 8px;
  border: 2px solid #cbd5e1;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  color: #475569;
  font-size: 18px;
  font-weight: 700;
}

.tp-photo-preview.has-image {
  border-color: #15803d;
  background: #0f172a;
}

.tp-photo-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.tp-photo-actions {
  display: flex;
  gap: 16px;
}

.tp-file-input {
  display: none;
}

.tp-btn {
  min-height: 72px;
  padding: 12px 20px;
  border-radius: 8px;
  border: 2px solid #cbd5e1;
  font-size: 20px;
  font-weight: 700;
  line-height: 28px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  touch-action: manipulation;
  box-sizing: border-box;
}

.tp-btn:focus-visible {
  outline: none;
  border: 3px solid #1d4ed8;
}

.tp-btn:disabled {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #64748b;
  cursor: not-allowed;
}

.tp-btn--primary {
  background: #1d4ed8;
  color: #ffffff;
  border-color: #1d4ed8;
}

.tp-btn--primary:hover:not(:disabled),
.tp-btn--primary:active:not(:disabled) {
  background: #1e40af;
  border-color: #1e40af;
}

.tp-btn--secondary {
  background: #ffffff;
  color: #111827;
  border-color: #cbd5e1;
}

.tp-btn--secondary:hover:not(:disabled),
.tp-btn--secondary:active:not(:disabled) {
  background: #f8fafc;
}

.tp-btn--danger-soft {
  background: #ffffff;
  color: #92400e;
  border-color: #92400e;
}

.tp-btn--danger-soft:hover:not(:disabled),
.tp-btn--danger-soft:active:not(:disabled) {
  background: #fef3c7;
}

.tp-btn--flex {
  flex: 1;
}

/* Footer */
.tp-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 20px 24px;
  background: #f8fafc;
  border-top: 2px solid #cbd5e1;
  flex-shrink: 0;
  flex-wrap: wrap;
}

.tp-footer-right {
  display: flex;
  gap: 20px;
  margin-left: auto;
}

.tp-footer .tp-btn {
  font-size: 24px;
  padding: 12px 24px;
}

@media (max-width: 600px) {
  .tp-overlay {
    padding: 12px;
  }

  .tp-header,
  .tp-body,
  .tp-footer {
    padding-left: 16px;
    padding-right: 16px;
  }

  .tp-section {
    padding: 16px;
  }

  .tp-keypad {
    gap: 16px;
  }
}
`;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function ensureStylesInjected() {
  if (typeof document === 'undefined') {
    return;
  }
  if (document.getElementById(STYLE_ELEMENT_ID)) {
    return;
  }
  const styleEl = document.createElement('style');
  styleEl.id = STYLE_ELEMENT_ID;
  styleEl.textContent = PANEL_STYLES;
  document.head.appendChild(styleEl);
}

export class TeacherPanel {
  constructor({ onSettingsChanged, onPhotosChanged } = {}) {
    this.onSettingsChanged = typeof onSettingsChanged === 'function' ? onSettingsChanged : () => {};
    this.onPhotosChanged = typeof onPhotosChanged === 'function' ? onPhotosChanged : () => {};

    this.overlay = null;
    this.isOpen = false;
    this.isUnlocked = false;
    this.pinInput = '';
    this.pinError = '';
    this.pinLockedBriefly = false;
    this.settings = { ...DEFAULT_SETTINGS };
    this.photos = {};
    this._keyHandler = null;
    this._statusTimer = null;
  }

  async open() {
    if (typeof document === 'undefined') {
      return;
    }

    ensureStylesInjected();

    this.settings = await loadSettings();
    this.photos = await getAllPhotos();
    this.isUnlocked = false;
    this.pinInput = '';
    this.pinError = '';
    this.pinLockedBriefly = false;

    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }

    this.overlay = document.createElement('div');
    this.overlay.className = 'tp-overlay';
    this.overlay.setAttribute('role', 'dialog');
    this.overlay.setAttribute('aria-modal', 'true');
    this.overlay.setAttribute('aria-label', '教師設定');

    this.overlay.addEventListener('click', (event) => {
      if (event.target === this.overlay && !this.isUnlocked) {
        this.close();
      }
    });

    document.body.appendChild(this.overlay);
    this.isOpen = true;
    this._attachKeyboardHandler();
    this._renderPinScreen();
  }

  close() {
    this._detachKeyboardHandler();
    if (this._statusTimer) {
      clearTimeout(this._statusTimer);
      this._statusTimer = null;
    }
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
    this.isOpen = false;
    this.isUnlocked = false;
    this.pinInput = '';
    this.pinError = '';
  }

  _attachKeyboardHandler() {
    this._detachKeyboardHandler();
    this._keyHandler = (event) => {
      if (!this.isOpen) {
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        this.close();
        return;
      }
      if (!this.isUnlocked) {
        if (/^\d$/.test(event.key)) {
          event.preventDefault();
          this._handlePinDigit(event.key);
        } else if (event.key === 'Backspace') {
          event.preventDefault();
          this._handlePinBackspace();
        } else if (event.key === 'Delete') {
          event.preventDefault();
          this._handlePinClear();
        }
      }
    };
    window.addEventListener('keydown', this._keyHandler);
  }

  _detachKeyboardHandler() {
    if (this._keyHandler) {
      window.removeEventListener('keydown', this._keyHandler);
      this._keyHandler = null;
    }
  }

  _renderPinScreen() {
    if (!this.overlay) {
      return;
    }

    this.overlay.innerHTML = `
      <div class="tp-modal tp-modal--pin">
        <div class="tp-header">
          <div>
            <h2 class="tp-title">教師設定解鎖</h2>
            <p class="tp-subtitle">請輸入 4 位數教師密碼</p>
          </div>
          <button type="button" class="tp-close-icon" data-action="close" aria-label="關閉">✕</button>
        </div>
        <div class="tp-body">
          <div class="tp-pin-wrap">
            <div class="tp-pin-dots" id="tp-pin-dots" aria-label="密碼輸入進度">
              ${[0, 1, 2, 3].map((i) => `<span class="tp-pin-dot" data-dot="${i}"></span>`).join('')}
            </div>
            <div class="tp-pin-message is-empty" id="tp-pin-message" role="status" aria-live="polite"></div>
            <div class="tp-keypad" role="group" aria-label="數字鍵盤">
              ${['1', '2', '3', '4', '5', '6', '7', '8', '9']
                .map((d) => `<button type="button" class="tp-key" data-digit="${d}">${d}</button>`)
                .join('')}
              <button type="button" class="tp-key tp-key--action" data-action="clear">清除</button>
              <button type="button" class="tp-key" data-digit="0">0</button>
              <button type="button" class="tp-key tp-key--action" data-action="backspace" aria-label="退格">⌫ 退格</button>
            </div>
            <div class="tp-pin-footer">
              <button type="button" class="tp-btn-cancel" data-action="close">取消</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.overlay.querySelectorAll('[data-digit]').forEach((btn) => {
      btn.addEventListener('click', () => this._handlePinDigit(btn.dataset.digit));
    });

    this.overlay.querySelectorAll('[data-action="clear"]').forEach((btn) => {
      btn.addEventListener('click', () => this._handlePinClear());
    });

    this.overlay.querySelectorAll('[data-action="backspace"]').forEach((btn) => {
      btn.addEventListener('click', () => this._handlePinBackspace());
    });

    this.overlay.querySelectorAll('[data-action="close"]').forEach((btn) => {
      btn.addEventListener('click', () => this.close());
    });

    this._updatePinDisplay();
  }

  _updatePinDisplay() {
    if (!this.overlay) {
      return;
    }
    const dotsWrap = this.overlay.querySelector('#tp-pin-dots');
    const msgEl = this.overlay.querySelector('#tp-pin-message');

    if (dotsWrap) {
      dotsWrap.querySelectorAll('.tp-pin-dot').forEach((dot, idx) => {
        dot.classList.toggle('is-filled', idx < this.pinInput.length);
      });
    }

    if (msgEl) {
      if (this.pinError) {
        msgEl.textContent = this.pinError;
        msgEl.classList.remove('is-empty');
      } else {
        msgEl.textContent = '';
        msgEl.classList.add('is-empty');
      }
    }
  }

  _handlePinDigit(digit) {
    if (this.pinLockedBriefly || this.pinInput.length >= 4) {
      return;
    }
    this.pinError = '';
    this.pinInput += String(digit);
    this._updatePinDisplay();

    if (this.pinInput.length === 4) {
      const expectedPin = String(this.settings.teacherPin || DEFAULT_SETTINGS.teacherPin || '1210');
      if (this.pinInput === expectedPin) {
        this.isUnlocked = true;
        this._renderSettingsScreen();
      } else {
        this.pinError = '密碼不正確，請再試一次';
        this.pinLockedBriefly = true;
        this._updatePinDisplay();
        setTimeout(() => {
          this.pinInput = '';
          this.pinLockedBriefly = false;
          this._updatePinDisplay();
        }, 480);
      }
    }
  }

  _handlePinBackspace() {
    if (this.pinLockedBriefly || !this.pinInput.length) {
      return;
    }
    this.pinError = '';
    this.pinInput = this.pinInput.slice(0, -1);
    this._updatePinDisplay();
  }

  _handlePinClear() {
    if (this.pinLockedBriefly) {
      return;
    }
    this.pinError = '';
    this.pinInput = '';
    this._updatePinDisplay();
  }

  _getComputedStops(routeId, customOrigin, customDestination) {
    const route = DEFAULT_ROUTES[routeId] || DEFAULT_ROUTES.wanfang;
    const stops = [...route.stops];
    const originTrim = String(customOrigin || '').trim();
    const destTrim = String(customDestination || '').trim();
    if (originTrim) {
      stops[0] = originTrim;
    }
    if (destTrim) {
      stops[stops.length - 1] = destTrim;
    }
    return { route, stops };
  }

  _renderStopsPreviewHtml(routeId, customOrigin, customDestination) {
    const { route, stops } = this._getComputedStops(routeId, customOrigin, customDestination);
    const pills = stops
      .map((stop, idx) => {
        const isOrigin = idx === 0;
        const isDest = idx === stops.length - 1;
        const cls = isOrigin
          ? 'tp-stop-pill is-origin'
          : isDest
            ? 'tp-stop-pill is-dest'
            : 'tp-stop-pill';
        const tag = isOrigin ? '（上車）' : isDest ? '（下車）' : '';
        return `<span class="${cls}">${escapeHtml(stop)}${tag}</span>`;
      })
      .join('<span class="tp-stop-arrow" aria-hidden="true">→</span>');

    return `
      <div class="tp-stops-label">目前路線站序預覽：606 ${escapeHtml(route.direction)}</div>
      <div class="tp-stops-list">${pills}</div>
    `;
  }

  _renderPhotoCardsHtml() {
    return PHOTO_SLOTS.map((slot) => {
      const customPhotoUrl = this.photos[slot.id] || null;
      const hasCustomPhoto = Boolean(customPhotoUrl);
      const builtinPhotoUrl = BUILTIN_DEFAULT_PHOTOS[slot.id] || null;
      const previewUrl = customPhotoUrl || builtinPhotoUrl;
      const hasPreviewImage = Boolean(previewUrl);
      const badgeClass = hasCustomPhoto ? 'is-custom' : builtinPhotoUrl ? 'is-builtin' : '';
      const badgeLabel = hasCustomPhoto
        ? '已用自訂照片'
        : builtinPhotoUrl
          ? '內建實景照片'
          : '預設插圖';
      return `
        <div class="tp-photo-card" data-slot-card="${escapeHtml(slot.id)}">
          <div class="tp-photo-card-head">
            <div class="tp-photo-name">${escapeHtml(slot.label)}</div>
            <span class="tp-photo-badge ${badgeClass}">
              ${badgeLabel}
            </span>
          </div>
          <div class="tp-photo-preview ${hasPreviewImage ? 'has-image' : ''}">
            ${
              hasPreviewImage
                ? `<img src="${escapeHtml(previewUrl)}" alt="${escapeHtml(slot.label)}預覽" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='inline';"><span style="display:none;">目前使用預設插圖</span>`
                : '<span>目前使用預設插圖</span>'
            }
          </div>
          <div class="tp-photo-actions">
            <input
              type="file"
              accept="image/*"
              class="tp-file-input"
              id="tp-file-${escapeHtml(slot.id)}"
              data-upload-input="${escapeHtml(slot.id)}"
            />
            <button
              type="button"
              class="tp-btn tp-btn--primary tp-btn--flex"
              data-upload-trigger="${escapeHtml(slot.id)}"
            >上傳照片</button>
            <button
              type="button"
              class="tp-btn tp-btn--secondary"
              data-restore-slot="${escapeHtml(slot.id)}"
              ${hasCustomPhoto ? '' : 'disabled'}
            >還原預設</button>
          </div>
        </div>
      `;
    }).join('');
  }

  _renderSettingsScreen() {
    if (!this.overlay) {
      return;
    }

    const s = this.settings;
    const wanfangRoute = DEFAULT_ROUTES.wanfang;
    const vghRoute = DEFAULT_ROUTES.vgh;
    const activeRoute = DEFAULT_ROUTES[s.routeId] || wanfangRoute;
    const defaultOriginName = activeRoute.stops[0];
    const defaultDestName = activeRoute.stops[activeRoute.stops.length - 1];
    const hasAnyCustomPhoto = Object.keys(this.photos).length > 0;

    this.overlay.innerHTML = `
      <div class="tp-modal">
        <div class="tp-header">
          <div>
            <h2 class="tp-title">教師設定</h2>
            <p class="tp-subtitle">調整 606 公車路線、語音、刷卡難度與實景照片</p>
          </div>
          <button type="button" class="tp-close-icon" data-action="close-modal" aria-label="關閉">✕</button>
        </div>

        <div class="tp-body">
          <div class="tp-status-banner is-hidden" id="tp-status-banner" role="status" aria-live="polite"></div>

          <!-- Section 1: Route & Stops -->
          <section class="tp-section">
            <h3 class="tp-section-title">1. 公車方向與自訂站名</h3>

            <div class="tp-route-grid" role="radiogroup" aria-label="選擇路線方向">
              <label class="tp-choice-card ${s.routeId === 'wanfang' ? 'is-selected' : ''}" data-route-card="wanfang">
                <input type="radio" name="tp-route" value="wanfang" ${s.routeId === 'wanfang' ? 'checked' : ''} />
                <div>
                  <div class="tp-choice-title">606 ${escapeHtml(wanfangRoute.label)}</div>
                  <div class="tp-choice-desc">${escapeHtml(wanfangRoute.stops.join(' → '))}</div>
                </div>
              </label>

              <label class="tp-choice-card ${s.routeId === 'vgh' ? 'is-selected' : ''}" data-route-card="vgh">
                <input type="radio" name="tp-route" value="vgh" ${s.routeId === 'vgh' ? 'checked' : ''} />
                <div>
                  <div class="tp-choice-title">606 ${escapeHtml(vghRoute.label)}</div>
                  <div class="tp-choice-desc">${escapeHtml(vghRoute.stops.join(' → '))}</div>
                </div>
              </label>
            </div>

            <div class="tp-stops-preview" id="tp-stops-preview">
              ${this._renderStopsPreviewHtml(s.routeId, s.customOrigin, s.customDestination)}
            </div>

            <div class="tp-field-grid">
              <div class="tp-field">
                <label class="tp-label" for="tp-custom-origin">自訂上車站名（留空使用預設）</label>
                <input
                  type="text"
                  id="tp-custom-origin"
                  class="tp-input"
                  value="${escapeHtml(s.customOrigin)}"
                  placeholder="預設：${escapeHtml(defaultOriginName)}"
                />
              </div>
              <div class="tp-field">
                <label class="tp-label" for="tp-custom-destination">自訂下車站名（留空使用預設）</label>
                <input
                  type="text"
                  id="tp-custom-destination"
                  class="tp-input"
                  value="${escapeHtml(s.customDestination)}"
                  placeholder="預設：${escapeHtml(defaultDestName)}"
                />
              </div>
            </div>
          </section>

          <!-- Section 2: TTS & Card Interaction -->
          <section class="tp-section">
            <h3 class="tp-section-title">2. 語音朗讀與刷卡難度</h3>

            <div class="tp-toggle-row">
              <div>
                <div class="tp-choice-title">語音朗讀（TTS）</div>
                <div class="tp-choice-desc">自動朗讀步驟提示與車內報站廣播</div>
              </div>
              <button
                type="button"
                id="tp-tts-toggle"
                class="tp-toggle-btn"
                aria-pressed="${s.ttsEnabled ? 'true' : 'false'}"
              >${s.ttsEnabled ? '已開啟' : '已關閉'}</button>
            </div>

            <div class="tp-difficulty-list" role="radiogroup" aria-label="刷卡互動難度">
              <label class="tp-choice-card ${s.cardInteractionMode === 'both' ? 'is-selected' : ''}" data-mode-card="both">
                <input type="radio" name="tp-card-mode" value="both" ${s.cardInteractionMode === 'both' ? 'checked' : ''} />
                <div>
                  <div class="tp-choice-title">拖曳與點擊皆可（預設）</div>
                  <div class="tp-choice-desc">學生可拖曳悠遊卡到感應區，或直接點擊感應區完成刷卡</div>
                </div>
              </label>

              <label class="tp-choice-card ${s.cardInteractionMode === 'tap' ? 'is-selected' : ''}" data-mode-card="tap">
                <input type="radio" name="tp-card-mode" value="tap" ${s.cardInteractionMode === 'tap' ? 'checked' : ''} />
                <div>
                  <div class="tp-choice-title">僅點擊感應區（適合精細動作較弱）</div>
                  <div class="tp-choice-desc">只需輕點悠遊卡或刷卡機感應區即可完成刷卡</div>
                </div>
              </label>

              <label class="tp-choice-card ${s.cardInteractionMode === 'drag' ? 'is-selected' : ''}" data-mode-card="drag">
                <input type="radio" name="tp-card-mode" value="drag" ${s.cardInteractionMode === 'drag' ? 'checked' : ''} />
                <div>
                  <div class="tp-choice-title">拖曳感應</div>
                  <div class="tp-choice-desc">需將悠遊卡拖曳至刷卡機感應區，加強手眼協調練習</div>
                </div>
              </label>
            </div>
          </section>

          <!-- Section 3: Real Photo Uploads -->
          <section class="tp-section">
            <div class="tp-section-title">
              <span>3. 實景照片替換（儲存在本機平板）</span>
              <button
                type="button"
                id="tp-clear-all-photos"
                class="tp-btn tp-btn--danger-soft"
                ${hasAnyCustomPhoto ? '' : 'disabled'}
              >全部還原預設圖片</button>
            </div>

            <div class="tp-photo-list" id="tp-photo-list">
              ${this._renderPhotoCardsHtml()}
            </div>
          </section>
        </div>

        <div class="tp-footer">
          <button type="button" class="tp-btn tp-btn--danger-soft" id="tp-reset-settings">重設所有設定</button>
          <div class="tp-footer-right">
            <button type="button" class="tp-btn tp-btn--primary" id="tp-save-close">儲存並關閉</button>
          </div>
        </div>
      </div>
    `;

    this._bindSettingsEvents();
  }

  _showStatus(message, { isWarn = false } = {}) {
    if (!this.overlay) {
      return;
    }
    const banner = this.overlay.querySelector('#tp-status-banner');
    if (!banner) {
      return;
    }
    banner.textContent = message;
    banner.classList.remove('is-hidden', 'is-warn');
    if (isWarn) {
      banner.classList.add('is-warn');
    }
    if (this._statusTimer) {
      clearTimeout(this._statusTimer);
    }
    this._statusTimer = setTimeout(() => {
      if (banner) {
        banner.classList.add('is-hidden');
      }
    }, 3200);
  }

  _collectFormSettings() {
    if (!this.overlay) {
      return { ...this.settings };
    }
    const routeChecked = this.overlay.querySelector('input[name="tp-route"]:checked');
    const modeChecked = this.overlay.querySelector('input[name="tp-card-mode"]:checked');
    const originInput = this.overlay.querySelector('#tp-custom-origin');
    const destInput = this.overlay.querySelector('#tp-custom-destination');
    const ttsBtn = this.overlay.querySelector('#tp-tts-toggle');

    return {
      ...this.settings,
      routeId: routeChecked ? routeChecked.value : this.settings.routeId,
      customOrigin: originInput ? originInput.value.trim() : '',
      customDestination: destInput ? destInput.value.trim() : '',
      ttsEnabled: ttsBtn ? ttsBtn.getAttribute('aria-pressed') === 'true' : this.settings.ttsEnabled,
      cardInteractionMode: modeChecked ? modeChecked.value : this.settings.cardInteractionMode,
    };
  }

  _refreshRoutePreviewAndPlaceholders() {
    if (!this.overlay) {
      return;
    }
    const draft = this._collectFormSettings();
    const previewEl = this.overlay.querySelector('#tp-stops-preview');
    if (previewEl) {
      previewEl.innerHTML = this._renderStopsPreviewHtml(
        draft.routeId,
        draft.customOrigin,
        draft.customDestination
      );
    }

    const activeRoute = DEFAULT_ROUTES[draft.routeId] || DEFAULT_ROUTES.wanfang;
    const originInput = this.overlay.querySelector('#tp-custom-origin');
    const destInput = this.overlay.querySelector('#tp-custom-destination');
    if (originInput) {
      originInput.placeholder = `預設：${activeRoute.stops[0]}`;
    }
    if (destInput) {
      destInput.placeholder = `預設：${activeRoute.stops[activeRoute.stops.length - 1]}`;
    }
  }

  _refreshPhotoSection() {
    if (!this.overlay) {
      return;
    }
    const photoListEl = this.overlay.querySelector('#tp-photo-list');
    if (photoListEl) {
      photoListEl.innerHTML = this._renderPhotoCardsHtml();
      this._bindPhotoEvents();
    }
    const clearAllBtn = this.overlay.querySelector('#tp-clear-all-photos');
    if (clearAllBtn) {
      clearAllBtn.disabled = Object.keys(this.photos).length === 0;
    }
  }

  _bindPhotoEvents() {
    if (!this.overlay) {
      return;
    }

    this.overlay.querySelectorAll('[data-upload-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotId = btn.dataset.uploadTrigger;
        const input = this.overlay?.querySelector(`[data-upload-input="${slotId}"]`);
        if (input) {
          input.click();
        }
      });
    });

    this.overlay.querySelectorAll('[data-upload-input]').forEach((input) => {
      input.addEventListener('change', async (event) => {
        const slotId = input.dataset.uploadInput;
        const file = event.target.files && event.target.files[0];
        if (!file) {
          return;
        }
        const triggerBtn = this.overlay?.querySelector(`[data-upload-trigger="${slotId}"]`);
        if (triggerBtn) {
          triggerBtn.disabled = true;
          triggerBtn.textContent = '處理中...';
        }
        try {
          const { dataUrl } = await compressImageFile(file);
          await savePhoto(slotId, dataUrl);
          this.photos = await getAllPhotos();
          this._refreshPhotoSection();
          this.onPhotosChanged({ ...this.photos });
          this._showStatus('已更新實景照片並儲存在本機平板');
        } catch (err) {
          console.error('[teacher-panel] 照片上傳失敗：', err);
          this._showStatus(err?.message || '照片處理失敗，請改選其他圖片', { isWarn: true });
          this._refreshPhotoSection();
        } finally {
          input.value = '';
        }
      });
    });

    this.overlay.querySelectorAll('[data-restore-slot]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const slotId = btn.dataset.restoreSlot;
        try {
          await deletePhoto(slotId);
          this.photos = await getAllPhotos();
          this._refreshPhotoSection();
          this.onPhotosChanged({ ...this.photos });
          this._showStatus(
            BUILTIN_DEFAULT_PHOTOS[slotId] ? '已還原為內建實景照片' : '已還原為預設插圖'
          );
        } catch (err) {
          console.error('[teacher-panel] 還原照片失敗：', err);
          this._showStatus('還原失敗，請稍後再試', { isWarn: true });
        }
      });
    });
  }

  _bindSettingsEvents() {
    if (!this.overlay) {
      return;
    }

    this.overlay.querySelectorAll('[data-action="close-modal"]').forEach((btn) => {
      btn.addEventListener('click', () => this.close());
    });

    // Route selection
    this.overlay.querySelectorAll('input[name="tp-route"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        this.overlay.querySelectorAll('[data-route-card]').forEach((card) => {
          card.classList.toggle('is-selected', card.dataset.routeCard === radio.value);
        });
        this._refreshRoutePreviewAndPlaceholders();
      });
    });

    // Custom stop names
    const originInput = this.overlay.querySelector('#tp-custom-origin');
    const destInput = this.overlay.querySelector('#tp-custom-destination');
    if (originInput) {
      originInput.addEventListener('input', () => this._refreshRoutePreviewAndPlaceholders());
    }
    if (destInput) {
      destInput.addEventListener('input', () => this._refreshRoutePreviewAndPlaceholders());
    }

    // TTS toggle
    const ttsBtn = this.overlay.querySelector('#tp-tts-toggle');
    if (ttsBtn) {
      ttsBtn.addEventListener('click', () => {
        const nextVal = ttsBtn.getAttribute('aria-pressed') !== 'true';
        ttsBtn.setAttribute('aria-pressed', nextVal ? 'true' : 'false');
        ttsBtn.textContent = nextVal ? '已開啟' : '已關閉';
      });
    }

    // Card interaction mode
    this.overlay.querySelectorAll('input[name="tp-card-mode"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        this.overlay.querySelectorAll('[data-mode-card]').forEach((card) => {
          card.classList.toggle('is-selected', card.dataset.modeCard === radio.value);
        });
      });
    });

    // Photo slot buttons
    this._bindPhotoEvents();

    // Clear all photos
    const clearAllBtn = this.overlay.querySelector('#tp-clear-all-photos');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', async () => {
        try {
          await clearAllPhotos();
          this.photos = {};
          this._refreshPhotoSection();
          this.onPhotosChanged({});
          this._showStatus('已將全部場景還原為預設圖片');
        } catch (err) {
          console.error('[teacher-panel] 清除全部照片失敗：', err);
          this._showStatus('清除照片失敗，請稍後再試', { isWarn: true });
        }
      });
    }

    // Reset all settings
    const resetBtn = this.overlay.querySelector('#tp-reset-settings');
    if (resetBtn) {
      resetBtn.addEventListener('click', async () => {
        try {
          this.settings = await resetSettings();
          this.onSettingsChanged({ ...this.settings });
          this._renderSettingsScreen();
          this._showStatus('已重設所有教師設定為預設值');
        } catch (err) {
          console.error('[teacher-panel] 重設設定失敗：', err);
          this._showStatus('重設設定失敗，請稍後再試', { isWarn: true });
        }
      });
    }

    // Save and close
    const saveCloseBtn = this.overlay.querySelector('#tp-save-close');
    if (saveCloseBtn) {
      saveCloseBtn.addEventListener('click', async () => {
        try {
          const draft = this._collectFormSettings();
          this.settings = await saveSettings(draft);
          const allPhotos = await getAllPhotos();
          this.photos = allPhotos;
          this.onSettingsChanged({ ...this.settings });
          this.onPhotosChanged({ ...allPhotos });
          this.close();
        } catch (err) {
          console.error('[teacher-panel] 儲存設定失敗：', err);
          this._showStatus('儲存失敗，請稍後再試', { isWarn: true });
        }
      });
    }
  }
}
