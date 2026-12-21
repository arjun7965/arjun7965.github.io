const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('@playwright/test');
const { READING_LIST, localCoverPath } = require('../js/books.js');

// Use the pinned browser's WebP encoder. Keep the originals for fallback and regeneration.
async function main() {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage();
        const images = READING_LIST.flatMap(section => section.books)
            .map(book => [localCoverPath(book), book.currentlyReading ? 320 : 224]);
        if (!process.argv.includes('--covers-only')) {
            images.push(['/images/organizations/greensight.png', 96], ['/images/organizations/kcg-college.png', 96]);
        }

        for (const [src, maxWidth] of images) {
            const file = path.join(__dirname, '..', src);
            const original = fs.readFileSync(file);
            const result = await page.evaluate(async ({ data, maxWidth }) => {
                const img = new globalThis.Image();
                img.src = data;
                await img.decode();
                const canvas = globalThis.document.createElement('canvas');
                canvas.width = Math.min(maxWidth, img.naturalWidth);
                canvas.height = Math.round(canvas.width * img.naturalHeight / img.naturalWidth);
                const ctx = canvas.getContext('2d');
                ctx.imageSmoothingQuality = 'high';
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                return canvas.toDataURL('image/webp', 0.85);
            }, {
                data: 'data:image/' + (src.endsWith('.jpg') ? 'jpeg' : 'png') + ';base64,' + original.toString('base64'),
                maxWidth,
            });
            if (!result.startsWith('data:image/webp;')) throw new Error('WebP encoder unavailable');
            const encoded = Buffer.from(result.split(',')[1], 'base64');
            const output = file.replace(/\.(jpg|png)$/, '.webp');
            if (!encoded.length || encoded.length >= original.length) {
                throw new Error('WebP must be smaller than the original: ' + src);
            }
            if (fs.existsSync(output) && fs.readFileSync(output).equals(encoded)) continue;
            fs.writeFileSync(output, encoded);
            console.log(src, original.length, '->', encoded.length);
        }
    } finally {
        await browser.close();
    }
}

main();
