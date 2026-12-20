# Медиафонд

Учебный проект по дисциплине «Управление проектами». Студент выбирает комплект медиаоборудования и запрашивает его на нужные даты. Координатор согласует заявку с учётом пересечений, регистрирует выдачу и возврат и выгружает журнал операций.

[Сценарий демонстрации](docs/05-demo.md) · [Проверка критериев курса](docs/coverage.md) · [GitHub Issues](https://github.com/StanceInfaim/mediafond/issues)

## Команда проекта

Базовый план B1 включает 24 пакета работ и 35 задач общей трудоёмкостью 200 человеко-часов. Ссылки на участников ведут к их планам и критериям проверки.

| Участник и план | Зона ответственности | План, ч | Задачи на проверку |
| --- | --- | ---: | --- |
| [@StanceInfaim](tracker/StanceInfaim.md) | Устав, календарь, бюджет, бэклог и выпуск | 48 | [Демо](https://github.com/StanceInfaim/mediafond/issues/4), [трекер](https://github.com/StanceInfaim/mediafond/issues/5), [состав](https://github.com/StanceInfaim/mediafond/issues/6) |
| [@hxnzy](tracker/hxnzy.md) | ИСР, окружение, каталог, выдача и возврат | 56 | [Интерфейс](https://github.com/StanceInfaim/mediafond/issues/1) |
| [@s-windevil](tracker/s-windevil.md) | Методология, PERT, проверка пересечений и CSV | 50 | [Интервалы](https://github.com/StanceInfaim/mediafond/issues/2) |
| [@LainIwakura666](tracker/LainIwakura666.md) | Заинтересованные стороны, риски, Story Map и качество | 46 | [Журнал операций](https://github.com/StanceInfaim/mediafond/issues/3) |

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

## Контроль проекта

[Базовый план](docs/planning/baseline.md) задаёт сроки и бюджет. [План задач](tracker/model-tasks.csv) связывает работу участников с пакетами ИСР и пользовательскими историями.

Расчёты [освоенного объёма](docs/iterations/evm.md), [журнал изменений](docs/iterations/changes.md) и [динамика рисков](docs/iterations/risk-log.md) отражают учебный сценарий четырёх спринтов. Для фактического учёта предусмотрены [трекер](tracker/README.md) и [журнал часов](tracker/live-hours.csv).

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
