'use client';
// Client component: depends on the session; signed-out shoppers get a sign-in link back here.

import { Star } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId, useRef, useState, type FormEvent } from 'react';

import { useSession } from '@/components/auth/use-session';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/field';
import { createReview } from '@/lib/api/account';
import { loginHref } from '@/lib/auth/next-path';
import { cn } from '@/lib/cn';
import { focusFirstError, formErrors, NO_ERRORS } from '@/lib/forms';

const LABELS = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
const TEXTAREA =
  'w-full rounded-btn border bg-surface px-3 py-2.5 text-[16px] text-ink placeholder:text-ink-3';

export function WriteReview({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const ids = useId();
  const session = useSession();
  const pathname = usePathname();
  const form = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState(NO_ERRORS);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (session.status === 'unknown') return null;
  if (session.status === 'signed-out')
    return (
      <p className="text-sm text-ink-2">
        Bought this?{' '}
        <Link
          href={loginHref(`${pathname}#reviews`)}
          className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4"
        >
          Sign in to write a review
        </Link>
      </p>
    );
  if (done)
    return (
      <FormAlert
        tone="success"
        message="Thank you! Your review will appear here once we have checked it."
      />
    );
  if (!open)
    return (
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Write a review
      </Button>
    );

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (rating === 0) {
      setErrors({ form: null, fields: { rating: 'Choose a star rating' } });
      focusFirstError(form.current, { rating: 'x' });
      return;
    }
    const data = new FormData(e.currentTarget);
    const text = (k: string) => String(data.get(k) ?? '').trim() || null;
    setBusy(true);
    setErrors(NO_ERRORS);
    try {
      await createReview({ productId, rating, title: text('title'), comment: text('comment') });
      setDone(true);
    } catch (err) {
      const fe = formErrors(err, ['rating', 'title', 'comment']);
      setErrors(fe);
      focusFirstError(form.current, fe.fields);
      setBusy(false);
    }
  };

  return (
    <form
      ref={form}
      onSubmit={submit}
      aria-labelledby={`${ids}-h`}
      className="space-y-4 rounded-card border border-line bg-surface p-4"
    >
      <h3 id={`${ids}-h`} className="text-lg">
        Review {productName}
      </h3>
      <FormAlert message={errors.form} />
      <fieldset aria-describedby={errors.fields.rating ? `${ids}-rating-error` : undefined}>
        <legend className="mb-1 text-sm font-medium text-ink">Your rating</legend>
        <div className="flex items-center gap-1">
          {LABELS.map((label, i) => {
            const value = i + 1;
            return (
              <label key={value} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="rating"
                  value={value}
                  checked={rating === value}
                  onChange={() => setRating(value)}
                  className="peer sr-only"
                />
                <span className="flex size-11 items-center justify-center rounded-btn peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                  <Star
                    aria-hidden
                    className={cn(
                      'size-7',
                      value <= rating ? 'fill-accent text-accent' : 'text-ink-3',
                    )}
                  />
                </span>
                <span className="sr-only">
                  {value} {value === 1 ? 'star' : 'stars'}, {label}
                </span>
              </label>
            );
          })}
          <span aria-hidden className="ml-2 text-sm text-ink-2">
            {rating ? LABELS[rating - 1] : ''}
          </span>
        </div>
        {errors.fields.rating && (
          <p id={`${ids}-rating-error`} className="mt-1 text-sm font-medium text-sale">
            {errors.fields.rating}
          </p>
        )}
      </fieldset>
      <div>
        <label htmlFor={`${ids}-title`} className="mb-1 block text-sm font-medium text-ink">
          Title <span className="font-normal text-ink-2">(optional)</span>
        </label>
        <input
          id={`${ids}-title`}
          name="title"
          maxLength={100}
          className={cn(TEXTAREA, 'h-12 py-0', errors.fields.title ? 'border-sale' : 'border-line')}
        />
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
          placeholder="How does it fit and how has it held up?"
          className={cn(TEXTAREA, errors.fields.comment ? 'border-sale' : 'border-line')}
        />
      </div>
      <p className="text-xs text-ink-2">
        Reviews show your first name and initial, and appear after we check them.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={busy}>
          Submit review
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
