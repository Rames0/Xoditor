# Xoditor

[![npm](https://img.shields.io/npm/v/xoditor)](https://www.npmjs.com/package/xoditor)
[![Editor quality](https://github.com/Rames0/Xoditor/actions/workflows/quality.yml/badge.svg)](https://github.com/Rames0/Xoditor/actions/workflows/quality.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Xoditor is an open-source JavaScript rich text editor for HTML documents such as letters, reports and forms. It handles
detailed tables, page setup and Nepali alongside English, and runs entirely in the browser with no server or API key.

[Live editor](https://xoditor.rameshmaharjan.info.np/) · [Integration guide](docs/INTEGRATION.md) ·
[Changelog](CHANGELOG.md) · [Issues](https://github.com/Rames0/Xoditor/issues)

## Features

- **Text:** fonts, pixel sizes, colors, highlight, bold, italic, underline, strikethrough, subscript and superscript.
- **Paragraphs:** headings, alignment, lists, indentation, line spacing, horizontal rules and page breaks.
- **Tables:** insert and delete rows and columns, merge and split cells, set borders, padding and alignment, and drag to
  resize.
- **Images and links:** insert by URL, upload or paste, and resize images. Uploads can go through your own adapter.
- **Paste:** cleans HTML from Word, Excel and Google Docs while keeping supported formatting.
- **HTML view:** syntax colors, folding, find and replace, and formatting.
- **Documents:** A3, A4, A5, Letter and Legal page settings, browser printing and HTML download.
- **Nepali:** bundled font files, and Devanagari conjuncts stay together when you move, select or delete.
- **Proofing:** a basic offline English spelling checker (F7) and the browser's spellcheck.

## Install

```sh
npm install xoditor
```

```js
import Xoditor from 'xoditor';
import 'xoditor/style.css';
import 'xoditor/fonts/fonts.css'; // Optional. See "Fonts" below.

const editor = new Xoditor('#document', {
    height: '500px',
    defaultFont: 'Arial',
    autoSave: false
});
```

The CSS imports need a bundler that supports them. Xoditor needs a browser DOM, so in a server-rendered application,
import it on the client and call `editor.destroy()` when the component unmounts. TypeScript declarations are included.

### Script tag

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/xoditor@1.2.1/dist/xoditor.min.css" />
<script src="https://cdn.jsdelivr.net/npm/xoditor@1.2.1/dist/xoditor.min.js"></script>

<textarea id="document"></textarea>
<script>
    const editor = new Xoditor('#document', {height: '500px', autoSave: false});
    editor.setContent('<p>Hello</p>');
</script>
```

The version is pinned so that a new release cannot change your application without your knowledge.

### Bundles

| File                       | Gzipped | Contents                                      |
| -------------------------- | ------: | --------------------------------------------- |
| `dist/xoditor.min.js`      | ~270 KB | Editor, CodeMirror and the Prettier formatter |
| `dist/xoditor.core.min.js` |  ~63 KB | Editor only; the HTML view is plain text      |
| `dist/xoditor.min.css`     |  ~10 KB | Styles for either bundle                      |

With npm, import the smaller bundle as `xoditor/core`. To give it the full HTML view, load
`vendor/codemirror.min.js`, `vendor/codemirror.css` and `vendor/prettier-html.min.js` before it.

## Options

| Option          | Default      | Purpose                                              |
| --------------- | ------------ | ---------------------------------------------------- |
| `height`        | `'600px'`    | Editor height; `'auto'` grows with the content       |
| `placeholder`   | text         | Shown while the editor is empty                      |
| `defaultFont`   | `'Kalimati'` | Starting font                                        |
| `fonts`         | list         | Choices in the font menu                             |
| `ribbon`        | `true`       | Tabbed toolbar                                       |
| `readOnly`      | `false`      | Start without editing                                |
| `stickyToolbar` | `false`      | Keep the toolbar visible while scrolling             |
| `autoSave`      | `true`       | Keep a copy in `localStorage` (see below)            |
| `autosaveKey`   | per page     | Storage key for that copy                            |
| `uploadImage`   | none         | `async file => url`; without it, images are embedded |
| `maxImageBytes` | 10 MB        | Largest accepted image                               |
| `onChange`      | none         | `(html, editor)`, called after content changes       |

**Autosave is on by default.** It writes the document to the browser's `localStorage` and does not restore it for you.
Set `autoSave: false` for confidential documents, on shared computers, or when your application handles saving.

## API

```js
editor.getContent(); // current HTML
editor.setContent(html); // replace the document and reset undo history
editor.setReadOnly(true);
editor.insertMarkup(html); // insert trusted HTML at the cursor
editor.setPageLayout({size: 'A4', orientation: 'portrait', top: 20, right: 20, bottom: 20, left: 20});
editor.printContent();
editor.destroy(); // getContent() still returns the final HTML
```

The ES module adds `on('change', listener)`, `registerCommand()`, `execute()` and plugins. See the
[integration guide](docs/INTEGRATION.md).

### Keyboard shortcuts

| Keys                       | Action                      |
| -------------------------- | --------------------------- |
| Ctrl/Cmd + B, I, U         | Bold, italic, underline     |
| Ctrl/Cmd + Z, Y            | Undo, redo                  |
| Tab, Shift + Tab           | Next or previous table cell |
| Alt + F10                  | Move to the toolbar         |
| F7                         | Spelling check              |
| Ctrl + Alt + F (HTML view) | Format the source           |
| Ctrl + Q (HTML view)       | Fold the current block      |

## HTML view

Each tag's opening tag, content and closing tag are shown on separate lines. These line breaks are removed when you
return to the visual editor. A line break next to a tag is not a space; to keep a space there, type it before the line
break. Invalid HTML is not reformatted.

## Security

Imported, pasted and dropped content is filtered in the browser: scripts, event handler attributes, unsafe URL schemes,
embedded frames, forms and SVG are removed. Pasted `<style>` elements are dropped. CSS passed to `setContent()` or
`insertMarkup()` is kept with the document and scoped in the editing view.

This filtering is not a security boundary:

- **Sanitize HTML on your server** before you store or display it.
- While the HTML view is open, `getContent()` returns the source exactly as typed, including anything unsafe.
- Template CSS can load remote resources. Do not render untrusted CSS in a privileged page.

See [SECURITY.md](SECURITY.md) for the scope and how to report a vulnerability privately.

## Browser support

[Automated tests](https://github.com/Rames0/Xoditor/actions) run in Chromium, Firefox and Playwright's WebKit build.
Real Safari, mobile devices, screen readers and installed Nepali input methods are not covered, so test those for your
own use.

## Limits

- No real-time collaboration, tracked changes or comments.
- No DOCX or PDF import or export, and no automatic pagination. Printing and saving as PDF use the browser.
- Word pagination, floating objects, equations and complex numbered lists may not paste exactly.
- Tables with merged cells cannot be resized by dragging. Check malformed imported tables by hand.
- The toolbar and messages are in English only.

## Fonts

The `fonts/` folder contains Kalimati, Kokila, Preeti, Sagarmatha, Kantipur and Fontasy Himali. **These files are not
covered by Xoditor's MIT license**; rights remain with their owners. For example, the Kokila file states that it is
licensed to Microsoft. Confirm you may use and distribute a font before you ship it, or supply your own.

## Development

```sh
npm ci
npx playwright install --with-deps chromium firefox webkit
npm run verify
```

`npm run build` creates `dist/`. `npm run verify` builds the website, checks the package and runs the browser, document
and accessibility tests. Use `TEST_BROWSERS=chromium,firefox,webkit npm run test:all` to require all three engines.
Releases follow [docs/RELEASES.md](docs/RELEASES.md). Bug reports and pull requests are welcome.

## License

[MIT](LICENSE) © Ramesh Maharjan. Bundled CodeMirror and Prettier are MIT licensed; see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
