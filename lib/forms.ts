import { ApiError, errorMessage } from './api/errors';

export interface FormErrors {
  /** Shown above the form (and announced). */
  form: string | null;
  /** Keyed by field name, from the API's `details[].path`. */
  fields: Record<string, string>;
}

export const NO_ERRORS: FormErrors = { form: null, fields: {} };

/**
 * Maps an API failure onto a form: field messages where the API names the field, otherwise one
 * message for the whole form. Fields the form does not show fall back to the form message.
 */
export function formErrors(err: unknown, fields: readonly string[]): FormErrors {
  if (!(err instanceof ApiError) || err.details.length === 0)
    return { form: errorMessage(err), fields: {} };
  const out: Record<string, string> = {};
  const other: string[] = [];
  for (const d of err.details) {
    // A field may be named by its full path (`address.town`) or by its first part (`password`).
    const name = fields.includes(d.path) ? d.path : (d.path.split('.')[0] ?? '');
    if (fields.includes(name)) out[name] ??= d.message;
    else other.push(d.message);
  }
  const form =
    other.length > 0
      ? other.join(' ')
      : Object.keys(out).length > 0
        ? 'Please check the highlighted fields.'
        : errorMessage(err);
  return { form, fields: out };
}

/**
 * Moves focus to the first field with an error, in page order, so keyboard and screen-reader users
 * land on it.
 */
export function focusFirstError(form: HTMLFormElement | null, fields: Record<string, string>) {
  if (!form) return;
  for (const el of Array.from(form.elements)) {
    const name = (el as HTMLInputElement).name;
    if (name && name in fields) {
      (el as HTMLElement).focus();
      return;
    }
  }
}
