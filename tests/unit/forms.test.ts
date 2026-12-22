import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api/errors';
import { formErrors } from '@/lib/forms';

describe('formErrors', () => {
  it('puts API details on the fields the form shows', () => {
    const err = new ApiError(400, 'VALIDATION_ERROR', 'Invalid request', [
      { path: 'email', message: 'Enter a valid email address' },
      { path: 'phone', message: 'Enter a valid phone number' },
      { path: 'email', message: 'second message is ignored' },
    ]);
    expect(formErrors(err, ['email', 'phone', 'password'])).toEqual({
      form: 'Please check the highlighted fields.',
      fields: { email: 'Enter a valid email address', phone: 'Enter a valid phone number' },
    });
  });
  it('falls back to a form message for unknown fields or no details', () => {
    const err = new ApiError(400, 'VALIDATION_ERROR', 'Invalid', [{ path: 'x', message: 'Bad x' }]);
    expect(formErrors(err, ['email'])).toEqual({ form: 'Bad x', fields: {} });
    expect(
      formErrors(new ApiError(409, 'CONFLICT', 'Email already registered'), ['email']).form,
    ).toBe('Email already registered');
    expect(formErrors(new ApiError(500, 'INTERNAL_ERROR', 'boom'), []).form).toMatch(/our side/);
  });
});
