'use client';
// Client component: edits the signed-in customer's own details and password.

import { useRef, useState, type FormEvent } from 'react';

import { useSession } from '@/components/auth/use-session';
import { Button } from '@/components/ui/button';
import { Field, FormAlert } from '@/components/ui/field';
import { changePassword, updateProfile, type ProfileChange } from '@/lib/api/account';
import type { AccountDto } from '@/lib/api/types';
import { updateUser } from '@/lib/auth/session';
import { focusFirstError, formErrors } from '@/lib/forms';
import { formatPhone } from '@/lib/format';

type Note = { text: string; ok: boolean } | null;

function ProfileForm({ user }: { user: AccountDto }) {
  const form = useRef<HTMLFormElement>(null);
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone ? formatPhone(user.phone) : '');
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState<Note>(null);
  const [busy, setBusy] = useState(false);

  const emailChanged = email.trim().toLowerCase() !== user.email.toLowerCase();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const body: ProfileChange = {};
    if (fullName.trim() !== user.fullName) body.fullName = fullName.trim();
    // Compare digits only: the field shows +254 712 345 678 for 254712345678.
    if (phone.replace(/\D/g, '') !== (user.phone ?? '') && phone.trim()) body.phone = phone.trim();
    if (emailChanged) {
      body.email = email.trim();
      body.currentPassword = currentPassword;
    }
    const found: Record<string, string> = {};
    if (fullName.trim().length < 2) found.fullName = 'Enter your full name';
    if (emailChanged && !currentPassword)
      found.currentPassword = 'Enter your password to change your email';
    setErrors(found);
    setNote(null);
    if (Object.keys(found).length) return focusFirstError(form.current, found);
    if (Object.keys(body).length === 0) {
      setNote({ ok: true, text: 'Nothing has changed.' });
      return;
    }
    setBusy(true);
    try {
      const next = await updateProfile(body);
      updateUser(next);
      setCurrentPassword('');
      setPhone(next.phone ? formatPhone(next.phone) : '');
      setNote({
        ok: true,
        text: emailChanged
          ? `Saved. We have sent a confirmation link to ${next.email}.`
          : 'Your details are saved.',
      });
    } catch (err) {
      const fe = formErrors(err, ['fullName', 'phone', 'email', 'currentPassword']);
      setErrors(fe.fields);
      setNote({ ok: false, text: fe.form ?? 'Please check the highlighted fields.' });
      focusFirstError(form.current, fe.fields);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      ref={form}
      onSubmit={submit}
      noValidate
      aria-labelledby="profile-title"
      className="space-y-4 rounded-card border border-line bg-surface p-4"
    >
      <h2 id="profile-title" className="text-xl">
        Your details
      </h2>
      <FormAlert tone={note?.ok ? 'success' : 'error'} message={note?.text ?? null} />
      <Field
        name="fullName"
        label="Full name"
        autoComplete="name"
        required
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        error={errors.fullName}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Field
          name="phone"
          label="Phone number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          hint="You can sign in with it too"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={errors.phone}
        />
        <Field
          name="email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
      </div>
      {emailChanged && (
        <Field
          name="currentPassword"
          label="Your password"
          type="password"
          autoComplete="current-password"
          hint="Needed to change your email. We will send a link to confirm the new one."
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          error={errors.currentPassword}
        />
      )}
      <Button type="submit" loading={busy}>
        Save details
      </Button>
    </form>
  );
}

function PasswordForm() {
  const form = useRef<HTMLFormElement>(null);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState<Note>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (!current) found.currentPassword = 'Enter your current password';
    if (!next) found.newPassword = 'Enter a new password';
    else if (next !== confirm) found.confirmPassword = 'The passwords do not match';
    setErrors(found);
    setNote(null);
    if (Object.keys(found).length) return focusFirstError(form.current, found);
    setBusy(true);
    try {
      await changePassword(current, next);
      setCurrent('');
      setNext('');
      setConfirm('');
      setNote({
        ok: true,
        text: 'Password changed. Other devices have been signed out; this one stays signed in.',
      });
    } catch (err) {
      const fe = formErrors(err, ['currentPassword', 'newPassword']);
      setErrors(fe.fields);
      setNote({ ok: false, text: fe.form ?? 'Please check the highlighted fields.' });
      focusFirstError(form.current, fe.fields);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      ref={form}
      onSubmit={submit}
      noValidate
      aria-labelledby="password-title"
      className="space-y-4 rounded-card border border-line bg-surface p-4"
    >
      <h2 id="password-title" className="text-xl">
        Change password
      </h2>
      <FormAlert tone={note?.ok ? 'success' : 'error'} message={note?.text ?? null} />
      <Field
        name="currentPassword"
        label="Current password"
        type="password"
        autoComplete="current-password"
        required
        value={current}
        onChange={(e) => setCurrent(e.target.value)}
        error={errors.currentPassword}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Field
          name="newPassword"
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number"
          required
          value={next}
          onChange={(e) => setNext(e.target.value)}
          error={errors.newPassword}
        />
        <Field
          name="confirmPassword"
          label="Repeat new password"
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirmPassword}
        />
      </div>
      <Button type="submit" loading={busy}>
        Change password
      </Button>
    </form>
  );
}

export function AccountSettings() {
  const session = useSession();
  if (session.status !== 'signed-in') return null;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl">Settings</h1>
      <ProfileForm user={session.user} />
      <PasswordForm />
    </div>
  );
}
