import React, { useState, useMemo } from 'react';
import {
  MessageCircle,
  Send,
  Copy,
  Eye,
  FileText,
  Check,
  Search,
  ExternalLink,
  Save,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { EVENT_KEYS, INVITATION_STATUSES } from '../types/schema';
import {
  buildWhatsAppInviteMessage,
  buildWhatsAppUrl,
  COMBINATION_LABELS,
  formatPhoneDisplay,
  getEventCombinationKey,
  getGuestEventCount,
  normalizePhone,
} from '../utils/helpers';
import { EventBadge, InviteStatusBadge } from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';

export default function InvitationsModule() {
  const {
    state,
    metrics,
    updateGuestInvitationStatus,
    updateTemplates,
    addToast,
  } = useWedding();

  const [subTab, setSubTab] = useState('tracker'); // tracker | templates
  const [statusFilter, setStatusFilter] = useState('pending_to_send');
  const [search, setSearch] = useState('');
  const [previewGuest, setPreviewGuest] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Template editor draft state
  const [draftTemplates, setDraftTemplates] = useState(() => ({
    defaultIntro: state.templates.defaultIntro,
    intros: { ...state.templates.intros },
    closing: state.templates.closing,
  }));

  const filteredGuests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.guests.filter((g) => {
      if (statusFilter === 'pending_to_send') {
        if (g.invitationStatus !== 'Not Sent' && g.invitationStatus !== 'Card Printed') return false;
      } else if (statusFilter !== 'all' && g.invitationStatus !== statusFilter) {
        return false;
      }
      if (q && !g.name.toLowerCase().includes(q) && !normalizePhone(g.phone).includes(normalizePhone(q) || '__')) {
        return false;
      }
      return true;
    });
  }, [state.guests, statusFilter, search]);

  const handleCopy = async (guest) => {
    const msg = buildWhatsAppInviteMessage(guest, state.templates, state.events, state.profile);
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedId(guest.id);
      addToast('Invite copied', 'success', `Personalized message for ${guest.name} copied.`);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      addToast('Copy failed', 'error', 'Please select and copy from Preview.');
    }
  };

  const handleSaveTemplates = () => {
    updateTemplates(draftTemplates);
  };

  const comboKeys = Object.keys(COMBINATION_LABELS);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-2xl bg-white/80 border border-[#EAE4DC] shadow-sm">
          <button
            onClick={() => setSubTab('tracker')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
              subTab === 'tracker'
                ? 'bg-[#23211E] text-white shadow-sm'
                : 'text-[#6E685F] hover:text-[#23211E]'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            Invite Tracker
          </button>
          <button
            onClick={() => {
              setDraftTemplates({
                defaultIntro: state.templates.defaultIntro,
                intros: { ...state.templates.intros },
                closing: state.templates.closing,
              });
              setSubTab('templates');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
              subTab === 'templates'
                ? 'bg-[#23211E] text-white shadow-sm'
                : 'text-[#6E685F] hover:text-[#23211E]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Message Templates
          </button>
        </div>

        <span className="text-xs text-[#6E685F]">
          WhatsApp invites automatically include <strong className="text-[#23211E]">only</strong> each guest’s invited functions (all 7 combinations).
        </span>
      </div>

      {subTab === 'tracker' ? (
        <>
          {/* Delivery Funnel Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {INVITATION_STATUSES.map((st, idx) => {
              const count = metrics.inviteStatusCounts[st] || 0;
              const pct =
                metrics.totalUniqueInvites > 0
                  ? Math.round((count / metrics.totalUniqueInvites) * 100)
                  : 0;
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  onClick={() => setStatusFilter(active ? 'all' : st)}
                  className={`luxury-card luxury-card-hover rounded-2xl p-4 text-left transition-all ${
                    active ? 'ring-2 ring-[#C5A059] border-[#C5A059]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-[#8C857A] font-semibold">
                    <span>Step {idx + 1}</span>
                    <span className="tabular-nums">{pct}%</span>
                  </div>
                  <p className="font-display text-3xl font-semibold text-[#23211E] tabular-nums mt-1 leading-none">
                    {count}
                  </p>
                  <p className="text-xs font-medium text-[#6E685F] mt-1.5">{st}</p>
                </button>
              );
            })}
          </div>

          {/* Search & Bulk Filter */}
          <div className="luxury-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#9A9389] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter invitations by name or phone..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#FAF8F5] border border-[#E2DAD0] text-sm text-[#23211E] focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setStatusFilter('pending_to_send')}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                  statusFilter === 'pending_to_send'
                    ? 'bg-[#F7F1E3] border-[#C5A059] text-[#8C6C30]'
                    : 'bg-[#FAF8F5] border-[#EAE4DC] text-[#6E685F]'
                }`}
              >
                Pending to Send ({metrics.pendingInvitesToSend})
              </button>
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                  statusFilter === 'all'
                    ? 'bg-[#23211E] border-[#23211E] text-white'
                    : 'bg-[#FAF8F5] border-[#EAE4DC] text-[#6E685F]'
                }`}
              >
                All ({state.guests.length})
              </button>
            </div>
          </div>

          {/* List */}
          {filteredGuests.length === 0 ? (
            <EmptyState
              icon={Send}
              title="No invitations in this view"
              description="Switch the filter to 'All' to view all guests or add new records to the Master Guest List."
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {filteredGuests.map((guest) => {
                const comboKey = getEventCombinationKey(guest);
                const msg = buildWhatsAppInviteMessage(guest, state.templates, state.events, state.profile);
                const waUrl = buildWhatsAppUrl(guest.phone, msg);

                return (
                  <div
                    key={guest.id}
                    className="luxury-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-[#23211E] text-[15px] leading-snug">
                          {guest.name}
                        </p>
                        <p className="text-xs text-[#6E685F] mt-0.5 tabular-nums">
                          {formatPhoneDisplay(guest.phone)} • {guest.type} • {guest.side}
                        </p>
                        <p className="text-[11px] font-medium text-[#A6823F] mt-1.5">
                          {COMBINATION_LABELS[comboKey] || 'No events assigned'}
                        </p>
                      </div>
                      <InviteStatusBadge status={guest.invitationStatus} />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EFEAE2]">
                      <div className="flex items-center gap-1.5">
                        {EVENT_KEYS.map((k) => (
                          <EventBadge
                            key={k}
                            eventKey={k}
                            invited={guest.events[k].invited}
                            rsvp={guest.events[k].rsvp}
                            count={getGuestEventCount(guest, k)}
                            showCount={guest.type === 'Family'}
                          />
                        ))}
                      </div>

                      <select
                        value={guest.invitationStatus}
                        onChange={(e) => updateGuestInvitationStatus(guest.id, e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#E2DAD0] text-xs font-medium text-[#23211E] focus:outline-none focus:border-[#C5A059]"
                      >
                        {INVITATION_STATUSES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {waUrl ? (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#4E6B5A] hover:bg-[#3F5949] text-white text-xs font-medium transition-colors shadow-sm"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Send WhatsApp Invite
                          <ExternalLink className="w-3 h-3 opacity-80" />
                        </a>
                      ) : (
                        <span className="flex-1 text-center text-xs text-[#9A9389] py-2 rounded-xl bg-[#FAF8F5] border border-dashed border-[#DFD7CC]">
                          Add phone number to enable WhatsApp
                        </span>
                      )}

                      <button
                        onClick={() => setPreviewGuest(guest)}
                        className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F4F0E8] border border-[#E2DAD0] text-xs font-medium text-[#23211E] transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </button>

                      <button
                        onClick={() => handleCopy(guest)}
                        className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F4F0E8] border border-[#E2DAD0] text-xs font-medium text-[#23211E] transition-colors"
                      >
                        {copiedId === guest.id ? (
                          <Check className="w-3.5 h-3.5 text-[#6B7F73]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedId === guest.id ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* Customizable Templates Tab */
        <div className="luxury-card rounded-3xl p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFEAE2] pb-4">
            <div>
              <h3 className="font-heading text-2xl font-medium text-[#23211E]">
                Dynamic WhatsApp Message Templates
              </h3>
              <p className="text-xs sm:text-sm text-[#6E685F] mt-1">
                Personalize the intro line for each of the 7 event combinations. Supports placeholders:{' '}
                <code className="px-1.5 py-0.5 rounded bg-[#F4F0E8] text-[#8C6C30] text-[11px]">{'{couple}'}</code>{' '}
                <code className="px-1.5 py-0.5 rounded bg-[#F4F0E8] text-[#8C6C30] text-[11px]">{'{name}'}</code>{' '}
                <code className="px-1.5 py-0.5 rounded bg-[#F4F0E8] text-[#8C6C30] text-[11px]">{'{events_list}'}</code>
              </p>
            </div>
            <button
              onClick={handleSaveTemplates}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#23211E] hover:bg-[#3A3530] text-white text-xs sm:text-sm font-medium transition-colors"
            >
              <Save className="w-4 h-4 text-[#DFC896]" />
              Save Templates
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {comboKeys.map((key) => (
              <div key={key} className="rounded-2xl bg-[#FAF8F5] border border-[#EAE4DC] p-4">
                <label className="block text-xs font-semibold text-[#23211E] mb-1.5">
                  {COMBINATION_LABELS[key]}
                </label>
                <textarea
                  rows={2}
                  value={draftTemplates.intros[key] || ''}
                  onChange={(e) =>
                    setDraftTemplates((prev) => ({
                      ...prev,
                      intros: { ...prev.intros, [key]: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2DAD0] text-xs sm:text-sm text-[#23211E] focus:outline-none focus:border-[#C5A059] resize-none"
                />
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#FAF8F5] border border-[#EAE4DC] p-4">
            <label className="block text-xs font-semibold text-[#23211E] mb-1.5">
              Shared Closing Message
            </label>
            <textarea
              rows={3}
              value={draftTemplates.closing}
              onChange={(e) => setDraftTemplates((prev) => ({ ...prev, closing: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2DAD0] text-xs sm:text-sm text-[#23211E] focus:outline-none focus:border-[#C5A059]"
            />
          </div>
        </div>
      )}

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewGuest)}
        onClose={() => setPreviewGuest(null)}
        title={previewGuest ? `Invite Preview — ${previewGuest.name}` : ''}
        subtitle={
          previewGuest
            ? COMBINATION_LABELS[getEventCombinationKey(previewGuest)] || 'No events invited'
            : ''
        }
        maxWidth="max-w-lg"
        footer={
          previewGuest && (
            <>
              <button
                onClick={() => handleCopy(previewGuest)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FAF8F5] border border-[#E2DAD0] text-sm font-medium text-[#23211E]"
              >
                <Copy className="w-4 h-4" /> Copy Text
              </button>
              {normalizePhone(previewGuest.phone) && (
                <a
                  href={buildWhatsAppUrl(
                    previewGuest.phone,
                    buildWhatsAppInviteMessage(previewGuest, state.templates, state.events, state.profile)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4E6B5A] text-white text-sm font-medium"
                >
                  <MessageCircle className="w-4 h-4" /> Open in WhatsApp
                </a>
              )}
            </>
          )
        }
      >
        {previewGuest && (
          <div className="rounded-2xl bg-[#F4F0E8]/80 border border-[#E5DDD0] p-4 whitespace-pre-wrap text-sm text-[#23211E] leading-relaxed font-sans">
            {buildWhatsAppInviteMessage(previewGuest, state.templates, state.events, state.profile)}
          </div>
        )}
      </Modal>
    </div>
  );
}
