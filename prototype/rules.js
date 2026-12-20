const MediaRules = (() => {
  function validDate(day) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
    const time = Date.parse(day);
    return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === day;
  }

  function createRequest(state, details, items) {
    const { item, start, end } = details;
    if (!items.some(entry => entry.id === item) || !validDate(start) || !validDate(end) || start > end) {
      throw new Error('Проверьте комплект и диапазон дат.');
    }
    const id = 'MF-' + String(state.next).padStart(3, '0');
    state.next += 1;
    const request = { id, item, start, end, status: 'pending', note: '' };
    state.requests.push(request);
    return request;
  }

  function overlaps(a, b) {
    return a.start <= b.end && b.start <= a.end;
  }

  function decide(state, request, action, note = '') {
    if (request.status !== 'pending') throw new Error('По заявке уже принято решение.');
    if (action === 'approve') {
      const conflict = state.requests.find(other => other.id !== request.id && other.item === request.item
        && ['approved', 'issued'].includes(other.status) && overlaps(other, request));
      if (conflict) throw new Error('Окно пересекается с заявкой ' + conflict.id + '.');
      request.status = 'approved';
    } else if (action === 'reject') {
      const reason = note.trim();
      if (!reason) throw new Error('Укажите причину отклонения.');
      request.status = 'rejected';
      request.note = reason;
    } else {
      throw new Error('Неизвестное действие.');
    }
    request.decisionAt = new Date().toISOString();
    record(state, request, request.status, request.decisionAt.slice(0, 10), request.note, request.decisionAt);
  }

  function record(state, request, action, day, note = '', timestamp = new Date().toISOString()) {
    state.events ??= [];
    state.events.push({ request: request.id, item: request.item, action, day, note, timestamp });
  }

  function ensureEvents(state) {
    if (Array.isArray(state.events)) return;
    state.events = [];
    const decisions = state.requests.filter(request => request.decisionAt)
      .sort((a, b) => a.decisionAt.localeCompare(b.decisionAt));
    for (const request of decisions) {
      record(state, request, request.status, request.decisionAt.slice(0, 10), request.note, request.decisionAt);
    }
  }

  function issue(state, request, day) {
    if (request.status !== 'approved') throw new Error('Сначала согласуйте заявку.');
    if (!validDate(day) || day < request.start || day > request.end) {
      throw new Error('Выдача возможна только в согласованном окне.');
    }
    const outstanding = state.requests.find(other => other.item === request.item && other.status === 'issued');
    if (outstanding) throw new Error('Комплект ещё не возвращён по ' + outstanding.id + '.');
    request.status = 'issued';
    request.issueDay = day;
    record(state, request, 'issued', day);
  }

  function returnItem(state, request, day, condition, note = '') {
    if (request.status !== 'issued') throw new Error('Сначала оформите выдачу.');
    if (!validDate(day) || day < request.issueDay) throw new Error('Дата возврата раньше выдачи или некорректна.');
    if (!['ok', 'damaged'].includes(condition)) throw new Error('Укажите состояние комплекта.');
    const details = note.trim();
    if (condition === 'damaged' && !details) throw new Error('Опишите повреждение.');
    const description = condition === 'damaged' ? 'Повреждение' : 'Исправен';
    request.status = 'returned';
    request.note = details ? description + ' · ' + details : description;
    record(state, request, 'returned', day, request.note);
  }

  function csv(events, statusNames) {
    const quote = value => {
      const text = String(value ?? '');
      const safe = /^[\s]*[=+@-]/.test(text) ? "'" + text : text;
      return '"' + safe.replaceAll('"', '""') + '"';
    };
    const headings = ['Заявка', 'Код комплекта', 'Операция', 'Дата операции', 'Отметка UTC', 'Пояснение'];
    const rows = events.map(event => [event.request, event.item, statusNames[event.action],
      event.day, event.timestamp, event.note]);
    return '\uFEFF' + [headings, ...rows].map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
  }

  return { createRequest, validDate, overlaps, decide, ensureEvents, issue, returnItem, csv };
})();

if (typeof module !== 'undefined') module.exports = MediaRules;
