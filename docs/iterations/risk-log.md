# Динамика рисков

[Базовый реестр R01–R12](../03-risks.md) сохраняется для сопоставления. Ниже учебный сценарий событий. P и I относятся к остаточному риску повторения после принятой меры.

| Рубеж | Риск | Что проверили или что произошло | Ответ | До → после | Следующая проверка |
| --- | --- | --- | --- | --- | --- |
| Спринт 1 | R05 | Заявку повторно открыли в том же профиле | Записали адрес и инструкцию по чистому состоянию | 2×4 → 2×4 | Перед каждым демо |
| Спринт 2 | R03 | Граничный пример потребовал перепроверки трактовки дня | Зафиксировали общую дату как пересечение, добавили соседний день в регрессию | 3×4 → 2×4 | Перед выдачей |
| Спринт 2 | R11 | Пустое состояние в наброске фильтра приняли за пропажу записей | CR-01, фильтр исключили из демо готового результата | 3×3 → 4×3 | Демо 3 |
| Спринт 3 | R11 | Повторный сценарий фильтра закрывается со сбросом | Понизили P, сохранили проверку пустой выборки | 4×3 → 1×3 | Релиз |
| Спринт 3 | R10 | Возврат с повреждением проверили на пустом пояснении | Потребовали пояснение при повреждении | 3×3 → 1×3 | Релиз |
| Спринт 4 | R07 | Выгрузка зависит от настроек табличного редактора | Добавили BOM и явный разделитель при импорте в инструкции | 3×3 → 2×3 | Передача |
| Спринт 4 | R01, R02 | Для реального курса состав и окна остаются неподтверждёнными | Передать преподавателю и назначенному заказчику на сверку | 3×5 и 4×4 без смены | До подачи |

R03 и R11 сработали в модели. R05, R10 и R07 проверялись профилактически. Для актуализации фактического реестра владелец прикладывает свидетельство и указывает дату и решение.

## Фактический учёт времени

На 20 декабря 2026 года в комментариях исполнителей найдены три записи с датой и временем по одному часу. В остальных 32 плановых задачах длительность работы не указана. Отсутствие записи не означает нулевые затраты. Модельный [журнал часов](hours.csv) используется только для учебного расчёта EVM.

| Исполнитель | Есть запись | Требуется уточнить |
| --- | --- | --- |
| StanceInfaim | — | [#4](https://github.com/StanceInfaim/mediafond/issues/4), [#6](https://github.com/StanceInfaim/mediafond/issues/6), [#9](https://github.com/StanceInfaim/mediafond/issues/9), [#14](https://github.com/StanceInfaim/mediafond/issues/14), [#17](https://github.com/StanceInfaim/mediafond/issues/17), [#26](https://github.com/StanceInfaim/mediafond/issues/26), [#27](https://github.com/StanceInfaim/mediafond/issues/27), [#35](https://github.com/StanceInfaim/mediafond/issues/35) |
| hxnzy | — | [#1](https://github.com/StanceInfaim/mediafond/issues/1), [#5](https://github.com/StanceInfaim/mediafond/issues/5), [#7](https://github.com/StanceInfaim/mediafond/issues/7), [#11](https://github.com/StanceInfaim/mediafond/issues/11), [#12](https://github.com/StanceInfaim/mediafond/issues/12), [#18](https://github.com/StanceInfaim/mediafond/issues/18), [#19](https://github.com/StanceInfaim/mediafond/issues/19), [#30](https://github.com/StanceInfaim/mediafond/issues/30), [#31](https://github.com/StanceInfaim/mediafond/issues/31) |
| s-windevil | — | [#2](https://github.com/StanceInfaim/mediafond/issues/2), [#8](https://github.com/StanceInfaim/mediafond/issues/8), [#13](https://github.com/StanceInfaim/mediafond/issues/13), [#20](https://github.com/StanceInfaim/mediafond/issues/20), [#21](https://github.com/StanceInfaim/mediafond/issues/21), [#22](https://github.com/StanceInfaim/mediafond/issues/22), [#25](https://github.com/StanceInfaim/mediafond/issues/25), [#33](https://github.com/StanceInfaim/mediafond/issues/33), [#34](https://github.com/StanceInfaim/mediafond/issues/34) |
| LainIwakura666 | [#10](https://github.com/StanceInfaim/mediafond/issues/10#issuecomment-7891438488), [#15](https://github.com/StanceInfaim/mediafond/issues/15#issuecomment-7891539191), [#16](https://github.com/StanceInfaim/mediafond/issues/16#issuecomment-7891567839) | [#3](https://github.com/StanceInfaim/mediafond/issues/3), [#23](https://github.com/StanceInfaim/mediafond/issues/23), [#24](https://github.com/StanceInfaim/mediafond/issues/24), [#28](https://github.com/StanceInfaim/mediafond/issues/28), [#29](https://github.com/StanceInfaim/mediafond/issues/29), [#32](https://github.com/StanceInfaim/mediafond/issues/32) |

Владелец риска R08 Илья Мартьянов сверяет записи с исполнителями. Каждый участник указывает в исходной задаче дату, фактически затраченное время, результат и ссылку на него. Если время восстановить нельзя, отметьте пробел. На ближайшей сверке обновите эту таблицу.
