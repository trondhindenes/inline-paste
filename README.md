# inline-paste

A Claude Code mod that keeps multi-line pastes editable. Claude Code collapses
them in the prompt box to `[Pasted text #N +X lines]`, so you can't read or fix
what you pasted, or what a dictation tool such as Wispr Flow typed for you,
before you send it. See [anthropics/claude-code#23134](https://github.com/anthropics/claude-code/issues/23134).

## How it works

Claude Code collapses a paste before any plugin event sees the pasted text. The
mod watches the prompt box (`prompt.change`). When a new placeholder shows up,
it reads the clipboard with `pbpaste`. If the clipboard has the line count the
placeholder shows, it puts the text back in the placeholder's place. Anything
typed around the placeholder is kept.

- Pastes over 200 lines stay collapsed (`MAX_LINES` in `hooks/register.ts`).
- If the clipboard no longer matches the paste (a tool that restores the old
  clipboard right away), the placeholder is left as it is.
- macOS only: it reads the clipboard with `pbpaste`.

## Install

```
/plugin install inline-paste --marketplace trondhindenes/inline-paste
```

Answer `y` to add the marketplace, then pick a scope.

## Developing

```
claude --plugin-dir /path/to/inline-paste
```

Set `DIAG = true` in `hooks/register.ts` to log what happens to each
placeholder to the transcript. `claude plugin validate .` checks the mod.
