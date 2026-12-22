'use client';
// Client component: the customer's own reviews (their session), editing and deleting them.

import Link from 'next/link';
import { useId, useRef, useState, type FormEvent } from 'react';

import { Stars } from '@/components/product/reviews';
import { StarInput } from '@/components/product/star-input';
import { ApiImage } from '@/components/ui/api-image';
import { Badge } from '@/components/ui/badge';
import { Button, buttonClasses } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormAlert } from '@/components/ui/field';
import { deleteReview, fetchMyReviews, updateReview } from '@/lib/api/account';
import { errorMessage } from '@/lib/api/errors';
import type { MyReviewDto, ReviewStatus } from '@/lib/api/types';
import { focusFirstError, formErrors } from '@/lib/forms';
import { formatDate } from '@/lib/format';

import { EmptyState, ListSkeleton, LoadError } from './load-states';
import { useLoad } from './use-load';

const STATUS: Record<ReviewStatus, { label: string; tone: 'warning' | 'success' | 'neutral' }> = {
  PENDING: { label: 'Waiting for approval', tone: 'warning' },
  APPROVED: { label: 'Published', tone: 'success' },
  REJECTED: { label: 'Not published', tone: 'neutral' },
};

const INPUT = 'w-full rounded-btn border border-line bg-surface px-3 text-[16px] text-ink';

function EditReview({
  review,
  onSaved,
  onCancel,
}: {
  review: MyReviewDto;
  onSaved: (r: MyReviewDto) => void;
  onCancel: () => void;
}) {
  const ids = useId();
  const form = useRef<HTMLFormElement>(null);
  const [rating, setRating] = useState(review.rating);
  const [title, setTitle] = useState(review.title ?? '');
  const [comment, setComment] = useState(review.comment ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      onSaved(
        await updateReview(review.id, {
          rating,
          title: title.trim() || null,
          comment: comment.trim() || null,
        }),
      );
    } catch (err) {
      const fe = formErrors(err, ['rating', 'title', 'comment']);
      setErrors(fe.fields);
      setFormError(fe.form);
      focusFirstError(form.current, fe.fields);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form ref={form} onSubmit={submit} noValidate className="mt-3 space-y-3">
      <FormAlert message={formError} />
      <StarInput value={rating} onChange={setRating} error={errors.rating} />
      <div>
        <label htmlFor={`${ids}-title`} className="mb-1 block text-sm font-medium text-ink">
          Title <span className="font-normal text-ink-2">(optional)</span>
        </label>
        <input
          id={`${ids}-title`}
          name="title"
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={errors.title ? true : undefined}
          className={`${INPUT} h-12`}
        />
        {errors.title && <p className="mt-1 text-sm font-medium text-sale">{errors.title}</p>}
      </div>
      <div>
        <label htmlFor={`${ids}-comment`} className="mb-1 block text-sm font-medium text-ink">
          Your review <span className="font-normal text-ink-2">(optional)</span>
        </label>
        <textarea
          id={`${ids}-comment`}
          name="comment"
          rows={4}
          maxLength={2000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-invalid={errors.comment ? true : undefined}
          className={`${INPUT} py-2.5`}
        />
        {errors.comment && <p className="mt-1 text-sm font-medium text-sale">{errors.comment}</p>}
      </div>
      <p className="text-xs text-ink-2">Edited reviews are checked again before they show.</p>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={busy}>
          Save review
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function MyReviews() {
  const { state, reload, setData } = useLoad((s) => fetchMyReviews(s), []);
  const [editing, setEditing] = useState<string | null>(null);
  const [removing, setRemoving] = useState<MyReviewDto | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const heading = <h1 className="mb-4 text-3xl">My reviews</h1>;
  if (state.status === 'loading')
    return (
      <>
        {heading}
        <ListSkeleton label="Loading your reviews…" rows={2} height="h-32" />
      </>
    );
  if (state.status === 'error')
    return (
      <>
        {heading}
        <LoadError message={state.message} onRetry={reload} />
      </>
    );

  const confirmRemove = async () => {
    if (!removing) return;
    setBusy(true);
    try {
      await deleteReview(removing.id);
      const id = removing.id;
      setData((list) => list.filter((r) => r.id !== id));
      setMessage({ ok: true, text: 'Review deleted.' });
    } catch (err) {
      setMessage({ ok: false, text: errorMessage(err) });
    } finally {
      setBusy(false);
      setRemoving(null);
    }
  };

  const reviews = state.data;
  return (
    <>
      {heading}
      <div className="mb-4">
        <FormAlert tone={message?.ok ? 'success' : 'error'} message={message?.text ?? null} />
      </div>
      {reviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          text="Bought something? Tell other drivers what you think on its product page."
          action={
            <Link href="/account/orders" className={buttonClasses({ variant: 'secondary' })}>
              See my orders
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li key={r.id} className="rounded-card border border-line bg-surface p-4">
              <div className="flex gap-3">
                <Link
                  href={`/p/${r.product.slug}`}
                  tabIndex={-1}
                  aria-hidden
                  className="relative size-14 shrink-0 overflow-hidden rounded-btn bg-surface-2"
                >
                  <ApiImage
                    image={r.product.image}
                    alt=""
                    sizes="56px"
                    className="object-contain p-1"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/p/${r.product.slug}`}
                    className="line-clamp-2 text-sm font-semibold text-ink hover:underline"
                  >
                    {r.product.name}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                    <Badge tone={STATUS[r.status].tone}>{STATUS[r.status].label}</Badge>
                    <span className="text-ink-2">{formatDate(r.updatedAt)}</span>
                  </div>
                </div>
              </div>
              {editing === r.id ? (
                <EditReview
                  review={r}
                  onSaved={(next) => {
                    setData((list) => list.map((x) => (x.id === next.id ? next : x)));
                    setEditing(null);
                    setMessage({
                      ok: true,
                      text: 'Review saved. It will show again once checked.',
                    });
                  }}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <>
                  <div className="mt-3 flex items-center gap-2">
                    <Stars rating={r.rating} />
                    <span className="sr-only">{r.rating} out of 5 stars</span>
                    {r.isVerifiedPurchase && (
                      <span className="text-xs font-medium text-success">Verified purchase</span>
                    )}
                  </div>
                  {r.title && <p className="mt-1 font-semibold text-ink">{r.title}</p>}
                  {r.comment && (
                    <p className="mt-1 text-sm whitespace-pre-line text-ink-2">{r.comment}</p>
                  )}
                  {r.adminReply && (
                    <div className="mt-2 rounded-btn bg-surface-2 p-3 text-sm">
                      <p className="font-semibold text-ink">Reply from the shop</p>
                      <p className="text-ink-2">{r.adminReply}</p>
                    </div>
                  )}
                  <div className="mt-2 flex gap-4 text-sm">
                    <button
                      type="button"
                      onClick={() => setEditing(r.id)}
                      className="min-h-11 font-semibold underline underline-offset-4"
                    >
                      Edit<span className="sr-only"> review of {r.product.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRemoving(r)}
                      className="min-h-11 text-ink-2 underline underline-offset-4 hover:text-ink"
                    >
                      Delete<span className="sr-only"> review of {r.product.name}</span>
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={removing !== null}
        title="Delete this review?"
        confirmLabel="Delete review"
        busy={busy}
        onConfirm={() => void confirmRemove()}
        onCancel={() => setRemoving(null)}
      >
        {removing && <p>Your review of {removing.product.name} will be removed from the shop.</p>}
      </ConfirmDialog>
    </>
  );
}
