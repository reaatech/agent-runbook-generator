import { describe, expect, it } from 'vitest';
import {
  parseMarkdownHeading,
  parseMarkdownLinks,
  parseMarkdownMetadata,
  toMarkdownAnchor,
} from './markdown.js';
import { parseMarkdownRunbook, validateRunbookLinks } from './pipeline.js';

describe('Markdown parsing', () => {
  it('parses runbook headings and metadata', () => {
    const result = parseMarkdownRunbook(`# API Runbook
**Repository:** https://github.com/reaatech/api
**Service:** api
## Overview
Service details
### First steps
Restart the service`);

    expect(result.title).toBe('API Runbook');
    expect(result.repository).toBe('https://github.com/reaatech/api');
    expect(result.serviceName).toBe('api');
    expect(result.headings).toEqual([
      { level: 1, title: 'API Runbook' },
      { level: 2, title: 'Overview' },
      { level: 3, title: 'First steps' },
    ]);
  });

  it('handles long heading and metadata whitespace without backtracking', () => {
    expect(parseMarkdownHeading(`#${' '.repeat(50_000)}Overview`)).toEqual({
      level: 1,
      title: 'Overview',
    });
    expect(parseMarkdownHeading('#'.repeat(50_000))).toBeNull();
    expect(parseMarkdownMetadata(`**Service:**${' '.repeat(50_000)}api`, 'Service')).toBe('api');
  });

  it('extracts links and anchors without recursive matching', () => {
    expect(
      parseMarkdownLinks('[Overview](#overview) [API](https://example.com) [broken](#missing)'),
    ).toEqual([
      { label: 'Overview', target: '#overview' },
      { label: 'API', target: 'https://example.com' },
      { label: 'broken', target: '#missing' },
    ]);
    expect(parseMarkdownLinks(`[${'x'.repeat(50_000)}](`)).toEqual([]);
    expect(toMarkdownAnchor(`${'!'.repeat(10_000)}Service Overview`)).toBe('service-overview');
  });

  it('validates extracted links against heading anchors', () => {
    const result = validateRunbookLinks({
      content: '# Service Overview\n[Good](#service-overview) [Bad](#missing)',
    });

    expect(result.validLinks).toEqual([
      { from: 'Good', to: '#service-overview', type: 'internal-anchor' },
    ]);
    expect(result.brokenLinks).toEqual([
      { from: 'Bad', to: '#missing', reason: 'Missing target heading' },
    ]);
  });
});
