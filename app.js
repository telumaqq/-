/**
 * app.js
 * Главный модуль приложения CalTrack.
 * Инициализирует состояние, связывает UI и бизнес-логику,
 * экспортирует объект App в глобальную область для доступа из HTML.
 */

import { FOODS }                        from './foods.js';
import { loadEntries, saveEntries,
         loadGoals,   saveGoals }        from './storage.js';
import { renderDate, renderStats,
         renderJournal, renderSuggestions,
         renderSelectedInfo, showToast } from './ui.js';

/* ============================================================
   Состояние
   ============================================================ */

/** @type {Array<Object>} Список записей о еде за день */
let entries = loadEntries();

/** @type {Object} Дневные цели {cal, p, f, c} */
let goals = loadGoals();

/** @type {Object|null} Текущий выбранный продукт из базы */
let selectedFood = null;

/* ============================================================
   Вычисление итогов
   ============================================================ */

/**
 * Суммировать КБЖУ по всем записям.
 * @returns {{cal:number, p:number, f:number, c:number}}
 */
function calcTotals() {
  return entries.reduce(
    (acc, e) => ({
      cal: acc.cal + e.cal,
      p:   +(acc.p + e.p).toFixed(1),
      f:   +(acc.f + e.f).toFixed(1),
      c:   +(acc.c + e.c).toFixed(1),
    }),
    { cal: 0, p: 0, f: 0, c: 0 }
  );
}

/* ============================================================
   Сохранение и перерисовка
   ============================================================ */

/**
 * Сохранить entries в localStorage и обновить весь UI.
 */
function persist() {
  saveEntries(entries);
  const totals = calcTotals();
  renderStats(totals, goals);
  renderJournal(entries, deleteEntry);
}

/* ============================================================
   Публичные методы (доступны из HTML через App.*)
   ============================================================ */

/**
 * Добавить продукт из базы данных.
 */
function addFromDb() {
  if (!selectedFood) {
    showToast('Выберите продукт из списка');
    return;
  }

  const amount = parseFloat(document.getElementById('amount').value) || 100;
  const meal   = document.getElementById('meal-sel').value;
  const k      = amount / 100;

  entries.push({
    id:    Date.now(),
    name:  selectedFood.name,
    meal,
    grams: amount,
    unit:  'г',
    cal:   Math.round(selectedFood.cal * k),
    p:     +(selectedFood.p * k).toFixed(1),
    f:     +(selectedFood.f * k).toFixed(1),
    c:     +(selectedFood.c * k).toFixed(1),
  });

  persist();
  showToast(`✓ ${selectedFood.name} добавлен`);

  document.getElementById('search-input').value = '';
  renderSuggestions([], null);
  renderSelectedInfo(null);
  selectedFood = null;
}

/**
 * Удалить запись по ID.
 * @param {number} id
 */
function deleteEntry(id) {
  entries = entries.filter(e => e.id !== id);
  persist();
}

/**
 * Открыть модальное окно настройки цели.
 */
function openGoalModal() {
  const modal = document.getElementById('goal-modal');
  document.getElementById('g-cal').value = goals.cal;
  document.getElementById('g-p').value   = goals.p;
  document.getElementById('g-f').value   = goals.f;
  document.getElementById('g-c').value   = goals.c;
  modal.hidden = false;
}

/**
 * Закрыть модальное окно.
 */
function closeGoalModal() {
  document.getElementById('goal-modal').hidden = true;
}

/**
 * Сохранить новые цели.
 */
function saveGoalsFn() {
  goals = {
    cal: parseFloat(document.getElementById('g-cal').value) || 2000,
    p:   parseFloat(document.getElementById('g-p').value)   || 120,
    f:   parseFloat(document.getElementById('g-f').value)   || 65,
    c:   parseFloat(document.getElementById('g-c').value)   || 250,
  };
  saveGoals(goals);
  closeGoalModal();
  renderStats(calcTotals(), goals);
  showToast('✓ Цели обновлены');
}

/**
 * Очистить все записи за день.
 */
function clearDay() {
  if (!entries.length) return;
  if (!confirm('Очистить все записи за сегодня?')) return;
  entries = [];
  persist();
  showToast('День очищен');
}

/* ============================================================
   Поиск по базе
   ============================================================ */

/**
 * Обработать ввод в поле поиска.
 */
function onSearch() {
  const q = document.getElementById('search-input').value.trim().toLowerCase();

  if (!q) {
    renderSuggestions([], null);
    renderSelectedInfo(null);
    selectedFood = null;
    return;
  }

  // Поиск: сначала совпадения с начала строки, потом вхождения в середине
  const results = FOODS
    .filter(f => f.name.toLowerCase().includes(q))
    .sort((a, b) => {
      const aStart = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStart = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      return aStart - bStart;
    })
    .slice(0, 8);

  renderSuggestions(results, food => {
    selectedFood = food;
    document.getElementById('search-input').value = food.name;
    renderSuggestions([], null);
    renderSelectedInfo(food);
  });
}

/* ============================================================
   Инициализация
   ============================================================ */

function init() {
  renderDate();
  renderStats(calcTotals(), goals);
  renderJournal(entries, deleteEntry);

  // Поиск
  document.getElementById('search-input')
    .addEventListener('input', onSearch);

  // Скрыть подсказки при клике вне
  document.addEventListener('click', e => {
    if (!e.target.closest('.search-wrap') &&
        !e.target.closest('.suggestions')) {
      renderSuggestions([], null);
    }
  });

  // Кнопки шапки
  document.getElementById('btn-clear')
    .addEventListener('click', clearDay);
  document.getElementById('btn-goal-edit')
    .addEventListener('click', openGoalModal);

  // Закрыть модалку по оверлею
  document.getElementById('goal-modal')
    .addEventListener('click', e => {
      if (e.target === e.currentTarget) closeGoalModal();
    });
}

// Запуск
init();

/* ============================================================
   Экспорт в глобальную область (для вызовов из HTML onclick)
   ============================================================ */
window.App = {
  addFromDb,
  openGoalModal,
  closeGoalModal,
  saveGoals: saveGoalsFn,
};
