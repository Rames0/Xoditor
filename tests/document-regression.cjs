const {chromium} = require('playwright');
const assert = require('assert');
(async () => {
    const browser = await chromium.launch({
        headless: true,
        ...(process.env.TEST_CHROMIUM_EXECUTABLE
            ? {executablePath: process.env.TEST_CHROMIUM_EXECUTABLE}
            : require('node:fs').existsSync('/usr/bin/brave-browser')
              ? {executablePath: '/usr/bin/brave-browser'}
              : {}),
        args: ['--no-sandbox']
    });
    try {
        const page = await browser.newPage({viewport: {width: 1440, height: 1000}});
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.goto(
            require('node:url').pathToFileURL(require('node:path').resolve(__dirname, '../public/index.html')).href
        );
        await page.getByRole('radio', {name: 'Working with tables'}).click();
        assert.equal(await page.locator('.editor-content th[scope=col]').count(), 3);
        await page.evaluate(() => {
            demo.toggleHTMLMode();
            const html =
                '<table>\n <tbody>\n <tr>\n <td>One</td>\n <td></td>\n <td>नेपाली शब्द</td>\n </tr>\n </tbody>\n</table>\n<p><strong>HTML round trip १२३</strong></p>';
            demo.codeMirror.setValue(html);
            demo.updateWordCount();
        });
        const counts = await page.locator('.word-count-display').textContent();
        await page.evaluate(() => {
            demo.toggleHTMLMode();
            demo.updateWordCount();
        });
        assert.equal(await page.locator('.word-count-display').textContent(), counts);
        await page.evaluate(() => {
            demo.selectCell(demo.editor.querySelector('td'), false);
            demo.editTable('merge');
        });
        assert((await page.locator('.table-action-status').textContent()).includes('two or more'));
        await page.evaluate(() => demo.editTable('rowBelow'));
        assert((await page.locator('.table-action-status').textContent()).includes('Row inserted'));
        await page.evaluate(() => demo.editTable('header'));
        assert.equal(await page.locator('.editor-content tr').first().locator('th[scope=col]').count(), 3);
        assert((await page.evaluate(() => demo.getContent())).includes('scope=\"col\"'));
        await page.setViewportSize({width: 390, height: 844});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        assert.deepEqual(errors, []);
        console.log(
            'PASS indented HTML/Nepali/empty-cell counts, merge feedback, row feedback, semantic sample and exported headers'
        );
    } finally {
        await browser.close();
    }
})().catch(e => {
    console.error(e);
    process.exitCode = 1;
});
