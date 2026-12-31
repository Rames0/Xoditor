# xoditor

A project-focused rich text editor built for HTML letters and tables. This provides a fully local solution with no external runtime or subscription dependencies.

## Install from npm

```sh
npm install xoditor
```

Add a `<textarea id="document"></textarea>` to your page. In a browser entry
point with a bundler that supports CSS imports, use:

```js
import Xoditor from 'xoditor';
import 'xoditor/style.css';
import 'xoditor/fonts/fonts.css'; // Optional local fonts.

const editor = new Xoditor('#document', {
    defaultFont: 'Kalimati',
    height: 'auto',
    autoSave: false
});
```

The package includes TypeScript declarations, and the module also exports the
named class `Xoditor`. Load it only in the browser. In an SSR application, use
a dynamic import inside a client-side lifecycle hook and call `editor.destroy()`
when the component unmounts. CodeMirror and Prettier are bundled into the editor.

## Use with a script tag

Load `dist/xoditor.min.css` and `dist/xoditor.min.js`. For standalone use, load `fonts/fonts.css` for the bundled fonts.
Deployment copies only JS/CSS assets. The existing toolbar uses Font Awesome icons.

```html
<textarea id="document"></textarea>
<script>
const editor = new Xoditor('#document', {
    defaultFont: 'Kalimati',
    defaultFontSize: '18px',
    height: 'auto',
    minHeight: '350px',
    autoSave: false,
    onChange(html, editor) {
        // Host application can update its preview here.
    }
});
</script>
```

When loading source files instead of `dist`, load `src/xoditor.js` followed
by `src/xoditor-enhancements.js`, and both matching CSS files.

`dist/xoditor.core.min.js` is the same editor without the bundled CodeMirror and
Prettier (about 62 KB gzipped instead of about 270 KB). Its HTML view is a plain
text editor. To get the full code view, load `vendor/codemirror.min.js`,
`vendor/codemirror.css` and `vendor/prettier-html.min.js` before it. With npm,
import it as `xoditor/core`.

## Supported behavior

- Bold, italic, underline, strike, subscript, superscript, text/background colors.
- Font family and pixel sizes, paragraph styles, alignment, lists, indentation,
  line spacing, horizontal rules and explicit page breaks.
- Nepali text and local Kalimati, Kokila, Preeti, Sagarmatha, Kantipur and Fontasy
  Himali fonts. The browser handles input methods; composition is not rewritten.
- Toolbar selection preservation; repeated font changes reuse selected spans.
- Word HTML paste cleanup: Office classes/namespaces are removed while standard
  fonts, colors and tables are retained. Word numbered/bulleted paragraphs with
  `mso-list` metadata become HTML lists, including tested nested levels and
  Nepali numeric markers.
- Word clipboard images are embedded or uploaded when the clipboard supplies
  raster image files. Unavailable local Word images produce a message.
- Table creation within the current paragraph's layout container; row/column
  insertion/removal, header toggle, rectangular cell selection with Shift-click,
  merge/split, vertical alignment, all/no/outside/inside/individual borders with
  color, style and width controls.
- Drag internal column borders to resize adjacent columns. Drag the right outer
  edge to resize the whole table. These drag operations require unmerged cells.
- Image URL insertion, file upload and clipboard images. Drag the right or bottom
  edge to change width or height independently, or the bottom-right corner to
  resize proportionally.
- HTML download and a special-character picker, including Nepali punctuation.
- Undo/redo snapshots, text-only find/replace with literal search, HTML source,
  printing, fullscreen, zoom, word counts and browser spellcheck.
- Read-only mode, independent editor instances and removable event listeners.
- A4/A3/A5/Letter/Legal page-size controls, portrait/landscape orientation and millimeter
  margins. Settings are retained in exported `@page` CSS and undo/redo history.
- Template IDs/styles round-trip. Template CSS is scoped for visual editing and
  retained in exported HTML, so body-level template rules do not affect the host
  page. Executable tags/event handlers and unsupported URL schemes are filtered.

## API

HTML source mode now uses local CodeMirror with line numbers, HTML/CSS/JavaScript
syntax colors, matching opening/closing tags, automatic closing tags/brackets,
fold gutters, fold/unfold controls, source Find/Replace, Go to line and cursor position. `Format HTML` uses local Prettier and is
undoable. Formatting uses four spaces: every tag has its opening tag, indented
content and closing tag on separate lines, and wrapped text lines up with the
first word. Line breaks around tags are not spaces; to put a space between two
tags, type it before the line break. Attribute values and raw-text elements are
preserved, invalid HTML is rejected without changing the source, and the added
line breaks are removed when you return to the visual editor.
Shortcuts: Ctrl/Cmd+Alt+F formats; Ctrl+Q folds the current block.
Use `setSourceContent(html)` when updating source programmatically.
After `destroy()`, `getContent()` returns the final document HTML and the other
public methods do nothing, so hosts can read the value during teardown.
Pasted and dropped `<style>` elements are discarded because they would restyle
the host page. CSS passed to `insertMarkup()` or `setContent()` is kept as
document CSS, scoped to the editor in the editing view and exported once.
The built `dist/xoditor.min.js` includes CodeMirror and Prettier, and
`dist/xoditor.min.css` includes CodeMirror styles. No separate code-tool
imports are needed for built usage. The source demo loads the local vendor files
explicitly. Dependencies are pinned and their licenses accompany the build.

