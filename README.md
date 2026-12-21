# inline-paste

A [Claude Code](https://code.claude.com) plugin that keeps pasted text
readable and editable in the prompt box.

When you paste several lines into Claude Code, the prompt box shows only a
placeholder like `[Pasted text #2 +19 lines]`. You can't read what you pasted,
fix a typo in it, or check what a dictation tool (Wispr Flow, Typeless,
SuperWhisper and others paste their text) wrote for you before you send it.
Claude Code has no setting to turn this off
([anthropics/claude-code#23134](https://github.com/anthropics/claude-code/issues/23134)).

With this plugin installed, the placeholder is swapped back for the text you
pasted, as ordinary lines you can edit.

## Install

In Claude Code, run:

```
/plugin install inline-paste --marketplace trondhindenes/inline-paste
```

Answer `y` to add the marketplace, then pick a scope. It works from the next
paste on; nothing to configure.

To remove it: `/plugin uninstall inline-paste`.

## Requirements

- macOS: the plugin reads the clipboard with `pbpaste`.
- Built and tested on Claude Code 2.1.353, in the terminal (CLI).

## How it works

Claude Code collapses a paste before any plugin sees the pasted text. The
plugin watches the prompt box instead. When a new `[Pasted text #N +X lines]`
placeholder appears, it reads the clipboard. If the clipboard has the number of
lines the placeholder names, it puts that text in the placeholder's place.
Anything you typed before or after the placeholder stays where it was.

You may see the placeholder for a moment before the text replaces it.

## Limits

- Pastes over 200 lines stay collapsed, so a huge log doesn't fill the box.
  Change `MAX_LINES` in `hooks/register.ts` to move the cutoff.
- If the clipboard no longer holds what was pasted (some tools put your old
  clipboard back right after pasting), the line counts don't match and the
  placeholder is left alone.

## Developing

Run Claude Code with the plugin loaded straight from a checkout:

```
claude --plugin-dir /path/to/inline-paste
```

Set `DIAG = true` in `hooks/register.ts` to log what happens to each
placeholder in the transcript. `claude plugin validate .` checks the plugin.

## License

[MIT](LICENSE)
