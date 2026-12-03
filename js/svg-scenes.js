/**
 * svg-scenes.js
 * High-recognition Taipei Bus 606 (大都會客運) SVG illustrations and
 * custom-photo frame wrapper with automatic fallback.
 */

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const DEFAULT_PHOTOS = {
  bus_606: './assets/bus-606.jpg',
  bus_stop: './assets/bus-stop-ntse.jpg',
};

/**
 * Renders a real-photo frame when customPhotos[slotId] or DEFAULT_PHOTOS[slotId] exists,
 * automatically falling back to fallbackSvgHtml if absent or broken.
 */
export function renderPhotoFrame(slotId, customPhotos, fallbackSvgHtml, caption = '') {
  const safeCaption = escapeHtml(caption);
  const photoUrl =
    (customPhotos && customPhotos[slotId]) || DEFAULT_PHOTOS[slotId] || '';
  const captionHtml = safeCaption
    ? `<div class="photo-frame-caption">${safeCaption}</div>`
    : '';

  if (photoUrl) {
    return `
      <div class="photo-frame" data-slot="${escapeHtml(slotId)}">
        <img
          class="photo-frame-img"
          src="${escapeHtml(photoUrl)}"
          alt="${safeCaption || escapeHtml(slotId)}"
          onerror="this.style.display='none'; if (this.nextElementSibling) this.nextElementSibling.style.display='flex';"
        />
        <div class="photo-frame-fallback" style="display:none;">
          ${fallbackSvgHtml}
        </div>
        ${captionHtml}
      </div>
    `;
  }

  return `
    <div class="photo-frame" data-slot="${escapeHtml(slotId)}">
      <div class="photo-frame-fallback" style="display:flex;">
        ${fallbackSvgHtml}
      </div>
      ${captionHtml}
    </div>
  `;
}

/**
 * Taipei Bus Stop Pole ("市立臺北特教學校")
 */
export function svgBusStop(stopName = '市立臺北特教學校') {
  const safeName = escapeHtml(stopName);
  return `
    <svg viewBox="0 0 220 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeName} 公車站牌">
      <!-- Sky & Sidewalk -->
      <rect width="220" height="260" fill="#E0F2FE"/>
      <rect y="195" width="220" height="65" fill="#CBD5E1"/>
      <rect y="195" width="220" height="8" fill="#94A3B8"/>

      <!-- Pole -->
      <rect x="102" y="90" width="16" height="145" rx="4" fill="#15803D"/>
      <rect x="86" y="226" width="48" height="14" rx="5" fill="#475569"/>

      <!-- Round Taipei Bus Emblem -->
      <circle cx="110" cy="48" r="36" fill="#FFFFFF" stroke="#16A34A" stroke-width="7"/>
      <rect x="86" y="34" width="48" height="28" rx="6" fill="#EA580C"/>
      <text x="110" y="55" text-anchor="middle" font-size="22" font-weight="900" fill="#FFFFFF" font-family="sans-serif">606</text>

      <!-- Route Board -->
      <rect x="40" y="96" width="140" height="76" rx="10" fill="#FFFFFF" stroke="#16A34A" stroke-width="5"/>
      <rect x="40" y="96" width="140" height="26" rx="6" fill="#16A34A"/>
      <text x="110" y="114" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFFFF" font-family="sans-serif">臺北市聯營公車</text>
      <text x="110" y="144" text-anchor="middle" font-size="15" font-weight="900" fill="#111827" font-family="sans-serif">${safeName}</text>
      <text x="110" y="164" text-anchor="middle" font-size="12" font-weight="700" fill="#EA580C" font-family="sans-serif">606 號公車停靠站</text>
    </svg>
  `;
}

/**
 * Taipei Bus 606 (大都會客運) — White body + iconic Orange & Green livery + bold LED number
 */
