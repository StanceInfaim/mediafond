"""Preview or create the active task backlog in a chosen GitHub repository."""

import argparse
import csv
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OWNERS = {"LB": "StanceInfaim", "AD": "hxnzy", "IM": "s-windevil", "YY": "LainIwakura666"}
LABELS = {
    "Сделать": ("status:todo", "D4DFEE"),
    "В процессе": ("status:doing", "FDF0AD"),
    "Сделано": ("status:done", "C5E7F6"),
    "Принято": ("status:accepted", "BBE8CC"),
}


def gh(*arguments):
    return subprocess.check_output(["gh", *arguments], text=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("repo", metavar="OWNER/REPO")
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    if not re.fullmatch(r"[a-zA-Z0-9_.-]+/[a-zA-Z0-9_.-]+", args.repo):
        parser.error("Укажите репозиторий в формате OWNER/REPO")
    with (ROOT / "tracker" / "live-tasks.csv").open(newline="", encoding="utf-8") as file:
        tasks = list(csv.DictReader(file))
    if not args.apply:
        for task in tasks:
            print(f"{task['id']}  @{OWNERS[task['owner']]}  {task['status']}  {task['title']}")
        return
    existing = gh("issue", "list", "--repo", args.repo, "--state", "all", "--limit", "1000", "--json", "title")
    issues = json.loads(existing)
    ids = {issue["title"].split("]", 1)[0].removeprefix("[") for issue in issues if issue["title"].startswith("[")}
    labels = json.loads(gh("label", "list", "--repo", args.repo, "--limit", "1000", "--json", "name"))
    present = {label["name"] for label in labels}
    for label, color in LABELS.values():
        if label not in present:
            gh("label", "create", label, "--repo", args.repo, "--color", color)
    for task in tasks:
        if task["id"] in ids:
            continue
        label = LABELS[task["status"]][0]
        body = f"Пакет ИСР {task['package']}.\n\n## Критерий\n\n{task['acceptance']}\n\n## Учёт времени\n\nДата · часы · подтверждение"
        url = gh("issue", "create", "--repo", args.repo, "--title", f"[{task['id']}] {task['title']}",
                 "--label", label, "--assignee", OWNERS[task["owner"]], "--body", body)
        print(url.strip())


if __name__ == "__main__":
    main()
