import type { EngineInterface, Register } from 'claude-code'

// Claude Code collapses a multi-line paste into `[Pasted text #N +X lines]`
// before any plugin event sees the pasted text: the box just changes
// (`prompt.change`, origin `engine`). So this mod waits for a new placeholder,
// reads the clipboard, and if the clipboard has the placeholder's line count,
// puts the text back in its place.

// Pastes over this many lines stay collapsed.
const MAX_LINES = 200

// Temporary: say in the transcript what happened to each placeholder.
const DIAG = false

const PLACEHOLDER = /\[Pasted text #(\d+)(?: \+(\d+) lines?)?\]/g

// Placeholders already handled (expanded or skipped), by their number.
const seen = new Set<string>()

const diag = ($: EngineInterface, s: string) => {
  if (DIAG) $.ui.log(`inline-paste diag: ${s}`)
}

const expand = async ($: EngineInterface, id: string, placeholder: string, claimed: number | undefined) => {
  const clip = await $.process.run(['pbpaste'], { timeoutMs: 5000 })
  if (clip.exitCode !== 0) return diag($, `#${id}: pbpaste failed (${clip.stderr.trim()})`)

  const pasted = clip.stdout.replace(/\r\n?/g, '\n')
  const lines = pasted.split('\n').length
  // Claude Code's "+X lines" counts the line breaks or the lines: accept either.
  if (claimed !== undefined && lines !== claimed && lines !== claimed + 1) {
    return diag($, `#${id}: clipboard has ${lines} lines, placeholder says ${claimed}; left collapsed`)
  }
  if (lines > MAX_LINES) return diag($, `#${id}: ${lines} lines is over ${MAX_LINES}; left collapsed`)

  // Re-read: the person may have typed since the paste.
  const box = await $.prompt.read()
  const at = box.text.indexOf(placeholder)
  if (at === -1) return diag($, `#${id}: placeholder gone from the box before it could be expanded`)

  const text = box.text.slice(0, at) + pasted + box.text.slice(at + placeholder.length)
  const caret = box.cursor >= at + placeholder.length ? box.cursor - placeholder.length + pasted.length : box.cursor
  const filled = await $.prompt.fill({ text, mode: 'replace', cursor: caret })
  diag($, `#${id}: expanded ${lines} lines; filled=${filled.isFilled}${filled.refusal ? ` (${filled.refusal})` : ''}`)
}

export const register: Register = on => {
  on('prompt.change', ($, e, next) => {
    if (e.origin.kind === 'engine') {
      for (const m of e.text.matchAll(PLACEHOLDER)) {
        const id = m[1] ?? ''
        if (seen.has(id)) continue
        seen.add(id)
        const claimed = m[2] === undefined ? undefined : Number(m[2])
        // Not awaited: the fill raises its own prompt.change, which waits for this one.
        void expand($, id, m[0], claimed).catch(err => diag($, `#${id}: failed: ${String(err)}`))
      }
    }
    return next(e)
  })
}