export function svgBus606({
  busNumber = '606',
  doorOpen = false,
  highlightDoor = false,
  subtitle = '大都會客運',
} = {}) {
  const safeNum = escapeHtml(busNumber);
  const safeSub = escapeHtml(subtitle);
  const is606 = String(busNumber) === '606';
  const accentPrimary = is606 ? '#F97316' : '#3B82F6';
  const accentSecondary = is606 ? '#16A34A' : '#64748B';

  return `
    <svg viewBox="0 0 460 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeNum} 號公車">
      <!-- Ground Shadow -->
      <ellipse cx="230" cy="188" rx="205" ry="11" fill="rgba(15,23,42,0.22)"/>

      <!-- Bus Main Body -->
      <rect x="20" y="24" width="420" height="142" rx="22" fill="#FFFFFF" stroke="#1E293B" stroke-width="5"/>

      <!-- Roof A/C Unit -->
      <rect x="130" y="12" width="180" height="14" rx="6" fill="#E2E8F0" stroke="#475569" stroke-width="3"/>

      <!-- Taipei Metropolitan (大都會客運) Orange & Green Livery Stripes -->
      <path d="M22 124 L438 124 L438 148 Q438 164 420 164 L40 164 Q22 164 22 148 Z" fill="${accentPrimary}"/>
      <path d="M22 144 L438 144 L438 156 Q438 164 420 164 L40 164 Q22 164 22 156 Z" fill="${accentSecondary}"/>

      <!-- Front Windshield & LED Route Headsign -->
      <path d="M24 44 Q24 30 42 30 L92 30 L92 104 L24 104 Z" fill="#1E293B"/>
      <rect x="30" y="36" width="56" height="30" rx="6" fill="#0F172A" stroke="#334155" stroke-width="2"/>
      <text x="58" y="59" text-anchor="middle" font-size="22" font-weight="900" fill="#FBBF24" font-family="monospace, sans-serif">${safeNum}</text>

      <!-- Side Big LED Number Board (Super legible for students) -->
      <rect x="168" y="34" width="118" height="44" rx="8" fill="#0F172A" stroke="#334155" stroke-width="3"/>
      <text x="227" y="67" text-anchor="middle" font-size="34" font-weight="900" fill="#FBBF24" font-family="monospace, sans-serif">${safeNum}</text>

      <!-- Passenger Windows -->
      <rect x="168" y="84" width="118" height="34" rx="6" fill="#BAE6FD" stroke="#334155" stroke-width="3"/>
      <rect x="298" y="40" width="60" height="78" rx="6" fill="#BAE6FD" stroke="#334155" stroke-width="3"/>
      <rect x="368" y="40" width="58" height="78" rx="6" fill="#BAE6FD" stroke="#334155" stroke-width="3"/>

      <!-- Company Name -->
      <text x="330" y="141" text-anchor="middle" font-size="16" font-weight="900" fill="#FFFFFF" font-family="sans-serif">${safeSub}</text>

      <!-- Front Door -->
      ${
        doorOpen
          ? `
            <rect x="102" y="42" width="56" height="122" rx="6" fill="#FEF9C3" stroke="${highlightDoor ? '#F59E0B' : '#1E293B'}" stroke-width="${highlightDoor ? '5' : '3'}"/>
            <!-- Open door steps -->
            <rect x="108" y="132" width="44" height="10" fill="#94A3B8"/>
            <rect x="108" y="146" width="44" height="10" fill="#64748B"/>
            <!-- Folded door leaves -->
            <rect x="102" y="42" width="10" height="122" fill="#475569"/>
            <rect x="148" y="42" width="10" height="122" fill="#475569"/>
            <text x="130" y="96" text-anchor="middle" font-size="16" font-weight="900" fill="#15803D" font-family="sans-serif">前門</text>
            <text x="130" y="116" text-anchor="middle" font-size="14" font-weight="900" fill="#15803D" font-family="sans-serif">已開</text>
          `
          : `
            <rect x="102" y="42" width="56" height="122" rx="6" fill="#E2E8F0" stroke="#1E293B" stroke-width="3"/>
            <rect x="108" y="48" width="20" height="66" rx="3" fill="#93C5FD" stroke="#334155" stroke-width="2"/>
            <rect x="132" y="48" width="20" height="66" rx="3" fill="#93C5FD" stroke="#334155" stroke-width="2"/>
            <line x1="130" y1="42" x2="130" y2="164" stroke="#334155" stroke-width="3"/>
          `
      }

      <!-- Headlight -->
      <rect x="24" y="130" width="16" height="14" rx="4" fill="#FEF08A" stroke="#CA8A04" stroke-width="2"/>

      <!-- Wheels -->
      <circle cx="92" cy="168" r="24" fill="#1E293B" stroke="#0F172A" stroke-width="4"/>
      <circle cx="92" cy="168" r="10" fill="#CBD5E1"/>
      <circle cx="360" cy="168" r="24" fill="#1E293B" stroke="#0F172A" stroke-width="4"/>
      <circle cx="360" cy="168" r="10" fill="#CBD5E1"/>
    </svg>
  `;
}

