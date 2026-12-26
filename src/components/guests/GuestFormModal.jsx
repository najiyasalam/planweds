import React, { useState, useEffect, useMemo } from 'react';
import { AlertTriangle, Users, User, ShieldAlert, Check } from 'lucide-react';
import Modal from '../ui/Modal';
import { EventBadge } from '../ui/Badge';
import {
  EVENT_KEYS,
  EVENT_META_SHORT,
  GUEST_SIDES,
  GUEST_CATEGORIES,
  RSVP_STATUSES,
  INVITATION_STATUSES,
} from '../../types/schema';
import {
  buildWhatsAppInviteMessage,
  buildWhatsAppUrl,
  findDuplicateGuest,
  formatPhoneDisplay,
  getGuestEventCount,
  normalizePhone,
} from '../../utils/helpers';
import { useWedding } from '../../context/WeddingContext';

function cleanWhatsAppPhone(rawPhone) {
  let digits = normalizePhone(rawPhone);
  if (digits.length === 10) digits = `91${digits}`;
  return digits;
}

function buildImmediateInviteMessage(guest, events) {
  const invitedKeys = EVENT_KEYS.filter((key) => events[key]?.invited);

  if (invitedKeys.length === 3) {
    return `Assalamu Alaikum *${guest.name}*,

With hearts full of gratitude, we would be honored to have you join us for *all three celebrations* of the wedding of *Mufas & Najiya*:

• *Mehendi Night* — January 23, 2027
Venue: Najiya's Residence, Koottil, Mankada

• *Nikkah* — January 24, 2027 (11:30 AM – 2:00 PM)
Venue: Heavens Convention Centre, Makkaraparamba

• *Reception* — January 24, 2027 (7:30 PM – 11:30 PM)
Venue: Heavens Convention Centre, Makkaraparamba

For full details and directions, please visit our wedding invitation:
https://najiyasalam.github.io/Wedding_invitation/

Your presence is the greatest gift we could ask for, and we look forward to welcoming you warmly.

Warm regards,
*Najiya & Her Family*`;
  }

  return buildWhatsAppInviteMessage(guest, null, {
    mehendi: {
      title: 'Mehendi Night',
      dateLabel: 'January 23, 2027',
      venue: "Najiya's Residence, Koottil, Mankada",
      startTime: '',
      endTime: '',
    },
    nikkah: {
      title: 'Nikkah',
      dateLabel: 'January 24, 2027',
      venue: 'Heavens Convention Centre, Makkaraparamba',
      startTime: '10:30 AM',
      endTime: '2:00 PM',
    },
    reception: {
      title: 'Reception',
      dateLabel: 'January 24, 2027',
      venue: 'Heavens Convention Centre, Makkaraparamba',
      startTime: '11:30 AM',
      endTime: '2:30 PM',
    },
  }, { coupleNames: 'Mufas & Najiya', hostLine: 'With the blessings of our families' });
}

function buildInitialForm(guest) {
  if (guest) {
    const isFamily = guest.type === 'Family';
    const def = isFamily ? Math.max(1, Number(guest.defaultCount) || 1) : 1;
    const makeEv = (key) => {
      const ev = guest.events?.[key] || { invited: false, count: def, rsvp: 'Pending' };
      const cnt = isFamily ? Math.max(1, Number(ev.count) || def) : 1;
      return {
        invited: Boolean(ev.invited),
        count: cnt,
        hasOverride: isFamily && Boolean(ev.invited) && cnt !== def,
        rsvp: ev.rsvp || 'Pending',
      };
    };
    return {
      name: guest.name || '',
      type: guest.type || 'Family',
      defaultCount: def,
      phone: guest.phone || '',
      side: guest.side || 'Bride',
      category: guest.category || 'Relatives',
      invitationStatus: guest.invitationStatus || 'Not Sent',
      notes: guest.notes || '',
      events: {
        mehendi: makeEv('mehendi'),
        nikkah: makeEv('nikkah'),
        reception: makeEv('reception'),
      },
    };
  }

  return {
    name: '',
    type: 'Family',
    defaultCount: 2,
    phone: '',
    side: 'Bride',
    category: 'Relatives',
    invitationStatus: 'Not Sent',
    notes: '',
    events: {
      mehendi: { invited: true, count: 2, hasOverride: false, rsvp: 'Pending' },
      nikkah: { invited: true, count: 2, hasOverride: false, rsvp: 'Pending' },
      reception: { invited: true, count: 2, hasOverride: false, rsvp: 'Pending' },
    },
  };
}

