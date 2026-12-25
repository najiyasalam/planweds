import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { storageService } from '../services/storageService';
import { EVENT_KEYS } from '../types/schema';
import {
  generateId,
  normalizePhone,
  getGuestEventKeys,
  getGuestOverlapCount,
  getGuestEventCount,
  getGuestUniqueHeadcount,
  getGuestOverallRsvp,
  findDuplicateGuest,
} from '../utils/helpers';

const WeddingContext = createContext(null);

export function WeddingProvider({ children }) {
  const [state, setState] = useState(() => storageService.load());
  const [toasts, setToasts] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [guestFilterPreset, setGuestFilterPreset] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Persist every state change cleanly through the storage service layer
  useEffect(() => {
    storageService.save(state);
  }, [state]);

  // Keep browser tab title aligned with edited couple names
  useEffect(() => {
    const names = state.profile.coupleNames || 'Mufas & Najiya';
    document.title = `${names} — Wedding Planning Suite | Jan 23–24, 2027`;
  }, [state.profile.coupleNames]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'success', description = '') => {
    const id = generateId('tst');
    setToasts((prev) => [...prev.slice(-3), { id, message, type, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const navigateToGuestsWithFilter = useCallback((preset) => {
    setGuestFilterPreset({ ...preset, _ts: Date.now() });
    setActiveTab('guests');
  }, []);

  // --- Profile & Settings ---
  const updateProfile = useCallback(
    (patch) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
      addToast('Wedding settings updated');
    },
    [addToast]
  );

  // --- Master Guests (Anti-Duplication Single Source of Truth) ---
  const addGuest = useCallback(
    (guestData) => {
      const dup = findDuplicateGuest(state.guests, {
        name: guestData.name,
        phone: guestData.phone,
      });
      if (dup) {
        return { ok: false, duplicate: dup };
      }

      const type = guestData.type === 'Individual' ? 'Individual' : 'Family';
      const defaultCount = type === 'Individual' ? 1 : Math.max(1, Math.round(Number(guestData.defaultCount) || 1));

      const newGuest = {
        id: generateId('gst'),
        name: guestData.name.trim(),
        type,
        defaultCount,
        phone: normalizePhone(guestData.phone),
        side: guestData.side || 'Mutual',
        category: guestData.category || 'Friends',
        events: {
          mehendi: {
            invited: Boolean(guestData.events?.mehendi?.invited),
            count: type === 'Individual' ? 1 : Math.max(1, Math.round(Number(guestData.events?.mehendi?.count) || defaultCount)),
            rsvp: guestData.events?.mehendi?.rsvp || 'Pending',
          },
          nikkah: {
            invited: Boolean(guestData.events?.nikkah?.invited),
            count: type === 'Individual' ? 1 : Math.max(1, Math.round(Number(guestData.events?.nikkah?.count) || defaultCount)),
            rsvp: guestData.events?.nikkah?.rsvp || 'Pending',
          },
          reception: {
            invited: Boolean(guestData.events?.reception?.invited),
            count: type === 'Individual' ? 1 : Math.max(1, Math.round(Number(guestData.events?.reception?.count) || defaultCount)),
            rsvp: guestData.events?.reception?.rsvp || 'Pending',
          },
        },
        invitationStatus: guestData.invitationStatus || 'Not Sent',
        notes: (guestData.notes || '').trim(),
      };

      setState((prev) => ({
        ...prev,
        guests: [newGuest, ...prev.guests],
      }));
      addToast('Guest saved', 'success', `${newGuest.name} added to Master Guest List.`);
      return { ok: true, guest: newGuest };
    },
    [state.guests, addToast]
  );

  const updateGuest = useCallback(
    (id, guestData, silentToast = false) => {
      const dup = findDuplicateGuest(
        state.guests,
        { name: guestData.name, phone: guestData.phone },
        id
      );
      if (dup) {
        return { ok: false, duplicate: dup };
      }

      const type = guestData.type === 'Individual' ? 'Individual' : 'Family';
      const defaultCount = type === 'Individual' ? 1 : Math.max(1, Math.round(Number(guestData.defaultCount) || 1));

      setState((prev) => ({
        ...prev,
        guests: prev.guests.map((g) => {
          if (g.id !== id) return g;
          return {
            ...g,
            ...guestData,
            name: (guestData.name ?? g.name).trim(),
            type,
            defaultCount,
            phone: normalizePhone(guestData.phone ?? g.phone),
            events: {
              mehendi: {
                invited: Boolean(guestData.events?.mehendi?.invited),
                count:
                  type === 'Individual'
                    ? 1
                    : Math.max(1, Math.round(Number(guestData.events?.mehendi?.count) || defaultCount)),
                rsvp: guestData.events?.mehendi?.rsvp || 'Pending',
              },
              nikkah: {
                invited: Boolean(guestData.events?.nikkah?.invited),
                count:
                  type === 'Individual'
                    ? 1
                    : Math.max(1, Math.round(Number(guestData.events?.nikkah?.count) || defaultCount)),
                rsvp: guestData.events?.nikkah?.rsvp || 'Pending',
              },
              reception: {
                invited: Boolean(guestData.events?.reception?.invited),
                count:
                  type === 'Individual'
                    ? 1
                    : Math.max(1, Math.round(Number(guestData.events?.reception?.count) || defaultCount)),
                rsvp: guestData.events?.reception?.rsvp || 'Pending',
              },
            },
          };
        }),
      }));
      if (!silentToast) {
        addToast('Guest updated', 'success', `${(guestData.name || '').trim()} saved cleanly.`);
      }
      return { ok: true };
    },
    [state.guests, addToast]
  );

  const deleteGuest = useCallback(
    (id) => {
      const target = state.guests.find((g) => g.id === id);
      setState((prev) => ({
        ...prev,
        guests: prev.guests.filter((g) => g.id !== id),
      }));
      addToast('Guest removed', 'info', target ? `${target.name} removed.` : '');
    },
    [state.guests, addToast]
  );

  const updateGuestEventRsvp = useCallback(
    (id, eventKey, rsvp) => {
      setState((prev) => ({
        ...prev,
        guests: prev.guests.map((g) =>
          g.id === id
            ? {
                ...g,
                events: {
                  ...g.events,
                  [eventKey]: { ...g.events[eventKey], rsvp },
                },
              }
            : g
        ),
      }));
      addToast(`RSVP marked ${rsvp}`);
    },
    [addToast]
  );

  const updateGuestInvitationStatus = useCallback(
    (id, invitationStatus) => {
      setState((prev) => ({
        ...prev,
        guests: prev.guests.map((g) => (g.id === id ? { ...g, invitationStatus } : g)),
      }));
      addToast(`Invitation marked "${invitationStatus}"`);
    },
    [addToast]
  );

  const importGuestsBulk = useCallback(
    (newGuestsList) => {
      if (!newGuestsList || newGuestsList.length === 0) return;
      setState((prev) => ({
        ...prev,
        guests: [...newGuestsList, ...prev.guests],
      }));
      addToast('Guests imported', 'success', `${newGuestsList.length} unique record(s) merged.`);
    },
    [addToast]
  );

  // --- Events ---
  const updateEventMeta = useCallback(
    (eventKey, patch) => {
      setState((prev) => ({
        ...prev,
        events: {
          ...prev.events,
          [eventKey]: { ...prev.events[eventKey], ...patch },
        },
      }));
      addToast('Event details saved', 'success', `${state.events[eventKey]?.title || eventKey} updated.`);
    },
    [state.events, addToast]
  );

  // --- Templates ---
  const updateTemplates = useCallback(
    (patch) => {
      setState((prev) => ({
        ...prev,
        templates: {
          ...prev.templates,
          ...patch,
          intros: { ...prev.templates.intros, ...(patch.intros || {}) },
        },
      }));
      addToast('Message templates saved');
    },
    [addToast]
  );

  // --- Catering ---
  const updateCateringSettings = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      catering: {
        ...prev.catering,
        ...patch,
        events: patch.events
          ? {
              mehendi: { ...prev.catering.events.mehendi, ...(patch.events.mehendi || {}) },
              nikkah: { ...prev.catering.events.nikkah, ...(patch.events.nikkah || {}) },
              reception: { ...prev.catering.events.reception, ...(patch.events.reception || {}) },
            }
          : prev.catering.events,
      },
    }));
  }, []);

  // --- Budget & Expenses ---
  const addExpense = useCallback(
    (expense) => {
      const record = { ...expense, id: generateId('exp') };
      setState((prev) => ({ ...prev, expenses: [record, ...prev.expenses] }));
      addToast('Expense added', 'success', record.item);
    },
    [addToast]
  );

  const updateExpense = useCallback(
    (id, patch) => {
      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      }));
      addToast('Expense updated');
    },
    [addToast]
  );

  const deleteExpense = useCallback(
    (id) => {
      setState((prev) => ({ ...prev, expenses: prev.expenses.filter((e) => e.id !== id) }));
      addToast('Expense deleted', 'info');
    },
    [addToast]
  );

  // --- Vendors ---
  const addVendor = useCallback(
    (vendor) => {
      const record = { ...vendor, id: generateId('vnd'), phone: normalizePhone(vendor.phone) };
      setState((prev) => ({ ...prev, vendors: [record, ...prev.vendors] }));
      addToast('Vendor added', 'success', record.name);
    },
    [addToast]
  );

  const updateVendor = useCallback(
    (id, patch) => {
      setState((prev) => ({
        ...prev,
        vendors: prev.vendors.map((v) =>
          v.id === id ? { ...v, ...patch, phone: normalizePhone(patch.phone ?? v.phone) } : v
        ),
      }));
      addToast('Vendor updated');
    },
    [addToast]
  );

  const deleteVendor = useCallback(
    (id) => {
      setState((prev) => ({ ...prev, vendors: prev.vendors.filter((v) => v.id !== id) }));
      addToast('Vendor removed', 'info');
    },
    [addToast]
  );

  // --- Checklist ---
  const addTask = useCallback(
    (task) => {
      const record = { ...task, id: generateId('chk'), completed: Boolean(task.completed) };
      setState((prev) => ({ ...prev, checklist: [record, ...prev.checklist] }));
      addToast('Task added', 'success', record.title);
    },
    [addToast]
  );

  const updateTask = useCallback(
    (id, patch, silent = false) => {
      setState((prev) => ({
        ...prev,
        checklist: prev.checklist.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }));
      if (!silent) addToast('Task updated');
    },
    [addToast]
  );

  const toggleTask = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      checklist: prev.checklist.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    }));
  }, []);

  const deleteTask = useCallback(
    (id) => {
      setState((prev) => ({ ...prev, checklist: prev.checklist.filter((t) => t.id !== id) }));
      addToast('Task removed', 'info');
    },
    [addToast]
  );

  // --- Shopping & Bridal Prep ---
  const addShoppingItem = useCallback(
    (item) => {
      const record = { ...item, id: generateId('shp') };
      setState((prev) => ({ ...prev, shopping: [record, ...prev.shopping] }));
      addToast('Item added', 'success', record.title);
    },
    [addToast]
  );

  const updateShoppingItem = useCallback(
    (id, patch) => {
      setState((prev) => ({
        ...prev,
        shopping: prev.shopping.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      }));
      addToast('Item updated');
    },
    [addToast]
  );

  const deleteShoppingItem = useCallback(
    (id) => {
      setState((prev) => ({ ...prev, shopping: prev.shopping.filter((s) => s.id !== id) }));
      addToast('Item removed', 'info');
    },
    [addToast]
  );

  // --- Backup / Reset / Clear ---
  const restoreFullBackup = useCallback(
    (normalizedState) => {
      storageService.save(normalizedState);
      setState(normalizedState);
      addToast('Backup restored', 'success', `${normalizedState.guests.length} guest record(s) loaded.`);
    },
    [addToast]
  );

  const clearSampleData = useCallback(() => {
    const empty = storageService.clearToEmpty(state);
    setState(empty);
    addToast('All planning data cleared', 'info', 'Ready for your fresh wedding list.');
  }, [state, addToast]);

  const loadSampleData = useCallback(() => {
    const sample = storageService.resetToSample();
    setState(sample);
    addToast('Sample data restored', 'success', 'Loaded 8 families/individuals, 3 vendors & planning items.');
  }, [addToast]);

  // --- Derived Analytics (Single Source of Truth — Zero Double-Counting) ---
  const metrics = useMemo(() => {
    const guests = state.guests;
    let totalUniqueHeadcount = 0;
    let confirmedInvites = 0;
    let pendingInvites = 0;
    let declinedInvites = 0;
    let confirmedUniquePax = 0;
    let pendingUniquePax = 0;
    let declinedUniquePax = 0;

    const overlap = { all3: 0, two: 0, one: 0, none: 0 };
    const eventStats = {
      mehendi: { invitedInvites: 0, invitedPax: 0, confirmedInvites: 0, confirmedPax: 0, pendingInvites: 0, pendingPax: 0, declinedInvites: 0, declinedPax: 0 },
      nikkah: { invitedInvites: 0, invitedPax: 0, confirmedInvites: 0, confirmedPax: 0, pendingInvites: 0, pendingPax: 0, declinedInvites: 0, declinedPax: 0 },
      reception: { invitedInvites: 0, invitedPax: 0, confirmedInvites: 0, confirmedPax: 0, pendingInvites: 0, pendingPax: 0, declinedInvites: 0, declinedPax: 0 },
    };

    const sideCounts = { Bride: 0, Groom: 0, Mutual: 0 };
    const sidePax = { Bride: 0, Groom: 0, Mutual: 0 };
    const categoryCounts = {};
    const inviteStatusCounts = { 'Not Sent': 0, 'Card Printed': 0, 'Digital Sent': 0, 'Hand Delivered': 0 };

    guests.forEach((g) => {
      const uniquePax = getGuestUniqueHeadcount(g);
      totalUniqueHeadcount += uniquePax;

      const overall = getGuestOverallRsvp(g);
      if (overall === 'Confirmed') {
        confirmedInvites += 1;
        confirmedUniquePax += uniquePax;
      } else if (overall === 'Declined') {
        declinedInvites += 1;
        declinedUniquePax += uniquePax;
      } else {
        pendingInvites += 1;
        pendingUniquePax += uniquePax;
      }

      const ov = getGuestOverlapCount(g);
      if (ov === 3) overlap.all3 += 1;
      else if (ov === 2) overlap.two += 1;
      else if (ov === 1) overlap.one += 1;
      else overlap.none += 1;

      sideCounts[g.side] = (sideCounts[g.side] || 0) + 1;
      sidePax[g.side] = (sidePax[g.side] || 0) + uniquePax;
      categoryCounts[g.category] = (categoryCounts[g.category] || 0) + 1;
      inviteStatusCounts[g.invitationStatus] = (inviteStatusCounts[g.invitationStatus] || 0) + 1;

      EVENT_KEYS.forEach((k) => {
        if (!g.events[k]?.invited) return;
        const cnt = getGuestEventCount(g, k);
        const rsvp = g.events[k].rsvp || 'Pending';
        const st = eventStats[k];
        st.invitedInvites += 1;
        st.invitedPax += cnt;
        if (rsvp === 'Confirmed') {
          st.confirmedInvites += 1;
          st.confirmedPax += cnt;
        } else if (rsvp === 'Declined') {
          st.declinedInvites += 1;
          st.declinedPax += cnt;
        } else {
          st.pendingInvites += 1;
          st.pendingPax += cnt;
        }
      });
    });

    // Budget metrics
    const totalBudget = Number(state.profile.totalBudget) || 0;
    const totalEstimatedExpenses = state.expenses.reduce((s, e) => s + (Number(e.estimatedCost) || 0), 0);
    const totalPaidExpenses = state.expenses.reduce((s, e) => s + (Number(e.actualCost) || 0), 0);
    const expenseByCategory = {};
    state.expenses.forEach((e) => {
      const val = Number(e.estimatedCost) || Number(e.actualCost) || 0;
      expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + val;
    });

    // Vendor metrics
    const totalVendorQuoted = state.vendors.reduce((s, v) => s + (Number(v.totalQuoted) || 0), 0);
    const totalVendorPaid = state.vendors.reduce((s, v) => s + (Number(v.advancePaid) || 0), 0);
    const totalVendorBalance = Math.max(0, totalVendorQuoted - totalVendorPaid);

    // Checklist metrics
    const totalTasks = state.checklist.length;
    const completedTasks = state.checklist.filter((t) => t.completed).length;

    // Shopping metrics
    const totalShoppingSpend = state.shopping.reduce((s, i) => s + (Number(i.price) || 0), 0);

    return {
      totalUniqueInvites: guests.length,
      totalUniqueHeadcount,
      confirmedInvites,
      pendingInvites,
      declinedInvites,
      confirmedUniquePax,
      pendingUniquePax,
      declinedUniquePax,
      overlap,
      eventStats,
      sideCounts,
      sidePax,
      categoryCounts,
      inviteStatusCounts,
      totalBudget,
      totalEstimatedExpenses,
      totalPaidExpenses,
      budgetRemaining: totalBudget - totalEstimatedExpenses,
      budgetUsedPercent: totalBudget > 0 ? Math.min(100, Math.round((totalPaidExpenses / totalBudget) * 100)) : 0,
      budgetAllocatedPercent: totalBudget > 0 ? Math.min(100, Math.round((totalEstimatedExpenses / totalBudget) * 100)) : 0,
      expenseByCategory,
      totalVendorQuoted,
      totalVendorPaid,
      totalVendorBalance,
      totalTasks,
      completedTasks,
      checklistProgress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      totalShoppingSpend,
      pendingInvitesToSend: guests.filter(
        (g) => g.invitationStatus === 'Not Sent' || g.invitationStatus === 'Card Printed'
      ).length,
    };
  }, [state]);

  const value = {
    state,
    metrics,
    activeTab,
    setActiveTab,
    guestFilterPreset,
    setGuestFilterPreset,
    navigateToGuestsWithFilter,
    sidebarCollapsed,
    setSidebarCollapsed,
    toasts,
    addToast,
    dismissToast,
    updateProfile,
    addGuest,
    updateGuest,
    deleteGuest,
    updateGuestEventRsvp,
    updateGuestInvitationStatus,
    importGuestsBulk,
    updateEventMeta,
    updateTemplates,
    updateCateringSettings,
    addExpense,
    updateExpense,
    deleteExpense,
    addVendor,
    updateVendor,
    deleteVendor,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    addShoppingItem,
    updateShoppingItem,
    deleteShoppingItem,
    restoreFullBackup,
    clearSampleData,
    loadSampleData,
  };

  return <WeddingContext.Provider value={value}>{children}</WeddingContext.Provider>;
}

export function useWedding() {
  const ctx = useContext(WeddingContext);
  if (!ctx) throw new Error('useWedding must be used inside <WeddingProvider>');
  return ctx;
}
