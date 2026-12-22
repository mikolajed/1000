"""Check the project's relative Markdown links and decision index. Standard library only."""

import re
import sys
from datetime import date
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
RECORDS = ROOT / "docs/decisions"
SERIES = ("adr", "ddr", "gdr", "pdr", "rdr", "sdr")
files = [*ROOT.glob("*.md"), *(ROOT / "docs").rglob("*.md"),
         *(ROOT / ".github").rglob("*.md")]
docs = {file: file.read_text(encoding="utf-8") for file in files}
errors = []


def check(ok, path, message):
    if not ok:
        errors.append(f"{path.relative_to(ROOT)}: {message}")


def prose(text):
    """Skip fenced examples and template comments."""
    return re.sub(r"```.*?```|<!--.*?-->", "", text, flags=re.S)


def anchors(text):
    headings = re.findall(r"^#{1,6} +(.+)$", prose(text), re.M)
    return {re.sub(r"[^\w -]", "", h.lower()).replace(" ", "-") for h in headings}


links = 0
targets = {path: set() for path in docs}
for path, text in docs.items():
    body = re.sub(r"`[^`\n]*`", "", prose(text))
    for href in re.findall(r"\]\(([^)]+)\)", body):
        url = urlsplit(href)
        if url.scheme or url.netloc:
            continue
        links += 1
        target = (path.parent / unquote(url.path)).resolve() if url.path else path
        targets[path].add(target)
        check(ROOT in target.parents and target.is_file(), path, f"broken link {href}")
        if url.fragment:
            check(unquote(url.fragment) in anchors(docs.get(target, "")), path,
                  f"unknown heading {href}")

index = RECORDS / "README.md"
if index not in docs:
    sys.exit("Missing docs/decisions/README.md")
rows = re.findall(r"^\| \[([A-Z]+-\d+)\]\(([^)]+)\) \| (\w+) \|", docs[index], re.M)
expected = {}
for series in SERIES:
    folder = RECORDS / series
    check(folder / "template.md" in docs, index, f"missing {series} template")
    for path in folder.glob("*.md"):
        if path.name == "template.md":
            continue
        name = path.relative_to(RECORDS).as_posix()
        ident = series.upper() + "-" + path.stem.split("-")[0]
        check(re.fullmatch(r"\d{4}-[a-z0-9-]+", path.stem), path, "invalid filename")
        check(ident not in expected, path, f"duplicate ID {ident}")
        check(docs[path].startswith(f"# {ident} — "), path, f"expected heading {ident}")
        statuses = re.findall(r"^\*\*Status\*\* — (\w+)$", docs[path], re.M)
        allowed = {"Draft", "Complete"} if series == "rdr" else {
            "Proposed", "Accepted", "Rejected", "Deferred"}
        if len(statuses) != 1 or statuses[0] not in allowed | {"Superseded"}:
            check(False, path, "missing or invalid status")
            continue
        if series != "rdr":
            decisions = re.findall(r"^\*\*Maintainer decision and date\*\* — (.+)$",
                                   docs[path], re.M)
            status = statuses[0]
            if status == "Proposed":
                check(decisions == ["Pending"], path, "proposal must have a pending decision")
            else:
                # Preserve the original acceptance when a later record replaces it.
                action = "Accepted" if status == "Superseded" else status
                decision = decisions[0] if len(decisions) == 1 else ""
                match = re.fullmatch(
                    rf"(\d{{4}}-\d{{2}}-\d{{2}}) — {action} {ident} — \S.*", decision)
                check(match, path, f"missing explicit {action} entry for {ident} with date and source")
                if match:
                    try:
                        date.fromisoformat(match[1])
                    except ValueError:
                        check(False, path, "invalid decision date")
        expected[ident] = (name, statuses[0])
        check((ident, name, statuses[0]) in rows, index, f"missing or incorrect {ident} row")
records = {RECORDS / name: status for name, status in expected.values()}
for path, status in records.items():
    if status == "Superseded":
        replacements = (other for other in targets[path] if other.parent == path.parent
                        and other.name > path.name
                        and records.get(other) in {"Accepted", "Complete", "Superseded"})
        check(any(path in targets[other] for other in replacements),
              path, "missing two-way replacement link")
for ident, name, status in rows:
    check(expected.get(ident) == (name, status), index, f"unexpected row for {ident}")
check(len(rows) == len(expected), index, "index and record counts differ")

if errors:
    sys.exit("\n".join(errors))
print(f"Checked {len(docs)} Markdown files, {links} local links, {len(expected)} records.")
