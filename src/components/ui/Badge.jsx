import React from 'react';
import { EVENT_META_SHORT } from '../../types/schema';

export function RsvpBadge({ status }) {
  const styles = {
    Confirmed: 'bg-[#EBF0EC] text-[#44584C] border-[#C8D6CD]',
    Pending: 'bg-[#F7F1E3] text-[#8C6C30] border-[#E6D6B3]',
    Declined: 'bg-[#F6ECEC] text-[#965252] border-[#E5C9C9]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
        styles[status] || styles.Pending
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === 'Confirmed'
            ? 'bg-[#6B7F73]'
            : status === 'Declined'
            ? 'bg-[#C28C8C]'
            : 'bg-[#C5A059]'
        }`}
      />
      {status}
    </span>
  );
}

export function InviteStatusBadge({ status }) {
  const styles = {
    'Not Sent': 'bg-[#F4F0E8] text-[#6E685F] border-[#E5DDD2]',
    'Card Printed': 'bg-[#F7F1E3] text-[#8C6C30] border-[#E6D6B3]',
    'Digital Sent': 'bg-[#EDF2F4] text-[#47616B] border-[#CED9DE]',
    'Hand Delivered': 'bg-[#EBF0EC] text-[#44584C] border-[#C8D6CD]',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${
        styles[status] || styles['Not Sent']
      }`}
    >
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const styles = {
    High: 'bg-[#F6ECEC] text-[#965252] border-[#E5C9C9]',
    Medium: 'bg-[#F7F1E3] text-[#8C6C30] border-[#E6D6B3]',
    Low: 'bg-[#EBF0EC] text-[#44584C] border-[#C8D6CD]',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${
        styles[priority] || styles.Medium
      }`}
    >
      {priority}
    </span>
  );
}

export function EventBadge({ eventKey, invited, rsvp, count, showCount = false }) {
  const meta = EVENT_META_SHORT[eventKey];
  if (!invited) {
    return (
      <span
        title={`${meta.label}: Not invited`}
        className="inline-flex items-center justify-center min-w-[26px] h-6 px-1.5 rounded-lg text-[11px] font-semibold bg-[#F4F0E8]/70 text-[#BFB7AC] border border-dashed border-[#E2DAD0]"
      >
        {meta.short}
      </span>
    );
  }

  const rsvpRing =
    rsvp === 'Confirmed'
      ? 'ring-1 ring-[#6B7F73]/50'
      : rsvp === 'Declined'
      ? 'opacity-65 line-through'
      : '';

  return (
    <span
      title={`${meta.label} — ${rsvp || 'Pending'}${count ? ` (${count} pax)` : ''}`}
      style={{ backgroundColor: meta.softBg }}
      className={`inline-flex items-center justify-center gap-0.5 min-w-[26px] h-6 px-1.5 rounded-lg text-[11px] font-semibold border border-black/5 ${meta.textClass} ${rsvpRing}`}
    >
      {meta.short}
      {showCount && count ? <span className="text-[10px] opacity-80">·{count}</span> : null}
    </span>
  );
}

export function PaymentBadge({ status }) {
  const styles = {
    Paid: 'bg-[#EBF0EC] text-[#44584C] border-[#C8D6CD]',
    Partial: 'bg-[#F7F1E3] text-[#8C6C30] border-[#E6D6B3]',
    Unpaid: 'bg-[#F6ECEC] text-[#965252] border-[#E5C9C9]',
    Pending: 'bg-[#F6ECEC] text-[#965252] border-[#E5C9C9]',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
        styles[status] || styles.Unpaid
      }`}
    >
      {status}
    </span>
  );
}

export function ShoppingStatusBadge({ status }) {
  const styles = {
    'To Buy': 'bg-[#F4F0E8] text-[#6E685F] border-[#E5DDD2]',
    Ordered: 'bg-[#F7F1E3] text-[#8C6C30] border-[#E6D6B3]',
    'Trial Done': 'bg-[#F6ECEC] text-[#965C5C] border-[#E5CFCF]',
    Ready: 'bg-[#EBF0EC] text-[#44584C] border-[#C8D6CD]',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${
        styles[status] || styles['To Buy']
      }`}
    >
      {status}
    </span>
  );
}
