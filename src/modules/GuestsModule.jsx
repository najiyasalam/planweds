import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  UserPlus,
  Edit3,
  Trash2,
  Phone,
  Users,
  Filter,
  X,
  RotateCcw,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import {
  EVENT_KEYS,
  GUEST_SIDES,
  GUEST_CATEGORIES,
  RSVP_STATUSES,
} from '../types/schema';
import {
  formatPhoneDisplay,
  getGuestEventCount,
  getGuestOverlapCount,
  getGuestOverallRsvp,
  getGuestUniqueHeadcount,
  normalizePhone,
} from '../utils/helpers';
import { EventBadge, InviteStatusBadge, RsvpBadge } from '../components/ui/Badge';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';

export default function GuestsModule({ onAddGuest, onEditGuest }) {
  const {
    state,
    deleteGuest,
    guestFilterPreset,
    setGuestFilterPreset,
    updateGuestEventRsvp,
  } = useWedding();

  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('all');
  const [overlapFilter, setOverlapFilter] = useState('all');
  const [sideFilter, setSideFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [rsvpFilter, setRsvpFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Consume navigation preset from Dashboard overlap pills / event cards
  useEffect(() => {
    if (!guestFilterPreset) return;
    setEventFilter(guestFilterPreset.event || 'all');
    setOverlapFilter(guestFilterPreset.overlap || 'all');
    setSideFilter(guestFilterPreset.side || 'all');
    setCategoryFilter(guestFilterPreset.category || 'all');
    setRsvpFilter(guestFilterPreset.rsvp || 'all');
    setGuestFilterPreset(null);
  }, [guestFilterPreset, setGuestFilterPreset]);

  const hasActiveFilters =
    search.trim() !== '' ||
    eventFilter !== 'all' ||
    overlapFilter !== 'all' ||
    sideFilter !== 'all' ||
    categoryFilter !== 'all' ||
    rsvpFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setEventFilter('all');
    setOverlapFilter('all');
    setSideFilter('all');
    setCategoryFilter('all');
    setRsvpFilter('all');
  };

  const filteredGuests = useMemo(() => {
    const q = search.trim().toLowerCase();
    const qDigits = normalizePhone(search);
    return state.guests.filter((g) => {
      if (q) {
        const matchName = g.name.toLowerCase().includes(q);
        const matchNotes = (g.notes || '').toLowerCase().includes(q);
        const matchPhone = qDigits && normalizePhone(g.phone).includes(qDigits);
        if (!matchName && !matchNotes && !matchPhone) return false;
      }
      if (eventFilter !== 'all' && !g.events[eventFilter]?.invited) return false;
      if (overlapFilter !== 'all' && String(getGuestOverlapCount(g)) !== overlapFilter) return false;
      if (sideFilter !== 'all' && g.side !== sideFilter) return false;
      if (categoryFilter !== 'all' && g.category !== categoryFilter) return false;
      if (rsvpFilter !== 'all') {
        if (eventFilter !== 'all') {
          if (g.events[eventFilter]?.rsvp !== rsvpFilter) return false;
        } else if (getGuestOverallRsvp(g) !== rsvpFilter) {
          return false;
        }
      }
      return true;
    });
  }, [state.guests, search, eventFilter, overlapFilter, sideFilter, categoryFilter, rsvpFilter]);

  const filteredHeadcount = useMemo(
    () =>
      filteredGuests.reduce((sum, g) => {
        if (eventFilter !== 'all') return sum + getGuestEventCount(g, eventFilter);
        return sum + getGuestUniqueHeadcount(g);
      }, 0),
    [filteredGuests, eventFilter]
  );

  const cycleRsvp = (guest, eventKey) => {
    const order = ['Pending', 'Confirmed', 'Declined'];
    const current = guest.events[eventKey].rsvp || 'Pending';
    const next = order[(order.indexOf(current) + 1) % order.length];
    updateGuestEventRsvp(guest.id, eventKey, next);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Multi-Filter Bar */}
      <div className="luxury-card rounded-3xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#9A9389] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, phone digits, or notes..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DAD0] text-sm text-[#23211E] placeholder:text-[#9A9389] focus:outline-none focus:bg-white focus:border-[#C5A059]"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A9389] hover:text-[#23211E]"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            onClick={onAddGuest}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#23211E] hover:bg-[#3A3530] text-white text-sm font-medium transition-colors shrink-0"
          >
            <UserPlus className="w-4 h-4 text-[#DFC896]" />
            New Guest Record
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E2DAD0] text-xs font-medium text-[#23211E] focus:outline-none focus:border-[#C5A059]"
          >
            <option value="all">All Events</option>
            <option value="mehendi">Mehendi Night</option>
            <option value="nikkah">Nikkah</option>
            <option value="reception">Reception</option>
          </select>

          <select
            value={overlapFilter}
            onChange={(e) => setOverlapFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E2DAD0] text-xs font-medium text-[#23211E] focus:outline-none focus:border-[#C5A059]"
          >
            <option value="all">All Overlaps</option>
            <option value="3">All 3 Events</option>
            <option value="2">2 Events</option>
            <option value="1">1 Event Only</option>
          </select>

          <select
            value={sideFilter}
            onChange={(e) => setSideFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E2DAD0] text-xs font-medium text-[#23211E] focus:outline-none focus:border-[#C5A059]"
          >
            <option value="all">All Sides</option>
            {GUEST_SIDES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E2DAD0] text-xs font-medium text-[#23211E] focus:outline-none focus:border-[#C5A059]"
          >
            <option value="all">All Categories</option>
            {GUEST_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={rsvpFilter}
            onChange={(e) => setRsvpFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E2DAD0] text-xs font-medium text-[#23211E] focus:outline-none focus:border-[#C5A059]"
          >
            <option value="all">All RSVPs</option>
            {RSVP_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <button
            onClick={resetFilters}
            disabled={!hasActiveFilters}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
              hasActiveFilters
                ? 'bg-white border-[#C5A059]/60 text-[#8C6C30] hover:bg-[#F7F1E3]'
                : 'bg-[#FAF8F5] border-[#EAE4DC] text-[#B8B0A5] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#6E685F]">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>
              Showing <strong className="text-[#23211E] tabular-nums">{filteredGuests.length}</strong> unique record(s) •{' '}
              <strong className="text-[#23211E] tabular-nums">{filteredHeadcount}</strong>{' '}
              {eventFilter !== 'all' ? `${state.events[eventFilter].title} guest(s)` : 'unique guest(s)'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#8C857A]">
            <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#C28C8C]" />M: Mehendi</span>
            <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#6B7F73]" />N: Nikkah</span>
            <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#C5A059]" />R: Reception</span>
            <span className="hidden sm:inline">• Click badge to cycle RSVP</span>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredGuests.length === 0 ? (
        <EmptyState
          icon={Users}
          title={state.guests.length === 0 ? 'Your Master Guest List is empty' : 'No matching guests found'}
          description={
            state.guests.length === 0
              ? 'Add your first family or individual — every record tracks all three events without duplication.'
              : 'Try adjusting your search query or clearing your active filters.'
          }
          action={
            hasActiveFilters ? (
              <button
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-[#23211E] text-white text-xs font-medium"
              >
                Clear Filters
              </button>
            ) : (
              <button
                onClick={onAddGuest}
                className="px-4 py-2 rounded-xl bg-[#23211E] text-white text-xs font-medium"
              >
                Add First Guest
              </button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block luxury-card rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EAE4DC] bg-[#FAF8F5]/80 text-[11px] uppercase tracking-[0.12em] text-[#8C857A]">
                    <th className="py-3.5 pl-5 pr-3 font-semibold">Guest / Family</th>
                    <th className="py-3.5 px-3 font-semibold">Side &amp; Category</th>
                    <th className="py-3.5 px-3 font-semibold text-center">Headcount</th>
                    <th className="py-3.5 px-3 font-semibold">Events (M · N · R)</th>
                    <th className="py-3.5 px-3 font-semibold">RSVP</th>
                    <th className="py-3.5 px-3 font-semibold">Invite Status</th>
                    <th className="py-3.5 pl-3 pr-5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EBE3] text-sm">
                  {filteredGuests.map((guest) => {
                    const uniquePax = getGuestUniqueHeadcount(guest);
                    const overallRsvp =
                      eventFilter !== 'all'
                        ? guest.events[eventFilter]?.rsvp || 'Pending'
                        : getGuestOverallRsvp(guest);
                    const hasAnyOverride =
                      guest.type === 'Family' &&
                      EVENT_KEYS.some(
                        (k) => guest.events[k].invited && guest.events[k].count !== guest.defaultCount
                      );

                    return (
                      <tr key={guest.id} className="hover:bg-[#FAF8F5]/75 transition-colors group">
                        <td className="py-3.5 pl-5 pr-3">
                          <p className="font-medium text-[#23211E] leading-snug">{guest.name}</p>
                          <div className="flex items-center gap-2 mt-0.5 text-[11.5px] text-[#8C857A]">
                            <span>{guest.type}</span>
                            {guest.phone && (
                              <>
                                <span>•</span>
                                <span className="tabular-nums">{formatPhoneDisplay(guest.phone)}</span>
                              </>
                            )}
                          </div>
                          {guest.notes && (
                            <p className="text-[11px] text-[#9A9389] mt-0.5 line-clamp-1 max-w-xs">
                              {guest.notes}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="text-xs font-medium text-[#23211E]">{guest.side}</span>
                          <p className="text-[11.5px] text-[#8C857A]">{guest.category}</p>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-xl bg-[#FAF8F5] border border-[#EAE4DC] text-xs font-semibold text-[#23211E] tabular-nums">
                            {uniquePax}
                          </span>
                          {hasAnyOverride && (
                            <p className="text-[10px] text-[#A6823F] mt-0.5">Override</p>
                          )}
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-1.5">
                            {EVENT_KEYS.map((k) => {
                              const ev = guest.events[k];
                              const cnt = getGuestEventCount(guest, k);
                              return ev.invited ? (
                                <button
                                  key={k}
                                  type="button"
                                  onClick={() => cycleRsvp(guest, k)}
                                  className="transition-transform hover:scale-105 active:scale-95"
                                  title={`Click to cycle ${state.events[k].title} RSVP (${ev.rsvp})`}
                                >
                                  <EventBadge
                                    eventKey={k}
                                    invited
                                    rsvp={ev.rsvp}
                                    count={cnt}
                                    showCount={guest.type === 'Family' && hasAnyOverride}
                                  />
                                </button>
                              ) : (
                                <EventBadge key={k} eventKey={k} invited={false} />
                              );
                            })}
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <RsvpBadge status={overallRsvp} />
                        </td>
                        <td className="py-3.5 px-3">
                          <InviteStatusBadge status={guest.invitationStatus} />
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => onEditGuest(guest)}
                              className="p-2 rounded-xl text-[#6E685F] hover:text-[#23211E] hover:bg-[#F4F0E8] transition-colors"
                              title="Edit guest"
                              aria-label={`Edit ${guest.name}`}
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(guest)}
                              className="p-2 rounded-xl text-[#9A9389] hover:text-[#9F5252] hover:bg-[#F6ECEC] transition-colors"
                              title="Delete guest"
                              aria-label={`Delete ${guest.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filteredGuests.map((guest) => {
              const uniquePax = getGuestUniqueHeadcount(guest);
              const overallRsvp =
                eventFilter !== 'all'
                  ? guest.events[eventFilter]?.rsvp || 'Pending'
                  : getGuestOverallRsvp(guest);
              return (
                <div key={guest.id} className="luxury-card rounded-2xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-[#23211E] text-[15px] leading-snug">
                        {guest.name}
                      </p>
                      <p className="text-xs text-[#6E685F] mt-0.5">
                        {guest.type} • {uniquePax} pax • {guest.side} • {guest.category}
                      </p>
                    </div>
                    <RsvpBadge status={overallRsvp} />
                  </div>

                  {guest.phone && (
                    <a
                      href={`tel:+${normalizePhone(guest.phone)}`}
                      className="inline-flex items-center gap-1.5 text-xs text-[#6E685F] hover:text-[#23211E] tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#C5A059]" />
                      {formatPhoneDisplay(guest.phone)}
                    </a>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFEAE2]">
                    <div className="flex items-center gap-1.5">
                      {EVENT_KEYS.map((k) => {
                        const ev = guest.events[k];
                        const cnt = getGuestEventCount(guest, k);
                        return ev.invited ? (
                          <button key={k} type="button" onClick={() => cycleRsvp(guest, k)}>
                            <EventBadge eventKey={k} invited rsvp={ev.rsvp} count={cnt} showCount={guest.type === 'Family'} />
                          </button>
                        ) : (
                          <EventBadge key={k} eventKey={k} invited={false} />
                        );
                      })}
                    </div>
                    <InviteStatusBadge status={guest.invitationStatus} />
                  </div>

                  {guest.notes && (
                    <p className="text-xs text-[#8C857A] leading-relaxed">{guest.notes}</p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      onClick={() => onEditGuest(guest)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#EAE4DC] text-xs font-medium text-[#23211E]"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => setDeleteTarget(guest)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F6ECEC] text-xs font-medium text-[#965252]"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteGuest(deleteTarget.id)}
        title="Remove Guest Record"
        message={
          deleteTarget
            ? `Are you sure you want to remove "${deleteTarget.name}" from your Master Guest List? This removes them across all events.`
            : ''
        }
        confirmLabel="Remove Guest"
      />
    </div>
  );
}
