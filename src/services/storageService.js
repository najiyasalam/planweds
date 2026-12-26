import { STORAGE_KEY, SCHEMA_VERSION } from '../types/schema';
import { createSampleData, createEmptyData } from '../data/sampleData';
import { normalizePhone } from '../utils/helpers';

/**
 * Structured data persistence layer backed by localStorage.
 * Designed as an adapter boundary so Supabase / Firebase sync can replace
 * read/write calls without changing UI components.
 */
function sanitizeGuest(g) {
  const type = g.type === 'Individual' ? 'Individual' : 'Family';
  const defaultCount = type === 'Individual' ? 1 : Math.max(1, Math.round(Number(g.defaultCount) || 1));
  const normalizeEvent = (ev) => ({
    invited: Boolean(ev?.invited),
    count: type === 'Individual' ? 1 : Math.max(1, Math.round(Number(ev?.count) || defaultCount)),
    rsvp: ['Pending', 'Confirmed', 'Declined'].includes(ev?.rsvp) ? ev.rsvp : 'Pending',
  });

  return {
    id: String(g.id),
    name: String(g.name || '').trim(),
    type,
    defaultCount,
    phone: normalizePhone(g.phone || ''),
    side: ['Bride', 'Groom', 'Mutual'].includes(g.side) ? g.side : 'Mutual',
    category: ['Relatives', 'Friends', 'Colleagues', 'Neighbors', 'VIP', 'Others'].includes(g.category)
      ? g.category
      : 'Friends',
    events: {
      mehendi: normalizeEvent(g.events?.mehendi),
      nikkah: normalizeEvent(g.events?.nikkah),
      reception: normalizeEvent(g.events?.reception),
    },
    invitationStatus: ['Not Sent', 'Card Printed', 'Digital Sent', 'Hand Delivered'].includes(
      g.invitationStatus
    )
      ? g.invitationStatus
      : 'Not Sent',
    notes: String(g.notes || ''),
  };
}

function migrateName(value) {
  if (typeof value !== 'string') return value;
  return value
    .replaceAll('Zoya & Zain', 'Mufas & Najiya')
    .replaceAll('Zoya', 'Najiya')
    .replaceAll('Zain', 'Mufas');
}

function migrateTemplates(rawTemplates, fallbackTemplates) {
  if (!rawTemplates) return fallbackTemplates;

  const allThreeIntro =
    'With hearts full of gratitude, we would be honored to have you join us for *all three celebrations* of the wedding of *{couple}*:';
  const closing =
    'For full details and directions, please visit our wedding invitation:\nhttps://najiyasalam.github.io/Wedding_invitation/\n\nYour presence is the greatest gift we could ask for, and we look forward to welcoming you warmly.\n\nWarm regards,\n*Najiya & Her Family*';

  return {
    defaultIntro: migrateName(rawTemplates.defaultIntro || fallbackTemplates.defaultIntro),
    intros: {
      ...fallbackTemplates.intros,
      ...(rawTemplates.intros || {}),
      'mehendi+nikkah+reception': allThreeIntro,
    },
    closing:
      rawTemplates.closing?.includes('Kindly RSVP') ||
      rawTemplates.closing?.includes('With love') ||
      rawTemplates.closing?.includes('Zoya') ||
      rawTemplates.closing?.includes('Zain')
        ? closing
        : migrateName(rawTemplates.closing || closing),
  };
}

function migrateEventLocation(eventKey, rawEvent, fallbackEvent) {
  const event = { ...fallbackEvent, ...(rawEvent || {}) };
  if (eventKey === 'mehendi') {
    if (
      event.venue === 'The Courtyard Pavilion, Taj Falaknuma Gardens' ||
      event.address?.includes('Falaknuma')
    ) {
      event.venue = 'The Courtyard Pavilion, Mankada';
      event.address = 'Mankada, Malappuram, Kerala';
      event.mapLink = 'https://maps.google.com/?q=Mankada+Malappuram+Kerala';
    }
  }
  if (eventKey === 'nikkah') {
    if (
      event.venue === 'The Ivory Hall, Golconda Heritage Conservatory' ||
      event.address?.includes('Kokapet') ||
      event.address?.includes('Gandipet')
    ) {
      event.venue = 'The Ivory Hall, Mankada';
      event.address = 'Mankada, Malappuram, Kerala';
      event.mapLink = 'https://maps.google.com/?q=Mankada+Malappuram+Kerala';
    }
    event.targetIso = '2027-01-24T10:30:00+05:30';
    event.startTime = '10:30 AM';
  }
  if (eventKey === 'reception') {
    if (
      event.venue === 'The Grand Ballroom, Taj Krishna' ||
      event.address?.includes('Banjara Hills') ||
      event.address?.includes('Hyderabad')
    ) {
      event.venue = 'The Grand Ballroom, Mankada';
      event.address = 'Mankada, Malappuram, Kerala';
      event.mapLink = 'https://maps.google.com/?q=Mankada+Malappuram+Kerala';
    }
    event.title = 'Bride Side Reception';
    event.targetIso = '2027-01-24T11:30:00+05:30';
    event.startTime = '11:30 AM';
    event.endTime = '2:30 PM';
  }
  return event;
}

