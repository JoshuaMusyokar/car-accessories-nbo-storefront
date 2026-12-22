'use client';
// Client component: the customer's notifications (their session), read and cleared here.

import { Bell, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/field';
import {
  clearReadNotifications,
  deleteNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/lib/api/account';
import { errorMessage } from '@/lib/api/errors';
import type { NotificationDto, PageMeta } from '@/lib/api/types';
import { safeNext } from '@/lib/auth/next-path';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/format';

import { EmptyState, ListSkeleton, LoadError } from './load-states';
import { useUnread } from './unread-provider';

export function NotificationsList() {
  const router = useRouter();
  const { setUnread } = useUnread();
  const [items, setItems] = useState<NotificationDto[]>([]);
  const [meta, setMeta] = useState<(PageMeta & { unread: number }) | null>(null);
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<'loading' | 'more' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    setState(page === 1 ? 'loading' : 'more');
    fetchNotifications(page, ctrl.signal)
      .then(({ items: next, meta: m }) => {
        setItems((prev) => (page === 1 ? next : [...prev, ...next]));
        setMeta(m);
        setUnread(m.unread);
        setState('ready');
      })
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        setError(errorMessage(err));
        setState('error');
      });
    return () => ctrl.abort();
  }, [page, attempt, setUnread]);

  const unread = items.filter((n) => !n.read).length;
  const restart = () => {
    setPage(1);
    setAttempt((n) => n + 1);
  };

  const run = async (key: string, fn: () => Promise<unknown>, done: () => void) => {
    setBusy(key);
    setMessage(null);
    try {
      await fn();
      done();
    } catch (err) {
      setMessage({ ok: false, text: errorMessage(err) });
    } finally {
      setBusy(null);
    }
  };

  const open = (n: NotificationDto) => {
    // Only paths inside this shop are followed (the link is data from the API).
    const target = n.link ? safeNext(n.link, '') : '';
    const go = () => {
      if (target) router.push(target);
    };
    if (n.read) return go();
    void run(
      n.id,
      () => markNotificationRead(n.id),
      () => {
        setItems((list) => list.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
        setUnread(Math.max(0, (meta?.unread ?? 1) - 1));
        setMeta((m) => (m ? { ...m, unread: Math.max(0, m.unread - 1) } : m));
        go();
      },
    );
  };

  const heading = (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl">Notifications</h1>
      {items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {unread > 0 && (
            <Button
              variant="secondary"
              loading={busy === 'all'}
              onClick={() =>
                void run('all', markAllNotificationsRead, () => {
                  setItems((list) => list.map((x) => ({ ...x, read: true })));
                  setUnread(0);
                  setMeta((m) => (m ? { ...m, unread: 0 } : m));
                  setMessage({ ok: true, text: 'All marked as read.' });
                })
              }
            >
              Mark all as read
            </Button>
          )}
          {items.some((n) => n.read) && (
            <Button
              variant="ghost"
              loading={busy === 'clear'}
              onClick={() =>
                void run('clear', clearReadNotifications, () => {
                  setMessage({ ok: true, text: 'Read notifications cleared.' });
                  restart();
                })
              }
            >
              Clear read
            </Button>
          )}
        </div>
      )}
    </div>
  );

  if (state === 'loading')
    return (
      <>
        <h1 className="mb-4 text-3xl">Notifications</h1>
        <ListSkeleton label="Loading notifications…" rows={4} height="h-20" />
      </>
    );
  if (state === 'error' && page === 1)
    return (
      <>
        <h1 className="mb-4 text-3xl">Notifications</h1>
        <LoadError message={error} onRetry={() => setAttempt((n) => n + 1)} />
      </>
    );

  return (
    <>
      {heading}
      <div className="mb-4">
        <FormAlert tone={message?.ok ? 'success' : 'error'} message={message?.text ?? null} />
      </div>
      {items.length === 0 ? (
        <EmptyState
          title="No notifications"
          text="We will let you know here when your orders move along."
        />
      ) : (
        <ul className="divide-y divide-line rounded-card border border-line bg-surface">
          {items.map((n) => (
            <li key={n.id} className={cn('flex items-start gap-2 p-1', !n.read && 'bg-accent/5')}>
              <button
                type="button"
                onClick={() => open(n)}
                disabled={busy === n.id}
                className="flex min-h-11 min-w-0 flex-1 gap-3 rounded-btn p-2 text-left hover:bg-surface-2"
              >
                <Bell
                  aria-hidden
                  className={cn('mt-0.5 size-5 shrink-0', n.read ? 'text-ink-3' : 'text-accent')}
                />
                <span className="min-w-0 flex-1 text-sm">
                  <span className={cn('block text-ink', !n.read && 'font-semibold')}>
                    {!n.read && <span className="sr-only">Unread: </span>}
                    {n.title}
                  </span>
                  <span className="block text-ink-2">{n.body}</span>
                  <span className="block text-xs text-ink-3">{formatDateTime(n.createdAt)}</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  void run(
                    n.id,
                    () => deleteNotification(n.id),
                    () => {
                      setItems((list) => list.filter((x) => x.id !== n.id));
                      if (!n.read) {
                        setUnread(Math.max(0, (meta?.unread ?? 1) - 1));
                        setMeta((m) => (m ? { ...m, unread: Math.max(0, m.unread - 1) } : m));
                      }
                    },
                  )
                }
                disabled={busy === n.id}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-btn text-ink-2 hover:bg-surface-2 hover:text-ink"
              >
                <Trash2 aria-hidden className="size-4" />
                <span className="sr-only">Delete “{n.title}”</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {meta && meta.page < meta.totalPages && (
        <div className="mt-4 text-center">
          {state === 'error' && <p className="mb-2 text-sm text-sale">{error}</p>}
          <Button
            variant="secondary"
            loading={state === 'more'}
            onClick={() => (state === 'error' ? setAttempt((n) => n + 1) : setPage((p) => p + 1))}
          >
            {state === 'error' ? 'Try again' : 'Show older'}
          </Button>
        </div>
      )}
    </>
  );
}
