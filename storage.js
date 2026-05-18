/**
 * storage.js
 * Модуль для работы с localStorage.
 * Хранит записи о еде и пользовательские цели.
 */

const KEYS = {
  ENTRIES: 'caltrack_entries',
  GOALS:   'caltrack_goals',
};

/** Дефолтные цели (ккал и БЖУ в граммах) */
export const DEFAULT_GOALS = {
  cal: 2000,
  p:   120,
  f:   65,
  c:   250,
};

/**
 * Загрузить записи о еде из localStorage.
 * @returns {Array<Object>} массив записей
 */
export function loadEntries() {
  try {
    const raw = localStorage.getItem(KEYS.ENTRIES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Сохранить записи о еде в localStorage.
 * @param {Array<Object>} entries
 */
export function saveEntries(entries) {
  localStorage.setItem(KEYS.ENTRIES, JSON.stringify(entries));
}

/**
 * Загрузить цели из localStorage.
 * @returns {Object} цели {cal, p, f, c}
 */
export function loadGoals() {
  try {
    const raw = localStorage.getItem(KEYS.GOALS);
    return raw ? { ...DEFAULT_GOALS, ...JSON.parse(raw) } : { ...DEFAULT_GOALS };
  } catch {
    return { ...DEFAULT_GOALS };
  }
}

/**
 * Сохранить цели в localStorage.
 * @param {Object} goals
 */
export function saveGoals(goals) {
  localStorage.setItem(KEYS.GOALS, JSON.stringify(goals));
}
