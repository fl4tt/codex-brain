# ![Codex Brain — Pick up where you left off](docs/banner.svg)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-25734d.svg)](https://nodejs.org/)
[![Release](https://img.shields.io/github/v/release/fl4tt/codex-brain)](https://github.com/fl4tt/codex-brain/releases/latest)

**English** · [Türkçe](docs/README.tr.md) · [简体中文](docs/README.zh-CN.md)

Codex Brain is a skill that helps Codex resume a project in a new chat. It keeps decisions, open tasks, and file paths in local Markdown. Ask about a feature and the helper returns relevant notes, the latest checkpoint, and Git changes within a configurable budget.

![CLI demo showing a saved search checkpoint and its retrieval in a new session](docs/demo.gif)

[Quick start](#installation) · [Benchmark](#benchmark) · [CLI](#command-line) · [Privacy](#privacy-and-limitations)

## Installation

Use Node.js 22 or later. Git is optional for everyday use. There are no package dependencies.

With Git installed, run this in Bash, Zsh, or PowerShell 7 from a folder where you want to keep the source.

```sh
git clone --depth 1 https://github.com/fl4tt/codex-brain.git && node codex-brain/install.mjs
```

Or [download the ZIP](https://github.com/fl4tt/codex-brain/releases/latest/download/codex-brain.zip), extract it, and run this from the folder containing `install.mjs`.

```sh
node install.mjs
```

The installer copies the skill, helper, interface metadata, logo, and license to your [Codex skills directory](https://developers.openai.com/codex/skills/) at `~/.agents/skills/codex-brain`. It preserves existing installations. To upgrade, move the old skill folder elsewhere and run the new installer. If the skill doesn't appear in Codex, restart Codex.

## Try it in two chats

Open your project in Codex and ask it to save the essentials.

> $codex-brain Set up memory for this project. Save the entry points and the test command. Our next task is to speed up the search page.

Start a new chat in the same project folder.

> $codex-brain Use eco mode to summarize where we left off on the search page and what's changed since then.

When you finish a task, save a checkpoint.

> $codex-brain Remove completed tasks and save the test result and next step.

Codex writes summaries while the skill is active. The helper has no background process, access to chat history, or trigger when a session ends. Only saved notes carry over between chats.

## Context budgets

| Mode | Estimated tokens | Maximum UTF-8 bytes | Best for |
| --- | ---: | ---: | --- |
| eco | 400 | 1,200 | Quick handoffs |
| balanced | 1,000 | 3,000 | Everyday work (default) |
| deep | 2,500 | 7,500 | Tasks spanning multiple modules |

The budget applies only to the output of `context`. The helper estimates one token per three UTF-8 bytes. Actual token counts vary by text and model. Skill instructions, other tool output, and responses also consume context. Token savings vary by task.

The helper prioritizes the latest checkpoint and Git information. Keywords move matching notes higher in the results. Long checkpoints may be shortened. If you see `Skipped lines`, try more specific keywords or increase the budget.

Edit `.codex-brain/config.json` to change the defaults.

| Setting | Allowed values | Default |
| --- | --- | --- |
| `mode` | `eco`, `balanced`, `deep` | `balanced` |
| `budgets` | 64 to 50,000 estimated tokens per mode | See the table above |
| `keepChanges` | 1 to 500 checkpoints | 12 |

## Benchmark

How much text comes back for a single query? We compared the full text of five Markdown files with the helper's output for `search filters` on the same 201 synthetic notes.

| Input | UTF-8 bytes | Tokens (`o200k_base`) | Lines skipped |
| --- | ---: | ---: | ---: |
| All notes | 11,724 | 2,438 | 0 |
| Eco | 1,184 | 272 | 185 |
| Balanced | 2,965 | 661 | 159 |
| Deep | 7,484 | 1,629 | 89 |

All three modes returned the checkpoint and `src/search/filters.ts`. Smaller outputs omit more notes. This measures retrieved text for one synthetic query. It does not measure total chat cost, answer quality, or how much context Codex would normally read.

<details>
<summary>Reproduce the benchmark</summary>

Run these commands in a Python virtual environment with Node.js available.

```sh
python -m pip install tiktoken==0.14.0
python benchmarks/context.py
```

The [script](benchmarks/context.py) creates a temporary notebook, disables Git discovery for that fixture, and checks the byte cap and two expected results per mode. The tokenizer may download its vocabulary on first use. Python and tiktoken are only needed for this benchmark.

</details>

## Command line

Run this PowerShell example from the root of your project. For Bash or Zsh, replace the first line with `brain="$HOME/.agents/skills/codex-brain/scripts/brain.mjs"`.

```powershell
$brain = "$HOME/.agents/skills/codex-brain/scripts/brain.mjs"
node "$brain" init
node "$brain" add MEMORY "Run tests with npm test"
node "$brain" add MAP "src/search.ts — search entry point"
node "$brain" add DECISIONS "Use a local index for offline search"
node "$brain" add TASKS "Add a test for empty queries"
node "$brain" context eco "search"
node "$brain" remove TASKS "Add a test for empty queries"
node "$brain" checkpoint "The empty query test passed. Next, measure search performance."
node "$brain" clean
```

Each section has a matching Markdown file, such as `TASKS.md`. Keep each note on one line. The `remove` command requires an exact match. The `clean` command removes duplicate lines and trims `CHANGES.md` to the configured history limit.

If an interrupted write leaves a lock behind, first check that no other process is writing to the project memory. Then remove only `.codex-brain/.lock`.

## Privacy and limitations

- Notes are plain text files in your project's `.codex-brain/` folder. Its own `.gitignore` keeps new files out of ordinary Git staging. Already tracked files and forced additions are exceptions.
- The helper makes no network requests. Notes and file names retrieved by Codex enter the model's context. Keep secrets out of notes and verify any notes you receive from others.
- With Git available, the helper lists paths that changed between the last checkpoint's commit and the current `HEAD`, along with pending changes in the working tree. It doesn't save snapshots of uncommitted edits. Without Git, you can still use saved notes.
- To uninstall the skill, remove its installation folder. Each project keeps its own memory. To reset a project, back up its `.codex-brain/` folder and move it outside the project.

## Tests

Run `node --test tests/brain.test.mjs` from the repository root. The tests use temporary directories and require Git.

For GitHub Actions, copy the [optional workflow template](docs/tests.yml.example) to `.github/workflows/tests.yml` in a repository where you have workflow permissions. It runs the tests on Linux and Windows with Node.js 22 and 24.

## Contributing

Found a missing note or an unexpected match? [Open an issue](https://github.com/fl4tt/codex-brain/issues/new) with a small synthetic example, the mode, the query, and the expected result. Keep private project notes out of reports.

[View star history](https://www.star-history.com/#fl4tt/codex-brain&Date)

## License

Copyright (c) 2026 fl4tt. Released under the [MIT License](LICENSE).