/**
 * Taipei Bus EasyCard Reader (Blue/Yellow sensor pad + LED status light)
 */
export function svgCardReader({ state = 'idle', label = '悠遊卡感應區' } = {}) {
  const safeLabel = escapeHtml(label);
  const isSuccess = state === 'success';
  const ledColor = isSuccess ? '#22C55E' : '#F59E0B';
  const screenText = isSuccess ? '刷卡成功!' : '請感應卡片';
  const screenColor = isSuccess ? '#4ADE80' : '#FBBF24';

  return `
    <svg viewBox="0 0 240 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeLabel}">
      <!-- Machine Body -->
      <rect x="30" y="12" width="180" height="196" rx="22" fill="#1E3A8A" stroke="#0F172A" stroke-width="5"/>

      <!-- Top LED Status Bar -->
      <rect x="65" y="24" width="110" height="14" rx="7" fill="${ledColor}"/>

      <!-- LCD Screen -->
      <rect x="48" y="48" width="144" height="36" rx="8" fill="#0F172A" stroke="#334155" stroke-width="2"/>
      <text x="120" y="72" text-anchor="middle" font-size="18" font-weight="900" fill="${screenColor}" font-family="sans-serif">${screenText}</text>

      <!-- Yellow/Blue Iconic Sensor Circle -->
      <circle cx="120" cy="140" r="48" fill="#FACC15" stroke="#FFFFFF" stroke-width="5"/>
      <circle cx="120" cy="140" r="34" fill="#2563EB"/>

      <!-- Contactless Waves -->
      <path d="M107 132 A16 16 0 0 1 133 132" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
      <path d="M100 124 A25 25 0 0 1 140 124" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
      <text x="120" y="156" text-anchor="middle" font-size="15" font-weight="900" fill="#FFFFFF" font-family="sans-serif">感應區</text>
    </svg>
  `;
}

/**
 * Taipei EasyCard / 愛心悠遊卡
 */
export function svgEasyCard() {
  return `
    <svg viewBox="0 0 260 165" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="悠遊卡 愛心卡">
      <defs>
        <linearGradient id="easyCardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="100%" stop-color="#EFF6FF"/>
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="252" height="157" rx="18" fill="url(#easyCardGrad)" stroke="#1D4ED8" stroke-width="5"/>

      <!-- Four-color EasyCard Wave Ribbon -->
      <path d="M4 112 Q75 88 145 112 T256 104 L256 124 Q180 132 130 120 T4 126 Z" fill="#2563EB" opacity="0.9"/>
      <path d="M4 124 Q85 104 155 124 T256 118 L256 138 Q175 144 125 134 T4 138 Z" fill="#16A34A" opacity="0.9"/>
      <path d="M4 136 Q95 122 165 138 T256 132 L256 148 Q175 154 120 146 T4 148 Z" fill="#F97316" opacity="0.92"/>

      <!-- Badge -->
      <rect x="20" y="18" width="84" height="30" rx="8" fill="#EC4899"/>
      <text x="62" y="39" text-anchor="middle" font-size="16" font-weight="900" fill="#FFFFFF" font-family="sans-serif">愛心卡</text>

      <!-- Card Title -->
      <text x="20" y="84" font-size="30" font-weight="900" fill="#1E3A8A" font-family="sans-serif">悠遊卡</text>
      <text x="122" y="82" font-size="16" font-weight="800" fill="#64748B" font-family="sans-serif">EASYCARD</text>

      <!-- Contactless Icon -->
      <circle cx="222" cy="40" r="18" fill="#DBEAFE"/>
      <path d="M214 40 A10 10 0 0 1 230 40" fill="none" stroke="#1D4ED8" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M210 34 A16 16 0 0 1 234 34" fill="none" stroke="#1D4ED8" stroke-width="3.5" stroke-linecap="round"/>
    </svg>
  `;
}

/**
 * Taipei Bus Interior (Empty Seat + Yellow Handrail / Hanging Straps)
 */
