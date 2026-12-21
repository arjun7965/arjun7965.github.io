const { test, expect } = require('@playwright/test');
const { blockExternalRequests, trackPageErrors } = require('./utils');

test.beforeEach(async ({ page }) => {
    await blockExternalRequests(page);
});

test('landing page renders hero and timeline without JS errors', async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.goto('/');

    await expect(page).toHaveTitle(/Arjun Vinod/);
    await expect(page.locator('.hero-name')).toHaveText('Arjun Vinod');
    await expect(page.locator('.hero-actions a')).toHaveCount(2);
    await expect(page.locator('.hero-actions a').first()).toHaveAttribute('href', 'mailto:arjun@arjunvinod.com');
    await expect(page.locator('.home-band')).toHaveCount(3);
    await expect(page.locator('.hero-visual')).toHaveCount(0);
    await expect(page.locator('.expertise-card')).toHaveCount(3);
    await expect(page.locator('.expertise-icon')).toHaveCount(3);
    await expect(page.locator('.lane-eyebrow')).toHaveText(['Career path', 'Academic background']);
    await expect(page.locator('.lane-experience .node')).toHaveCount(3);
    await expect(page.locator('.lane-education .node')).toHaveCount(2);
    await expect(page.locator('.node.is-current')).toHaveCount(1);
    await expect(page.locator('.lane-education .node.is-current')).toHaveCount(0);
    await expect(page.locator('.copyright-year')).toHaveText(String(new Date().getFullYear()));

    expect(errors).toEqual([]);
});

test('timeline organization logos are local, decorative, and consistently sized', async ({ page }) => {
    await page.goto('/');

    const marks = page.locator('.org-mark');
    const logos = marks.locator('img');
    await expect(marks).toHaveCount(5);
    await expect(logos).toHaveCount(5);

    const details = await marks.evaluateAll(elements => elements.map(mark => {
        const image = mark.querySelector('img');
        const { width, height } = mark.getBoundingClientRect();
        return {
            ariaHidden: mark.getAttribute('aria-hidden'),
            alt: image.getAttribute('alt'),
            src: image.getAttribute('src'),
            loaded: image.complete && image.naturalWidth > 0,
            width,
            height
        };
    }));

    for (const detail of details) {
        expect(detail.ariaHidden).toBe('true');
        expect(detail.alt).toBe('');
        expect(detail.src).toMatch(/^images\/organizations\//);
        expect(detail.loaded).toBe(true);
        expect(detail.width).toBe(32);
        expect(detail.height).toBe(32);
    }

    await expect(page.locator('.org-logo[src="images/organizations/qualcomm.svg"]')).toHaveCount(1);
    const experienceLogoSizes = await page.locator('.lane-experience .org-logo').evaluateAll(images =>
        images.map(image => {
            const { width, height } = image.getBoundingClientRect();
            return { width, height };
        })
    );
    expect(experienceLogoSizes).toEqual([
        { width: 24, height: 24 },
        { width: 24, height: 24 },
        { width: 24, height: 24 }
    ]);
});

test('timeline logos retain native colors at rest and on hover', async ({ page }) => {
    await page.goto('/');

    for (const theme of ['light', 'dark']) {
        if (await page.locator('html').getAttribute('data-theme') !== theme) {
            await page.locator('.theme-toggle').click();
        }

        for (const card of await page.locator('.rm-card').all()) {
            const logo = card.locator('.org-logo');
            expect(await logo.evaluate(element => getComputedStyle(element).filter)).toBe('none');
            expect(await logo.evaluate(element => getComputedStyle(element).opacity)).toBe('1');

            await card.hover();
            expect(await logo.evaluate(element => getComputedStyle(element).filter)).toBe('none');
            expect(await logo.evaluate(element => getComputedStyle(element).opacity)).toBe('1');
        }
    }
});

test('hero social logos keep their intended dimensions', async ({ page }) => {
    await page.goto('/');
    const linkDimensions = await page.locator('.hero-links a').evaluateAll(links =>
        links.map(link => {
            const { width, height } = link.getBoundingClientRect();
            return { width, height };
        })
    );
    const dimensions = await page.locator('.hero-links .icon').evaluateAll(icons =>
        icons.map(icon => {
            const { width, height } = icon.getBoundingClientRect();
            return { width, height };
        })
    );

    expect(linkDimensions).toHaveLength(3);
    for (const { width, height } of linkDimensions) {
        expect(width).toBe(44);
        expect(height).toBe(44);
    }
    expect(dimensions).toHaveLength(3);
    for (const { width, height } of dimensions) {
        expect(width).toBeGreaterThanOrEqual(19);
        expect(height).toBeGreaterThanOrEqual(19);
        expect(Math.abs(width - height)).toBeLessThan(1);
    }
});

test('timeline dates stack below roles on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const date = page.locator('.rm-meta').first();
    expect(await date.evaluate(element => getComputedStyle(element).display)).toBe('block');
    expect(await date.evaluate(element => getComputedStyle(element, '::before').content)).toBe('none');
});

