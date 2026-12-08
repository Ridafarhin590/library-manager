import { ApiError, asApiError, errorWords, fieldMessages } from './api-error';

describe('api-error', () => {
  it('uses our words for known codes', () => {
    expect(errorWords(new ApiError(0, 'NETWORK', 'x'))).toContain("Can't reach the server");
  });

  it("uses the server's message for other codes", () => {
    expect(errorWords(new ApiError(409, 'NO_COPIES_AVAILABLE', 'No copies of book 4'))).toBe('No copies of book 4');
  });

  it('wraps anything that is not an ApiError', () => {
    expect(asApiError(new Error('boom')).code).toBe('UNKNOWN');
  });

  it('turns field errors into a field -> message record', () => {
    const e = new ApiError(400, 'VALIDATION_FAILED', 'bad', [{ field: 'email', message: 'invalid' }]);
    expect(fieldMessages(e)).toEqual({ email: 'invalid' });
  });
});