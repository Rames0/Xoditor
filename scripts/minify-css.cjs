const fs = require('node:fs');
const CleanCSS = require('clean-css');

const inputs = ['vendor/codemirror.css', 'src/xoditor.css', 'src/xoditor-enhancements.css'];
const result = new CleanCSS({rebaseTo: 'dist'}).minify(inputs);
for (const warning of result.warnings) console.warn(warning);
if (result.errors.length) throw new Error(result.errors.join('\n'));
fs.writeFileSync('dist/xoditor.min.css', result.styles);