```js
editor.getContent();
editor.setContent(html);
editor.setReadOnly(true);
editor.destroy();
```

Enable `stickyToolbar: true` to keep the toolbar visible while scrolling within
the editor's page area. Set `stickyToolbarOffset` in pixels when the page has a
fixed header. The View tab's Sticky toolbar button toggles this behavior, and
`editor.setStickyToolbar(true)` enables it programmatically.

Autosave, when enabled, uses a key based on the page URL and textarea ID. Supply
`autosaveKey` for a document-specific key.

## Build and test

```sh
npm install
npm run build
npx playwright install chromium
npm test
npx playwright install firefox
npm run verify
```

Run `npm pack --dry-run` to build and inspect the npm release contents.
Run `npm pack` to create an installable tarball.

`verify` rebuilds the site, checks package syntax, and runs browser tests
against source and minified JS/CSS. `test:all` runs just
the browser matrix. `test:dist` runs the built variant in the selected browsers.
`TEST_BROWSERS=chromium npm run test:all` limits engines when Firefox is unavailable.
Results are written to `test-results/verification.json`.

Browser tests cover template/image round-tripping, executable HTML filtering,
repeated font sizes, actual typing/toolbar clicks, Word lists/tables/images,
table containment and resizing, merge/split, image resizing, undo/redo, source
editing, find/replace, independent instances and the modal adapter lifecycle.

## Limits

This is not a complete Microsoft Word implementation. Word pagination, floating
objects, equations, complex multilevel lists and embedded images absent from the
browser clipboard are not guaranteed to transfer exactly. Test representative
letters and their printed output before extending the rollout beyond.

Row/column edits, merging/splitting and border ranges use a logical cell grid
for tested rowspan/colspan layouts. Resizing a table with merged cells remains
disabled. Invalid/ragged imported tables need manual review. Browser spellcheck
is not a Nepali proofreading service.
Track changes, concurrent collaboration and a DOCX/PDF import engine are not
implemented. PDF output continues to use the project's existing workflow.

Xoditor keeps the public `editor.execCommand(name, value)` API. Visual editing
uses DOM ranges, selections, computed styles and Xoditor history. CodeMirror
handles its own source editing commands. The browser suite covers Chromium, Firefox
and Playwright WebKit. Test Safari on Apple devices and verify authenticated
save, reload and print against your own backend before rollout. See `VERIFICATION.md` for the tested scenarios and limits.

## Quality checks

Run `npm ci`, then `npx playwright install --with-deps chromium firefox webkit`.
`npm run verify` builds the static site, checks JavaScript and package files,
executes source and minified editor regressions, and tests the document playground.
It does not copy files into another application or publish a deployment.

The Chromium suite uses the browser IME protocol to test Nepali composition.
Set `TEST_NEPALI_IME_TEXT` to a committed Nepali sample to exercise a particular
input method's output. Test the physical keyboard separately. In visual mode,
Backspace, Delete and horizontal arrows use `Intl.Segmenter` for complex
Devanagari graphemes across inline formatting. Blocks, cells, line breaks and
embedded objects separate text runs. Active IME composition stays native.

Set `XODITOR_STANDALONE=1` to exclude the optional host adapter checks.

Use `TEST_BROWSERS=chromium,firefox,webkit npm run test:all` to require all three
browser engines. Reports are written to `test-results/verification.json`.
GitHub Actions runs this browser matrix for pushes and pull requests and uploads
its verification report. A locally passing Chromium run does not establish
Firefox or WebKit compatibility; check each engine's result before a release.

Xoditor builds and runs independently. Try the [live editor](https://xoditor.rameshmaharjan.info.np/).
Applications can embed Xoditor using the [integration guide](docs/INTEGRATION.md).
The GWP adapter is an optional integration. Its tests run only when that neighboring application is present.

## ES module and Xoditor 2.0 development

Use the npm entry point or the browser ES module at `src/index.mjs` for typed
integration, custom commands, and per-editor plugins.
See the [integration and plugin guide](docs/INTEGRATION.md) and the
[2.0 architecture roadmap](docs/2.0-ROADMAP.md).
