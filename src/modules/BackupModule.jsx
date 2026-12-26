import React, { useState, useRef } from 'react';
import {
  Download,
  Upload,
  FileSpreadsheet,
  FileJson,
  Trash2,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Settings,
  Save,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { storageService } from '../services/storageService';
import { CURRENCY_OPTIONS, EVENT_KEYS } from '../types/schema';
import {
  downloadTextFile,
  findDuplicateGuest,
  generateId,
  getGuestEventCount,
  getGuestUniqueHeadcount,
  normalizePhone,
  parseCsvText,
  rowsToCsv,
} from '../utils/helpers';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Modal from '../components/ui/Modal';

export default function BackupModule() {
  const {
    state,
    metrics,
    updateProfile,
    importGuestsBulk,
    restoreFullBackup,
    clearSampleData,
    loadSampleData,
    addToast,
  } = useWedding();

  const jsonInputRef = useRef(null);
  const csvInputRef = useRef(null);

  const [profileDraft, setProfileDraft] = useState({ ...state.profile });
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Restore JSON preview state
  const [restoreCandidate, setRestoreCandidate] = useState(null);

  // CSV Import preview state
  const [csvPreview, setCsvPreview] = useState(null);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile({
      coupleNames: profileDraft.coupleNames.trim() || 'Mufas & Najiya',
      city: profileDraft.city.trim(),
      hostLine: profileDraft.hostLine.trim(),
      currency: profileDraft.currency,
      totalBudget: Math.max(0, Number(profileDraft.totalBudget) || 0),
    });
  };

  // --- JSON Backup Export / Restore ---
  const handleExportJson = () => {
    const json = storageService.exportJson(state);
    downloadTextFile(`planweds-backup-${new Date().toISOString().slice(0, 10)}.json`, json, 'application/json');
    addToast('Full JSON backup exported');
  };

  const handleSelectJsonFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = storageService.parseBackupJson(String(reader.result));
        setRestoreCandidate({ fileName: file.name, state: parsed });
      } catch (err) {
        addToast('Invalid backup file', 'error', err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // --- CSV Exports ---
  const exportMasterCsv = () => {
    const headers = [
      'Name', 'Type', 'Default Count', 'Unique Headcount', 'Phone', 'Side', 'Category',
      'Mehendi Invited', 'Mehendi Count', 'Mehendi RSVP',
      'Nikkah Invited', 'Nikkah Count', 'Nikkah RSVP',
      'Reception Invited', 'Reception Count', 'Reception RSVP',
      'Invitation Status', 'Notes',
    ];
    const rows = state.guests.map((g) => [
      g.name, g.type, g.defaultCount, getGuestUniqueHeadcount(g), g.phone, g.side, g.category,
      g.events.mehendi.invited ? 'Yes' : 'No', getGuestEventCount(g, 'mehendi'), g.events.mehendi.rsvp,
      g.events.nikkah.invited ? 'Yes' : 'No', getGuestEventCount(g, 'nikkah'), g.events.nikkah.rsvp,
      g.events.reception.invited ? 'Yes' : 'No', getGuestEventCount(g, 'reception'), g.events.reception.rsvp,
      g.invitationStatus, g.notes,
    ]);
    downloadTextFile('planweds-master-guests.csv', rowsToCsv(headers, rows), 'text/csv;charset=utf-8');
    addToast('Master Guest List CSV exported');
  };

  const exportEventCsv = (eventKey) => {
    const ev = state.events[eventKey];
    const headers = ['Name', 'Type', 'Side', 'Category', 'Phone', 'Expected Count', 'RSVP', 'Invitation Status', 'Notes'];
    const rows = state.guests
      .filter((g) => g.events[eventKey]?.invited)
      .map((g) => [
        g.name, g.type, g.side, g.category, g.phone, getGuestEventCount(g, eventKey),
        g.events[eventKey].rsvp, g.invitationStatus, g.notes,
      ]);
    downloadTextFile(`planweds-${eventKey}-guests.csv`, rowsToCsv(headers, rows), 'text/csv;charset=utf-8');
    addToast(`${ev.title} CSV exported`);
  };

  const exportCateringCsv = () => {
    const includePending = state.catering.includePending;
    const headers = [
      'Event', 'Date', 'Confirmed Pax', 'Pending Pax', 'Declined Pax',
      'Base Mode', 'Base Count', 'Buffer %', 'Buffer Plates',
      'Recommended Plates', 'Cost Per Plate', 'Estimated Cost',
    ];
    const rows = EVENT_KEYS.map((key) => {
      const ev = state.events[key];
      const st = metrics.eventStats[key];
      const cfg = state.catering.events[key];
      const base = includePending ? st.confirmedPax + st.pendingPax : st.confirmedPax;
      const buf = Math.ceil((base * (Number(cfg.bufferPercent) || 0)) / 100);
      const rec = base + buf;
      return [
        ev.title, ev.dateLabel, st.confirmedPax, st.pendingPax, st.declinedPax,
        includePending ? 'Confirmed + Pending' : 'Confirmed Only', base,
        cfg.bufferPercent, buf, rec, cfg.costPerPlate, rec * (Number(cfg.costPerPlate) || 0),
      ];
    });
    downloadTextFile('planweds-catering-estimate.csv', rowsToCsv(headers, rows), 'text/csv;charset=utf-8');
    addToast('Catering Estimate CSV exported');
  };

  const downloadCsvTemplate = () => {
    const headers = [
      'Name', 'Type', 'Default Count', 'Phone', 'Side', 'Category',
      'Mehendi Invited', 'Mehendi Count', 'Mehendi RSVP',
      'Nikkah Invited', 'Nikkah Count', 'Nikkah RSVP',
      'Reception Invited', 'Reception Count', 'Reception RSVP',
      'Invitation Status', 'Notes',
    ];
    const rows = [
      ['Hamza & Alina Shaikh', 'Family', '4', '919848099901', 'Bride', 'Relatives', 'Yes', '2', 'Confirmed', 'Yes', '4', 'Pending', 'Yes', '4', 'Pending', 'Not Sent', '2 kids'],
      ['Kabir Malhotra', 'Individual', '1', '919848099902', 'Groom', 'Friends', 'No', '', '', 'Yes', '1', 'Confirmed', 'Yes', '1', 'Confirmed', 'Digital Sent', 'College friend'],
    ];
    downloadTextFile('planweds-import-template.csv', rowsToCsv(headers, rows), 'text/csv;charset=utf-8');
    addToast('Sample CSV template downloaded');
  };

  // --- CSV Import with Duplicate Detection ---
  const handleSelectCsvFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const { records } = parseCsvText(String(reader.result));
        if (records.length === 0) {
          addToast('CSV file is empty', 'warning');
          return;
        }
        const toBool = (v) => ['yes', 'true', '1', 'y', 'invited'].includes(String(v || '').trim().toLowerCase());
        const existingPool = [...state.guests];
        const parsedItems = [];

        records.forEach((rec, idx) => {
          const name = rec['Name'] || rec['name'] || rec['Full Name'] || '';
          if (!name.trim()) return;
          const typeRaw = rec['Type'] || rec['type'] || 'Family';
          const type = typeRaw.toLowerCase() === 'individual' ? 'Individual' : 'Family';
          const defCount = type === 'Individual' ? 1 : Math.max(1, Number(rec['Default Count'] || rec['defaultCount'] || rec['Count'] || 1) || 1);
          const phone = normalizePhone(rec['Phone'] || rec['phone'] || '');

          const makeEv = (label) => {
            const invitedVal = rec[`${label} Invited`] ?? rec[label.toLowerCase()] ?? 'Yes';
            const invited = toBool(invitedVal);
            const cnt = type === 'Individual' ? 1 : Math.max(1, Number(rec[`${label} Count`]) || defCount);
            const rsvpRaw = (rec[`${label} RSVP`] || 'Pending').trim();
            const rsvp = ['Pending', 'Confirmed', 'Declined'].includes(rsvpRaw) ? rsvpRaw : 'Pending';
            return { invited, count: cnt, rsvp };
          };

          const guestObj = {
            id: generateId(`imp${idx}`),
            name: name.trim(),
            type,
            defaultCount: defCount,
            phone,
            side: ['Bride', 'Groom', 'Mutual'].includes(rec['Side']) ? rec['Side'] : 'Mutual',
            category: ['Relatives', 'Friends', 'Colleagues', 'Neighbors', 'VIP', 'Others'].includes(rec['Category'])
              ? rec['Category']
              : 'Friends',
            events: {
              mehendi: makeEv('Mehendi'),
              nikkah: makeEv('Nikkah'),
              reception: makeEv('Reception'),
            },
            invitationStatus: ['Not Sent', 'Card Printed', 'Digital Sent', 'Hand Delivered'].includes(
              rec['Invitation Status']
            )
              ? rec['Invitation Status']
              : 'Not Sent',
            notes: rec['Notes'] || '',
          };

          const dup = findDuplicateGuest(existingPool, { name: guestObj.name, phone: guestObj.phone });
          if (!dup) {
            existingPool.push(guestObj);
          }
          parsedItems.push({ guest: guestObj, duplicate: dup });
        });

        setCsvPreview({
          fileName: file.name,
          items: parsedItems,
          uniqueCount: parsedItems.filter((p) => !p.duplicate).length,
          dupCount: parsedItems.filter((p) => p.duplicate).length,
        });
      } catch (err) {
        addToast('Failed to parse CSV', 'error', err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const confirmCsvMerge = () => {
    if (!csvPreview) return;
    const uniques = csvPreview.items.filter((i) => !i.duplicate).map((i) => i.guest);
    importGuestsBulk(uniques);
    setCsvPreview(null);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* JSON Backup & Restore */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="luxury-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-heading text-2xl font-medium text-[#23211E]">
                Full Suite Backup (JSON)
              </h3>
              <p className="text-xs text-[#6E685F] mt-1">
                Snapshot every guest, event, vendor, expense, task, template &amp; setting.
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-[#F7F1E3] text-[#A6823F] flex items-center justify-center shrink-0">
              <FileJson className="w-5 h-5" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <button
              onClick={handleExportJson}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#23211E] hover:bg-[#3A3530] text-white text-xs font-medium transition-colors"
            >
              <Download className="w-4 h-4 text-[#DFC896]" />
              Export Backup (JSON)
            </button>
            <button
              onClick={() => jsonInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#FAF8F5] hover:bg-[#F4F0E8] border border-[#E2DAD0] text-[#23211E] text-xs font-medium transition-colors"
            >
              <Upload className="w-4 h-4 text-[#C5A059]" />
              Restore Backup (JSON)
            </button>
            <input ref={jsonInputRef} type="file" accept=".json,application/json" onChange={handleSelectJsonFile} className="hidden" />
          </div>
        </div>

        {/* CSV Import */}
        <div className="luxury-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-heading text-2xl font-medium text-[#23211E]">
                Import Guests from CSV
              </h3>
              <p className="text-xs text-[#6E685F] mt-1">
                Previews every row and runs automatic phone/name duplicate detection before merging.
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-[#EBF0EC] text-[#44584C] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <button
              onClick={() => csvInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#4E6B5A] hover:bg-[#3F5949] text-white text-xs font-medium transition-colors"
            >
              <Upload className="w-4 h-4" />
              Import Guests CSV
            </button>
            <button
              onClick={downloadCsvTemplate}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#FAF8F5] hover:bg-[#F4F0E8] border border-[#E2DAD0] text-[#23211E] text-xs font-medium transition-colors"
            >
              <Download className="w-4 h-4 text-[#C5A059]" />
              Download CSV Template
            </button>
            <input ref={csvInputRef} type="file" accept=".csv,text/csv" onChange={handleSelectCsvFile} className="hidden" />
          </div>
        </div>
      </div>

      {/* Export CSV Sheets */}
      <div className="luxury-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <FileSpreadsheet className="w-5 h-5 text-[#C5A059]" />
          <div>
            <h3 className="font-heading text-2xl font-medium text-[#23211E]">
              Clean CSV Exports
            </h3>
            <p className="text-xs text-[#6E685F]">
              Export the Master Guest List or clean event-specific spreadsheets for vendors &amp; gate desks.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <button
            onClick={exportMasterCsv}
            className="flex flex-col items-start p-3.5 rounded-2xl bg-[#FAF8F5] hover:bg-[#F4F0E8] border border-[#EAE4DC] text-left transition-colors"
          >
            <span className="text-xs font-semibold text-[#23211E]">Master Guest List</span>
            <span className="text-[11px] text-[#8C857A] mt-0.5 tabular-nums">
              {state.guests.length} unique record(s)
            </span>
          </button>
          <button
            onClick={() => exportEventCsv('mehendi')}
            className="flex flex-col items-start p-3.5 rounded-2xl bg-[#F6ECEC]/70 hover:bg-[#F0E1E1] border border-[#E8D0D0] text-left transition-colors"
          >
            <span className="text-xs font-semibold text-[#8C5050]">Mehendi Night CSV</span>
            <span className="text-[11px] text-[#9A6868] mt-0.5 tabular-nums">
              {metrics.eventStats.mehendi.invitedPax} expected pax
            </span>
          </button>
          <button
            onClick={() => exportEventCsv('nikkah')}
            className="flex flex-col items-start p-3.5 rounded-2xl bg-[#EBF0EC]/70 hover:bg-[#DFE8E1] border border-[#CDDCD2] text-left transition-colors"
          >
            <span className="text-xs font-semibold text-[#44584C]">Nikkah CSV</span>
            <span className="text-[11px] text-[#5C7365] mt-0.5 tabular-nums">
              {metrics.eventStats.nikkah.invitedPax} expected pax
            </span>
          </button>
          <button
            onClick={() => exportEventCsv('reception')}
            className="flex flex-col items-start p-3.5 rounded-2xl bg-[#F7F1E3]/70 hover:bg-[#EFE5CE] border border-[#E5D5B2] text-left transition-colors"
          >
            <span className="text-xs font-semibold text-[#8C6C30]">Reception CSV</span>
            <span className="text-[11px] text-[#9B7E45] mt-0.5 tabular-nums">
              {metrics.eventStats.reception.invitedPax} expected pax
            </span>
          </button>
          <button
            onClick={exportCateringCsv}
            className="flex flex-col items-start p-3.5 rounded-2xl bg-[#FAF8F5] hover:bg-[#F4F0E8] border border-[#EAE4DC] text-left transition-colors"
          >
            <span className="text-xs font-semibold text-[#23211E]">Catering Estimator</span>
            <span className="text-[11px] text-[#8C857A] mt-0.5">Plates, buffers &amp; costs</span>
          </button>
        </div>
      </div>

      {/* Wedding Profile Settings */}
      <form onSubmit={handleSaveProfile} className="luxury-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE2] pb-3.5">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-[#C5A059]" />
            <div>
              <h3 className="font-heading text-2xl font-medium text-[#23211E]">Suite Preferences</h3>
              <p className="text-xs text-[#6E685F]">Personalize names, currency, and WhatsApp host greeting.</p>
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#23211E] hover:bg-[#3A3530] text-white text-xs font-medium"
          >
            <Save className="w-3.5 h-3.5 text-[#DFC896]" />
            Save Settings
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">Couple Names</label>
            <input
              type="text"
              value={profileDraft.coupleNames}
              onChange={(e) => setProfileDraft((p) => ({ ...p, coupleNames: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">Wedding City</label>
            <input
              type="text"
              value={profileDraft.city}
              onChange={(e) => setProfileDraft((p) => ({ ...p, city: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">Currency</label>
            <select
              value={profileDraft.currency}
              onChange={(e) => setProfileDraft((p) => ({ ...p, currency: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">Total Budget Target</label>
            <input
              type="number"
              min={0}
              value={profileDraft.totalBudget}
              onChange={(e) => setProfileDraft((p) => ({ ...p, totalBudget: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm tabular-nums focus:outline-none focus:border-[#C5A059]"
            />
          </div>
        </div>
      </form>

      {/* Sample Data Management */}
      <div className="luxury-card rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[#E8D5D2]">
        <div>
          <h3 className="font-heading text-xl font-medium text-[#23211E]">Sample Data &amp; Fresh Start</h3>
          <p className="text-xs text-[#6E685F] mt-1">
            Clear the pre-loaded sample data to start entering your own real guest list, or restore the demo anytime.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => setResetConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F4F0E8] border border-[#E2DAD0] text-xs font-medium text-[#23211E]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#C5A059]" />
            Load Sample Data
          </button>
          <button
            onClick={() => setClearConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#9F5252] hover:bg-[#884444] text-white text-xs font-medium"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Sample Data
          </button>
        </div>
      </div>

      {/* Restore JSON Confirmation Preview */}
      <Modal
        open={Boolean(restoreCandidate)}
        onClose={() => setRestoreCandidate(null)}
        title="Confirm Backup Restore"
        subtitle={restoreCandidate ? `File: ${restoreCandidate.fileName}` : ''}
        maxWidth="max-w-md"
        footer={
          <>
            <button onClick={() => setRestoreCandidate(null)} className="px-4 py-2 rounded-xl text-sm text-[#6E685F] hover:bg-[#F4F0E8]">Cancel</button>
            <button
              onClick={() => {
                if (restoreCandidate) restoreFullBackup(restoreCandidate.state);
                setRestoreCandidate(null);
              }}
              className="px-5 py-2 rounded-xl bg-[#23211E] text-white text-sm font-medium"
            >
              Restore &amp; Replace
            </button>
          </>
        }
      >
        {restoreCandidate && (
          <div className="space-y-3 text-sm text-[#4F4A43]">
            <p className="text-xs leading-relaxed">
              This will replace your current local data with the contents of this backup:
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-white border border-[#EAE4DC] p-3">
                <span className="text-[#8C857A]">Guests</span>
                <p className="font-semibold text-[#23211E] text-lg tabular-nums">{restoreCandidate.state.guests.length}</p>
              </div>
              <div className="rounded-xl bg-white border border-[#EAE4DC] p-3">
                <span className="text-[#8C857A]">Vendors</span>
                <p className="font-semibold text-[#23211E] text-lg tabular-nums">{restoreCandidate.state.vendors.length}</p>
              </div>
              <div className="rounded-xl bg-white border border-[#EAE4DC] p-3">
                <span className="text-[#8C857A]">Expenses</span>
                <p className="font-semibold text-[#23211E] text-lg tabular-nums">{restoreCandidate.state.expenses.length}</p>
              </div>
              <div className="rounded-xl bg-white border border-[#EAE4DC] p-3">
                <span className="text-[#8C857A]">Checklist</span>
                <p className="font-semibold text-[#23211E] text-lg tabular-nums">{restoreCandidate.state.checklist.length}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* CSV Import Duplicate-Check Preview Modal */}
      <Modal
        open={Boolean(csvPreview)}
        onClose={() => setCsvPreview(null)}
        title="CSV Import Preview & Duplicate Check"
        subtitle={csvPreview ? `${csvPreview.fileName} — ${csvPreview.uniqueCount} ready to merge, ${csvPreview.dupCount} duplicate(s) skipped` : ''}
        maxWidth="max-w-2xl"
        footer={
          <>
            <button onClick={() => setCsvPreview(null)} className="px-4 py-2 rounded-xl text-sm text-[#6E685F] hover:bg-[#F4F0E8]">Cancel</button>
            <button
              disabled={!csvPreview || csvPreview.uniqueCount === 0}
              onClick={confirmCsvMerge}
              className={`px-5 py-2 rounded-xl text-sm font-medium ${
                csvPreview?.uniqueCount > 0 ? 'bg-[#4E6B5A] text-white' : 'bg-[#D5CEC4] text-[#7D756A] cursor-not-allowed'
              }`}
            >
              Merge {csvPreview?.uniqueCount || 0} Unique Guest(s)
            </button>
          </>
        }
      >
        {csvPreview && (
          <div className="space-y-3">
            {csvPreview.dupCount > 0 && (
              <div className="rounded-xl bg-[#FDF4F3] border border-[#E5C1BD] px-3.5 py-2.5 text-xs text-[#8C4646] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {csvPreview.dupCount} matching phone/name record(s) were automatically flagged and will be skipped.
              </div>
            )}
            <div className="max-h-72 overflow-y-auto divide-y divide-[#F0EBE3] rounded-2xl border border-[#EAE4DC] bg-white">
              {csvPreview.items.map((item, idx) => (
                <div key={idx} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-medium text-[#23211E] truncate">{item.guest.name}</p>
                    <p className="text-[#8C857A]">
                      {item.guest.type} • {item.guest.defaultCount} pax • {item.guest.side} • {item.guest.phone || 'No phone'}
                    </p>
                  </div>
                  {item.duplicate ? (
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#F6ECEC] text-[#965252] font-medium">
                      Duplicate ({item.duplicate.reasons.join(' & ')})
                    </span>
                  ) : (
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#EBF0EC] text-[#44584C] font-medium">
                      Ready
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={clearConfirmOpen}
        onClose={() => setClearConfirmOpen(false)}
        onConfirm={clearSampleData}
        title="Clear All Sample Data?"
        message="This will remove all guests, vendors, expenses, checklist tasks, and bridal prep items so you can start fresh. Your event dates and message templates are kept intact."
        confirmLabel="Clear Everything"
      />

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={loadSampleData}
        title="Restore Sample Data?"
        message="This replaces your current data with the pre-populated demo dataset (8 families/individuals, 3 vendors, checklist, budget & bridal prep items)."
        confirmLabel="Restore Demo"
        tone="primary"
      />
    </div>
  );
}
