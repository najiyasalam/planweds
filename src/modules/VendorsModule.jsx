import React, { useState, useMemo } from 'react';
import {
  Plus,
  Phone,
  MessageCircle,
  Edit3,
  Trash2,
  Briefcase,
  LayoutGrid,
  List,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { VENDOR_SERVICES } from '../types/schema';
import {
  buildWhatsAppUrl,
  formatCurrency,
  formatPhoneDisplay,
  normalizePhone,
} from '../utils/helpers';
import { PaymentBadge } from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';

const EMPTY_VENDOR = {
  name: '',
  service: 'Catering',
  contactName: '',
  phone: '',
  totalQuoted: '',
  advancePaid: '',
  eventScope: 'All 3 Events',
  notes: '',
};

function getVendorPaymentStatus(vendor) {
  const quoted = Number(vendor.totalQuoted) || 0;
  const paid = Number(vendor.advancePaid) || 0;
  if (quoted > 0 && paid >= quoted) return 'Paid';
  if (paid > 0) return 'Partial';
  return 'Unpaid';
}

export default function VendorsModule() {
  const { state, metrics, addVendor, updateVendor, deleteVendor } = useWedding();
  const [viewMode, setViewMode] = useState('cards'); // cards | table
  const [serviceFilter, setServiceFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_VENDOR);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const currency = state.profile.currency;

  const filteredVendors = useMemo(
    () =>
      state.vendors.filter(
        (v) => serviceFilter === 'all' || v.service === serviceFilter
      ),
    [state.vendors, serviceFilter]
  );

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_VENDOR);
    setModalOpen(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    setForm({
      name: v.name || '',
      service: v.service || 'Catering',
      contactName: v.contactName || '',
      phone: v.phone || '',
      totalQuoted: v.totalQuoted ?? '',
      advancePaid: v.advancePaid ?? '',
      eventScope: v.eventScope || 'All 3 Events',
      notes: v.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const payload = {
      ...form,
      name: form.name.trim(),
      phone: normalizePhone(form.phone),
      totalQuoted: Math.max(0, Number(form.totalQuoted) || 0),
      advancePaid: Math.max(0, Number(form.advancePaid) || 0),
    };
    if (editing) updateVendor(editing.id, payload);
    else addVendor(payload);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="luxury-card rounded-2xl p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#8C857A] font-semibold">
            Total Quoted
          </p>
          <p className="font-display text-3xl sm:text-4xl font-semibold text-[#23211E] tabular-nums mt-1 leading-none">
            {formatCurrency(metrics.totalVendorQuoted, currency)}
          </p>
          <p className="text-xs text-[#6E685F] mt-1">{state.vendors.length} booked vendor(s)</p>
        </div>
        <div className="luxury-card rounded-2xl p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#5C7365] font-semibold">
            Advance Paid
          </p>
          <p className="font-display text-3xl sm:text-4xl font-semibold text-[#44584C] tabular-nums mt-1 leading-none">
            {formatCurrency(metrics.totalVendorPaid, currency)}
          </p>
          <p className="text-xs text-[#6E685F] mt-1">Cleared retainers</p>
        </div>
        <div className="luxury-card rounded-2xl p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#965C5C] font-semibold">
            Balance Due
          </p>
          <p className="font-display text-3xl sm:text-4xl font-semibold text-[#965252] tabular-nums mt-1 leading-none">
            {formatCurrency(metrics.totalVendorBalance, currency)}
          </p>
          <p className="text-xs text-[#6E685F] mt-1">Auto-calculated remaining</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-white/80 border border-[#EAE4DC] text-xs font-medium text-[#23211E] focus:outline-none focus:border-[#C5A059]"
          >
            <option value="all">All Services</option>
            {VENDOR_SERVICES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <div className="inline-flex p-1 rounded-xl bg-white/80 border border-[#EAE4DC]">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg ${
                viewMode === 'cards' ? 'bg-[#23211E] text-white' : 'text-[#6E685F]'
              }`}
              title="Card view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg ${
                viewMode === 'table' ? 'bg-[#23211E] text-white' : 'text-[#6E685F]'
              }`}
              title="Table view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#23211E] hover:bg-[#3A3530] text-white text-xs sm:text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4 text-[#DFC896]" />
          Add Vendor
        </button>
      </div>

      {/* Content */}
      {filteredVendors.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No vendors added yet"
          description="Keep your caterer, photographer, decor team, makeup artist, and logistics partners organized."
          action={
            <button
              onClick={openAdd}
              className="px-4 py-2 rounded-xl bg-[#23211E] text-white text-xs font-medium"
            >
              Add First Vendor
            </button>
          }
        />
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredVendors.map((v) => {
            const balance = Math.max(0, (Number(v.totalQuoted) || 0) - (Number(v.advancePaid) || 0));
            const status = getVendorPaymentStatus(v);
            const digits = normalizePhone(v.phone);
            const waUrl = digits
              ? buildWhatsAppUrl(
                  digits,
                  `Assalamu Alaikum ${v.contactName || v.name}, reaching out regarding the wedding of ${state.profile.coupleNames} (Jan 23–24, 2027).`
                )
              : '';

            return (
              <div key={v.id} className="luxury-card luxury-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F7F1E3] text-[#8C6C30] text-[11px] font-semibold">
                      {v.service}
                    </span>
                    <PaymentBadge status={status} />
                  </div>
                  <h3 className="font-heading text-xl font-medium text-[#23211E] mt-2.5 leading-snug">
                    {v.name}
                  </h3>
                  <p className="text-xs text-[#6E685F] mt-0.5">
                    {v.contactName ? `${v.contactName} • ` : ''}
                    {v.eventScope}
                  </p>
                  {v.notes && (
                    <p className="text-xs text-[#8C857A] mt-2.5 leading-relaxed line-clamp-2">
                      {v.notes}
                    </p>
                  )}

                  <div className="grid grid-cols-3 gap-2 mt-4">
                    <div className="rounded-xl bg-[#FAF8F5] border border-[#EFEAE2] p-2.5">
                      <p className="text-[10px] text-[#8C857A]">Quoted</p>
                      <p className="text-xs font-semibold text-[#23211E] tabular-nums mt-0.5">
                        {formatCurrency(v.totalQuoted, currency)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#EBF0EC]/60 border border-[#D4E0D8] p-2.5">
                      <p className="text-[10px] text-[#5C7365]">Advance</p>
                      <p className="text-xs font-semibold text-[#44584C] tabular-nums mt-0.5">
                        {formatCurrency(v.advancePaid, currency)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F6ECEC]/60 border border-[#E5C9C9] p-2.5">
                      <p className="text-[10px] text-[#965C5C]">Balance</p>
                      <p className="text-xs font-semibold text-[#965252] tabular-nums mt-0.5">
                        {formatCurrency(balance, currency)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#EFEAE2]">
                  <div className="flex items-center gap-1.5">
                    {digits && (
                      <>
                        <a
                          href={`tel:+${digits}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F4F0E8] border border-[#EAE4DC] text-xs font-medium text-[#23211E]"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#C5A059]" /> Call
                        </a>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EBF0EC] hover:bg-[#DDE6DF] text-xs font-medium text-[#44584C]"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                        </a>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(v)}
                      className="p-1.5 rounded-lg text-[#6E685F] hover:text-[#23211E] hover:bg-[#F4F0E8]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(v)}
                      className="p-1.5 rounded-lg text-[#9A9389] hover:text-[#9F5252] hover:bg-[#F6ECEC]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="luxury-card rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE4DC] bg-[#FAF8F5]/80 text-[11px] uppercase tracking-[0.12em] text-[#8C857A]">
                  <th className="py-3.5 pl-5 pr-3 font-semibold">Vendor</th>
                  <th className="py-3.5 px-3 font-semibold">Service</th>
                  <th className="py-3.5 px-3 font-semibold">Phone</th>
                  <th className="py-3.5 px-3 font-semibold text-right">Quoted</th>
                  <th className="py-3.5 px-3 font-semibold text-right">Advance</th>
                  <th className="py-3.5 px-3 font-semibold text-right">Balance Due</th>
                  <th className="py-3.5 px-3 font-semibold">Status</th>
                  <th className="py-3.5 pl-3 pr-5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EBE3] text-sm">
                {filteredVendors.map((v) => {
                  const balance = Math.max(0, (Number(v.totalQuoted) || 0) - (Number(v.advancePaid) || 0));
                  return (
                    <tr key={v.id} className="hover:bg-[#FAF8F5]/75">
                      <td className="py-3.5 pl-5 pr-3">
                        <p className="font-medium text-[#23211E]">{v.name}</p>
                        <p className="text-[11px] text-[#8C857A]">{v.contactName || v.eventScope}</p>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#6E685F]">{v.service}</td>
                      <td className="py-3.5 px-3 text-xs text-[#6E685F] tabular-nums">{formatPhoneDisplay(v.phone)}</td>
                      <td className="py-3.5 px-3 text-right tabular-nums">{formatCurrency(v.totalQuoted, currency)}</td>
                      <td className="py-3.5 px-3 text-right text-[#44584C] tabular-nums">{formatCurrency(v.advancePaid, currency)}</td>
                      <td className="py-3.5 px-3 text-right text-[#965252] font-medium tabular-nums">{formatCurrency(balance, currency)}</td>
                      <td className="py-3.5 px-3"><PaymentBadge status={getVendorPaymentStatus(v)} /></td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <button onClick={() => openEdit(v)} className="p-1.5 rounded-lg hover:bg-[#F4F0E8] text-[#6E685F]"><Edit3 className="w-4 h-4" /></button>
                        <button onClick={() => setDeleteTarget(v)} className="p-1.5 rounded-lg hover:bg-[#F6ECEC] text-[#9A9389] hover:text-[#9F5252]"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Vendor Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Vendor' : 'Add New Vendor'}
        maxWidth="max-w-lg"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm text-[#6E685F] hover:bg-[#F4F0E8]">Cancel</button>
            <button type="submit" form="vendor-form" className="px-5 py-2 rounded-xl bg-[#23211E] text-white text-sm font-medium">Save Vendor</button>
          </>
        }
      >
        <form id="vendor-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Vendor Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Atelier Marigold Decor"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Service</label>
              <select
                value={form.service}
                onChange={(e) => setForm((p) => ({ ...p, service: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              >
                {VENDOR_SERVICES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Event Scope</label>
              <input
                type="text"
                value={form.eventScope}
                onChange={(e) => setForm((p) => ({ ...p, eventScope: e.target.value }))}
                placeholder="All 3 Events"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Contact Person</label>
              <input
                type="text"
                value={form.contactName}
                onChange={(e) => setForm((p) => ({ ...p, contactName: e.target.value }))}
                placeholder="Primary contact"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Phone / WhatsApp</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="919849055101"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Total Quoted ({currency})</label>
              <input
                type="number"
                min={0}
                value={form.totalQuoted}
                onChange={(e) => setForm((p) => ({ ...p, totalQuoted: e.target.value }))}
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Advance Paid ({currency})</label>
              <input
                type="number"
                min={0}
                value={form.advancePaid}
                onChange={(e) => setForm((p) => ({ ...p, advancePaid: e.target.value }))}
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>
          <div className="rounded-xl bg-[#FAF8F5] border border-[#EAE4DC] px-3.5 py-2.5 flex items-center justify-between text-xs">
            <span className="text-[#6E685F]">Auto-calculated Balance Due</span>
            <span className="font-semibold text-[#965252] tabular-nums">
              {formatCurrency(Math.max(0, (Number(form.totalQuoted) || 0) - (Number(form.advancePaid) || 0)), currency)}
            </span>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">Contract / Deliverable Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Included deliverables, deadlines, tasting dates..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059] resize-none"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteVendor(deleteTarget.id)}
        title="Remove Vendor"
        message={deleteTarget ? `Delete "${deleteTarget.name}" from your vendor directory?` : ''}
        confirmLabel="Remove Vendor"
      />
    </div>
  );
}
