const KEY = 'mediafond.v1';
const STATUS = { pending: 'На рассмотрении', approved: 'Согласовано', rejected: 'Отклонено' };
let role = 'student';
const byId = id => document.getElementById(id);
const form = byId('request-form');

function freshState() {
  return { next: 1, requests: [] };
}

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshState();
    const saved = JSON.parse(raw);
    if (Number.isSafeInteger(saved.next) && saved.next > 0 && Array.isArray(saved.requests)) return saved;
    throw new Error('Несовместимые данные');
  } catch {
    byId('storage-warning').hidden = false;
    return freshState();
  }
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    byId('storage-warning').hidden = false;
  }
}

const state = read();
const formatDay = day => day.split('-').reverse().join('.');
const itemName = id => MEDIA_ITEMS.find(item => item.id === id)?.name ?? id;

function el(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function applyAction(action, message) {
  try {
    action();
    persist();
    render();
    byId('feedback').textContent = message;
  } catch (error) {
    byId('feedback').textContent = error.message;
  }
}

function button(label, handler) {
  const control = el('button', label);
  control.type = 'button';
  control.addEventListener('click', handler);
  return control;
}

function requestCard(request) {
  const article = el('article', '', 'card');
  article.append(el('h3', itemName(request.item)),
    el('p', request.id + ' · ' + formatDay(request.start) + ' – ' + formatDay(request.end), 'meta'),
    el('p', STATUS[request.status], 'status'));
  if (request.note) article.append(el('p', request.note));
  if (role === 'coordinator' && request.status === 'pending') {
    const actions = el('div', '', 'actions');
    const note = el('input');
    note.maxLength = 200;
    const label = el('label', 'Причина отклонения');
    label.append(note);
    actions.append(
      button('Согласовать', () => applyAction(
        () => MediaRules.decide(state, request, 'approve'), 'Заявка согласована.')),
      label,
      button('Отклонить', () => applyAction(
        () => MediaRules.decide(state, request, 'reject', note.value), 'Заявка отклонена.')));
    article.append(actions);
  }
  return article;
}

function render() {
  const student = role === 'student';
  byId('student-panel').hidden = !student;
  byId('queue-title').textContent = student ? 'Мои заявки' : 'Реестр заявок';
  for (const button of document.querySelectorAll('[data-role]')) {
    button.setAttribute('aria-pressed', String(role === button.dataset.role));
  }
  const cards = [...state.requests].reverse().map(requestCard);
  byId('requests').replaceChildren(...(cards.length ? cards : [el('p', 'Заявок пока нет.')]));
}

for (const item of MEDIA_ITEMS) {
  const card = el('li');
  card.append(el('p', item.type + ' · ' + item.id, 'meta'), el('h3', item.name), el('p', item.contents));
  byId('catalog').append(card);
  form.elements.item.add(new Option(item.name, item.id));
}

const DEMO_DAY = '2026-12-24';
form.elements.start.value = DEMO_DAY;
form.elements.end.value = DEMO_DAY;
form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const request = MediaRules.createRequest(state, Object.fromEntries(new FormData(form)), MEDIA_ITEMS);
    persist();
    render();
    byId('feedback').textContent = 'Заявка ' + request.id + ' отправлена.';
  } catch (error) {
    byId('feedback').textContent = error.message;
  }
});

for (const button of document.querySelectorAll('[data-role]')) {
  button.addEventListener('click', () => {
    role = button.dataset.role;
    byId('feedback').textContent = '';
    render();
  });
}

render();
