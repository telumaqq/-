/**
 * ui.js
 * Модуль отрисовки интерфейса.
 * Отвечает за обновление DOM: статистика, прогресс-бары,
 * кольцо, журнал питания и подсказки поиска.
 */

/** Имена приёмов пищи в нужном порядке */
const MEAL_ORDER = ['Завтрак', 'Обед', 'Ужин', 'Перекус'];

/**
 * Обновить шапку с датой.
 */
export function renderDate() {
  const el = document.getElementById('date-label');
  el.textContent = new Date().toLocaleDateString('ru-RU', {
    weekday: 'long',
    day:     'numeric',
    month:   'long',
    year:    'numeric',
  });
}

/**
 * Обновить кольцо прогресса калорий и макробары.
 * @param {Object} totals — {cal, p, f, c}
 * @param {Object} goals  — {cal, p, f, c}
 */
export function renderStats(totals, goals) {
  // Кольцо калорий
  document.getElementById('ring-cal').textContent = totals.cal;
  document.getElementById('ring-sub').textContent = `из ${goals.cal}`;

  const circumference = 2 * Math.PI * 50; // r=50 → ~314.16
  const pct = Math.min(totals.cal / goals.cal, 1);
  const offset = circumference * (1 - pct);
  document.getElementById('ring-fill').style.strokeDashoffset = offset.toFixed(2);

  // Цвет кольца: зелёный → жёлтый → красный
  const ring = document.getElementById('ring-fill');
  if (pct < 0.85)       ring.style.stroke = 'var(--accent)';
  else if (pct < 1.05)  ring.style.stroke = '#facc15';
  else                  ring.style.stroke = '#f87171';

  // Макробары
  updateBar('p', totals.p, goals.p);
  updateBar('f', totals.f, goals.f);
  updateBar('c', totals.c, goals.c);
}

/**
 * Обновить один макробар.
 */
function updateBar(key, value, goal) {
  const pct = Math.min(Math.round((value / goal) * 100), 100);
  document.getElementById(`bar-${key}`).style.width = pct + '%';
  document.getElementById(`lbl-${key}`).textContent =
    `${value.toFixed(1)} / ${goal} г`;
}

/**
 * Обновить журнал питания.
 * @param {Array<Object>} entries — список записей
 * @param {Function} onDelete    — (id) => void
 */
export function renderJournal(entries, onDelete) {
  const container = document.getElementById('journal');

  if (!entries.length) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-state__icon">🥗</span>
        Пока пусто. Добавь первый продукт!
      </div>`;
    return;
  }

  container.innerHTML = MEAL_ORDER
    .map(meal => {
      const items = entries.filter(e => e.meal === meal);
      if (!items.length) return '';

      const mealCal = items.reduce((sum, e) => sum + e.cal, 0);

      const itemsHtml = items.map(entry => `
        <div class="food-item">
          <div class="food-info">
            <div class="food-name">${escapeHtml(entry.name)}</div>
            <div class="food-meta">
              ${entry.grams}г &nbsp;·&nbsp;
              Б ${entry.p}&nbsp; Ж ${entry.f}&nbsp; У ${entry.c}
            </div>
          </div>
          <div class="food-right">
            <span class="food-cal-badge">${entry.cal}</span>
            <button class="btn-del" data-id="${entry.id}" aria-label="Удалить запись">✕</button>
          </div>
        </div>`).join('');

      return `
        <div class="meal-group">
          <div class="meal-header">
            <span class="meal-name">${meal}</span>
            <span class="meal-cal">${mealCal} ккал</span>
          </div>
          ${itemsHtml}
        </div>`;
    })
    .join('');

  // Навесить обработчики удаления
  container.querySelectorAll('.btn-del').forEach(btn => {
    btn.addEventListener('click', () => onDelete(Number(btn.dataset.id)));
  });
}

/**
 * Отрисовать выпадающий список подсказок.
 * @param {Array<Object>} results  — отфильтрованные продукты
 * @param {Function}      onSelect — (food) => void
 */
export function renderSuggestions(results, onSelect) {
  const box = document.getElementById('suggestions');

  if (!results.length) {
    box.classList.remove('open');
    box.innerHTML = '';
    return;
  }

  box.innerHTML = results.map((food, i) => `
    <li class="suggestion-item" data-index="${i}" role="option">
      <span>${escapeHtml(food.name)}</span>
      <span class="suggestion-cal">${food.cal} ккал/100г</span>
    </li>`).join('');

  box.classList.add('open');

  box.querySelectorAll('.suggestion-item').forEach((el, i) => {
    el.addEventListener('click', () => onSelect(results[i]));
  });
}

/**
 * Показать выбранный продукт в поле-подсказке.
 * @param {Object|null} food
 */
export function renderSelectedInfo(food) {
  const el = document.getElementById('selected-info');
  el.textContent = food
    ? `${food.cal} ккал · Б: ${food.p} г · Ж: ${food.f} г · У: ${food.c} г (на 100 г)`
    : '';
}

/**
 * Показать всплывающее уведомление.
 * @param {string} msg
 */
export function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2300);
}

/** Экранировать HTML-символы в строке. */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
