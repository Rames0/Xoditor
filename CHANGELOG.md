# Changelog

## 1.2.2

Security and reliability maintenance release. Upgrading is recommended for every site that loads
content it does not fully control.

### Security

- Fixed script execution in the print window in Chromium, through a declarative
  shadow root (`<template shadowrootmode>`) in the document HTML.
- Fixed script execution through `insertMarkup()` in Firefox, using a crafted
  `<noscript>` element.

### Behavior change

- `<template>` and `<noscript>` elements are now removed together with
  everything inside them when HTML is loaded, inserted, pasted, dropped or edited
  in source view. This is intentional and has no opt-out. Saving a document that
  contained them stores it without them. Ordinary HTML document templates are
  not affected.

### Fixed

- `@supports` rules in template CSS apply in the editing view. They were
  rewritten as `@media` rules, which never matched. Exported CSS was not affected.
- `destroy()` removes an open Word Count dialog, and no longer keeps the editor in
  memory until the next click when a toolbar dropdown was open.

### Known limitations

- In template CSS, `@layer` rules and selectors with a comma inside an attribute
  value do not apply in the editing view. `getContent()` and exports keep them.

## 1.2.1

- Rewrote the README: corrected the toolbar icon and Mac shortcut statements, and added autosave, security,
  browser support and font licensing notes. No code changes.

## 1.2.0

- Redesigned website landing page.

### Security

- Pasted HTML can no longer add `<style>` rules that restyle the host page.
- CSS passed to `insertMarkup()` is stored as scoped document CSS instead of a
  global `<style>` element inside the editing surface.
- External drag-and-drop goes through the same sanitizing pipeline as paste.
  Before, dropped HTML was inserted by the browser without Xoditor cleaning.

### Fixed

- Backspace at the start of a paragraph or heading, and Delete at its end, join
  the blocks without Chromium's redundant `font-family`/`font-size` spans. The
  joined text takes the formatting of the block it moves into.
- `getContent()`, `setContent()`, `setReadOnly()`, `toggleHTMLMode()` and
  `printContent()` no longer throw after `destroy()`.
- Pasting from Excel keeps cell fills, bold text, borders and alignment. Excel
  stores these as class rules in clipboard CSS, which was discarded; they are
  now copied onto the cells and the `xl*` classes removed.
- Pasting from Google Docs no longer nests headings, paragraphs and lists inside
  the clipboard's `<b id="docs-internal-guid-…">` wrapper (invalid HTML that
  changed structure on reload), and drops repeated default declarations.
- Unsupported image files (for example SVG) and rejected upload URLs now show a
  message instead of failing silently.

### Improved

- HTML view formatting: every tag, including inline ones, has its opening tag,
  indented content and closing tag on separate lines; `style` is kept whole and
  wrapped text lines up with the first word. The added line breaks are removed
  when you leave the HTML view; a space you can see stays at the end of its line.

- Typing in large documents: table border guides are not recomputed on each
  keystroke and the word count updates 250 ms after typing pauses. In a 250 KB
  Nepali document with a 1,200-cell table, change handling per keystroke fell
  from 38.5 ms to 11.4 ms (headless Chromium).
- Undo history is limited by total size (20 million characters by default,
  `editor.maxUndoChars`) as well as by its 50-entry limit.
- Printing: a leading row made only of header cells repeats on each printed
  page, and table rows and images are not split across pages where possible.
  Saved HTML is unchanged.
- Page layout adds A3 and A5 sizes.
- Toolbar: Arrow Left/Right, Home and End move between controls (WAI-ARIA
  toolbar pattern); Tab order is unchanged.
- Animations and transitions are disabled under `prefers-reduced-motion`.
- TypeScript declarations cover `toggleHTMLMode`, `setSourceContent`,
  `setPageLayout`, `insertImageFile`, `printContent`, `downloadHtml`,
  `toggleFullscreen` and more options.
- New `dist/xoditor.core.min.js` (`xoditor/core`) without CodeMirror and Prettier.
