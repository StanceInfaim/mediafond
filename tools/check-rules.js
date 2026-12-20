// Проверки бизнес-правил из T18b и T22b. Запуск из корня: node tools/check-rules.js
const assert = require('node:assert/strict');
const rules = require('../prototype/rules.js');

function approvedBooking(item, start, end) {
  const state = { next: 1, requests: [], events: [] };
  const items = [{ id: item }];
  const request = rules.createRequest(state, { item, start, end }, items);
  rules.decide(state, request, 'approve');
  return { state, request, items };
}

for (const [start, end, conflict] of [
  ['2026-12-11', '2026-12-11', true],
  ['2026-12-09', '2026-12-13', true],
  ['2026-12-09', '2026-12-09', false],
]) {
  const { state, items } = approvedBooking('CAM-01', '2026-12-10', '2026-12-12');
  const second = rules.createRequest(state, { item: 'CAM-01', start, end }, items);
  if (conflict) {
    assert.throws(() => rules.decide(state, second, 'approve'), /MF-001/);
    assert.equal(second.status, 'pending');
    assert.equal(state.events.length, 1);
  } else {
    rules.decide(state, second, 'approve');
    assert.equal(second.status, 'approved');
    assert.equal(state.events.length, 2);
  }
  console.log('CAM-01', start, end, second.status);
}

const { state, request } = approvedBooking('SND-01', '2026-12-10', '2026-12-11');
rules.issue(state, request, '2026-12-10');
assert.throws(() => rules.returnItem(state, request, '2026-12-11', 'damaged'), /повреждение/);
assert.equal(request.status, 'issued');
assert.equal(state.events.length, 2);
const note = 'Трещина у разъёма, канал 2';
rules.returnItem(state, request, '2026-12-11', 'damaged', note);
const restored = JSON.parse(JSON.stringify(state));
rules.ensureEvents(restored);
assert.equal(restored.requests[0].status, 'returned');
assert.deepEqual(restored.events.map(event => event.action), ['approved', 'issued', 'returned']);
const csv = rules.csv(restored.events, { approved: 'Согласовано', issued: 'Выдано', returned: 'Возвращено' });
assert.equal(csv.match(/"MF-001","SND-01"/g).length, 3);
assert.ok(csv.includes('"Повреждение · ' + note + '"'));
console.log('SND-01: 3 операции, описание с запятой сохранено в одном поле CSV');

const next = rules.createRequest(state, {
  item: 'SND-01', start: '2026-12-12', end: '2026-12-12'
}, [{ id: 'SND-01' }]);
rules.decide(state, next, 'approve');
rules.issue(state, next, '2026-12-12');
const later = rules.createRequest(state, {
  item: 'SND-01', start: '2026-12-13', end: '2026-12-13'
}, [{ id: 'SND-01' }]);
rules.decide(state, later, 'approve');
assert.throws(() => rules.issue(state, later, later.start), /MF-002/);
rules.returnItem(state, next, next.end, 'ok');
assert.equal(next.note, 'Исправен');
rules.issue(state, later, later.start);
assert.equal(later.status, 'issued');
rules.returnItem(state, later, later.start, 'damaged', 'Сломан "вход"');
assert.ok(rules.csv(state.events, { returned: 'Возвращено' }).includes('"Повреждение · Сломан ""вход"""'));
console.log('SND-01: повторная выдача только после возврата, кавычки CSV экранированы');
