# Медиафонд

Учебный проект по дисциплине «Управление проектами». Студент выбирает комплект медиаоборудования и запрашивает его на нужные даты. Координатор согласует заявку с учётом пересечений, регистрирует выдачу и возврат и выгружает журнал операций.

[Сценарий демонстрации](docs/05-demo.md) · [Проверка критериев курса](docs/coverage.md) · [GitHub Issues](https://github.com/StanceInfaim/mediafond/issues)

## Команда и материалы

20 декабря 2026 года команда согласовала распределение 24 пакетов работ и 35 задач. В планах участников собраны документы, задачи и критерии проверки по каждой зоне ответственности.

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
| 2 | Границы проекта | [Методология](docs/02-methodology.md), [устав](docs/02-charter.md), [стороны](docs/02-stakeholders.md), [ИСР](docs/02-wbs.md) |
| 3 | Базовый план | [Оценки](docs/planning/estimates.md), [PERT](docs/03-baseline.md), [Гант](docs/planning/gantt.md), [риски](docs/03-risks.md) |
| 4 | Подготовка | [Story Map](docs/04-story-map.md), [бэклог](docs/04-backlog.md), [окружение](docs/04-environment.md) |
| 5 | Каталог и заявки | [Спринт 1](docs/iterations/01.md) |
| 6 | Решения по заявкам | [Спринт 2](docs/iterations/02.md) |
| 7 | Выдача и возврат | [Спринт 3](docs/iterations/03.md) |
| 8 | Выгрузка и передача | [Спринт 4](docs/iterations/04.md), [приёмка](docs/06-acceptance.md), [роль заказчика](docs/07-customer-role.md) |

Прогноз и итоги семестра рассчитаны на учебном сценарии. [План задач](tracker/model-tasks.csv), [освоенный объём](docs/iterations/evm.md), [изменения](docs/iterations/changes.md) и [динамика рисков](docs/iterations/risk-log.md) связаны по идентификаторам пакетов и историй. Фактические часы ведутся в [трекере](tracker/README.md).

## Запуск

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory prototype
```

Откройте `http://127.0.0.1:8000`. Переключатель ролей предназначен для локального демо. Для сквозного показа достаточно двух заявок на CAM-01 на один день.

Для проверки бронирования, возврата и выгрузки без браузера выполните `node tools/check-rules.js`. Для пересчёта календаря и отчёта выполните `python3 tools/plan.py` и `python3 tools/evm.py`.
