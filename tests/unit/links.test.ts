import { describe, expect, it } from 'vitest';

import { safeHref } from '@/lib/links';

describe('safeHref', () => {
  it('accepts site paths and http(s) URLs', () => {
    expect(safeHref('/shop?onSale=true')).toEqual({ href: '/shop?onSale=true', external: false });
    expect(safeHref(' https://example.com/x ')).toEqual({
      href: 'https://example.com/x',
      external: true,
    });
  });
  it('rejects scripts, protocol-relative and junk', () => {
    expect(safeHref('javascript:alert(1)')).toBeNull();
    expect(safeHref('//evil.example')).toBeNull();
    expect(safeHref('data:text/html,hi')).toBeNull();
    expect(safeHref('shop')).toBeNull();
    expect(safeHref(null)).toBeNull();
  });
});
