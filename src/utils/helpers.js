import { EVENT_KEYS, CURRENCY_OPTIONS } from '../types/schema';

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Strip all non-digit characters for duplicate checks and WhatsApp wa.me links.
 */
export function normalizePhone(raw = '') {
  return String(raw).replace(/\D/g, '');
}

/**
 * Lowercase, trim, and collapse whitespace for case-insensitive duplicate checking.
 */
export function normalizeName(raw = '') {
  return String(raw).trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Format phone nicely for display while preserving underlying normalized digits.
 */
export function formatPhoneDisplay(raw = '') {
  const digits = normalizePhone(raw);
  if (!digits) return '—';
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 11 && digits.startsWith('1')) {
    return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return `+${digits}`;
}

/**
 * Check existing guests for duplicate normalized phone or case-insensitive trimmed name.
 * Returns { guest, reasons: ['phone' | 'name'] } or null.
 */
export function findDuplicateGuest(guests, { name, phone }, excludeId = null) {
  const normName = normalizeName(name);
  const normPhone = normalizePhone(phone);
  if (!normName && !normPhone) return null;

  for (const g of guests) {
    if (excludeId && g.id === excludeId) continue;
    const reasons = [];
    if (normPhone && normPhone.length >= 6 && normalizePhone(g.phone) === normPhone) {
      reasons.push('phone');
    }
    if (normName && normalizeName(g.name) === normName) {
      reasons.push('name');
    }
    if (reasons.length > 0) {
      return { guest: g, reasons };
    }
  }
  return null;
}

/**
 * Returns the ordered array of event keys a guest is invited to.
 */
export function getGuestEventKeys(guest) {
  if (!guest?.events) return [];
  return EVENT_KEYS.filter((k) => Boolean(guest.events[k]?.invited));
}

export function getGuestOverlapCount(guest) {
  return getGuestEventKeys(guest).length;
}

/**
 * Effective count for a specific event (override or defaultCount; locked to 1 for Individual).
 */
export function getGuestEventCount(guest, eventKey) {
  if (!guest?.events?.[eventKey]?.invited) return 0;
  if (guest.type === 'Individual') return 1;
  const override = Number(guest.events[eventKey]?.count);
  if (Number.isFinite(override) && override >= 1) return Math.round(override);
  const fallback = Number(guest.defaultCount);
  return Number.isFinite(fallback) && fallback >= 1 ? Math.round(fallback) : 1;
}

/**
 * Unique headcount for a single Master Guest Record — NEVER summed across events.
 * Individual is locked to 1; Family uses the max of defaultCount and any invited event override
 * so e.g. a family attending 2 at Mehendi and 6 at Reception counts as 6 unique people (never 8).
 */
export function getGuestUniqueHeadcount(guest) {
  if (!guest) return 0;
  if (guest.type === 'Individual') return 1;
  const base = Math.max(1, Math.round(Number(guest.defaultCount) || 1));
  const invitedCounts = getGuestEventKeys(guest).map((k) => getGuestEventCount(guest, k));
  return invitedCounts.length > 0 ? Math.max(base, ...invitedCounts) : base;
}

/**
 * Aggregate RSVP status across all invited events for a guest.
 * Confirmed if at least one invited event is Confirmed (and we also track exact per-event status).
 */
export function getGuestOverallRsvp(guest) {
  const keys = getGuestEventKeys(guest);
  if (keys.length === 0) return 'Pending';
  const statuses = keys.map((k) => guest.events[k].rsvp || 'Pending');
  if (statuses.some((s) => s === 'Confirmed')) return 'Confirmed';
  if (statuses.every((s) => s === 'Declined')) return 'Declined';
  return 'Pending';
}

/**
 * Exact combination key for the 7 valid event subsets.
 */
export function getEventCombinationKey(guest) {
  const keys = getGuestEventKeys(guest);
  return keys.join('+') || 'none';
}

export const COMBINATION_LABELS = {
  'mehendi+nikkah+reception': 'All 3 Events (Mehendi, Nikkah & Reception)',
  'mehendi+nikkah': 'Mehendi Night & Nikkah',
  'mehendi+reception': 'Mehendi Night & Reception',
  'nikkah+reception': 'Nikkah & Reception',
  mehendi: 'Mehendi Night Only',
  nikkah: 'Nikkah Only',
  reception: 'Reception Only',
};

/**
 * Build personalized WhatsApp invite text mentioning ONLY the exact events the guest is invited to.
 * Handles all 7 combinations accurately using customizable templates.
 */
export function buildWhatsAppInviteMessage(guest, templates, eventsMeta, weddingProfile) {
  const keys = getGuestEventKeys(guest);
  const comboKey = keys.join('+');
  const couple = weddingProfile?.coupleNames || 'Mufas & Najiya';
  const hostNote = weddingProfile?.hostLine || 'With the blessings of our families';

  if (keys.length === 0) {
    return `Assalamu Alaikum ${guest.name}, we are delighted to celebrate the wedding of ${couple} on January 23–24, 2027. We will share your event details shortly!`;
  }

  const eventLines = keys.map((k) => {
    const meta = eventsMeta[k];
    if (comboKey === 'mehendi+nikkah+reception') {
      const timePart =
        k === 'nikkah'
          ? ' (11:30 AM – 2:00 PM)'
          : k === 'reception'
            ? ' (7:30 PM – 11:30 PM)'
            : '';
      const venue = k === 'mehendi'
        ? "Najiya's Residence, Koottil, Mankada"
        : 'Heavens Convention Centre, Makkaraparamba';
      return `• *${meta.title}* — ${meta.dateLabel}${timePart}\nVenue: ${venue}`;
    }
    const count = getGuestEventCount(guest, k);
    const paxLabel = count === 1 ? '1 guest' : `${count} guests`;
    const venuePart = meta.venue ? ` at ${meta.venue}` : '';
    const timePart = meta.startTime ? ` (${meta.startTime}${meta.endTime ? ` – ${meta.endTime}` : ''})` : '';
    const dressPart = meta.dressCode ? `\n   Dress Code: ${meta.dressCode}` : '';
    const mapPart = meta.mapLink ? `\n   Location: ${meta.mapLink}` : '';
    return `• *${meta.title}* — ${meta.dateLabel}${timePart}${venuePart}\n   Invited seats: ${paxLabel}${dressPart}${mapPart}`;
  });

  const greetingLine = `Assalamu Alaikum *${guest.name}*,`;

  const introTemplate =
    templates?.intros?.[comboKey] ||
    templates?.defaultIntro ||
    `${hostNote}, we warmly invite you to join us in celebrating the wedding of *${couple}* at the following function(s):`;

  const closingTemplate =
    templates?.closing ||
    `Kindly confirm your attendance and guest count so we can arrange everything warmly for you. We look forward to celebrating together!\n\nWith love,\n${couple}`;

  const hydrate = (str) =>
    String(str)
      .replace(/\{name\}/g, guest.name)
      .replace(/\{couple\}/g, couple)
      .replace(/\{events_count\}/g, String(keys.length))
      .replace(/\{events_list\}/g, keys.map((k) => eventsMeta[k].title).join(', '));

  return [
    greetingLine,
    '',
    hydrate(introTemplate),
    '',
    eventLines.join('\n\n'),
    '',
    hydrate(closingTemplate),
  ].join('\n');
}

export function buildWhatsAppUrl(phone, message = '') {
  const digits = normalizePhone(phone);
  if (!digits) return '';
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${query}`;
}

export function formatCurrency(amount, currencyCode = 'INR') {
  const opt = CURRENCY_OPTIONS.find((c) => c.code === currencyCode) || CURRENCY_OPTIONS[0];
  const numeric = Number(amount) || 0;
  try {
    return `${opt.symbol}${new Intl.NumberFormat(opt.locale, {
      maximumFractionDigits: 0,
    }).format(Math.round(numeric))}`;
  } catch {
    return `${opt.symbol}${Math.round(numeric).toLocaleString()}`;
  }
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getCountdownParts(targetIso, nowMs = Date.now()) {
  const targetMs = new Date(targetIso).getTime();
  const diff = targetMs - nowMs;
  if (Number.isNaN(targetMs) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

export function isOverdue(dueDate, completed) {
  if (completed || !dueDate) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${dueDate}T00:00:00`);
  return due < today;
}

/**
 * CSV utilities (RFC-4180 compliant quoting & parsing)
 */
export function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function rowsToCsv(headers, rows) {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ];
  return lines.join('\r\n');
}

export function parseCsvText(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(cell);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== '')) rows.push(row);

  if (rows.length === 0) return { headers: [], records: [] };
  const headers = rows[0].map((h) => h.trim());
  const records = rows.slice(1).map((cols) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = (cols[idx] ?? '').trim();
    });
    return obj;
  });
  return { headers, records };
}

export function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
