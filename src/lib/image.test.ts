import { describe, expect, it } from 'vitest';
import { dataUrlToBlob } from './image';

describe('image dataUrlToBlob utility', () => {
  it('converts a valid base64 data URL into a typed Blob', async () => {
    // "hello" in base64 -> aGVsbG8=
    const blob = dataUrlToBlob('data:image/jpeg;base64,aGVsbG8=');
    expect(blob).toBeDefined();
    expect(blob?.type).toBe('image/jpeg');
    expect(blob?.size).toBe(5);
  });

  it('returns undefined for malformed or non-base64 data URLs', () => {
    expect(dataUrlToBlob('')).toBeUndefined();
    expect(dataUrlToBlob('https://example.com/photo.jpg')).toBeUndefined();
    expect(dataUrlToBlob('data:text/plain,not-base64')).toBeUndefined();
  });
});
