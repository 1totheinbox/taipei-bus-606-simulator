# Design System: Taipei Bus 606 Special-Ed Tablet Simulator（搭 606 號公車上下車工作分析）

**Project ID:** `projects/7260500460158045589`  
**Design System:** `ClarityEdu` (`assets/463f9ceec6914f138ca8ce8661443a1f`)  
**Target Platform:** Tablet Web App (Landscape & Portrait, `768px`–`1280px`, Taipei Special Education School / 市立臺北特教學校)  
**Reference Screens (Stitch MCP):**
1. **Screen 1 — 互動關卡主畫面 (`步驟 1：辨識 606 號公車`)**: `projects/7260500460158045589/screens/514c9129d90647dc8c83e583503aea8b`
2. **Screen 2 — 教師密碼鎖與照片管理設定頁 (`教師設定與密碼鎖定`)**: `projects/7260500460158045589/screens/bc0346d60ad94aa19c4496b3120c2cb8`

---

## 1. Visual Theme & Atmosphere

**ClarityEdu** is a high-contrast, low-distraction, sensory-calm design system built specifically for special education students practicing real-world Taipei City Bus 606 boarding and alighting task analysis on tablets. Every visual decision prioritizes **cognitive clarity**, **motor accessibility**, and **predictable spatial structure** over decorative flair.

- **Minimalist High-Contrast Functionalism:** Crisp pure-white learning surfaces (`#FFFFFF`) sit on a glare-free soft light canvas (`#F8FAFC`), separated by sharp, unmistakable solid borders (`#CBD5E1`) and deep charcoal-black typography (`#111827`).
- **Zero Distractions & Zero Motion Noise:** Strictly no decorative gradients, no artistic/display/handwritten fonts, no glassmorphic blurs, no drop shadows, and no distracting micro-animations or bouncing transitions. State changes occur instantaneously or with crisp, predictable border/fill shifts.
- **Supportive & Non-Punitive Feedback:** Learning guidance never uses harsh, alarming red error banners or punitive buzzers. Gentle hints and "try again" prompts use warm, calming amber surfaces (`#FEF3C7`) with deep earthy amber text (`#92400E`).
- **Flat, Sharp-Border Elevation:** Instead of shadows or elevation blurs, hierarchy is communicated purely through crisp surface contrast and bold solid borders (`2px` structural borders; `3px` primary blue active/focus borders).

---

## 2. Color Palette & Roles

All color pairings are calibrated for Traditional Chinese legibility on tablet screens in classroom lighting, meeting WCAG AA/AAA contrast targets.

### Core Canvas, Surface & Ink
- **Pure Light Canvas (`#F8FAFC`)** — Primary page and viewport backdrop; reduces glare while keeping white cards distinct.
- **Crisp White Surface (`#FFFFFF`)** — Interactive stage cards, header containers, modals, secondary buttons, and form inputs.
- **Muted Disabled Surface (`#F1F5F9`)** — Disabled button fills and inactive progress tracks.
- **Deep Charcoal Ink (`#111827`)** — Primary headings, step instructions, button labels on light surfaces, and form input text (**17.74:1** on `#FFFFFF`, **16.96:1** on `#F8FAFC` — WCAG AAA).
- **Slate Secondary Ink (`#475569`)** — Supporting labels, stop-list subtitles, and low-profile teacher utility labels (**7.58:1** on `#FFFFFF` — WCAG AAA).
- **Muted Slate Ink (`#64748B`)** — Disabled button text and placeholder captions (**4.34:1** on `#F1F5F9` — meets large-text AA).
- **Sharp Structural Border (`#CBD5E1`)** — `2px solid` structural outlines for all cards, secondary buttons, inputs, keypad keys, and list dividers.

