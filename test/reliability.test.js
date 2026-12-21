const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { checkInternal, checkRepository } = require('../scripts/check-internal');
const { targets, verify } = require('../scripts/verify-deployment');

test('internal links, assets and fragment targets exist in this checkout', () => {
    assert.deepEqual(checkRepository(), []);
});

test('resolve relative paths, same-site URLs, queries and encoded fragments offline', () => {
    const files = new Map([
        ['index.html', '<a href="/books/?year=2026#this%20year">Books</a><div id="main"></div>'],
        ['books/index.html', '<a href="https://arjunvinod.com/#main">Home</a><h2 id="this year"></h2>' +
            '<img src="../cover.jpg"><a href="https://example.org/ignore">External</a>'],
        ['cover.jpg', ''],
    ]);
    assert.deepEqual(checkInternal(new Set(files.keys()), file => files.get(file)), []);
});

test('report broken links, fragments, case errors, srcset candidates and CSS assets together', () => {
    const files = new Map([
        ['index.html', '<a href="#gone"></a><a href="/missing/"></a><img src="Logo.png">' +
            '<source srcset="logo.png 1x, absent.webp 2x">'],
        ['logo.png', ''],
        ['css/styles.css', 'body { background: url("../missing.png"); }'],
    ]);
    const errors = checkInternal(new Set(files.keys()), file => files.get(file));
    assert.deepEqual(errors, [
        'index.html: missing anchor #gone',
        'index.html: missing target /missing/',
        'index.html: missing target Logo.png',
        'index.html: missing target absent.webp',
        'css/styles.css: missing target ../missing.png',
    ]);
});

test('verify the custom error document and its HTTP status independently', async () => {
    const missing = targets().find(check => check.status === 404);
    const html = fs.readFileSync(path.join(__dirname, '..', '404.html'));
    await verify(missing, async () => new Response(html, { status: 404 }));
    await assert.rejects(verify(missing, async () => new Response(html)), /expected HTTP 404/);
    await assert.rejects(verify(missing, async () => new Response('generic', { status: 404 })), /differs/);
});

test('reject stale pages and corrupt assets even when the server returns 200', async () => {
    const checks = targets();
    for (const route of ['/', '/books/', '/css/styles.css', '/js/site.js', '/fonts/inter-latin.woff2',
        '/images/favicon.ico', '/robots.txt', '/sitemap.xml', '/site.webmanifest']) {
        const check = checks.find(target => target.route === route);
        assert.ok(check, route);
        await assert.rejects(verify(check, async () => new Response('wrong revision')), /differs/);
    }
});
