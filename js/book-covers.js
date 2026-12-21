// Helper: escape text for safe interpolation into HTML markup and attributes
function escapeHtml(text) {
    return (text || '').toString()
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function generatePlaceholderDataURI(title, author) {
    const bg = document.documentElement.getAttribute('data-theme') === 'dark' ? '#2d2d2d' : '#e9eef3';
    const fg = document.documentElement.getAttribute('data-theme') === 'dark' ? '#d0d0d0' : '#2c3e50';
    const safeTitle = escapeHtml(title || 'No cover');
    const safeAuthor = escapeHtml(author);
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="400" height="600">
            <rect width="100%" height="100%" fill="${bg}"/>
            <foreignObject x="20" y="40" width="360" height="520">
                <div xmlns="http://www.w3.org/1999/xhtml" style="font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Inter,Arial,sans-serif; color:${fg}; display:flex; flex-direction:column; justify-content:center; height:100%;">
                    <div style="font-size:28px; font-weight:700; line-height:1.2; margin-bottom:12px; word-wrap:break-word;">${safeTitle}</div>
                    <div style="font-size:18px; opacity:0.8;">${safeAuthor}</div>
                </div>
            </foreignObject>
        </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

// Fallback for a missing/broken local cover: swap in a generated SVG
function applyPlaceholder(img) {
    const title = img.dataset.title || img.getAttribute('alt') || '';
    const author = img.dataset.author || '';
    img.src = generatePlaceholderDataURI(title, author);
    img.dataset.loaded = 'placeholder';
}

// Browser-only wiring; skipped when loaded in Node for unit tests
if (typeof document !== 'undefined') {
    // The list itself is pre-rendered static HTML. Wire up the cover
    // fallbacks; a cover may have already failed before this deferred
    // script ran, so check the settled state too.
    document.querySelectorAll('.book-cover img').forEach(img => {
        function recoverCover() {
            const source = img.parentElement.querySelector('source');
            if (source) {
                // Removing the WebP source lets the browser retry the original JPEG.
                source.remove();
                return;
            }
            img.removeEventListener('error', recoverCover);
            applyPlaceholder(img);
        }
        img.addEventListener('error', recoverCover);
        if (img.complete && img.naturalWidth === 0) recoverCover();
    });

    // Listen for theme changes and regenerate placeholder images
    document.addEventListener('themeChanged', () => {
        // Only regenerate placeholder images, not real book covers
        document.querySelectorAll('.book-cover img[data-loaded="placeholder"]').forEach(img => {
            const title = img.dataset.title || img.getAttribute('alt') || '';
            const author = img.dataset.author || '';
            img.src = generatePlaceholderDataURI(title, author);
        });
    });
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { escapeHtml };
}
