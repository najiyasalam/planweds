import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Clock,
  Shirt,
  Sparkles,
  ExternalLink,
  Save,
  Users,
  Edit3,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { EVENT_KEYS, EVENT_META_SHORT, RSVP_STATUSES } from '../types/schema';
import { formatPhoneDisplay, getGuestEventCount } from '../utils/helpers';
import { RsvpBadge } from '../components/ui/Badge';

export default function EventsModule({ onEditGuest }) {
  const { state, metrics, updateEventMeta, updateGuestEventRsvp } = useWedding();
  const [selectedKey, setSelectedKey] = useState('mehendi');
  const [draft, setDraft] = useState(() => ({ ...state.events[selectedKey] }));
  const [rsvpFilter, setRsvpFilter] = useState('all');

  useEffect(() => {
    setDraft({ ...state.events[selectedKey] });
    setRsvpFilter('all');
  }, [selectedKey, state.events]);

  const theme = EVENT_META_SHORT[selectedKey];
  const stats = metrics.eventStats[selectedKey];

  const eventGuests = state.guests.filter((g) => {
    if (!g.events[selectedKey]?.invited) return false;
    if (rsvpFilter !== 'all' && g.events[selectedKey].rsvp !== rsvpFilter) return false;
    return true;
  });

  const handleSave = (e) => {
    e.preventDefault();
    updateEventMeta(selectedKey, {
      venue: draft.venue,
      address: draft.address,
      mapLink: draft.mapLink,
      startTime: draft.startTime,
      endTime: draft.endTime,
      dressCode: draft.dressCode,
      themeNotes: draft.themeNotes,
    });
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Three Dedicated Event Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {EVENT_KEYS.map((key) => {
          const ev = state.events[key];
          const meta = EVENT_META_SHORT[key];
          const st = metrics.eventStats[key];
          const active = selectedKey === key;

          return (
            <button
              key={key}
              onClick={() => setSelectedKey(key)}
              className={`relative overflow-hidden text-left rounded-3xl p-5 border transition-all ${
                active
                  ? 'bg-white border-[#C5A059] shadow-[0_14px_34px_-16px_rgba(35,33,30,0.18)]'
                  : 'luxury-card hover:border-[#D9CFC0]'
              }`}
            >
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{ backgroundColor: active ? meta.color : 'transparent' }}
              />
              <div className="flex items-center justify-between gap-2">
                <span
                  style={{ color: meta.color }}
                  className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                >
                  {ev.dateLabel}
                </span>
                <span
                  style={{ backgroundColor: meta.softBg }}
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${meta.textClass}`}
                >
                  {st.invitedPax} pax
                </span>
              </div>
              <h3 className="font-heading text-2xl font-medium text-[#23211E] mt-1">{ev.title}</h3>
              <p className="text-xs text-[#6E685F] mt-1 truncate">{ev.venue || 'Add venue details'}</p>
              <div className="flex items-center gap-3 mt-3 pt-3 border-t border-[#F0EBE3] text-[11.5px] text-[#6E685F]">
                <span className="text-[#44584C] font-medium tabular-nums">{st.confirmedPax} confirmed</span>
                <span>•</span>
                <span className="text-[#8C6C30] font-medium tabular-nums">{st.pendingPax} pending</span>
                {st.declinedPax > 0 && (
                  <>
                    <span>•</span>
                    <span className="text-[#965252] tabular-nums">{st.declinedPax} declined</span>
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Event Details Form + Live Guest Roster */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <form
          onSubmit={handleSave}
          className="xl:col-span-5 luxury-card rounded-3xl p-5 sm:p-6 space-y-4 h-fit"
        >
          <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3.5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] font-semibold" style={{ color: theme.color }}>
                {state.events[selectedKey].dateLabel}
              </p>
              <h3 className="font-heading text-2xl font-medium text-[#23211E]">
                {state.events[selectedKey].title} Details
              </h3>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#23211E] hover:bg-[#3A3530] text-white text-xs font-medium transition-colors"
            >
              <Save className="w-3.5 h-3.5 text-[#DFC896]" />
              Save
            </button>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-[#575148] mb-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C5A059]" /> Venue Name
            </label>
            <input
              type="text"
              value={draft.venue || ''}
              onChange={(e) => setDraft((p) => ({ ...p, venue: e.target.value }))}
              placeholder="Venue name"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">Full Address</label>
            <textarea
              rows={2}
              value={draft.address || ''}
              onChange={(e) => setDraft((p) => ({ ...p, address: e.target.value }))}
              placeholder="Street address, landmark, city..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059] resize-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-[#575148]">Map Link (included in WhatsApp invites)</label>
              {draft.mapLink && (
                <a
                  href={draft.mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A6823F] hover:underline"
                >
                  Open Map <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <input
              type="url"
              value={draft.mapLink || ''}
              onChange={(e) => setDraft((p) => ({ ...p, mapLink: e.target.value }))}
              placeholder="https://maps.google.com/..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#575148] mb-1.5">
                <Clock className="w-3.5 h-3.5 text-[#C5A059]" /> Start Time
              </label>
              <input
                type="text"
                value={draft.startTime || ''}
                onChange={(e) => setDraft((p) => ({ ...p, startTime: e.target.value }))}
                placeholder="e.g., 6:00 PM"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">End Time</label>
              <input
                type="text"
                value={draft.endTime || ''}
                onChange={(e) => setDraft((p) => ({ ...p, endTime: e.target.value }))}
                placeholder="e.g., 11:00 PM"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-[#575148] mb-1.5">
              <Shirt className="w-3.5 h-3.5 text-[#C5A059]" /> Dress Code
            </label>
            <input
              type="text"
              value={draft.dressCode || ''}
              onChange={(e) => setDraft((p) => ({ ...p, dressCode: e.target.value }))}
              placeholder="e.g., Ivory, Champagne & Soft Gold"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-[#575148] mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" /> Theme &amp; Notes
            </label>
            <textarea
              rows={3}
              value={draft.themeNotes || ''}
              onChange={(e) => setDraft((p) => ({ ...p, themeNotes: e.target.value }))}
              placeholder="Moodboard, decor notes, live entertainment, welcome drinks..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059] resize-none"
            />
          </div>
        </form>

        {/* Live Filtered Guest Roster for Selected Event */}
        <div className="xl:col-span-7 luxury-card rounded-3xl p-5 sm:p-6 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE2] pb-4 mb-4">
            <div>
              <h3 className="font-heading text-2xl font-medium text-[#23211E]">
                {state.events[selectedKey].title} Guest Roster
              </h3>
              <p className="text-xs text-[#6E685F] mt-0.5 tabular-nums">
                {stats.invitedInvites} unique invite(s) • {stats.invitedPax} total expected guests
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-[#FAF8F5] p-1 rounded-xl border border-[#EAE4DC]">
              {['all', ...RSVP_STATUSES].map((st) => (
                <button
                  key={st}
                  onClick={() => setRsvpFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    rsvpFilter === st
                      ? 'bg-[#23211E] text-white'
                      : 'text-[#6E685F] hover:text-[#23211E]'
                  }`}
                >
                  {st === 'all' ? 'All' : st}
                </button>
              ))}
            </div>
          </div>

          {eventGuests.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
              <Users className="w-7 h-7 text-[#C5A059] mb-2" />
              <p className="text-sm font-medium text-[#23211E]">No guests match this view</p>
              <p className="text-xs text-[#8C857A] mt-1">
                Invite guests to {state.events[selectedKey].title} from the Master Guest List.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#F0EBE3]">
              {eventGuests.map((guest) => {
                const count = getGuestEventCount(guest, selectedKey);
                const isOverride = guest.type === 'Family' && count !== guest.defaultCount;
                const rsvp = guest.events[selectedKey].rsvp;

                return (
                  <div
                    key={guest.id}
                    className="py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm text-[#23211E] truncate">{guest.name}</p>
                      <p className="text-[11.5px] text-[#8C857A] mt-0.5">
                        {guest.side} • {guest.category} • {formatPhoneDisplay(guest.phone)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="text-right">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#EAE4DC] text-xs font-semibold text-[#23211E] tabular-nums">
                          {count} pax
                        </span>
                        {isOverride && (
                          <p className="text-[9.5px] text-[#A6823F] mt-0.5">
                            default {guest.defaultCount}
                          </p>
                        )}
                      </div>

                      <select
                        value={rsvp}
                        onChange={(e) => updateGuestEventRsvp(guest.id, selectedKey, e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E2DAD0] text-xs font-medium text-[#23211E] focus:outline-none focus:border-[#C5A059]"
                      >
                        {RSVP_STATUSES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>

                      <RsvpBadge status={rsvp} />

                      <button
                        onClick={() => onEditGuest(guest)}
                        className="p-1.5 rounded-lg text-[#8C857A] hover:text-[#23211E] hover:bg-[#F4F0E8]"
                        title="Edit guest record"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
