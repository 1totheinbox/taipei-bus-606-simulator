/**
 * Taipei Bus 606 (大都會客運) route definitions, photo slots, and default settings
 * for 臺北市立臺北特殊教育學校 (北特) tablet task-analysis simulator.
 */

export const DEFAULT_ROUTES = {
  wanfang: {
    id: 'wanfang',
    label: '往萬芳社區',
    direction: '往萬芳社區',
    stops: ['市立臺北特教學校', '天母棒球場(忠誠)', '蘭雅國中'],
    defaultOriginIndex: 0,
    defaultDestIndex: 2
  },
  vgh: {
    id: 'vgh',
    label: '往榮總',
    direction: '往榮總',
    stops: ['市立臺北特教學校', '三玉宮', '齊福華廈', '齊賢華廈', '榮總'],
    defaultOriginIndex: 0,
    defaultDestIndex: 4
  }
};

export const PHOTO_SLOTS = [
  { id: 'bus_stop', label: '校門口站牌（市立臺北特教學校）' },
  { id: 'bus_606', label: '606 號公車外觀' },
  { id: 'card_reader', label: '台北公車悠遊卡刷卡機' },
  { id: 'bus_interior', label: '公車車廂座位與扶手' },
  { id: 'stop_bell', label: '車內紅色下車鈴' }
];

export const DEFAULT_SETTINGS = {
  routeId: 'wanfang',
  customOrigin: '',
  customDestination: '',
  ttsEnabled: true,
  cardInteractionMode: 'both',
  teacherPin: '1210'
};

/**
 * Computes the active trip details from the current settings.
 * Replaces the first/last stop when customOrigin / customDestination are non-empty.
 *
 * @param {Partial<typeof DEFAULT_SETTINGS>} [settings]
 * @returns {{
 *   routeId: string,
 *   direction: string,
 *   origin: string,
 *   destination: string,
 *   stops: string[],
 *   destIndex: number
 * }}
 */
export function getActiveTrip(settings = {}) {
  const merged = { ...DEFAULT_SETTINGS, ...(settings || {}) };
  const route = DEFAULT_ROUTES[merged.routeId] || DEFAULT_ROUTES.wanfang;
  const stops = [...route.stops];

  const customOrigin =
    typeof merged.customOrigin === 'string' ? merged.customOrigin.trim() : '';
  const customDestination =
    typeof merged.customDestination === 'string' ? merged.customDestination.trim() : '';

  if (customOrigin.length > 0 && stops.length > 0) {
    stops[0] = customOrigin;
  }

  if (customDestination.length > 0 && stops.length > 0) {
    stops[stops.length - 1] = customDestination;
  }

  const destIndex = Math.max(0, stops.length - 1);

  return {
    routeId: route.id,
    direction: route.direction,
    origin: stops[0] || '',
    destination: stops[destIndex] || '',
    stops,
    destIndex
  };
}
