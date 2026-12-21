const testOrigin = 'http://127.0.0.1:4173';

// Only allow the test server. The development preview may serve another checkout.
async function blockExternalRequests(page) {
    await page.route(/^https?:/, route => {
        const url = new URL(route.request().url());
        return url.origin === testOrigin ? route.continue() : route.abort();
    });
}

// Collect uncaught JS exceptions; resource-load failures (e.g. the blocked
// external requests above) do not count.
function trackPageErrors(page) {
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    return errors;
}

module.exports = { testOrigin, blockExternalRequests, trackPageErrors };