export function normalizeState(raw) {
  const fallback = createSampleData();
  if (!raw || typeof raw !== 'object') return fallback;

  const rawProfile = raw.profile || {};
  const coupleNames =
    rawProfile.coupleNames === 'Zoya & Zain' ? 'Mufas & Najiya' : rawProfile.coupleNames;
  const monogram =
    rawProfile.monogram === 'Z & Z' ? 'M & N' : rawProfile.monogram;
  const city = rawProfile.city === 'Hyderabad' ? 'Mankada' : rawProfile.city;

  return {
    version: SCHEMA_VERSION,
    profile: {
      ...fallback.profile,
      ...rawProfile,
      ...(coupleNames ? { coupleNames } : {}),
      ...(monogram ? { monogram } : {}),
      ...(city ? { city } : {}),
    },
    events: {
      mehendi: migrateEventLocation('mehendi', raw.events?.mehendi, fallback.events.mehendi),
      nikkah: migrateEventLocation('nikkah', raw.events?.nikkah, fallback.events.nikkah),
      reception: migrateEventLocation('reception', raw.events?.reception, fallback.events.reception),
    },
    catering: {
      includePending: raw.catering?.includePending ?? fallback.catering.includePending,
      events: {
        mehendi: { ...fallback.catering.events.mehendi, ...(raw.catering?.events?.mehendi || {}) },
        nikkah: { ...fallback.catering.events.nikkah, ...(raw.catering?.events?.nikkah || {}) },
        reception: {
          ...fallback.catering.events.reception,
          ...(raw.catering?.events?.reception || {}),
        },
      },
    },
    templates: migrateTemplates(raw.templates, fallback.templates),
    guests: Array.isArray(raw.guests) ? raw.guests.map(sanitizeGuest) : [],
    vendors: Array.isArray(raw.vendors) ? raw.vendors : [],
    expenses: Array.isArray(raw.expenses) ? raw.expenses : [],
    checklist: Array.isArray(raw.checklist)
      ? raw.checklist.map((task) => ({
          ...task,
          assignee: migrateName(task.assignee),
          title: migrateName(task.title),
          notes: migrateName(task.notes),
        }))
      : [],
    shopping: Array.isArray(raw.shopping) ? raw.shopping : [],
  };
}

export const storageService = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createSampleData();
        this.save(seeded);
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return normalizeState(parsed);
    } catch (err) {
      console.warn('Failed to load wedding data from localStorage, restoring sample data.', err);
      return createSampleData();
    }
  },

  save(state) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...state,
          version: SCHEMA_VERSION,
          updatedAt: new Date().toISOString(),
        })
      );
      return true;
    } catch (err) {
      console.error('Failed to persist wedding data to localStorage.', err);
      return false;
    }
  },

  exportJson(state) {
    return JSON.stringify(
      {
        app: 'PlanWeds Luxury Wedding Suite',
        version: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        data: state,
      },
      null,
      2
    );
  },

  parseBackupJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    const payload = parsed && parsed.data ? parsed.data : parsed;
    if (!payload || typeof payload !== 'object') {
      throw new Error('Invalid backup structure.');
    }
    if (!Array.isArray(payload.guests)) {
      throw new Error('Backup file is missing a valid guests array.');
    }
    return normalizeState(payload);
  },

  clearToEmpty(currentState) {
    const empty = createEmptyData(
      currentState?.profile,
      currentState?.events,
      currentState?.templates
    );
    this.save(empty);
    return empty;
  },

  resetToSample() {
    const sample = createSampleData();
    this.save(sample);
    return sample;
  },
};
