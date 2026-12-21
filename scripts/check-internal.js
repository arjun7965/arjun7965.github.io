const { Parser } = require('htmlparser2');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const origin = 'https://' + fs.readFileSync(path.join(root, 'CNAME'), 'utf8').trim();

function checkInternal(files, read) {
    const ids = new Map();
    const references = [];
    const errors = [];

    for (const file of files) {
        const add = value => references.push({ file, value });
        const css = text => {
            for (const [, url] of text.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/gi)) add(url);
        };
        if (file.endsWith('.css')) css(read(file));
        if (!file.endsWith('.html')) continue;

        const anchors = new Set();
        ids.set(file, anchors);
        let inStyle = false;
        const parser = new Parser({
            onopentag(tag, attrs) {
                if (attrs.id) anchors.add(attrs.id);
                if (tag === 'a' && attrs.name) anchors.add(attrs.name);
                for (const key of ['href', 'src', 'poster']) {
                    if (attrs[key] !== undefined) add(attrs[key]);
                }
                if (attrs.srcset) {
                    for (const candidate of attrs.srcset.split(',')) add(candidate.trim().split(/\s+/)[0]);
                }
                if (tag === 'meta' && ['og:image', 'twitter:image'].includes(attrs.property || attrs.name)) {
                    add(attrs.content);
                }
                if (attrs.style) css(attrs.style);
                inStyle = tag === 'style';
            },
            ontext(text) { if (inStyle) css(text); },
            onclosetag(tag) { if (tag === 'style') inStyle = false; },
        });
        parser.end(read(file));
    }

    for (const { file, value } of references) {
        try {
            const url = new URL(value, origin + '/' + file);
            if (url.origin !== origin) continue;
            let target = decodeURIComponent(url.pathname.slice(1));
            if (!target || target.endsWith('/')) target += 'index.html';
            if (!files.has(target) && files.has(target + '/index.html')) target += '/index.html';
            if (!files.has(target)) {
                errors.push(file + ': missing target ' + value);
            } else if (url.hash && ids.has(target) && !ids.get(target).has(decodeURIComponent(url.hash.slice(1)))) {
                errors.push(file + ': missing anchor ' + value);
            }
        } catch {
            errors.push(file + ': invalid URL ' + value);
        }
    }
    return errors;
}

function checkRepository() {
    // Use Git's spelling even on case-insensitive filesystems and ignore untracked assets.
    const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' });
    const files = new Set(tracked.split('\0').filter(file => file && fs.existsSync(path.join(root, file))));
    return checkInternal(files, file => fs.readFileSync(path.join(root, file), 'utf8'));
}

if (require.main === module) {
    const errors = checkRepository();
    if (errors.length) {
        console.error(errors.join('\n'));
        process.exitCode = 1;
    } else {
        console.log('Internal links, anchors and assets passed');
    }
}

module.exports = { checkInternal, checkRepository };
