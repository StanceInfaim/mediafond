const KEY = 'mediafond.v1';
const STATUS = { pending: 'На рассмотрении', approved: 'Согласовано', rejected: 'Отклонено', issued: 'Выдано', returned: 'Возвращено' };
let role = 'student';
const byId = id => document.getElementById(id);
const form = byId('request-form');
const filter = byId('status-filter');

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
MediaRules.ensureEvents(state);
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

function field(label, control) {
  const wrapper = el('label', label);
  wrapper.append(control);
  return wrapper;
}

function assetActions(request) {
  const actions = el('div', '', 'actions');
  const day = el('input');
  day.type = 'date';
  day.value = request.status === 'approved' ? request.start : request.issueDay;
  if (request.status === 'approved') {
    actions.append(field('Дата выдачи', day),
      button('Выдать', () => applyAction(
        () => MediaRules.issue(state, request, day.value), 'Выдача зарегистрирована.')));
    return actions;
  }
  const condition = el('select');
  condition.add(new Option('Исправен', 'ok'));
  condition.add(new Option('Повреждён', 'damaged'));
  const note = el('input');
  note.maxLength = 200;
  actions.append(field('Дата возврата', day), field('Состояние', condition),
    field('Пояснение к состоянию', note),
    button('Принять возврат', () => applyAction(
      () => MediaRules.returnItem(state, request, day.value, condition.value, note.value), 'Возврат зарегистрирован.')));
  return actions;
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
  if (role === 'coordinator' && ['approved', 'issued'].includes(request.status)) {
    article.append(assetActions(request));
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
  byId('filter-panel').hidden = student;
  byId('journal').hidden = student;
  byId('summary-panel').hidden = student;
  const counts = Object.fromEntries(Object.keys(STATUS).map(key => [key, 0]));
  for (const request of state.requests) counts[request.status] += 1;
  byId('summary').replaceChildren(...Object.entries(STATUS).map(([key, title]) => {
    const card = el('div', '', 'card');
    card.append(el('dt', title), el('dd', String(counts[key])));
    return card;
  }));
  byId('export').disabled = state.events.length === 0;
  const visible = student || !filter.value ? state.requests : state.requests.filter(item => item.status === filter.value);
  const cards = [...visible].reverse().map(requestCard);
  if (!cards.length && !student && filter.value) {
    const empty = el('div');
    empty.append(el('p', 'Заявок с таким статусом пока нет.'), button('Сбросить фильтр', () => {
      filter.value = '';
      render();
    }));
    cards.push(empty);
  }
  byId('requests').replaceChildren(...(cards.length ? cards : [el('p', 'Заявок пока нет.')]));
  const events = [...state.events].reverse().map(event => {
    const item = el('li');
    item.append(el('strong', STATUS[event.action]),
      el('p', formatDay(event.day) + ' · ' + event.request + ' · ' + event.item, 'meta'));
    if (event.note) item.append(el('p', event.note));
    return item;
  });
  byId('event-list').replaceChildren(...(events.length ? events : [el('li', 'Операций пока нет.')]));
}

for (const item of MEDIA_ITEMS) {
  const card = el('li');
  card.append(el('p', item.type + ' · ' + item.id, 'meta'), el('h3', item.name), el('p', item.contents));
  byId('catalog').append(card);
  form.elements.namedItem('item').add(new Option(item.name, item.id));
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

filter.add(new Option('Все статусы', ''));
for (const [status, label] of Object.entries(STATUS)) filter.add(new Option(label, status));
filter.addEventListener('change', render);
byId('export').addEventListener('click', () => {
  const csv = MediaRules.csv(state.events, STATUS);
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = el('a');
  link.href = url;
  link.download = 'mediafond-operations.csv';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

render();
