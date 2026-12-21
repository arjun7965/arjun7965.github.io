const { test } = require('node:test');
const assert = require('node:assert/strict');
const { inspectLicenses } = require('../scripts/check-licenses');

test('counts duplicate declarations, including optional packages, and skips the root', () => {
    const { counts, issues } = inspectLicenses({
        '': { private: true },
        'node_modules/tool': { license: 'MIT' },
        'node_modules/tool/node_modules/helper': { license: 'MIT', optional: true },
        'node_modules/dual': { license: '(MIT OR CC0-1.0)' },
    });
    assert.deepEqual(issues, []);
    assert.equal(counts.get('MIT'), 2);
    assert.equal(counts.get('(MIT OR CC0-1.0)'), 1);
});

test('reports every missing or unfamiliar declaration with its path and version', () => {
    const { issues } = inspectLicenses({
        'node_modules/unknown': { version: '1.0.0' },
        'node_modules/a/node_modules/b': { version: '2.1.0', license: '(MIT AND LicenseRef-Other)' },
        'node_modules/c': { version: '3.0.0', license: 'UNLICENSED' },
    });
    assert.deepEqual(issues, [
        'node_modules/unknown@1.0.0: missing license',
        'node_modules/a/node_modules/b@2.1.0: (MIT AND LicenseRef-Other)',
        'node_modules/c@3.0.0: UNLICENSED',
    ]);
    assert.throws(() => inspectLicenses({ '': {} }), /No dependencies/);
});
