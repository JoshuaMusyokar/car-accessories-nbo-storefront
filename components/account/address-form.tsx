'use client';
// Client component: add or edit an address-book entry.

import { useId, useRef, useState, type FormEvent } from 'react';

import { ZoneSelect } from '@/components/checkout/delivery-step';
import { Button } from '@/components/ui/button';
import { Field, FormAlert } from '@/components/ui/field';
import { createAddress, updateAddress, type AddressInput } from '@/lib/api/account';
import type { AddressDto, ZoneDto } from '@/lib/api/types';
import { focusFirstError, formErrors } from '@/lib/forms';

const FIELDS = [
  'label',
  'recipientName',
  'phone',
  'county',
  'town',
  'area',
  'street',
  'landmark',
  'notes',
  'deliveryZoneId',
] as const;

type Values = Record<Exclude<(typeof FIELDS)[number], never>, string> & { isDefault: boolean };

function initial(a: AddressDto | null, defaults: { name: string; phone: string }): Values {
  return {
    label: a?.label ?? '',
    recipientName: a?.recipientName ?? defaults.name,
    phone: a?.phone ?? defaults.phone,
    county: a?.county ?? '',
    town: a?.town ?? '',
    area: a?.area ?? '',
    street: a?.street ?? '',
    landmark: a?.landmark ?? '',
    notes: a?.notes ?? '',
    deliveryZoneId: a?.deliveryZone?.id ?? '',
    isDefault: a?.isDefault ?? false,
  };
}

const opt = (v: string) => (v.trim() ? v.trim() : null);

export function AddressForm({
  address,
  zones,
  defaults,
  isFirst,
  onSaved,
  onCancel,
}: {
  address: AddressDto | null;
  zones: ZoneDto[];
  defaults: { name: string; phone: string };
  /** The first address becomes the default anyway. */
  isFirst: boolean;
  onSaved: (saved: AddressDto) => void;
  onCancel: () => void;
}) {
  const ids = useId();
  const form = useRef<HTMLFormElement>(null);
  const [v, setV] = useState<Values>(() => initial(address, defaults));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Values) => (e: { target: { value: string } }) =>
    setV((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (v.recipientName.trim().length < 2)
      found.recipientName = 'Enter who will receive deliveries';
    if (v.phone.replace(/\D/g, '').length < 9) found.phone = 'Enter a phone number';
    if (v.county.trim().length < 2) found.county = 'Enter the county';
    if (v.town.trim().length < 2) found.town = 'Enter the town';
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length) {
      focusFirstError(form.current, found);
      return;
    }
    const body: AddressInput = {
      label: opt(v.label),
      recipientName: v.recipientName.trim(),
      phone: v.phone.trim(),
      county: v.county.trim(),
      town: v.town.trim(),
      area: opt(v.area),
      street: opt(v.street),
      landmark: opt(v.landmark),
      notes: opt(v.notes),
      // Empty: the API matches the zone from county and town.
      deliveryZoneId: v.deliveryZoneId || null,
      ...(v.isDefault ? { isDefault: true } : {}),
    };
    setBusy(true);
    try {
      onSaved(address ? await updateAddress(address.id, body) : await createAddress(body));
    } catch (err) {
      const fe = formErrors(err, FIELDS);
      setErrors(fe.fields);
      setFormError(fe.form);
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
      aria-labelledby={`${ids}-title`}
      className="space-y-4 rounded-card border border-ink bg-surface p-4"
    >
      <h2 id={`${ids}-title`} className="text-xl">
        {address ? 'Edit address' : 'New address'}
      </h2>
      <FormAlert message={formError} />
      <Field
        name="label"
        label="Name this address"
        hint="e.g. Home, Office"
        maxLength={40}
        value={v.label}
        onChange={set('label')}
        error={errors.label}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Field
          name="recipientName"
          label="Who receives deliveries here?"
          autoComplete="name"
          required
          value={v.recipientName}
          onChange={set('recipientName')}
          error={errors.recipientName}
        />
        <Field
          name="phone"
          label="Their phone number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          value={v.phone}
          onChange={set('phone')}
          error={errors.phone}
        />
        <Field
          name="county"
          label="County"
          autoComplete="address-level1"
          required
          value={v.county}
          onChange={set('county')}
          error={errors.county}
        />
        <Field
          name="town"
          label="Town"
          autoComplete="address-level2"
          required
          value={v.town}
          onChange={set('town')}
          error={errors.town}
        />
        <Field
          name="area"
          label="Estate or area"
          value={v.area}
          onChange={set('area')}
          error={errors.area}
        />
        <Field
          name="street"
          label="Street, building and house number"
          autoComplete="address-line1"
          value={v.street}
          onChange={set('street')}
          error={errors.street}
        />
      </div>
      <Field
        name="landmark"
        label="Landmark"
        value={v.landmark}
        onChange={set('landmark')}
        error={errors.landmark}
      />
      <div>
        <label htmlFor={`${ids}-notes`} className="mb-1 block text-sm font-medium text-ink">
          Directions for the rider <span className="font-normal text-ink-2">(optional)</span>
        </label>
        <textarea
          id={`${ids}-notes`}
          name="notes"
          rows={2}
          maxLength={300}
          value={v.notes}
          onChange={set('notes')}
          className="w-full rounded-btn border border-line bg-surface px-3 py-2 text-[16px] text-ink"
        />
        {errors.notes && <p className="mt-1 text-sm font-medium text-sale">{errors.notes}</p>}
      </div>
      <ZoneSelect
        zones={zones}
        value={v.deliveryZoneId}
        onChange={(deliveryZoneId) => setV((p) => ({ ...p, deliveryZoneId }))}
        error={errors.deliveryZoneId}
        label="Delivery area (optional)"
        emptyLabel="Work it out from the town"
        hint="Leave it to us, or pick the area so the delivery fee is clear."
      />
      {!isFirst && !address?.isDefault && (
        <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={v.isDefault}
            onChange={(e) => setV((p) => ({ ...p, isDefault: e.target.checked }))}
            className="size-5 accent-[var(--accent)]"
          />
          Use as my default address
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={busy}>
          {address ? 'Save changes' : 'Save address'}
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
