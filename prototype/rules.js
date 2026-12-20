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
  }

  return { createRequest, validDate, overlaps, decide };
})();

if (typeof module !== 'undefined') module.exports = MediaRules;
