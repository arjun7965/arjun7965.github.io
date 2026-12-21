const { test, expect } = require('@playwright/test');
const { blockExternalRequests } = require('./utils');

// Compare on the same OS as the stored references to avoid font rasterization noise.
test.skip(process.platform !== 'win32', 'Visual baselines run on Windows CI');
test.use({ reducedMotion: 'reduce' });

for (const [name, url, selector, width, colorScheme] of [
    ['mobile-intro', '/', '.hero', 390, 'light'],
    ['desktop-intro', '/', '.hero', 1280, 'dark'],
    ['mobile-navigation', '/books/', 'header', 390, 'light'],
    ['desktop-navigation', '/', 'header', 1280, 'dark'],
    ['mobile-timeline', '/', '#experience', 390, 'dark'],
    ['desktop-timeline', '/', '#experience', 1280, 'light'],
    ['mobile-footer', '/', 'footer', 390, 'light'],
    ['desktop-footer', '/books/', 'footer', 1280, 'dark'],
    ['mobile-404', '/404.html', 'main', 390, 'dark'],
    ['desktop-404', '/404.html', 'main', 1280, 'light'],
    ['desktop-books', '/books/', '[data-reading-list]', 1280, 'light'],
    ['mobile-books', '/books/', '[data-reading-list]', 390, 'dark'],
    ['mobile-book', '/books/', '.book-item-featured', 390, 'dark'],
]) {
    test(name, async ({ page }) => {
        await blockExternalRequests(page);
        await page.setViewportSize({ width, height: 844 });
        await page.emulateMedia({ colorScheme });
        // Keep the footer year stable across releases.
        await page.clock.setFixedTime(new Date('2026-06-01T12:00:00Z'));
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        // Keep the sticky header out of tall section captures.
        if (selector === '#experience' || selector === '[data-reading-list]') {
            await page.addStyleTag({ content: 'header { position: static !important; }' });
        }
        const region = page.locator(selector);
        await expect(region).toBeVisible();
        await region.locator('img').evaluateAll(images => Promise.all(images.map(async img => {
            img.loading = 'eager';
            await img.decode();
            if (img.currentSrc.startsWith('data:')) throw new Error('Unexpected placeholder image');
        })));
        await expect(region).toHaveScreenshot(name + '.png', {
            animations: 'disabled',
            maxDiffPixelRatio: 0.005,
        });
    });
}
