"""Recalculate the base plan B1 using only the Python standard library."""

import csv
from collections import defaultdict
from datetime import date, timedelta
from math import erf, sqrt
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "planning"
RATES = {"LB": 650, "AD": 600, "IM": 700, "YY": 650}
DAILY_HOURS = 2
LIMIT = 140000
DEADLINE = 80
ORIGIN = date(2026, 9, 7)


def rows(path):
    with path.open(encoding="utf-8", newline="") as source:
        return list(csv.DictReader(source))


def save_csv(name, fields, records):
    with (OUT / name).open("w", encoding="utf-8", newline="") as target:
        writer = csv.writer(target, lineterminator="\n")
        writer.writerow(fields)
        writer.writerows(records)


def workday(n):
    weeks, days = divmod(n, 5)
    return ORIGIN + timedelta(days=weeks * 7 + days)


def money(n):
    return f"{n:,.0f}".replace(",", " ")


def load():
    packages = rows(OUT / "packages.csv")
    for package in packages:
        package["phase"] = int(package["phase"])
        o, m, p = (int(package[key]) for key in ("optimistic", "likely", "pessimistic"))
        assert 0 < o <= m <= p
        package["dependencies"] = package["predecessors"].split()
        package["hours"] = (o + 4 * m + p) / 6
        package["days"] = package["hours"] / DAILY_HOURS
        package["variance"] = ((p - o) / (6 * DAILY_HOURS)) ** 2
        package["cost"] = package["hours"] * RATES[package["owner"]]
    return packages


def network(packages):
    edges = defaultdict(dict)
    for phase in range(1, 9):
        start, end = f"F{phase}A", f"F{phase}Z"
        edges[start]["S"] = 10 * (phase - 1)
        if phase > 1:
            edges[start][f"F{phase - 1}Z"] = 0
        for work in (p for p in packages if p["phase"] == phase):
            wid = work["id"]
            edges[wid + "A"][start] = 0
            edges[wid + "A"].update({dep + "Z": 0 for dep in work["dependencies"]})
            edges[wid + "Z"][wid + "A"] = work["days"]
            edges[end][wid + "Z"] = 0
    edges["T"]["F8Z"] = 0
    return edges


def dates(edges):
    early, late, critical_prev = {"S": 0}, {}, {}
    while len(early) <= len(edges):
        ready = [n for n, incoming in edges.items() if n not in early and incoming.keys() <= early.keys()]
        if not ready:
            raise ValueError("В сети есть цикл или неизвестный предшественник")
        for node in ready:
            incoming = edges[node]
            parent = max(incoming, key=lambda a: early[a] + incoming[a])
            early[node] = early[parent] + incoming[parent]
            critical_prev[node] = parent
    late["T"] = early["T"]
    for node in reversed(early):
        for parent, duration in edges.get(node, {}).items():
            late[parent] = min(late.get(parent, float("inf")), late[node] - duration)
    critical = set()
    node = "T"
    while node != "S":
        parent = critical_prev[node]
        critical.add((parent, node))
        node = parent
    return early, late, critical


def schedule(packages):
    results, owner_free = {}, defaultdict(float)
    gate_finish = 0
    for phase in range(1, 9):
        gate_start = max(10 * (phase - 1), gate_finish)
        pending = [p for p in packages if p["phase"] == phase]
        while pending:
            ready = [p for p in pending if all(dep in results for dep in p["dependencies"])]
            if not ready:
                raise ValueError(f"Цикл в расписании фазы {phase}")
            def feasible_start(p):
                return max(gate_start, owner_free[p["owner"]],
                           *(results[dep][1] for dep in p["dependencies"]))
            p = min(ready, key=lambda work: (feasible_start(work), work["id"]))
            start = feasible_start(p)
            finish = start + p["days"]
            results[p["id"]] = start, finish
            owner_free[p["owner"]] = finish
            gate_finish = max(gate_finish, finish)
            pending.remove(p)
        if gate_finish > 10 * phase:
            raise ValueError(f"Фаза {phase} вышла из двухнедельного окна")
    return results