### Semantic Action & Feedback Colors
- **Accessible Cobalt Blue (`#1D4ED8`)** — Primary call-to-action buttons (`是這台！`, `儲存並關閉`), active step indicator in the 8-step progress bar, active route/mode toggles, filled PIN dots, and `3px` active/focus borders (**6.70:1** with `#FFFFFF` text — WCAG AA+/AAA large).
- **Deep Cobalt Pressed (`#1E40AF`)** — Active/pressed state for primary buttons to give immediate tactile confirmation without animation.
- **Clear Progress Green (`#15803D`)** — Completed steps in the 8-step progress bar, verified answers, and positive completion accents (**5.02:1** with `#FFFFFF` text — WCAG AA/AAA large).
- **Soft Mint Success Tint (`#DCFCE7`)** — Background for positive success banners paired with Clear Progress Green (`#15803D`) text and `2px solid #15803D` border (**4.57:1** — WCAG AA).
- **Warm Gentle Amber (`#FEF3C7`)** — Background for non-punitive guidance and hint banners.
- **Deep Earthy Amber (`#92400E`)** — Text and `2px solid` border for non-punitive hint banners (**6.37:1** on `#FEF3C7` — WCAG AA+/AAA large).

### Domain-Specific Taipei Bus 606 Cues (Functional Realism Only)
- **Stop Bell Crimson (`#DC2626`)** — Reserved strictly for the physical Taipei bus red stop bell button in Step 7 (never used for punitive error messages; **4.83:1** with `#FFFFFF` text).
- **Bus LED Night Slate (`#0F172A`)** — Background for the simulated Taipei bus interior LED marquee (`看跑馬燈`, Step 6) and route header display.
- **Bus LED Amber Glow (`#FBBF24`)** — High-visibility LED dot-matrix text inside the bus marquee (**10.69:1** on `#0F172A` — WCAG AAA).

---

## 3. Typography Rules

Traditional Chinese characters have dense strokes and require clean sans-serif geometry, generous sizing, and open line-height to avoid visual crowding for special education learners.

- **Font Family:** `Noto Sans TC`, `"PingFang TC"`, `"Microsoft JhengHei"`, `"Heiti TC"`, `sans-serif`.
- **Strict Content Rules:**
  - **Traditional Chinese only (繁體中文), strictly NO zhuyin / bopomofo (無注音).**
  - **No artistic, decorative, serif, condensed, or handwritten fonts** anywhere in the application.
- **Type Scale & Roles:**

| Role | Token | Size | Weight | Line Height | Letter Spacing | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Main Instruction (Tablet)** | `headline-lg` | `32px`–`36px` (`32px` standard, `36px` max) | `700` (Bold) | `44px`–`52px` (`1.4`–`1.45`) | `0.02em` | Primary step instruction (e.g., `看到 606 號公車，就點「是這台！」`) |
| **Main Instruction (Compact)** | `headline-md` | `28px` | `700` (Bold) | `40px` (`1.43`) | `0.01em` | Step instruction on narrower portrait viewports (`768px`) |
| **Primary / Action Button** | `button-lg` | `24px`–`28px` (minimum `24px`) | `700` (Bold) | `32px`–`36px` | `0.02em` | Bottom student action buttons (`是這台！`, `舉手招手`, `下一步`), keypad digits |
| **Speaker & Secondary Controls** | `headline-sm` | `24px` | `600`–`700` | `32px`–`36px` | `0.01em` | `再聽一次` speaker button label, feedback banner text, section headers |
| **Modal & Panel Titles** | `title-lg` | `22px`–`24px` | `700` (Bold) | `32px` | `0.01em` | `教師設定密碼`, `教師設定`, photo slot titles |
| **Form Inputs & Body Copy** | `body-lg` | `20px` | `400`–`600` | `32px` (`1.6`) | `0.02em` | Teacher text inputs, stop list preview, photo upload/restore labels |
| **Compact Labels / Step Numbers** | `label-md` | `16px`–`18px` | `600`–`700` | `22px`–`24px` | `0.01em` | 8-step progress bar labels and low-profile teacher button |

> **Hard Floor:** Student-facing interactive buttons must never be smaller than **`24px`** (`28px` preferred for primary bottom actions). Main step instructions must stay within **`28px`–`36px`**. General body text never drops below `16px`.

---

## 4. Component Stylings

