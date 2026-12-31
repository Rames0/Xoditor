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
        const preview = require('node:fs').readFileSync(require('node:path').resolve(__dirname, '../public/site/social-preview.png'));
        assert.equal(preview.readUInt32BE(16), 1200);
        assert.equal(preview.readUInt32BE(20), 630);
        for (const file of ['index.html', 'tools-table.html']) {
            await page.goto(require('node:url').pathToFileURL(require('node:path').resolve(__dirname, '../public', file)).href);
            assert.equal(await page.locator('.topbar .nav-links a').count(), 4);
            if (file === 'index.html') {
                assert.match(await page.locator('.sample-tabs button[lang="ne"]').evaluate(node => getComputedStyle(node).fontFamily), /Kalimati/);
                assert.equal(await page.evaluate(async () => {
                    await document.fonts.load('13px Kalimati', 'नेपाली');
                    return document.fonts.check('13px Kalimati', 'नेपाली');
                }), true);
            }
            assert.equal(await page.locator('meta[name="twitter:card"]').getAttribute('content'), 'summary_large_image');
            assert.match(await page.locator('meta[property="og:image"]').getAttribute('content'), /social-preview\.png$/);
            assert.equal(await page.locator('meta[property="og:image:width"]').getAttribute('content'), '1200');
            await page.setViewportSize({width: 390, height: 844});
            const menu = page.locator('.nav-menu');
            await menu.locator('summary').click();
            await menu.getByRole('link', {name: 'Editor'}).focus();
            await page.keyboard.press('Escape');
            assert.equal(await menu.getAttribute('open'), null, file + ' menu stayed open on Escape');
            assert.equal(await menu.locator('summary').evaluate(node => node === document.activeElement), true);
            await menu.locator('summary').click();
            await page.locator('main').click({position: {x: 5, y: 5}});
            assert.equal(await menu.getAttribute('open'), null, file + ' menu stayed open after outside click');
            await page.setViewportSize({width: 320, height: 780});
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), file + ' overflows at 320px');
        }
        console.log('PASS document regressions, shared navigation, responsive width and 1200x630 social previews');
    } finally {
        await browser.close();
    }
})().catch(e => {
    console.error(e);
    process.exitCode = 1;
});