export function svgBusInterior({ seatSelected = false, gripSelected = false, moving = false } = {}) {
  return `
    <svg viewBox="0 0 420 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="公車車廂座位與扶手">
      <!-- Cabin Wall & Window -->
      <rect width="420" height="240" fill="#F1F5F9"/>
      <rect x="20" y="22" width="380" height="106" rx="14" fill="#BAE6FD" stroke="#475569" stroke-width="5"/>

      <!-- Outside Street Trees / Motion lines -->
      <circle cx="95" cy="95" r="24" fill="#4ADE80"/>
      <rect x="90" y="112" width="10" height="14" fill="#92400E"/>
      <circle cx="315" cy="92" r="28" fill="#22C55E"/>
      <rect x="310" y="112" width="10" height="14" fill="#92400E"/>
      ${
        moving
          ? `
            <line x1="145" y1="54" x2="210" y2="54" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.85"/>
            <line x1="190" y1="76" x2="265" y2="76" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.85"/>
          `
          : ''
      }

      <!-- Upper Yellow Handrail Bar -->
      <rect x="16" y="14" width="388" height="12" rx="6" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>

      <!-- Vertical Yellow Handrail Pole -->
      <rect x="280" y="22" width="14" height="218" fill="${gripSelected ? '#16A34A' : '#FACC15'}" stroke="#854D0E" stroke-width="2"/>

      <!-- Hanging Hand Straps -->
      <g>
        <line x1="215" y1="26" x2="215" y2="66" stroke="#334155" stroke-width="4"/>
        <circle cx="215" cy="80" r="16" fill="none" stroke="${gripSelected ? '#16A34A' : '#F59E0B'}" stroke-width="7"/>
        <line x1="340" y1="26" x2="340" y2="66" stroke="#334155" stroke-width="4"/>
        <circle cx="340" cy="80" r="16" fill="none" stroke="${gripSelected ? '#16A34A' : '#F59E0B'}" stroke-width="7"/>
      </g>

      <!-- Empty Bus Seat (Left) -->
      <g>
        <rect x="48" y="122" width="96" height="62" rx="14" fill="${seatSelected ? '#16A34A' : '#2563EB'}" stroke="#1E3A8A" stroke-width="4"/>
        <rect x="42" y="176" width="108" height="28" rx="10" fill="${seatSelected ? '#22C55E' : '#3B82F6'}" stroke="#1E3A8A" stroke-width="4"/>
        <rect x="64" y="204" width="12" height="26" fill="#475569"/>
        <rect x="116" y="204" width="12" height="26" fill="#475569"/>
        <text x="96" y="160" text-anchor="middle" font-size="18" font-weight="900" fill="#FFFFFF" font-family="sans-serif">${seatSelected ? '已坐好' : '空座位'}</text>
      </g>

      <!-- Floor -->
      <rect y="224" width="420" height="16" fill="#94A3B8"/>
    </svg>
  `;
}

/**
 * Classic Taipei Red Bus Stop Bell ("下車鈴") mounted on yellow pole
 */
export function svgStopBell({ pressed = false, glowing = false } = {}) {
  return `
    <svg viewBox="0 0 220 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="公車紅色下車鈴">
      <rect width="220" height="240" fill="#F8FAFC"/>
      <!-- Yellow Handrail Pole -->
      <rect x="96" y="0" width="28" height="240" fill="#FACC15" stroke="#CA8A04" stroke-width="3"/>

      <!-- Red Bell Housing -->
      <rect x="54" y="34" width="112" height="172" rx="22" fill="#DC2626" stroke="${glowing ? '#FACC15' : '#7F1D1D'}" stroke-width="${glowing ? '7' : '5'}"/>

      <!-- Top Indicator Lamp -->
      <rect x="74" y="48" width="72" height="26" rx="8" fill="${pressed ? '#FEF08A' : '#991B1B'}" stroke="#7F1D1D" stroke-width="2"/>
      <text x="110" y="66" text-anchor="middle" font-size="14" font-weight="900" fill="${pressed ? '#92400E' : '#FCA5A5'}" font-family="sans-serif">${pressed ? '已按鈴' : 'STOP'}</text>

      <!-- Round Center Push Button -->
      <circle cx="110" cy="134" r="42" fill="${pressed ? '#FACC15' : '#FFFFFF'}" stroke="#991B1B" stroke-width="5"/>
      <text x="110" y="142" text-anchor="middle" font-size="22" font-weight="900" fill="#B91C1C" font-family="sans-serif">下車鈴</text>
    </svg>
  `;
}
