const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

const root = path.join(__dirname, '..');
const origin = 'https://' + fs.readFileSync(path.join(root, 'CNAME'), 'utf8').trim();

function targets() {
    const files = execFileSync('git', ['ls-files', '-z', '--', '*.html', 'css/', 'js/', 'images/', 'fonts/'],
        { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
    const expected = new Set(['index.html', 'books/index.html', 'robots.txt', 'sitemap.xml', 'site.webmanifest', ...files]);
    const checks = Array.from(expected, file => ({
        file,
        route: '/' + file.replace(/(^|\/)index\.html$/, '$1'),
        status: 200,
    }));
    checks.push({ file: '404.html', route: '/__pages-check__/missing/', status: 404 });
    return checks;
}

async function verify({ file, route, status }, request = fetch) {
    const url = new URL(route, origin);
    url.searchParams.set('verify', Date.now());
    const response = await request(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
    if (response.status !== status) {
        await response.body?.cancel();
        throw new Error('expected HTTP ' + status + ', got ' + response.status);
    }
    const expected = fs.readFileSync(path.join(root, file));
    const actual = Buffer.from(await response.arrayBuffer());
    const normalize = data => data.toString('utf8').replaceAll('\r\n', '\n');
    const text = /\.(html|css|js|svg|xml|txt|webmanifest)$/.test(file);
    if (text ? normalize(actual) !== normalize(expected) : !actual.equals(expected)) {
        throw new Error('content differs from ' + file);
    }
}

async function main() {
    const checks = targets();
    let pending = checks;
    for (let attempt = 1; attempt <= 4; attempt++) {
        const failures = [];
        for (let i = 0; i < pending.length; i += 4) {
            await Promise.all(pending.slice(i, i + 4).map(async check => {
                try {
                    await verify(check);
                } catch (error) {
                    console.error(check.route, error.message);
                    failures.push(check);
                }
            }));
        }
        if (!failures.length) {
            console.log('Verified ' + checks.length + ' production URLs against the checkout');
            return;
        }
        pending = failures;
        if (attempt < 4) await delay(15000);
    }
    throw new Error('Production verification failed for ' + pending.map(check => check.route).join(', '));
}

if (require.main === module) main();
module.exports = { targets, verify };
