"""Compare a full synthetic notebook with actual CLI output. No user files."""
import json
import os
from pathlib import Path
import subprocess
import tempfile

import tiktoken

CLI = Path(__file__).resolve().parents[1] / "skills/codex-brain/scripts/brain.mjs"
ENC = tiktoken.get_encoding("o200k_base")
TOPICS = "search billing catalog orders profile reports settings teams uploads alerts".split()
SECTIONS = ["MEMORY", "TASKS", "DECISIONS", "MAP", "CHANGES"]


def measure(text):
    return len(text.encode("utf-8")), len(ENC.encode(text))


def run(root):
    def brain(*args):
        return subprocess.check_output(
            ["node", str(CLI), *args], cwd=root,
            env={**os.environ, "GIT_DIR": str(root / "absent.git")}
        ).decode("utf-8")

    brain("init")
    folder = root / ".codex-brain"
    notes = {key: [] for key in SECTIONS}
    for topic in TOPICS:
        for feature in ["filters", "history", "export", "preview", "sync"]:
            label = f"{topic}/{feature}"
            notes["MEMORY"].append(f"Run npm test -- {label} after changing the handler.")
            notes["TASKS"].append(f"Cover the empty state in {label} before release.")
            notes["DECISIONS"].append(f"{label} uses a local cache to support offline reads.")
            notes["MAP"].append(f"src/{label}.ts handles {feature} for {topic}.")
    notes["CHANGES"].append("2026-01-01T00:00:00.000Z [local] Search tests passed. Next, profile queries.")
    files = []
    for key, rows in notes.items():
        text = f"# {key}\n" + "".join(f"- {row}\n" for row in rows)
        (folder / f"{key}.md").write_bytes(text.encode())
        files.append(text)
    baseline = "".join(files)
    print("Input        Bytes   Tokens   Lines skipped")
    print(f"All notes {measure(baseline)[0]:8} {measure(baseline)[1]:8}   0")
    budgets = json.loads((folder / "config.json").read_text())["budgets"]
    for mode in ["eco", "balanced", "deep"]:
        output = brain("context", mode, "search filters")
        size, tokens = measure(output)
        if size > budgets[mode] * 3 or "src/search/filters.ts" not in output or "LATEST |" not in output:
            raise RuntimeError(f"Budget or retrieval check failed in {mode}")
        skipped = output.partition("Skipped lines: ")[2].strip() or "0"
        print(f"{mode:9} {size:8} {tokens:8}   {skipped}")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        run(Path(tmp))
