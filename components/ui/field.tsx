'use client';
// Client component: the password field's show/hide toggle; the text field shares the markup.

import { Eye, EyeOff } from 'lucide-react';
import { useId, useState, type InputHTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

const INPUT =
  'h-12 w-full rounded-btn border bg-surface px-3 text-[16px] text-ink placeholder:text-ink-3 aria-invalid:border-sale';

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  name: string;
  label: string;
  hint?: string;
  error?: string;
}

/** Label above, hint and error below, wired with aria-describedby; 16 px text so iOS does not zoom. */
export function Field({ label, hint, error, className, type = 'text', ...input }: FieldProps) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">
        {label}
        {!input.required && <span className="font-normal text-ink-2"> (optional)</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && show ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={cn(INPUT, error ? 'border-sale' : 'border-line', isPassword && 'pr-12')}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-pressed={show}
            className="absolute top-0.5 right-0.5 inline-flex size-11 items-center justify-center rounded-btn text-ink-2 hover:text-ink"
          >
            {show ? (
              <EyeOff aria-hidden className="size-5" />
            ) : (
              <Eye aria-hidden className="size-5" />
            )}
            <span className="sr-only">Show password</span>
          </button>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-2">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-sale">
          {error}
        </p>
      )}
    </div>
  );
}

/** The form-level message: announced when it appears. */
export function FormAlert({
  message,
  tone = 'error',
}: {
  message: string | null;
  tone?: 'error' | 'success';
}) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} aria-live="polite">
      {message && (
        <p
          className={cn(
            'rounded-card border p-3 text-sm text-ink',
            tone === 'error' ? 'border-sale/40 bg-sale/10' : 'border-success/40 bg-success/10',
          )}
        >
          {message}
        </p>
      )}
    </div>
  );
}
