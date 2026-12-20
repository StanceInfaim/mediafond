"""Produce the model semester EVM summary from baseline and task records."""

from collections import Counter
from plan import ROOT, RATES, load, money, rows

ITERATIONS = ROOT / "docs" / "iterations"


def main():
    packages = {p["id"]: p for p in load()}
    tasks = {item["task"]: item for item in rows(ROOT / "docs" / "planning" / "tasks.csv")}
    costs = Counter()
    seen_tasks = set()
    for entry in rows(ITERATIONS / "hours.csv"):
        key = (entry["sprint"], entry["task"])
        assert key not in seen_tasks, key
        seen_tasks.add(key)
        task = tasks[entry["task"]]
        assert packages[task["package"]]["owner"] == task["owner"], task["task"]
        costs[int(entry["sprint"])] += float(entry["hours"]) * RATES[task["owner"]]
    assert set(tasks) == {key[1] for key in seen_tasks}
    bac = sum(p["cost"] for p in packages.values())
    accepted = set()
    ac = 0
    lines = ["# Освоенный объём и velocity", "",
             "Модельный прогон. Все суммы в условных рублях. Значения EAC и VAC округлены до рубля.", "",
             "| Рубеж | PV | EV | AC | CV | SV | CPI | SPI | EAC | VAC | SP план | Velocity |",
             "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |"]
    for row in rows(ITERATIONS / "acceptance.csv"):
        sprint = int(row["sprint"])
        newly_accepted = set(row["packages_accepted"].split())
        assert not accepted & newly_accepted, row
        accepted |= newly_accepted
        pv = sum(p["cost"] for p in packages.values() if p["phase"] <= 4 + sprint)
        ev = sum(packages[id]["cost"] for id in accepted)
        ac += costs[sprint]
        cpi, spi = ev / ac, ev / pv
        eac = bac / cpi
        labels = [str(sprint), money(pv), money(ev), money(ac), money(ev-ac), money(ev-pv),
                  f"{cpi:.3f}", f"{spi:.3f}", money(eac), money(bac-eac),
                  row["story_points_plan"], row["story_points_done"]]
        lines.append("| " + " | ".join(labels) + " |")
    assert accepted == packages.keys()
    lines += ["", f"BAC — {money(bac)} ₽. Рубеж 0 — накопленный результат фаз 1–4.", "",
              "- PV — стоимость пакетов B1, которые должны быть завершены к вехе.",
              "- EV — стоимость принятых пакетов B1. Правило 0/100, без начисления за частичную готовность.",
              "- AC — затраты по записям задач и ставкам владельцев, включая незакрытые работы.",
              "- CV = EV − AC. SV = EV − PV. SV выражен в рублях освоенного объёма.",
              "- CPI = EV / AC. SPI = EV / PV.",
              "- EAC = BAC / CPI, пока предполагаем сохранение стоимостного темпа. При полном освоении BAC EAC = AC.",
              "- VAC = BAC − EAC. Управленческий резерв находится за пределами BAC.",
              "- Velocity — SP историй, принятых в этом спринте. Управленческие задачи в SP не входят.", "",
              "Исходные данные учебного расчёта — [план задач](../planning/tasks.csv), [часы по спринтам](hours.csv) и [приёмка пакетов](acceptance.csv).", "",
             "Пересчёт выполняется командой `python3 tools/evm.py` из корня репозитория."]
    (ITERATIONS / "evm.md").write_text("\n".join(lines + [""]), encoding="utf-8")


if __name__ == "__main__":
    main()
