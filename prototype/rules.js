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

  return { createRequest, validDate };
})();

if (typeof module !== 'undefined') module.exports = MediaRules;