export default function GuestFormModal({ open, onClose, editingGuest, onEditExisting }) {
  const { state, addGuest, updateGuest } = useWedding();
  const [form, setForm] = useState(() => buildInitialForm(editingGuest));
  const [error, setError] = useState('');
  const [sendInviteAfterAdding, setSendInviteAfterAdding] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(buildInitialForm(editingGuest));
      setError('');
      setSendInviteAfterAdding(false);
    }
  }, [open, editingGuest]);

  const isEditing = Boolean(editingGuest?.id);
  const isIndividual = form.type === 'Individual';

  // Live duplicate checker against existing Master Guest Records
  const duplicateMatch = useMemo(() => {
    if (!open) return null;
    if (!form.name.trim() && normalizePhone(form.phone).length < 6) return null;
    return findDuplicateGuest(
      state.guests,
      { name: form.name, phone: form.phone },
      editingGuest?.id || null
    );
  }, [open, state.guests, form.name, form.phone, editingGuest]);

  const setType = (nextType) => {
    setForm((prev) => {
      const def = nextType === 'Individual' ? 1 : Math.max(2, Number(prev.defaultCount) || 2);
      const nextEvents = { ...prev.events };
      EVENT_KEYS.forEach((k) => {
        nextEvents[k] = {
          ...nextEvents[k],
          count: nextType === 'Individual' ? 1 : nextEvents[k].hasOverride ? nextEvents[k].count : def,
          hasOverride: nextType === 'Individual' ? false : nextEvents[k].hasOverride,
        };
      });
      return { ...prev, type: nextType, defaultCount: def, events: nextEvents };
    });
  };

  const setDefaultCount = (val) => {
    const num = Math.max(1, Math.min(50, Number(val) || 1));
    setForm((prev) => {
      const nextEvents = { ...prev.events };
      EVENT_KEYS.forEach((k) => {
        if (!nextEvents[k].hasOverride) {
          nextEvents[k] = { ...nextEvents[k], count: num };
        }
      });
      return { ...prev, defaultCount: num, events: nextEvents };
    });
  };

  const toggleEvent = (key) => {
    setForm((prev) => ({
      ...prev,
      events: {
        ...prev.events,
        [key]: {
          ...prev.events[key],
          invited: !prev.events[key].invited,
          count: prev.type === 'Individual' ? 1 : prev.events[key].hasOverride ? prev.events[key].count : prev.defaultCount,
        },
      },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (sendInviteAfterAdding) {
      const cleanedPhone = normalizePhone(form.phone);
      if (!cleanedPhone) {
        setError('WhatsApp number is required to send the invite');
        return;
      }
      if (cleanedPhone.length < 10 || cleanedPhone.length > 15) {
        setError('Please enter a valid WhatsApp phone number');
        return;
      }
    }

    if (!form.name.trim()) {
      setError('Please enter a full name or head of family name.');
      return;
    }

    const anyInvited = EVENT_KEYS.some((k) => form.events[k].invited);
    if (!anyInvited) {
      setError('Please invite this guest/family to at least one event.');
      return;
    }

    if (duplicateMatch) {
      setError('Duplicate guest detected. Please edit the existing record instead of creating a duplicate.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      type: form.type,
      defaultCount: isIndividual ? 1 : Math.max(1, Number(form.defaultCount) || 1),
      phone: sendInviteAfterAdding ? cleanWhatsAppPhone(form.phone) : normalizePhone(form.phone),
      side: form.side,
      category: form.category,
      invitationStatus: form.invitationStatus,
      notes: form.notes.trim(),
      events: {
        mehendi: {
          invited: form.events.mehendi.invited,
          count: isIndividual ? 1 : form.events.mehendi.hasOverride ? Math.max(1, Number(form.events.mehendi.count) || 1) : Math.max(1, Number(form.defaultCount) || 1),
          rsvp: form.events.mehendi.rsvp,
        },
        nikkah: {
          invited: form.events.nikkah.invited,
          count: isIndividual ? 1 : form.events.nikkah.hasOverride ? Math.max(1, Number(form.events.nikkah.count) || 1) : Math.max(1, Number(form.defaultCount) || 1),
          rsvp: form.events.nikkah.rsvp,
        },
        reception: {
          invited: form.events.reception.invited,
          count: isIndividual ? 1 : form.events.reception.hasOverride ? Math.max(1, Number(form.events.reception.count) || 1) : Math.max(1, Number(form.defaultCount) || 1),
          rsvp: form.events.reception.rsvp,
        },
      },
    };

    const res = isEditing ? updateGuest(editingGuest.id, payload) : addGuest(payload);
    if (!res.ok) {
      setError('A matching guest already exists in your Master Guest List.');
      return;
    }
    if (sendInviteAfterAdding) {
      const message = buildImmediateInviteMessage(payload, payload.events);
      const url = buildWhatsAppUrl(payload.phone, message);
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    }
    setSendInviteAfterAdding(false);
    setForm(buildInitialForm(null));
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Master Guest Record' : 'Add New Guest or Family'}
      subtitle="Single source of truth — assign all invited functions here without creating duplicate entries."
      maxWidth="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-[#6E685F] hover:text-[#23211E] hover:bg-[#F4F0E8] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="guest-master-form"
            disabled={Boolean(duplicateMatch)}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-sm ${
              duplicateMatch
                ? 'bg-[#D5CEC4] text-[#7D756A] cursor-not-allowed'
                : 'bg-[#23211E] hover:bg-[#3A3530] text-white'
            }`}
          >
            {isEditing ? 'Save Changes' : 'Save Guest Record'}
          </button>
        </>
      }
    >
      <form id="guest-master-form" onSubmit={handleSubmit} className="space-y-5">
        {/* Duplicate Guard Alert */}
        {duplicateMatch && (
          <div className="rounded-2xl bg-[#FDF4F3] border border-[#E5C1BD] p-4 animate-fade-in">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F6E2DF] text-[#9F5252] flex items-center justify-center shrink-0">
                <ShieldAlert className="w-4.5 h-4.5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#7A3B3B]">
                  Duplicate Guard: Existing Guest Found
                </p>
                <p className="text-xs text-[#8D5050] mt-0.5 leading-relaxed">
                  Matched by{' '}
                  <span className="font-semibold">
                    {duplicateMatch.reasons.join(' & ')}
                  </span>
                  . Creation is blocked to keep one record per family/individual.
                </p>
                <div className="mt-3 rounded-xl bg-white/90 border border-[#EBD5D2] p-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#23211E] truncate">
                      {duplicateMatch.guest.name}
                    </p>
                    <p className="text-xs text-[#6E685F] mt-0.5">
                      {duplicateMatch.guest.type} • {duplicateMatch.guest.side} • {formatPhoneDisplay(duplicateMatch.guest.phone)}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2">
                      {EVENT_KEYS.map((k) => (
                        <EventBadge
                          key={k}
                          eventKey={k}
                          invited={duplicateMatch.guest.events[k].invited}
                          rsvp={duplicateMatch.guest.events[k].rsvp}
                          count={getGuestEventCount(duplicateMatch.guest, k)}
                          showCount
                        />
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditExisting?.(duplicateMatch.guest)}
                    className="px-3.5 py-2 rounded-xl bg-[#23211E] hover:bg-[#3A3530] text-white text-xs font-medium transition-colors shrink-0"
                  >
                    Edit Existing Guest
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {error && !duplicateMatch && (
          <div className="rounded-xl bg-[#F6ECEC] border border-[#E5C9C9] px-4 py-2.5 text-xs font-medium text-[#8C4646] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Family vs Individual toggle */}
        <div className="grid grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-[#F4F0E8] border border-[#EAE4DC]">
          <button
            type="button"
            onClick={() => setType('Family')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
              !isIndividual
                ? 'bg-white text-[#23211E] shadow-sm border border-[#EAE4DC]'
                : 'text-[#6E685F] hover:text-[#23211E]'
            }`}
          >
            <Users className="w-4 h-4 text-[#C5A059]" />
            Family
          </button>
          <button
            type="button"
            onClick={() => setType('Individual')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isIndividual
                ? 'bg-white text-[#23211E] shadow-sm border border-[#EAE4DC]'
                : 'text-[#6E685F] hover:text-[#23211E]'
            }`}
          >
            <User className="w-4 h-4 text-[#C5A059]" />
            Individual
          </button>
        </div>

        {/* Core Identity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#575148] mb-1.5">
              {isIndividual ? 'Full Name *' : 'Head of Family / Family Name *'}
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder={isIndividual ? 'e.g., Ananya Deshmukh' : 'e.g., Farhan & Ayesha Siddiqui'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm text-[#23211E] placeholder:text-[#A9A298] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/15"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">
              WhatsApp / Phone Number {sendInviteAfterAdding && <span className="text-[#9C7B3E]">*</span>}
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="e.g., 919848011201"
              aria-invalid={sendInviteAfterAdding && !normalizePhone(form.phone)}
              className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#23211E] placeholder:text-[#A9A298] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/15 tabular-nums ${
                sendInviteAfterAdding && !normalizePhone(form.phone)
                  ? 'border-[#C58A84]'
                  : 'border-[#E2DAD0]'
              }`}
            />
            <p className="text-[11px] text-[#8C857A] mt-1">
              Normalized to digits for duplicate guard &amp; WhatsApp links (include country code).
            </p>
            {sendInviteAfterAdding && !normalizePhone(form.phone) && (
              <p className="text-[11px] font-medium text-[#9F5252] mt-1">
                WhatsApp number is required to send the invite
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">
              Default Guest Count {isIndividual && <span className="text-[#9A9389]">(Locked to 1)</span>}
            </label>
            <input
              type="number"
              min={1}
              max={50}
              disabled={isIndividual}
              value={isIndividual ? 1 : form.defaultCount}
              onChange={(e) => setDefaultCount(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border border-[#E2DAD0] text-sm tabular-nums focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/15 ${
                isIndividual ? 'bg-[#F4F0E8] text-[#8C857A] cursor-not-allowed' : 'bg-white text-[#23211E]'
              }`}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">Side</label>
            <select
              value={form.side}
              onChange={(e) => setForm((p) => ({ ...p, side: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm text-[#23211E] focus:outline-none focus:border-[#C5A059]"
            >
              {GUEST_SIDES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm text-[#23211E] focus:outline-none focus:border-[#C5A059]"
            >
              {GUEST_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {!isEditing && (
          <label className="flex items-center gap-3 rounded-2xl border border-[#EAE4DC] bg-white/70 px-4 py-3 cursor-pointer">
            <input
              type="checkbox"
              checked={sendInviteAfterAdding}
              onChange={(e) => {
                setSendInviteAfterAdding(e.target.checked);
                if (e.target.checked) setError('');
              }}
              className="h-4 w-4 rounded border-[#CFC5B6] text-[#9C7B3E] focus:ring-[#C5A059]"
            />
            <span className="text-sm font-medium text-[#575148]">
              Send invite via WhatsApp after adding
            </span>
          </label>
        )}

        {/* Event Assignments */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C857A]">
              Invited Events &amp; Optional Count Overrides
            </label>
          </div>
          <div className="space-y-2.5">
            {EVENT_KEYS.map((key) => {
              const ev = form.events[key];
              const meta = EVENT_META_SHORT[key];
              return (
                <div
                  key={key}
                  className={`rounded-2xl border p-3.5 transition-all ${
                    ev.invited
                      ? 'bg-white border-[#DDD3C5] shadow-[0_2px_10px_-6px_rgba(35,33,30,0.08)]'
                      : 'bg-[#FAF8F5] border-[#EAE4DC] opacity-80'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleEvent(key)}
                      className="flex items-center gap-3 text-left flex-1 min-w-[180px]"
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                          ev.invited
                            ? 'bg-[#23211E] border-[#23211E] text-white'
                            : 'bg-white border-[#CFC7BA]'
                        }`}
                      >
                        {ev.invited && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-[#23211E] flex items-center gap-2">
                          <span>{state.events[key]?.title || meta.label}</span>
                          <span
                            style={{ backgroundColor: meta.softBg }}
                            className={`text-[10px] px-1.5 py-0.5 rounded-md font-semibold ${meta.textClass}`}
                          >
                            {meta.dateLabel}
                          </span>
                        </p>
                      </div>
                    </button>

                    {ev.invited && (
                      <div className="flex flex-wrap items-center gap-2.5">
                        <select
                          value={ev.rsvp}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              events: { ...p.events, [key]: { ...p.events[key], rsvp: e.target.value } },
                            }))
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#E2DAD0] text-xs font-medium text-[#23211E] focus:outline-none focus:border-[#C5A059]"
                        >
                          {RSVP_STATUSES.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>

                        {!isIndividual && (
                          <div className="flex items-center gap-1.5">
                            <label className="flex items-center gap-1 text-[11px] text-[#6E685F] cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={ev.hasOverride}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setForm((p) => ({
                                    ...p,
                                    events: {
                                      ...p.events,
                                      [key]: {
                                        ...p.events[key],
                                        hasOverride: checked,
                                        count: checked ? p.events[key].count : p.defaultCount,
                                      },
                                    },
                                  }));
                                }}
                                className="rounded accent-[#C5A059]"
                              />
                              Override
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={50}
                              disabled={!ev.hasOverride}
                              value={ev.hasOverride ? ev.count : form.defaultCount}
                              onChange={(e) =>
                                setForm((p) => ({
                                  ...p,
                                  events: {
                                    ...p.events,
                                    [key]: { ...p.events[key], count: Math.max(1, Number(e.target.value) || 1) },
                                  },
                                }))
                              }
                              className={`w-14 px-2 py-1 rounded-lg border border-[#E2DAD0] text-xs text-center tabular-nums ${
                                ev.hasOverride ? 'bg-white text-[#23211E]' : 'bg-[#F4F0E8] text-[#8C857A]'
                              }`}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Invitation status & notes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">
              Invitation Delivery Status
            </label>
            <select
              value={form.invitationStatus}
              onChange={(e) => setForm((p) => ({ ...p, invitationStatus: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm text-[#23211E] focus:outline-none focus:border-[#C5A059]"
            >
              {INVITATION_STATUSES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#575148] mb-1.5">
              Notes (Member names, kids count, dietary notes)
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="e.g., 2 kids under 8, vegetarian meal preference, out-of-town arrival..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm text-[#23211E] placeholder:text-[#A9A298] focus:outline-none focus:border-[#C5A059] resize-none"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
