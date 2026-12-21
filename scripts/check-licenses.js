const { packages } = require('../package-lock.json');

// Exact declarations in the current npm dependency tree. Review new expressions as a whole.
const known = new Set([
    '0BSD', 'Apache-2.0', 'BlueOak-1.0.0', 'BSD-2-Clause', 'BSD-3-Clause',
    'CC0-1.0', 'ISC', 'MIT', 'MIT-0', '(MIT OR CC0-1.0)', 'MPL-2.0', 'PSF-2.0',
]);

function inspectLicenses(entries) {
    const counts = new Map();
    const issues = [];
    for (const [location, { version, license }] of Object.entries(entries)) {
        if (location === '') continue; // The private root package is not a dependency.
        const value = typeof license === 'string' ? license.trim() : '';
        if (!known.has(value)) {
            issues.push(location + '@' + version + ': ' + (value || 'missing license'));
        } else {
            counts.set(value, (counts.get(value) || 0) + 1);
        }
    }
    if (!counts.size && !issues.length) throw new Error('No dependencies found in package-lock.json');
    return { counts, issues };
}

if (require.main === module) {
    const { counts, issues } = inspectLicenses(packages);
    for (const [license, count] of [...counts].sort()) console.log(license, count);
    if (issues.length) {
        console.error('Review these dependency licenses:\n' + issues.join('\n'));
        process.exitCode = 1;
    } else {
        console.log('Checked ' + Object.keys(packages).filter(Boolean).length + ' lockfile entries');
    }
}

module.exports = { inspectLicenses };
