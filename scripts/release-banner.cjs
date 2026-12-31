const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const extension = process.argv[2] || 'js';
if (!['js', 'css'].includes(extension)) throw new Error('Expected js or css');
// An optional second argument selects a variant, e.g. "core" -> xoditor.core.min.js.
const variant = process.argv[3] ? `.${process.argv[3].replace(/[^a-z0-9-]/gi, '')}` : '';
const file = path.join(root, `dist/xoditor${variant}.min.${extension}`);
const banner = `/*! Xoditor v${pkg.version} | Open-source rich text editor
 * Developed by Ramesh Maharjan | https://rameshmaharjan.info.np
 * Copyright (c) 2026 Ramesh Maharjan | ${pkg.license} License
 * ${pkg.homepage}
 * ${variant ? 'Editor only; load CodeMirror and Prettier separately for the code view.' : 'Bundled third-party libraries retain their respective licenses.'}
 */\n`;
let code = fs.readFileSync(file, 'utf8').replace(/\/\*! Xoditor\b[\s\S]*?\*\/\s*/g, '');
if (extension === 'js') {
    // Use the browser branches of the bundled UMD libraries even inside a bundler.
    // Their CommonJS branches reference files that are already in this bundle.
    code = `if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('Xoditor requires a browser DOM');
}
(function (module, exports, define, require) {
${code}
}).call(window);
if (typeof module !== 'undefined' && module.exports) {
    module.exports = window.Xoditor;
    module.exports.Xoditor = window.Xoditor;
}
`;
}
fs.writeFileSync(file, banner + code);
