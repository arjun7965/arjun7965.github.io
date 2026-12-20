// Run separately from the offline test suite. Some sites block automated clients.
const fs = require('node:fs');
const path = require('node:path');

const links = new Set();
for (const file of ['index.html', 'books/index.html', '404.html']) {
    const html = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="(https?:\/\/[^"]+)"/g)) {
        links.add(href.replaceAll('&amp;', '&').split('#')[0]);
    }
}

async function check(url) {
    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
        await response.body?.cancel();
        if (response.ok) {
            console.log(response.status, url);
        } else if ([401, 403, 429, 999].includes(response.status)) {
            console.warn('Unverified (access restricted)', response.status, url);
        } else {
            console.error(response.status, url);
            process.exitCode = 1;
        }
    } catch (error) {
        console.error(error.cause?.code || error.message, url);
        process.exitCode = 1;
    }
}

async function run() {
    if (!links.size) throw new Error('No external links found');
    const urls = [...links];
    for (let i = 0; i < urls.length; i += 3) {
        await Promise.all(urls.slice(i, i + 3).map(check));
    }
}

run();