test('timeline rails terminate at their dots and respond to keyboard focus', async ({ page }) => {
    await page.goto('/');

    const railGeometry = await page.locator('.lane').evaluateAll(lanes => lanes.map(lane => {
        const nodes = [...lane.querySelectorAll('.node')];
        const firstNode = nodes[0];
        const lastNode = nodes.at(-1);
        const firstDot = firstNode.querySelector('.dot').getBoundingClientRect();
        const lastDot = lastNode.querySelector('.dot').getBoundingClientRect();
        const firstNodeRect = firstNode.getBoundingClientRect();
        const lastNodeRect = lastNode.getBoundingClientRect();
        const firstRail = getComputedStyle(firstNode, '::before');
        const lastRail = getComputedStyle(lastNode, '::before');

        return {
            startDelta: Math.abs(firstNodeRect.top + Number(firstRail.top.replace('px', '')) - (firstDot.top + firstDot.height / 2)),
            endDelta: Math.abs(lastNodeRect.bottom - Number(lastRail.bottom.replace('px', '')) - (lastDot.top + lastDot.height / 2))
        };
    }));

    for (const { startDelta, endDelta } of railGeometry) {
        expect(startDelta).toBeLessThan(1);
        expect(endDelta).toBeLessThan(1);
    }

    const secondNode = page.locator('.lane-experience .node').nth(1);
    const secondDot = secondNode.locator('.dot');
    const restingColor = await secondDot.evaluate(element => getComputedStyle(element).backgroundColor);
    await secondNode.locator('.org-link').focus();

    expect(await secondNode.evaluate(element => element.matches(':focus-within'))).toBe(true);
    await expect(secondDot).not.toHaveCSS('background-color', restingColor);
});

test('reveal groups use deterministic, capped stagger delays', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 450 });
    await page.goto('/');

    const delays = locator => locator.evaluateAll(elements =>
        elements.map(element => getComputedStyle(element).getPropertyValue('--reveal-delay').trim())
    );

    expect(await delays(page.locator('.expertise-card'))).toEqual(['0ms', '70ms', '140ms']);
    expect(await delays(page.locator('.lane-experience .node'))).toEqual(['0ms', '70ms', '140ms']);
    expect(await delays(page.locator('.lane-education .node'))).toEqual(['0ms', '70ms']);
});

test('revealed cards restore un-delayed hover transitions', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');

    // Above-the-fold expertise cards settle immediately without lingering inline transition:none
    const secondCard = page.locator('.expertise-card').nth(1);
    await expect(secondCard).toHaveClass(/\breveal-complete\b/);
    const cardStyles = await secondCard.evaluate(el => ({
        inlineTransition: el.style.transition,
        transitionProperty: getComputedStyle(el).transitionProperty,
        transitionDelay: getComputedStyle(el).transitionDelay,
    }));
    expect(cardStyles.inlineTransition).toBe('');
    expect(cardStyles.transitionProperty).toContain('border-color');
    expect(cardStyles.transitionProperty).toContain('box-shadow');
    expect(cardStyles.transitionDelay).toBe('0s, 0s, 0s');
});

test('theme toggle switches theme, persists it, and survives reload', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    const toggle = page.locator('.theme-toggle');
    const themeColor = page.locator('meta[name="theme-color"]');

    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await expect(themeColor).toHaveAttribute('content', '#fafbfc');

    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await expect(themeColor).toHaveAttribute('content', '#0a0a0a');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(themeColor).toHaveAttribute('content', '#0a0a0a');

    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(themeColor).toHaveAttribute('content', '#fafbfc');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');
});

test.describe('system theme preference', () => {
    test.use({ colorScheme: 'dark' });

    test('defaults to dark when no preference is stored', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
        await expect(page.locator('.theme-toggle')).toHaveAttribute('aria-checked', 'true');
        await expect(page.locator('.theme-toggle')).toHaveAttribute('aria-label', 'Dark mode');
    });
});

test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('timeline content is fully visible', async ({ page }) => {
        await page.goto('/');
        const firstNode = page.locator('.node').first();
        const firstExpertiseCard = page.locator('.expertise-card').first();
        await expect(firstNode).toBeVisible();
        await expect(firstExpertiseCard).toBeVisible();
        expect(await firstNode.evaluate(el => getComputedStyle(el).opacity)).toBe('1');
        expect(await firstExpertiseCard.evaluate(el => getComputedStyle(el).opacity)).toBe('1');
    });
});

