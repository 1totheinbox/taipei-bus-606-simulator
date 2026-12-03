import { DEFAULT_SETTINGS } from './routes.js';

const SETTINGS_STORAGE_KEY = 'bus606_settings_v1';
const DB_NAME = 'Bus606SimulatorDB';
const DB_VERSION = 1;
const PHOTO_STORE_NAME = 'photos';

let dbPromise = null;
const memoryPhotoFallback = new Map();

function sanitizeSettings(raw) {
  const merged = {
    ...DEFAULT_SETTINGS,
    ...(raw && typeof raw === 'object' ? raw : {}),
  };

  if (merged.routeId !== 'wanfang' && merged.routeId !== 'vgh') {
    merged.routeId = DEFAULT_SETTINGS.routeId;
  }
  merged.customOrigin = typeof merged.customOrigin === 'string' ? merged.customOrigin.trim() : '';
  merged.customDestination =
    typeof merged.customDestination === 'string' ? merged.customDestination.trim() : '';
  merged.ttsEnabled = Boolean(merged.ttsEnabled);

  if (
    merged.cardInteractionMode !== 'both' &&
    merged.cardInteractionMode !== 'tap' &&
    merged.cardInteractionMode !== 'drag'
  ) {
    merged.cardInteractionMode = DEFAULT_SETTINGS.cardInteractionMode;
  }

  const pinStr =
    typeof merged.teacherPin === 'string' ? merged.teacherPin.trim() : String(merged.teacherPin ?? '');
  merged.teacherPin = /^\d{4}$/.test(pinStr) ? pinStr : DEFAULT_SETTINGS.teacherPin;

  return merged;
}

function readSettingsFromLocalStorage() {
  try {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.warn('[storage] 無法讀取設定，將使用預設值：', err);
    return null;
  }
}

function writeSettingsToLocalStorage(settings) {
  try {
    if (typeof localStorage === 'undefined') {
      return;
    }
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn('[storage] 無法寫入設定至 localStorage：', err);
  }
}

export async function loadSettings() {
  const stored = readSettingsFromLocalStorage();
  return sanitizeSettings(stored);
}

export async function saveSettings(partialOrFull = {}) {
  const current = await loadSettings();
  const merged = sanitizeSettings({
    ...DEFAULT_SETTINGS,
    ...current,
    ...(partialOrFull && typeof partialOrFull === 'object' ? partialOrFull : {}),
  });
  writeSettingsToLocalStorage(merged);
  return merged;
}

export async function resetSettings() {
  const fresh = sanitizeSettings(DEFAULT_SETTINGS);
  writeSettingsToLocalStorage(fresh);
  return fresh;
}

function openPhotoDatabase() {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(PHOTO_STORE_NAME)) {
          db.createObjectStore(PHOTO_STORE_NAME, { keyPath: 'id' });
        }
      };

      request.onsuccess = (event) => {
        const db = event.target.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };

      request.onerror = (event) => {
        console.warn('[storage] 無法開啟 IndexedDB，改用暫存模式：', event.target.error);
        dbPromise = null;
        resolve(null);
      };
    } catch (err) {
      console.warn('[storage] IndexedDB 初始化失敗，改用暫存模式：', err);
      dbPromise = null;
      resolve(null);
    }
  });

  return dbPromise;
}

export async function savePhoto(slotId, dataUrl) {
  if (!slotId || typeof dataUrl !== 'string') {
    throw new Error('無效的照片槽位或圖片資料');
  }

  const record = {
    id: String(slotId),
    dataUrl,
    updatedAt: Date.now(),
  };

  const db = await openPhotoDatabase();
  if (!db) {
    memoryPhotoFallback.set(record.id, record.dataUrl);
    return record;
  }

  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE_NAME, 'readwrite');
    const store = tx.objectStore(PHOTO_STORE_NAME);
    const req = store.put(record);

    req.onerror = () => reject(req.error || new Error('儲存照片失敗'));
    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error || new Error('儲存照片交易失敗'));
  });
}

export async function getPhoto(slotId) {
  if (!slotId) {
    return null;
  }
  const key = String(slotId);
  const db = await openPhotoDatabase();
  if (!db) {
    return memoryPhotoFallback.get(key) ?? null;
  }

  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE_NAME, 'readonly');
    const store = tx.objectStore(PHOTO_STORE_NAME);
    const req = store.get(key);

    req.onsuccess = () => {
      const result = req.result;
      resolve(result && typeof result.dataUrl === 'string' ? result.dataUrl : null);
    };
    req.onerror = () => reject(req.error || new Error('讀取照片失敗'));
  });
}

export async function getAllPhotos() {
  const db = await openPhotoDatabase();
  if (!db) {
    const out = {};
    for (const [id, dataUrl] of memoryPhotoFallback.entries()) {
      out[id] = dataUrl;
    }
    return out;
  }

  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE_NAME, 'readonly');
    const store = tx.objectStore(PHOTO_STORE_NAME);
    const req = store.getAll();

    req.onsuccess = () => {
      const photos = {};
      const rows = Array.isArray(req.result) ? req.result : [];
      for (const row of rows) {
        if (row && row.id && typeof row.dataUrl === 'string') {
          photos[row.id] = row.dataUrl;
        }
      }
      resolve(photos);
    };
    req.onerror = () => reject(req.error || new Error('讀取全部照片失敗'));
  });
}

export async function deletePhoto(slotId) {
  if (!slotId) {
    return;
  }
  const key = String(slotId);
  const db = await openPhotoDatabase();
  if (!db) {
    memoryPhotoFallback.delete(key);
    return;
  }

  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE_NAME, 'readwrite');
    const store = tx.objectStore(PHOTO_STORE_NAME);
    const req = store.delete(key);

    req.onerror = () => reject(req.error || new Error('刪除照片失敗'));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('刪除照片交易失敗'));
  });
}

export async function clearAllPhotos() {
  const db = await openPhotoDatabase();
  if (!db) {
    memoryPhotoFallback.clear();
    return;
  }

  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE_NAME, 'readwrite');
    const store = tx.objectStore(PHOTO_STORE_NAME);
    const req = store.clear();

    req.onerror = () => reject(req.error || new Error('清除全部照片失敗'));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('清除全部照片交易失敗'));
  });
}

export async function compressImageFile(file, maxWidth = 1000, quality = 0.82) {
  if (!file) {
    throw new Error('未選擇圖片檔案');
  }

  const rawDataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('讀取圖片檔案失敗'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('無法解析此圖片格式'));
    image.src = rawDataUrl;
  });

  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;

  if (!naturalWidth || !naturalHeight) {
    throw new Error('圖片尺寸異常');
  }

  const safeMaxWidth = Math.max(100, Number(maxWidth) || 1000);
  const scale = naturalWidth > safeMaxWidth ? safeMaxWidth / naturalWidth : 1;
  const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
  const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('無法建立圖片壓縮畫布');
  }

  // Fill white background so transparent PNGs convert cleanly to JPEG
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const safeQuality = Math.min(1, Math.max(0.1, Number(quality) || 0.82));
  const dataUrl = canvas.toDataURL('image/jpeg', safeQuality);

  return {
    dataUrl,
    width: targetWidth,
    height: targetHeight,
  };
}
