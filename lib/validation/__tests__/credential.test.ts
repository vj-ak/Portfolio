import { describe, expect, it } from 'vitest';
import { parseCredential } from '../credential';

function submission(url: string, kind = 'certification') {
  const form = new FormData();
  form.set('kind', kind);
  form.set('title', 'Cloud Developer');
  form.set('credentialUrl', url);
  return parseCredential(form);
}

describe('credential links', () => {
  it('preserves public sharing parameters and removes surrounding whitespace', () => {
    const url = 'https://example.com/credentials/share/AI-200?sharingId=123&lang=en';
    expect(submission(` ${url} `)).toMatchObject({ credentialUrl: url });
  });

  it('clears the link when emptied or changed to an award', () => {
    expect(submission('  ')).toMatchObject({ credentialUrl: null });
    expect(submission('https://example.com/certificate', 'award')).toMatchObject({ kind: 'award', credentialUrl: null });
  });

  it('saves a course with or without a completion link', () => {
    const url = 'https://example.com/course/certificate';
    expect(submission(url, 'course')).toMatchObject({ kind: 'course', credentialUrl: url });
    expect(submission('', 'course')).toMatchObject({ kind: 'course', credentialUrl: null });
    expect(submission('javascript:alert(1)', 'course')).toHaveProperty('error');
  });

  it('does not silently save an unknown kind as a certification', () => {
    expect(submission('', 'training')).toHaveProperty('error');
  });

  it.each(['javascript:alert(1)', 'data:text/plain,test', '//example.com', 'https://'])(
    'rejects non-public addresses such as %s',
    (url) => {
      expect(submission(url)).toHaveProperty('error');
    },
  );
});