Every component follows the **ClarityEdu** contract: **flat plane (zero shadows, zero blurs)**, **sharp `2px` solid `#CBD5E1` borders** (`3px solid #1D4ED8` when active/focused), **soft structured corners** (`4px`–`8px`, never harsh `0px` or ambiguous full-pill blobs for rectangular buttons), **minimum `72×72px` touch targets**, and **zero distracting animations**.

### 4.1 Top 8-Step Horizontal Progress Bar (Screen 1)
- **Container:** Full-width crisp white bar (`#FFFFFF`) with a `2px solid #CBD5E1` bottom divider and zero drop shadow.
- **Step Indicators (1–8):** Horizontally aligned, evenly spaced symmetric nodes showing steps 1 through 8:
  - **Completed Step:** Filled Clear Progress Green (`#15803D`) with crisp white checkmark/number (`#FFFFFF`) and `2px solid #15803D` border.
  - **Current Active Step:** Filled Accessible Cobalt Blue (`#1D4ED8`) with crisp white number (`#FFFFFF`) and a `3px solid #1D4ED8` active ring/outline for unmistakable current-task focus.
  - **Upcoming Step:** Crisp white (`#FFFFFF`) or Muted Disabled Surface (`#F1F5F9`) with `2px solid #CBD5E1` border and `#475569` text.
- **Low-Profile Teacher Settings Trigger:** Positioned quietly in the top-right corner of the header bar (`教師設定` lock/gear icon). Uses muted contrast (`#FFFFFF` fill, `2px solid #CBD5E1` border, `#475569` icon/label) so it does not compete with the student's primary task, while retaining an accessible hit target (`>= 48×48px` minimum for teacher corner control, or `72×72px` where header height permits).

### 4.2 Instruction Bar & Oversized Speaker Button (`再聽一次`) (Screen 1)
- **Layout:** Clean horizontal bar directly below the progress bar with generous padding (`16px`–`24px`), crisp `#FFFFFF` surface, and `2px solid #CBD5E1` border (`8px` corner radius).
- **Instruction Text:** Left/center-aligned `28px`–`36px` bold `#111827` Traditional Chinese prompt.
- **Speaker Button (`再聽一次`):** Anchored predictably on the right side of the instruction bar.
  - **Dimensions:** Minimum **`72×72px`** touch target (recommended `min-height: 72px`, generous horizontal padding `20px`–`24px`).
  - **Styling:** High-contrast `#FFFFFF` background, `3px solid #1D4ED8` border (or `#1D4ED8` fill with `#FFFFFF` icon & label), clear geometric speaker icon + bold `24px` `再聽一次` label, `8px` corner radius, zero shadow.

### 4.3 Central Stage Card (Screen 1)
- **Container:** Wide, centered crisp white card (`#FFFFFF`) with a `2px solid #CBD5E1` border, softly rounded `8px` corners (`0.5rem`), `24px`–`32px` internal padding (`space-lg`), and **zero drop shadow**.
- **Visual Focal Point:** Displays the real Taipei Bus 606 scene photo (or fallback vector illustration) and interactive simulation area cleanly with zero decorative clutter, keeping the full visual intact without cropping on `1024×768` and `768×1024` viewports.
- **Interactive Selection States inside Stage:** Interactive targets (e.g., empty seat, handrail, EasyCard sensor zone, bus door) enforce `>= 72×72px` hit areas, `2px solid #CBD5E1` default borders, and switch cleanly to `3px solid #1D4ED8` (selected/active) or `3px solid #15803D` (completed) without bouncing animations.