def write_outputs(packages, edges, early, late, critical, calendar):
    successors = defaultdict(dict)
    for node, incoming in edges.items():
        for parent, duration in incoming.items():
            successors[parent][node] = duration
    save_csv("pert-events.csv", ["event", "early_day", "late_day"],
             ((n, early[n], late[n]) for n in early))
    result = []
    for p in packages:
        wid = p["id"]
        a, z = wid + "A", wid + "Z"
        # AoA float ends at the arc's own event, before any dummy arcs.
        free = early[z] - early[a] - p["days"]
        successor_gap = min(early[n] - lag for n, lag in successors[z].items()) - early[z]
        independent = max(0, free - (late[a] - early[a]))
        result.append([wid, p["phase"], p["owner"], p["hours"], p["cost"], p["days"], round(p["variance"], 5),
                       early[a], early[z], late[z] - p["days"], late[z], late[z] - early[z], free,
                       independent, p["predecessors"], successor_gap])
    save_csv("pert-work.csv", ["id", "phase", "owner", "hours", "rub", "duration_days", "variance",
                              "ES", "EF", "LS", "LF", "total_float", "free_float", "independent_float",
                              "predecessors", "successor_gap_days"], result)
    save_csv("calendar.csv", ["id", "phase", "owner", "start_day", "finish_boundary", "first_date", "last_date", "shift"],
             ((p["id"], p["phase"], p["owner"], a, z, workday(int(a)), workday(int(z - 0.00001)),
               a - early[p["id"] + "A"])
              for p in packages for a, z in [calendar[p["id"]]]))
    graph = ["# Сеть PERT", "", "Числа на дугах — рабочие дни. Пунктиром показаны связи нулевой длительности.",
             "`A` и `Z` обозначают начало и конец. Выделена критическая цепочка одного из длиннейших путей.", "",
             "```mermaid", "flowchart LR", "    S((Старт))", "    T((Финиш))"]
    styles = []
    for node, incoming in edges.items():
        for parent, duration in incoming.items():
            connection = "-.->" if duration == 0 else f"-- {duration:g} -->"
            graph.append(f"    {parent} {connection} {node}")
            styles.append((parent, node) in critical)
    graph.extend(f"    linkStyle {idx} stroke:#b42318,stroke-width:3px" for idx, active in enumerate(styles) if active)
    (OUT / "network.md").write_text("\n".join(graph + ["```", ""]), encoding="utf-8")

    gantt = ["# Календарная диаграмма Ганта", "",
             "Дата в CSV — последний день работы включительно. В Mermaid правая граница отрезка исключительная.",
             "Веха стоит на последнем рабочем дне фазы.", "",
             "Ниже — исходный план B1. В [уточнённом расписании спринта 3](../iterations/03.md#порядок-работ) "
             "сквозной тест W22 проводится после завершения W21.", "",
             "```mermaid", "gantt", "    dateFormat YYYY-MM-DD", "    axisFormat %d.%m", "    excludes weekends"]
    for phase in range(1, 9):
        gantt.append(f"    section Фаза {phase}")
        for p in (p for p in packages if p["phase"] == phase):
            a, z = calendar[p["id"]]
            gantt.append(f"    {p['id']} {p['name']} :{p['id']}, {workday(int(a))}, {int(z-a)}d")
        gantt.append(f"    Обзор {phase} :milestone, gate{phase}, {workday(phase*10-1)}, 0d")
    (OUT / "gantt.md").write_text("\n".join(gantt + ["```", ""]), encoding="utf-8")


def summary(packages, early, critical, calendar):
    bac = sum(p["cost"] for p in packages)
    variance = sum(p["variance"] for p in packages if (p["id"] + "A", p["id"] + "Z") in critical)
    z = (DEADLINE - early["T"]) / sqrt(variance)
    probability = (1 + erf(z / sqrt(2))) / 2
    hours = sum(p["hours"] for p in packages)
    implementation = sum(p["hours"] for p in packages if p["phase"] >= 5)
    lines = ["# Сводка базового плана B1", "",
             f"- Трудоёмкость {hours:g} ч из 640 ч. Итерации реализации {implementation:g} ч из 320 ч.",
             f"- BAC {money(bac)} ₽. Резерв управления {money(LIMIT-bac)} ₽. Лимит {money(LIMIT)} ₽.",
             f"- Средняя длительность сети {early['T']:g} рабочих дней. Календарное окончание {workday(int(early['T']-1)):%d.%m.%Y}.",
             f"- Дисперсия критической цепочки {variance:.4f} дня². При пороге {DEADLINE} дней Z = {z:.3f}.",
             f"- Приближённая вероятность соблюдения срока {probability:.1%}.", "",
             "| Фаза | Дедлайн модели | План, ч | План, ₽ | Завершение с ресурсами |",
             "| --- | --- | ---: | ---: | --- |"]
    for phase in range(1, 9):
        group = [p for p in packages if p["phase"] == phase]
        finish = max(calendar[p["id"]][1] for p in group)
        lines.append(f"| {phase} | {workday(phase*10-1):%d.%m.%Y} | {sum(p['hours'] for p in group):g} | "
                     f"{money(sum(p['cost'] for p in group))} | {workday(int(finish-0.00001)):%d.%m.%Y} |")
    lines += ["", "| Владелец | Часы за семестр | Часы разработки | Пик за рабочую неделю |",
              "| --- | ---: | ---: | ---: |"]
    for owner in RATES:
        group = [p for p in packages if p["owner"] == owner]
        weekly = defaultdict(float)
        for p in group:
            a, z = calendar[p["id"]]
            for week in range(int(a // 5), int((z - 0.00001) // 5) + 1):
                weekly[week] += (min(z, (week + 1) * 5) - max(a, week * 5)) * DAILY_HOURS
        peak = max(weekly.values())
        assert peak <= 10
        lines.append(f"| {owner} | {sum(p['hours'] for p in group):g} | "
                     f"{sum(p['hours'] for p in group if p['phase'] >= 5):g} | {peak:g} |")
    (OUT / "baseline.md").write_text("\n".join(lines + [""]), encoding="utf-8")


if __name__ == "__main__":
    packages = load()
    edges = network(packages)
    early, late, critical = dates(edges)
    calendar = schedule(packages)
    write_outputs(packages, edges, early, late, critical, calendar)
    summary(packages, early, critical, calendar)
