// Run against the local demo server with Playwright installed.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, firefox } = require('playwright');

async function check(engine) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const find = selector => page.locator(selector);
    const cards = find('#requests article');
    const card = id => cards.filter({ hasText: id });
    const click = (name, root = page) => root.getByRole('button', { name, exact: true }).click();
    const fits = async () => assert.ok(await page.evaluate(() =>
      document.documentElement.scrollWidth <= innerWidth), 'Горизонтальная прокрутка');
    async function submit(item, start, end = start) {
      await find('[name=item]').selectOption(item);
      await find('[name=start]').fill('2026-12-' + start);
      await find('[name=end]').fill('2026-12-' + end);
      await click('Подать заявку');
    }

    await page.goto(process.argv[2] || 'http://127.0.0.1:8000');
    assert.deepEqual(errors, []);
    assert.equal(await find('#catalog li').count(), 4);
    assert.equal(await find('[name=item] option').count(), 4);
    await submit('TRI-01', '24');
    await click('Координатор');
    await fits();
    await click('Согласовать', card('MF-001'));
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.reload();
    assert.match(await card('MF-001').innerText(), /Видеоштатив.*24\.12\.2026.*Согласовано/s);
    await fits();

    // Start the eight-step demonstration in a clean storage area.
    await page.evaluate(() => localStorage.removeItem('mediafond.v1'));
    await page.reload();
    await submit('CAM-01', '25', '24');
    assert.equal(await cards.count(), 0);
    assert.match(await find('#feedback').innerText(), /диапазон/);
    await submit('CAM-01', '24');
    await submit('CAM-01', '24');
    await page.reload();
    assert.equal(await cards.count(), 2);
    await click('Координатор');
    await click('Согласовать', card('MF-001'));
    await click('Согласовать', card('MF-002'));
    assert.match(await find('#feedback').innerText(), /MF-001/);
    await click('Отклонить', card('MF-002'));
    assert.match(await find('#feedback').innerText(), /причину/);
    await card('MF-002').locator('input').fill('Интервал занят');
    await click('Отклонить', card('MF-002'));
    await click('Студент');
    assert.match(await card('MF-002').innerText(), /Отклонено.*Интервал занят/s);
    await click('Координатор');
    await click('Выдать', card('MF-001'));
    const filter = find('#status-filter');
    await filter.selectOption('issued');
    assert.equal(await cards.count(), 1);
    await card('MF-001').locator('select').selectOption('damaged');
    await click('Принять возврат', card('MF-001'));
    assert.match(await find('#feedback').innerText(), /повреждение/);
    await card('MF-001').locator('input:not([type=date])').fill('Повреждена крышка');
    await click('Принять возврат', card('MF-001'));
    assert.equal(await cards.count(), 0);
    await click('Сбросить фильтр');
    assert.equal(await cards.count(), 2);
    const download = page.waitForEvent('download');
    await click('Скачать CSV');
    const csv = await fs.readFile(await (await download).path(), 'utf8');
    assert.equal(csv.trim().split('\r\n').length, 5);
    assert.match(csv, /"MF-001","CAM-01","Возвращено","2026-12-24".*Повреждена крышка/);

    await click('Студент');
    await submit('CAM-01', '10', '12');
    await submit('CAM-01', '12', '13');
    await submit('CAM-01', '13');
    await click('Координатор');
    await click('Согласовать', card('MF-003'));
    await page.reload();
    await click('Координатор');
    await click('Согласовать', card('MF-004'));
    assert.match(await find('#feedback').innerText(), /MF-003/);
    await click('Согласовать', card('MF-005'));
    for (const [status, count] of Object.entries({ pending: 1, approved: 2, rejected: 1, issued: 0, returned: 1 })) {
      await filter.selectOption(status);
      assert.equal(await cards.count(), count);
      assert.deepEqual(await find('#summary dd').allTextContents(), ['1', '2', '1', '0', '1']);
    }
    await filter.selectOption('');
    await fits();
    assert.deepEqual(errors, []);
    // Separate profile for the three operations of T22b.
    await page.evaluate(() => localStorage.removeItem('mediafond.v1'));
    await page.reload();
    await submit('SND-01', '10', '11');
    await click('Координатор');
    const sound = card('MF-001');
    await click('Согласовать', sound);
    const date = sound.locator('input[type=date]');
    await date.fill('2026-12-09');
    await click('Выдать', sound);
    assert.match(await find('#feedback').innerText(), /согласованном окне/);
    await date.fill('2026-12-10');
    await click('Выдать', sound);
    await date.fill('2026-12-11');
    await sound.locator('select').selectOption('damaged');
    await click('Принять возврат', sound);
    assert.equal(await find('#event-list li').count(), 2);
    const note = 'Трещина у разъёма, канал 2';
    await sound.locator('input:not([type=date])').fill(note);
    await click('Принять возврат', sound);
    await page.reload();
    await click('Координатор');
    assert.deepEqual(await find('#event-list strong').allTextContents(), ['Возвращено', 'Выдано', 'Согласовано']);
    const events = await find('#event-list .meta').allTextContents();
    assert.ok(events[0].startsWith('11.12.2026') && events[1].startsWith('10.12.2026'));
    assert.ok(events.every(line => line.endsWith('MF-001 · SND-01')));
    const report = page.waitForEvent('download');
    await click('Скачать CSV');
    const data = await fs.readFile(await (await report).path(), 'utf8');
    assert.equal(data.charCodeAt(0), 0xfeff);
    assert.equal(data.match(/"MF-001","SND-01"/g).length, 3);
    assert.ok(data.includes('"Повреждение · ' + note + '"'));
    assert.deepEqual(errors, []);
    console.log(engine.name(), browser.version(), 'OK');
  } finally {
    await browser.close();
  }
}

(async () => {
  for (const engine of [chromium, firefox]) await check(engine);
})().catch(error => { console.error(error); process.exitCode = 1; });
