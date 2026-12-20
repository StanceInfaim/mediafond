# Медиафонд

Учебный проект по дисциплине «Управление проектами». Студент выбирает комплект медиаоборудования и запрашивает его на нужные даты. Координатор согласует заявку с учётом пересечений, регистрирует выдачу и возврат и выгружает журнал операций.

[Журнал проверки](docs/verification.md) · [Сценарий демонстрации](docs/05-demo.md) · [Проверка критериев курса](docs/coverage.md) · [GitHub Issues](https://github.com/StanceInfaim/mediafond/issues)

## Команда проекта

В [плане B1](docs/planning/baseline.md) 24 пакета работ, 35 задач и 200 человеко-часов. По ссылкам в таблице открываются задачи каждого участника.

| Участник | Зона ответственности | План, ч | Задачи |
| --- | --- | ---: | --- |
| Леонид Будюкин | Устав, бюджет, календарь и выпуск | 48 | [@StanceInfaim · 8](https://github.com/StanceInfaim/mediafond/issues?q=is%3Aissue+assignee%3AStanceInfaim) |
| Артем Дмитриев | ИСР, окружение, трекер и интерфейс | 56 | [@hxnzy · 9](https://github.com/StanceInfaim/mediafond/issues?q=is%3Aissue+assignee%3Ahxnzy) |
| Илья Мартьянов | Методология, PERT, бронирование и CSV | 50 | [@s-windevil · 9](https://github.com/StanceInfaim/mediafond/issues?q=is%3Aissue+assignee%3As-windevil) |
| Ярослав Янышев | Риски, Story Map и проверка качества | 46 | [@LainIwakura666 · 9](https://github.com/StanceInfaim/mediafond/issues?q=is%3Aissue+assignee%3ALainIwakura666) |

## Материалы по фазам

| Фаза | Результат | Документы |
| --- | --- | --- |
| 1 | Инициация | [Концепция и вопросы для интервью](docs/01-concept.md) |
| 2 | Границы проекта | [Методология](docs/02-methodology.md), [устав](docs/02-charter.md), [заинтересованные стороны](docs/02-stakeholders.md), [ИСР](docs/02-wbs.md) |
| 3 | Базовый план | [Оценки](docs/planning/estimates.md), [PERT](docs/03-baseline.md), [сетевой график](docs/planning/network.md), [диаграмма Ганта](docs/planning/gantt.md), [риски](docs/03-risks.md) |
| 4 | Подготовка | [Story Map](docs/04-story-map.md), [бэклог](docs/04-backlog.md), [окружение](docs/04-environment.md) |
| 5 | Каталог и заявки | [Спринт 1](docs/iterations/01.md) |
| 6 | Решения по заявкам | [Спринт 2](docs/iterations/02.md) |
| 7 | Выдача и возврат | [Спринт 3](docs/iterations/03.md) |
| 8 | Выгрузка и передача | [Спринт 4](docs/iterations/04.md), [приёмка](docs/06-acceptance.md), [роль заказчика](docs/07-customer-role.md) |

## Работа с задачами

В [GitHub Issues](https://github.com/StanceInfaim/mediafond/issues) выберите задачу по исполнителю или [фазе](https://github.com/StanceInfaim/mediafond/milestones). В карточке указаны плановые часы, материал и критерий готовности.

1. При начале работы смените метку `status:todo` на `status:doing`. Лимит — одна активная задача на участника.
2. Запишите в комментарии дату, фактическое время, результат и ссылку на документ, коммит или проверку. Передайте задачу на проверку с меткой `status:done`.
3. Проверяющий фиксирует решение. При приёмке он ставит `status:accepted` и закрывает задачу. При замечаниях возвращает её в работу.

[План задач](docs/planning/tasks.csv) связывает карточки с пакетами ИСР. [Освоенный объём](docs/iterations/evm.md), [изменения](docs/iterations/changes.md) и [динамика рисков](docs/iterations/risk-log.md) рассчитаны по учебному сценарию. Фактическое время команда фиксирует в комментариях к задачам.

## Запуск прототипа

Из корня репозитория запустите локальный сервер Python 3.

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory prototype
```

Откройте `http://127.0.0.1:8000`. Переключатель ролей предназначен для локального демо. Для сквозного показа достаточно двух заявок на CAM-01 на один день.

## Проверка и пересчёт

| Команда | Результат |
| --- | --- |
| `node tools/check-rules.js` | Проверка интервалов бронирования, возврата с повреждением и выгрузки CSV |
| `python3 tools/plan.py` | Пересчёт PERT, графика работ и бюджета |
| `python3 tools/evm.py` | Обновление отчёта по освоенному объёму и скорости команды |

### Проверка интерфейса

Запустите сервер по инструкции выше. Во втором терминале из корня проекта выполните команды ниже. Playwright нужен только для автоматической проверки. Тест использует отдельные временные профили.

```bash
npm install --no-save --package-lock=false playwright@1.60.0
npx playwright install chromium firefox
node tools/check-browser.js
```

При другом порте передайте адрес аргументом, например `node tools/check-browser.js http://127.0.0.1:8127`.
