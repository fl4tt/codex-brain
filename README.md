# Codex Brain

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Pick up where you left off in a new Codex chat.** Codex Brain saves project decisions, open tasks, and key file paths in local Markdown files. When you resume work, it brings up relevant notes and shows which files have changed.

## Installation

Use Node.js 22 or later. Git is optional for everyday use. There are no package dependencies.

Run this command from the downloaded repository folder.

```sh
node install.mjs
```

The installer copies three files to your [Codex skills directory](https://developers.openai.com/codex/skills/) at `~/.agents/skills/codex-brain`. It preserves existing installations. To upgrade, move the old skill folder elsewhere and run the installer again. If the skill doesn't appear in Codex, restart Codex.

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

## License

Copyright (c) 2026 fl4tt. Released under the [MIT License](LICENSE).