### 4.4 Bottom Symmetric Action Buttons (Screen 1 & Screen 2)
- **Geometry:** Softly rounded rectangular corners (`8px` / `0.5rem`), **minimum height `72px`** (`80px` recommended for primary student action buttons like `是這台！` / `下一步`), minimum width `72px`, and **`>= 20px` (`1.25rem`) empty gap** between adjacent buttons.
- **Primary Button:** Accessible Cobalt Blue (`#1D4ED8`) background, pure white (`#FFFFFF`) `24px`–`28px` bold text, `2px solid #1D4ED8` border, **zero shadow** (no 3D bottom-offset shadow). Pressed state shifts flatly to `#1E40AF`.
- **Secondary Button:** Crisp white (`#FFFFFF`) background, `2px solid #CBD5E1` border, Deep Charcoal (`#111827`) `24px` bold text, **zero shadow**.
- **Success / Next-Step Button:** Clear Progress Green (`#15803D`) background, pure white (`#FFFFFF`) `24px`–`28px` bold text, `2px solid #15803D` border.
- **Disabled Button:** Muted Disabled Surface (`#F1F5F9`) background, `2px solid #CBD5E1` border, Muted Slate (`#64748B`) text, `cursor: not-allowed`.
- **Placement Rule:** Always horizontally centered or evenly split (symmetric 50%/50% for two-button pairs) in a fixed, predictable bottom zone.

### 4.5 Non-Punitive Hint & Success Banners (Screen 1)
- **Gentle Hint Banner (Non-Punitive):**
  - Background: Warm Gentle Amber (`#FEF3C7`)
  - Border: `2px solid #92400E`
  - Text: Deep Earthy Amber (`#92400E`), `22px`–`24px` bold
  - Corners: Softly rounded `8px`, zero shadow, zero shake animation.
- **Positive Success Banner:**
  - Background: Soft Mint Success Tint (`#DCFCE7`)
  - Border: `2px solid #15803D`
  - Text: Clear Progress Green (`#15803D`), `22px`–`24px` bold
  - Corners: Softly rounded `8px`, zero shadow.

### 4.6 Teacher PIN Lock Modal & Numeric Keypad (Screen 2 — Left Reference)
- **Modal Surface:** Centered crisp white card (`#FFFFFF`), `2px solid #CBD5E1` border, `8px` corner radius, `24px`–`32px` padding, **zero shadow**, over a calm high-opacity solid/dimmed backdrop (`rgba(17, 24, 39, 0.55)`, no heavy blur).
- **Header:** Bold `24px` title `教師設定密碼` with a simple lock icon.
- **4-Digit PIN Indicator Dots:** 4 centered circular indicators (`20px`–`24px` diameter, `20px` spacing):
  - Empty: `#FFFFFF` fill, `2px solid #CBD5E1` border.
  - Filled: `#1D4ED8` fill, `2px solid #1D4ED8` border.
- **3×4 Tactile Numeric Keypad (`1`–`9`, `清除`, `0`, `刪除`):**
  - Symmetric 3-column grid with `16px`–`20px` gaps.
  - Every key is at least **`72×72px`**, `#FFFFFF` fill, `2px solid #CBD5E1` border, `8px` corner radius, `#111827` `24px`–`28px` bold label, zero shadow.
  - Pressed/focused key shows `3px solid #1D4ED8` border.
- **Cancel Action:** Full-width or centered `取消` secondary button at the bottom (`>= 72px` height, `2px solid #CBD5E1` border).

