// Use the median of three runs so one unusually fast or slow run cannot decide CI.
function pageBudget(matchingUrlPattern, transferKiB) {
  return {
    matchingUrlPattern,
    aggregationMethod: 'median',
    assertions: {
      'categories:performance': ['warn', { minScore: 0.95 }],
      'categories:accessibility': ['error', { minScore: 1 }],
      'categories:best-practices': ['warn', { minScore: 0.9 }],
      'categories:seo': ['warn', { minScore: 0.9 }],
      'total-byte-weight': ['error', { maxNumericValue: transferKiB * 1024 }],
      'largest-contentful-paint': ['warn', { maxNumericValue: 2500 }],
      'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
    },
  };
}

module.exports = {
  ci: {
    collect: {
      url: ['http://localhost:4000/', 'http://localhost:4000/books/'],
      numberOfRuns: 3,
    },
    assert: {
      assertMatrix: [
        pageBudget('^https?://[^/]+/$', 180),
        pageBudget('^https?://[^/]+/books/$', 275),
      ],
    },
    upload: {
      target: 'temporary-public-storage',
    },
  },
};
