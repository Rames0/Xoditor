// Smoke test for dist/xoditor.core.min.js, which omits CodeMirror and Prettier.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const engines = require('playwright');
(async () => {
    const engine = process.env.TEST_BROWSER || 'chromium';
    const executable =
        process.env.TEST_CHROMIUM_EXECUTABLE ||
        (fs.existsSync('/usr/bin/brave-browser') ? '/usr/bin/brave-browser' : undefined);
    const browser = await engines[engine].launch({
        headless: true,
        ...(engine === 'chromium' && executable ? {executablePath: executable} : {})
    });
    try {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.setContent('<textarea id="area"><p>Core</p></textarea>');
        const root = path.resolve(__dirname, '..');
        await page.addStyleTag({path: path.join(root, 'dist/xoditor.min.css')});
        await page.addScriptTag({path: path.join(root, 'dist/xoditor.core.min.js')});
        const result = await page.evaluate(() => {
            const editor = new Xoditor('#area', {autoSave: false});
            const vendors = typeof CodeMirror + typeof prettier;
            editor.setContent('<p>नेपाली <b>core</b></p><table><tbody><tr><td>1</td></tr></tbody></table>');
            editor.toggleHTMLMode();
            const source = editor.getContent();
            editor.setSourceContent
                ? editor.setSourceContent('<p>Edited</p>')
                : (editor.editor.textContent = '<p>Edited</p>');
            editor.toggleHTMLMode();
            const html = editor.getContent();
            editor.destroy();
            return {vendors, source, html, value: document.querySelector('#area').value};
        });
        assert.equal(result.vendors, 'undefinedundefined');
        assert.match(result.source, /नेपाली <b>core<\/b>/);
        assert.equal(result.html, '<p>Edited</p>');
        assert.equal(result.value, '<p>Edited</p>');
        assert.deepEqual(errors, []);
        console.log('PASS core bundle loads without code tools, edits source as plain text and round-trips content');
    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