### 4.7 Teacher Settings & 5-Slot Photo Manager Panel (Screen 2 — Right Reference)
- **Panel Container:** Clean crisp white surface (`#FFFFFF`), `2px solid #CBD5E1` border, `8px` corner radius, `24px`–`32px` padding, **zero shadow**, organized into clearly separated vertical sections with `20px`–`24px` spacing (`space-md` / `gutter`):
  1. **路線方向 (Route Selector):** Symmetric 2-column toggle buttons (`往萬芳社區` / `往榮總`), minimum `72px` height. Active route uses `#1D4ED8` fill with `#FFFFFF` bold text; inactive uses `#FFFFFF` fill with `2px solid #CBD5E1` border and `#111827` text. Followed by a crisp bordered stop-list preview box (`#F8FAFC` fill, `2px solid #CBD5E1` border).
  2. **自訂起訖站名稱 (Custom Origin & Destination Inputs):** Labeled text inputs (`起點站`, `訖點站`), minimum `72px` height (or generous `>= 56px`–`72px` touch height), `#FFFFFF` fill, `2px solid #CBD5E1` border, `20px` `#111827` text; focus state switches to `3px solid #1D4ED8` border.
  3. **語音播報與悠遊卡互動模式 (TTS & Interaction Mode):** Large accessible toggle switch (`>= 72px` touch area) for TTS narration, and 3 evenly-sized segmented buttons (`拖曳與點擊皆可` / `只用點擊` / `拖曳感應`, minimum `72px` height, `2px solid #CBD5E1` inactive, `#1D4ED8` active).
  4. **實景照片管理 (5-Slot Real Photo Manager):** 5 structured list rows separated by `20px` gaps and `#CBD5E1` dividers for:
     - `1. 校門口站牌（市立臺北特教學校）`
     - `2. 606 號公車外觀`
     - `3. 台北公車悠遊卡刷卡機`
     - `4. 公車車廂座位與扶手`
     - `5. 車內紅色下車鈴`
     - Each row (`min-height: 72px`) displays a crisp bordered thumbnail preview (`2px solid #CBD5E1`), bold slot label (`20px` `#111827`), an `上傳照片` button, and a `還原預設` button (generous touch targets, `2px solid #CBD5E1` border, zero shadow).
  5. **Bottom Symmetric Action Bar:** Two evenly-balanced buttons (`>= 72px` height, `20px` gap): secondary `全部還原預設圖片` (`#FFFFFF`, `2px solid #CBD5E1`, `#111827`) and primary `儲存並關閉` (`#1D4ED8`, `#FFFFFF`).

---

## 5. Layout Principles & Guardrails

- **Tablet-First Single-Task Focus:** Designed for `1024×768` (landscape) and `768×1024` (portrait) tablet viewports up to `1280px` max width. Present **one primary learning step per screen** inside a centered container—never dense multi-column dashboards or asymmetric bento grids.
- **Grid & Spacing Scale (`ClarityEdu`):**
  - Outer margins: `2rem` (`32px`) on wide tablets, tightening gracefully to `1rem` (`16px`) on compact viewports so zero horizontal overflow (`scrollWidth <= innerWidth`) occurs.
  - Grid gutters: `1.5rem` (`24px`) on tablets (`>= 768px`), `1rem` (`16px`) below `768px`.
  - Spacing tokens: `space-xs: 8px` (`0.5rem`), `space-sm: 12px` (`0.75rem`), `space-md: 20px` (`1.25rem`), `space-lg: 32px` (`2rem`), `space-xl: 48px` (`3rem`).
- **Touch Target Safety Contract:**
  - Every student interactive control (action buttons, speaker button, choice cards, keypad keys, interactive hotspots) must be at least **`72×72px`**.
  - Maintain at least **`20px` (`1.25rem`)** of empty space between adjacent interactive targets to prevent accidental double-taps.
- **Predictable Symmetry:**
  - Header progress bar always stays at the top; instruction + `再聽一次` speaker always sits above the central stage; primary action buttons always anchor symmetrically at the bottom.
- **Zero Distracting Motion:**
  - Do not use continuous floating, pulsing, bouncing, shaking, or parallax animations. Keep transitions instant (`none` or `<= 100ms` simple color/border state feedback) and respect `prefers-reduced-motion: reduce`.

---

## 6. CSS Token Alignment Summary (For Implementation)

When aligning `css/styles.css` to this `DESIGN.md`:
- **Remove shadows & blurs:** Set `--shadow-card: none; --shadow-btn: none;` and remove box-shadows/backdrop-blurs on headers, cards, buttons, and modals.
- **Sharpen corners & borders:** Use `8px` (`--radius-md: 8px; --radius-sm: 4px; --radius-lg: 8px;`) with `2px solid #CBD5E1` structural borders and `3px solid #1D4ED8` active/focus borders.
- **Align feedback colors:** Use `#FEF3C7` background with `#92400E` text & `2px solid #92400E` border for hints; `#DCFCE7` background with `#15803D` text & `2px solid #15803D` border for success.
- **Verify sizing:** Ensure main step instructions are `28px`–`36px`, student action buttons are `>= 24px` text and `>= 72px` height (keypad keys `>= 72×72px`), and adjacent button gaps are `>= 20px`.
