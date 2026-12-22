'use client';
// Client component: the customer's saved addresses (their session) and changes to them.

import { MapPin, Plus } from 'lucide-react';
import { useState } from 'react';

import { useSession } from '@/components/auth/use-session';
import { addressLines } from '@/components/checkout/delivery-step';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormAlert } from '@/components/ui/field';
import { deleteAddress, updateAddress } from '@/lib/api/account';
import { fetchAddresses, fetchCheckoutOptions } from '@/lib/api/checkout';
import { errorMessage } from '@/lib/api/errors';
import type { AddressDto, ZoneDto } from '@/lib/api/types';
import { formatKsh, formatPhone } from '@/lib/format';
import { deliveryDays } from '@/lib/product';

import { AddressForm } from './address-form';
import { EmptyState, ListSkeleton, LoadError } from './load-states';
import { useLoad } from './use-load';

type Editing = { kind: 'none' } | { kind: 'new' } | { kind: 'edit'; address: AddressDto };

export function AddressBook() {
  const session = useSession();
  const user = session.status === 'signed-in' ? session.user : null;
  // Addresses and zones together: the form needs the zones, and the list refreshes after changes
  // because setting a default or deleting one changes the others too.
  const { state, reload } = useLoad(async (signal) => {
    const [addresses, options] = await Promise.all([
      fetchAddresses(signal),
      fetchCheckoutOptions(signal),
    ]);
    return { addresses, zones: options.zones as ZoneDto[] };
  }, []);
  const [editing, setEditing] = useState<Editing>({ kind: 'none' });
  const [removing, setRemoving] = useState<AddressDto | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const heading = <h1 className="mb-4 text-3xl">Addresses</h1>;
  if (state.status === 'loading')
    return (
      <>
        {heading}
        <ListSkeleton label="Loading your addresses…" rows={2} height="h-28" />
      </>
    );
  if (state.status === 'error')
    return (
      <>
        {heading}
        <LoadError message={state.message} onRetry={reload} />
      </>
    );

  const { addresses, zones } = state.data;
  const done = (text: string) => {
    setEditing({ kind: 'none' });
    setMessage({ ok: true, text });
    reload();
  };

  const makeDefault = async (a: AddressDto) => {
    setBusyId(a.id);
    setMessage(null);
    try {
      await updateAddress(a.id, { isDefault: true });
      done(`${a.label ?? 'This address'} is now your default.`);
    } catch (err) {
      setMessage({ ok: false, text: errorMessage(err) });
    } finally {
      setBusyId(null);
    }
  };

  const confirmRemove = async () => {
    if (!removing) return;
    setBusyId(removing.id);
    try {
      await deleteAddress(removing.id);
      setRemoving(null);
      done('Address deleted.');
    } catch (err) {
      setRemoving(null);
      setMessage({ ok: false, text: errorMessage(err) });
    } finally {
      setBusyId(null);
    }
  };

  const form =
    editing.kind !== 'none' ? (
      <AddressForm
        key={editing.kind === 'edit' ? editing.address.id : 'new'}
        address={editing.kind === 'edit' ? editing.address : null}
        zones={zones}
        defaults={{ name: user?.fullName ?? '', phone: user?.phone ? formatPhone(user.phone) : '' }}
        isFirst={addresses.length === 0}
        onSaved={() => done(editing.kind === 'edit' ? 'Address updated.' : 'Address saved.')}
        onCancel={() => setEditing({ kind: 'none' })}
      />
    ) : null;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Addresses</h1>
        {editing.kind === 'none' && addresses.length > 0 && (
          <Button variant="secondary" onClick={() => setEditing({ kind: 'new' })}>
            <Plus aria-hidden className="size-4" />
            Add address
          </Button>
        )}
      </div>
      <div className="mb-4">
        <FormAlert tone={message?.ok ? 'success' : 'error'} message={message?.text ?? null} />
      </div>
      {editing.kind === 'new' && <div className="mb-4">{form}</div>}

      {addresses.length === 0 && editing.kind === 'none' ? (
        <EmptyState
          title="No saved addresses"
          text="Save an address to check out faster."
          action={<Button onClick={() => setEditing({ kind: 'new' })}>Add an address</Button>}
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {addresses.map((a) =>
            editing.kind === 'edit' && editing.address.id === a.id ? (
              <li key={a.id} className="md:col-span-2">
                {form}
              </li>
            ) : (
              <li
                key={a.id}
                className="flex flex-col rounded-card border border-line bg-surface p-4 text-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="flex items-center gap-2 font-semibold text-ink">
                    <MapPin aria-hidden className="size-4" />
                    {a.label ?? a.recipientName}
                  </p>
                  {a.isDefault && <Badge tone="accent">Default</Badge>}
                </div>
                <address className="mt-1 text-ink-2 not-italic">
                  <span className="block">
                    {a.recipientName} · {formatPhone(a.phone)}
                  </span>
                  {addressLines(a)}
                  {a.landmark && <span className="block">Landmark: {a.landmark}</span>}
                </address>
                <p className="mt-1 text-ink-2">
                  {a.deliveryZone
                    ? `${a.deliveryZone.name} · ${formatKsh(a.deliveryZone.fee)} · ${deliveryDays(
                        a.deliveryZone.estimatedDaysMin,
                        a.deliveryZone.estimatedDaysMax,
                      )}`
                    : 'No delivery area yet: you will choose one at checkout.'}
                </p>
                <div className="mt-auto flex flex-wrap gap-x-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditing({ kind: 'edit', address: a })}
                    className="min-h-11 font-semibold underline underline-offset-4"
                  >
                    Edit<span className="sr-only"> {a.label ?? a.recipientName}</span>
                  </button>
                  {!a.isDefault && (
                    <button
                      type="button"
                      onClick={() => void makeDefault(a)}
                      disabled={busyId === a.id}
                      className="min-h-11 font-semibold underline underline-offset-4 disabled:opacity-60"
                    >
                      Make default<span className="sr-only"> ({a.label ?? a.recipientName})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setRemoving(a)}
                    className="min-h-11 text-ink-2 underline underline-offset-4 hover:text-ink"
                  >
                    Delete<span className="sr-only"> {a.label ?? a.recipientName}</span>
                  </button>
                </div>
              </li>
            ),
          )}
        </ul>
      )}

      <ConfirmDialog
        open={removing !== null}
        title="Delete this address?"
        confirmLabel="Delete"
        busy={busyId !== null && busyId === removing?.id}
        onConfirm={() => void confirmRemove()}
        onCancel={() => setRemoving(null)}
      >
        {removing && (
          <p>
            {removing.label ?? removing.recipientName}: {addressLines(removing)}. Orders already
            placed keep their address.
          </p>
        )}
      </ConfirmDialog>
    </>
  );
}
