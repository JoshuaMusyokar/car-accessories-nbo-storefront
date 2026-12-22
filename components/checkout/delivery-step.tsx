'use client';
// Client component: a controlled form inside the checkout.

import { MapPin, Store, Truck } from 'lucide-react';
import { useId, type FormEvent, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import type { AddressDto, CheckoutOptionsDto, ZoneDto } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { typingAddress, type AddressForm, type DeliveryForm } from '@/lib/checkout/form';
import { formatKsh, formatPhone } from '@/lib/format';
import { deliveryDays } from '@/lib/product';

const SELECT =
  'h-12 w-full rounded-btn border bg-surface px-3 text-[16px] text-ink aria-invalid:border-sale';

function Choice({
  name,
  value,
  checked,
  onSelect,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <label
      className={cn(
        'flex min-h-14 cursor-pointer items-start gap-3 rounded-card border p-3',
        checked ? 'border-ink bg-surface-2' : 'border-line',
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
        className="mt-1 size-5 shrink-0 accent-[var(--accent)]"
      />
      <span className="min-w-0 flex-1 text-sm">{children}</span>
    </label>
  );
}

export function addressLines(a: Pick<AddressDto, 'street' | 'area' | 'town' | 'county'>) {
  return [a.street, a.area, a.town, a.county].filter(Boolean).join(', ');
}

/** The zones, grouped by county as shoppers think of them. */
export function ZoneSelect({
  zones,
  value,
  onChange,
  error,
  label,
  hint,
  emptyLabel = 'Choose your area',
}: {
  zones: ZoneDto[];
  value: string;
  onChange: (id: string) => void;
  error?: string;
  label: string;
  hint?: string;
  emptyLabel?: string;
}) {
  const id = useId();
  const counties = [...new Set(zones.map((z) => z.county))].sort();
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ');
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">
        {label}
      </label>
      <select
        id={id}
        name="deliveryZoneId"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={cn(SELECT, error ? 'border-sale' : 'border-line')}
      >
        <option value="">{emptyLabel}</option>
        {counties.map((county) => (
          <optgroup key={county} label={county}>
            {zones
              .filter((z) => z.county === county)
              .map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} · {formatKsh(z.fee)} ·{' '}
                  {deliveryDays(z.estimatedDaysMin, z.estimatedDaysMax)}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-2">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-sm font-medium text-sale">
          {error}
        </p>
      )}
    </div>
  );
}

export function DeliveryStep({
  value,
  onChange,
  options,
  addresses,
  signedIn,
  errors,
  onContinue,
}: {
  value: DeliveryForm;
  onChange: (next: DeliveryForm) => void;
  options: CheckoutOptionsDto;
  addresses: AddressDto[];
  signedIn: boolean;
  errors: Record<string, string>;
  onContinue: (e: FormEvent<HTMLFormElement>) => void;
}) {
  const ids = useId();
  const pickup = options.pickupEnabled;
  const saved = addresses.find((a) => a.id === value.addressId) ?? null;
  const setAddress = (k: keyof AddressForm) => (e: { target: { value: string } }) =>
    onChange({ ...value, address: { ...value.address, [k]: e.target.value } });
  const pickZone = (zoneId: string) => {
    const zone = options.zones.find((z) => z.id === zoneId);
    // Convenience only: the county field starts as the zone's county and stays editable.
    const county = value.address.county || zone?.county || '';
    onChange({ ...value, zoneId, address: { ...value.address, county } });
  };

  return (
    <form onSubmit={onContinue} noValidate className="space-y-4">
      {pickup && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">
            How would you like to get it?
          </legend>
          <div className="grid gap-2 md:grid-cols-2">
            <Choice
              name={`${ids}-method`}
              value="DELIVERY"
              checked={value.method === 'DELIVERY'}
              onSelect={() => onChange({ ...value, method: 'DELIVERY' })}
            >
              <span className="flex items-center gap-2 font-semibold text-ink">
                <Truck aria-hidden className="size-4" />
                Delivery
              </span>
              <span className="text-ink-2">To your door or office</span>
            </Choice>
            <Choice
              name={`${ids}-method`}
              value="PICKUP"
              checked={value.method === 'PICKUP'}
              onSelect={() => onChange({ ...value, method: 'PICKUP' })}
            >
              <span className="flex items-center gap-2 font-semibold text-ink">
                <Store aria-hidden className="size-4" />
                Pick up at the shop
              </span>
              <span className="text-ink-2">Free</span>
            </Choice>
          </div>
          {errors.deliveryMethod && (
            <p className="mt-1 text-sm font-medium text-sale">{errors.deliveryMethod}</p>
          )}
        </fieldset>
      )}

      {value.method === 'PICKUP' && (
        <div className="flex gap-3 rounded-card bg-surface-2 p-3 text-sm">
          <MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold text-ink">Pick up from</p>
            <p className="text-ink-2">
              {options.pickupAddress ?? 'Our shop. We will call you when your order is ready.'}
            </p>
          </div>
        </div>
      )}

      {value.method === 'DELIVERY' && addresses.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">Deliver to</legend>
          <div className="space-y-2">
            {addresses.map((a) => (
              <Choice
                key={a.id}
                name={`${ids}-address`}
                value={a.id}
                checked={value.addressId === a.id}
                onSelect={() => onChange({ ...value, addressId: a.id, zoneId: '' })}
              >
                <span className="font-semibold text-ink">
                  {a.label ?? a.recipientName}
                  {a.isDefault && <span className="font-normal text-ink-2"> · Default</span>}
                </span>
                <span className="block text-ink-2">{addressLines(a)}</span>
                <span className="block text-ink-2">
                  {a.recipientName} · {formatPhone(a.phone)}
                </span>
                {!a.deliveryZone && (
                  <span className="block text-warning">
                    Choose a delivery area for this address
                  </span>
                )}
              </Choice>
            ))}
            <Choice
              name={`${ids}-address`}
              value="new"
              checked={value.addressId === 'new'}
              onSelect={() => onChange({ ...value, addressId: 'new', zoneId: '' })}
            >
              <span className="font-semibold text-ink">A new address</span>
            </Choice>
          </div>
        </fieldset>
      )}

      {value.method === 'DELIVERY' && saved && !saved.deliveryZone && (
        <ZoneSelect
          zones={options.zones}
          value={value.zoneId}
          onChange={(zoneId) => onChange({ ...value, zoneId })}
          error={errors.deliveryZoneId}
          label="Delivery area"
        />
      )}

      {typingAddress(value) && (
        <div className="space-y-4">
          <ZoneSelect
            zones={options.zones}
            value={value.zoneId}
            onChange={pickZone}
            error={errors.deliveryZoneId}
            label="Delivery area"
            hint="The delivery fee and time depend on the area."
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              name="address.recipientName"
              label="Who will receive it?"
              autoComplete="name"
              required
              value={value.address.recipientName}
              onChange={setAddress('recipientName')}
              error={errors['address.recipientName']}
            />
            <Field
              name="address.phone"
              label="Their phone number"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              hint="The rider calls this number"
              required
              value={value.address.phone}
              onChange={setAddress('phone')}
              error={errors['address.phone']}
            />
            <Field
              name="address.county"
              label="County"
              autoComplete="address-level1"
              required
              value={value.address.county}
              onChange={setAddress('county')}
              error={errors['address.county']}
            />
            <Field
              name="address.town"
              label="Town"
              autoComplete="address-level2"
              hint="e.g. Nairobi, Thika, Kisumu"
              required
              value={value.address.town}
              onChange={setAddress('town')}
              error={errors['address.town']}
            />
            <Field
              name="address.area"
              label="Estate or area"
              hint="e.g. Kilimani"
              value={value.address.area}
              onChange={setAddress('area')}
              error={errors['address.area']}
            />
            <Field
              name="address.street"
              label="Street, building and house number"
              autoComplete="address-line1"
              value={value.address.street}
              onChange={setAddress('street')}
              error={errors['address.street']}
            />
          </div>
          <Field
            name="address.landmark"
            label="Landmark"
            hint="Something the rider can look out for"
            value={value.address.landmark}
            onChange={setAddress('landmark')}
            error={errors['address.landmark']}
          />
          <div>
            <label htmlFor={`${ids}-notes`} className="mb-1 block text-sm font-medium text-ink">
              Directions for the rider <span className="font-normal text-ink-2">(optional)</span>
            </label>
            <textarea
              id={`${ids}-notes`}
              name="address.notes"
              rows={2}
              maxLength={300}
              value={value.address.notes}
              onChange={setAddress('notes')}
              aria-invalid={errors['address.notes'] ? true : undefined}
              className="w-full rounded-btn border border-line bg-surface px-3 py-2 text-[16px] text-ink"
            />
            {errors['address.notes'] && (
              <p className="mt-1 text-sm font-medium text-sale">{errors['address.notes']}</p>
            )}
          </div>
          {signedIn && (
            <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
              <input
                type="checkbox"
                checked={value.saveAddress}
                onChange={(e) => onChange({ ...value, saveAddress: e.target.checked })}
                className="size-5 accent-[var(--accent)]"
              />
              Save this address for next time
            </label>
          )}
        </div>
      )}

      {errors.address && <p className="text-sm font-medium text-sale">{errors.address}</p>}

      <Button type="submit" size="lg" className="w-full md:w-auto">
        Continue to review
      </Button>
    </form>
  );
}
