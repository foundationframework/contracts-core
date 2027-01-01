// `format: "uri"` must be accepted by the dependency-free validator. Regression pin: the
// files.upload.part_grant response carries `url: { format: "uri" }`, and the validator only knew
// "date-time", so every multipart part grant failed with `unsupported format "uri"` (HTTP 500).
import { describe, it, expect } from 'vitest';
import { isValid } from '../src/validate';

const schema = { type: 'object', required: ['url'], properties: { url: { type: 'string', format: 'uri' } } } as never;

describe('validate: format uri', () => {
  it('accepts absolute URIs', () => {
    expect(isValid(schema, { url: 'https://s3.example.test/bucket/key?partNumber=1&uploadId=x' })).toBe(true);
    expect(isValid(schema, { url: 'http://127.0.0.1:9000/b/k' })).toBe(true);
  });
  it('rejects relative references, whitespace and empty remainders', () => {
    expect(isValid(schema, { url: '/relative/path' })).toBe(false);
    expect(isValid(schema, { url: 'https://exa mple.test' })).toBe(false);
    expect(isValid(schema, { url: 'https:' })).toBe(false);
    expect(isValid(schema, { url: '' })).toBe(false);
  });
});