// The head snippet must remain CSP-authorized so it can set the initial
// theme and scroll-reveal state before first paint.
test('inline head snippet passes CSP and un-hides content if site.js never loads', async ({ page }) => {
    const cspErrors = [];
    page.on('console', msg => {
        if (msg.text().includes('Content Security Policy')) cspErrors.push(msg.text());
    });

    // With every external script blocked, only the inline snippet can add .js
    await page.route('**/js/*.js', route => route.abort());
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/js/);
    expect(cspErrors).toEqual([]);

    // site.js never set its flag, so the snippet's timeout must un-hide
    // the content instead of leaving the page blank
    await expect(page.locator('html')).not.toHaveClass(/js/, { timeout: 5000 });
    const firstNode = page.locator('.node').first();
    expect(await firstNode.evaluate(el => getComputedStyle(el).opacity)).toBe('1');
});

test('scroll reveal keeps content visible without IntersectionObserver', async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.addInitScript(() => {
        window.IntersectionObserver = undefined;
    });

    await page.goto('/');

    const firstNode = page.locator('.node').first();
    const firstExpertiseCard = page.locator('.expertise-card').first();
    await expect(firstNode).toBeVisible();
    await expect(firstExpertiseCard).toBeVisible();
    expect(await firstNode.evaluate(el => getComputedStyle(el).opacity)).toBe('1');
    expect(await firstExpertiseCard.evaluate(el => getComputedStyle(el).opacity)).toBe('1');
    expect(errors).toEqual([]);
});

test('reduced motion removes reveal delays and keeps content visible', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 450 });
    await page.goto('/');

    const card = page.locator('.expertise-card').last();
    expect(await card.evaluate(element => getComputedStyle(element).opacity)).toBe('1');
    expect(await card.evaluate(element => getComputedStyle(element).transform)).toBe('none');
    expect(await card.evaluate(element => getComputedStyle(element).transitionDelay)).toBe('0s');
});

test('navigation marks the current page and links to books', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.site-nav a', { hasText: 'Home' })).toHaveAttribute('aria-current', 'page');
    await page.locator('.site-nav a', { hasText: 'Books' }).click();
    await expect(page).toHaveURL(/\/books\/$/);
    await expect(page).toHaveTitle(/Books/);
});

test('home page uses a sequential heading hierarchy', async ({ page }) => {
    await page.goto('/');
    const headingLevels = await page.locator('h1, h2, h3, h4').evaluateAll(headings =>
        headings.map(heading => Number(heading.tagName.slice(1)))
    );

    expect(headingLevels[0]).toBe(1);
    expect(headingLevels).not.toContain(4);
    for (let i = 1; i < headingLevels.length; i++) {
        expect(headingLevels[i] - headingLevels[i - 1]).toBeLessThanOrEqual(1);
    }
});

test('interactive elements have a custom keyboard focus indicator', async ({ page }) => {
    await page.goto('/');
    const primaryAction = page.locator('.button-primary');
    await primaryAction.focus();

    expect(await primaryAction.evaluate(el => getComputedStyle(el).outlineStyle)).toBe('solid');
    expect(await primaryAction.evaluate(el => getComputedStyle(el).outlineWidth)).toBe('3px');
});

test.describe('mobile navigation', () => {
    test.use({ viewport: { width: 320, height: 720 } });

    test('keeps both destinations visible and navigable', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('.site-nav a', { hasText: 'Home' })).toBeVisible();
        await expect(page.locator('.site-nav a', { hasText: 'Books' })).toBeVisible();
        await expect(page.locator('.theme-toggle')).toBeVisible();

        await page.locator('.site-nav a', { hasText: 'Books' }).click();
        await expect(page).toHaveURL(/\/books\/$/);
    });
});

for (const width of [320, 390, 1440]) {
    test.describe(`experience navigation at ${width}px`, () => {
        const touch = width < 600;
        test.use({
            deviceScaleFactor: touch ? 2.625 : 1,
            // Firefox supports touch input but not mobile viewport emulation.
            isMobile: async ({ browserName }, use) => use(touch && browserName !== 'firefox'),
            hasTouch: touch,
            viewport: { width, height: 844 },
        });

        test('experience links leave the section below the sticky header', async ({ page, hasTouch }) => {
            for (const navigation of ['click', 'direct link']) {
                await page.goto(navigation === 'click' ? '/' : '/#experience');
                await page.evaluate(() => document.fonts.ready);
                if (navigation === 'click') {
                    const link = page.getByRole('link', { name: 'View experience' });
                    if (hasTouch) await link.tap();
                    else await link.click();
                }
                await expect(page).toHaveURL(/\/#experience$/);
                const header = await page.locator('body > header').boundingBox();
                const section = await page.locator('#experience').boundingBox();
                expect(section.y, `${navigation} at ${width}px`).toBeGreaterThanOrEqual(header.y + header.height);
            }
        });
    });
}
