import { describe, expect, it } from 'vitest';

import { ApiError, unwrap } from '@/lib/api/errors';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('unwrap', () => {
  it('returns data and meta from the envelope', async () => {
    const out = await unwrap<number[]>(
      json(200, { success: true, data: [1], meta: { page: 1, limit: 1, total: 1, totalPages: 1 } }),
    );
    expect(out.data).toEqual([1]);
    expect(out.meta?.total).toBe(1);
  });

  it('treats 204 No Content as success', async () => {
    await expect(unwrap(new Response(null, { status: 204 }))).resolves.toEqual({
      data: undefined,
    });
  });

  it('throws the API error with its details', async () => {
    const err = await unwrap(
      json(409, {
        success: false,
        error: { code: 'CONFLICT', message: 'No', details: [{ path: 'x', message: 'y' }] },
      }),
    ).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 409, code: 'CONFLICT', details: [{ path: 'x' }] });
  });

  it('reports a non-JSON body as BAD_RESPONSE', async () => {
    const err = await unwrap(new Response('<html>', { status: 502 })).catch((e: unknown) => e);
    expect(err).toMatchObject({ code: 'BAD_RESPONSE', status: 502 });
  });
});
