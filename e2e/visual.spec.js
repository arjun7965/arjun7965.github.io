const { test, expect } = require('@playwright/test');
const { blockExternalRequests } = require('./utils');

// Compare on the same OS as the stored references to avoid font rasterization noise.
test.skip(process.platform !== 'win32', 'Visual baselines run on Windows CI');
test.use({ reducedMotion: 'reduce' });

for (const [name, url, selector, width, colorScheme] of [
    ['mobile-intro', '/', '.hero', 390, 'light'],
    ['desktop-intro', '/', '.hero', 1280, 'dark'],
    ['mobile-book', '/books/', '.book-item-featured', 390, 'dark'],
]) {
    test(name, async ({ page }) => {
        await blockExternalRequests(page);
        await page.setViewportSize({ width, height: 844 });
        await page.emulateMedia({ colorScheme });
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        if (url === '/books/') {
            const cover = page.locator(selector).locator('img');
            await cover.evaluate(img => img.decode());
            await expect(cover).toHaveAttribute('src', /^\/images\/covers\//);
        }
        await expect(page.locator(selector)).toHaveScreenshot(name + '.png', {
            animations: 'disabled',
            maxDiffPixelRatio: 0.005,
        });
    });
}
