import React, { useState, useMemo } from 'react';
import { Plus, Edit3, Trash2, Sparkles, Calendar, Store } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import {
  SHOPPING_EVENTS,
  SHOPPING_STATUSES,
  SHOPPING_CATEGORIES,
} from '../types/schema';
import { formatCurrency, formatDateShort } from '../utils/helpers';
import { ShoppingStatusBadge } from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';

const EMPTY_ITEM = {
  title: '',
  event: 'Nikkah',
  category: 'Outfit',
  store: '',
  price: '',
  trialDate: '',
  status: 'To Buy',
  notes: '',
};

const EVENT_ACCENT = {
  Mehendi: 'bg-[#F6ECEC] text-[#965C5C]',
  Nikkah: 'bg-[#EBF0EC] text-[#44584C]',
  Reception: 'bg-[#F7F1E3] text-[#8C6C30]',
  General: 'bg-[#F4F0E8] text-[#6E685F]',
};

export default function ShoppingModule() {
  const {
    state,
    metrics,
    addShoppingItem,
    updateShoppingItem,
    deleteShoppingItem,
  } = useWedding();

  const [eventFilter, setEventFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_ITEM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const currency = state.profile.currency;

  const filteredItems = useMemo(() => {
    return state.shopping.filter((item) => {
      if (eventFilter !== 'all' && item.event !== eventFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      return true;
    });
  }, [state.shopping, eventFilter, statusFilter]);

  const statusCounts = useMemo(() => {
    const map = { 'To Buy': 0, Ordered: 0, 'Trial Done': 0, Ready: 0 };
    state.shopping.forEach((i) => {
      map[i.status] = (map[i.status] || 0) + 1;
    });
    return map;
  }, [state.shopping]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_ITEM);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title || '',
      event: item.event || 'Nikkah',
      category: item.category || 'Outfit',
      store: item.store || '',
      price: item.price ?? '',
      trialDate: item.trialDate || '',
      status: item.status || 'To Buy',
      notes: item.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const payload = {
      ...form,
      title: form.title.trim(),
      price: Math.max(0, Number(form.price) || 0),
    };
    if (editing) updateShoppingItem(editing.id, payload);
    else addShoppingItem(payload);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Status & Total Spend Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="col-span-2 lg:col-span-1 luxury-card rounded-2xl p-4 bg-[#23211E] text-white" style={{ background: '#23211E', borderColor: '#23211E' }}>
          <p className="text-[10.5px] uppercase tracking-[0.14em] text-[#DFC896] font-semibold">
            Wardrobe &amp; Prep Total
          </p>
          <p className="font-display text-3xl font-semibold tabular-nums mt-1 leading-none">
            {formatCurrency(metrics.totalShoppingSpend, currency)}
          </p>
          <p className="text-[11px] text-white/65 mt-1">{state.shopping.length} curated item(s)</p>
        </div>

        {SHOPPING_STATUSES.map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              onClick={() => setStatusFilter(active ? 'all' : st)}
              className={`luxury-card luxury-card-hover rounded-2xl p-4 text-left ${
                active ? 'ring-2 ring-[#C5A059] border-[#C5A059]' : ''
              }`}
            >
              <p className="text-[11px] font-medium text-[#8C857A]">{st}</p>
              <p className="font-display text-3xl font-semibold text-[#23211E] tabular-nums mt-1 leading-none">
                {statusCounts[st] || 0}
              </p>
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setEventFilter('all')}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border ${
              eventFilter === 'all'
                ? 'bg-[#23211E] border-[#23211E] text-white'
                : 'bg-white/80 border-[#EAE4DC] text-[#6E685F]'
            }`}
          >
            All Looks
          </button>
          {SHOPPING_EVENTS.map((ev) => (
            <button
              key={ev}
              onClick={() => setEventFilter(ev)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border ${
                eventFilter === ev
                  ? 'bg-[#F7F1E3] border-[#C5A059] text-[#8C6C30]'
                  : 'bg-white/80 border-[#EAE4DC] text-[#6E685F]'
              }`}
            >
              {ev}
            </button>
          ))}
        </div>

        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#23211E] hover:bg-[#3A3530] text-white text-xs sm:text-sm font-medium"
        >
          <Plus className="w-4 h-4 text-[#DFC896]" />
          Add Look / Item
        </button>
      </div>

      {/* Item Cards */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No bridal prep items yet"
          description="Track outfits, jewelry, accessories, footwear, trials, and grooming appointments for each event."
          action={
            <button onClick={openAdd} className="px-4 py-2 rounded-xl bg-[#23211E] text-white text-xs font-medium">
              Add First Item
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <div key={item.id} className="luxury-card luxury-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${EVENT_ACCENT[item.event] || EVENT_ACCENT.General}`}>
                    {item.event}
                  </span>
                  <ShoppingStatusBadge status={item.status} />
                </div>

                <h3 className="font-heading text-xl font-medium text-[#23211E] mt-2.5 leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-[#8C857A] mt-0.5">{item.category}</p>

                <div className="mt-3 space-y-1.5 text-xs text-[#6E685F]">
                  {item.store && (
                    <p className="flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                      <span className="truncate">{item.store}</span>
                    </p>
                  )}
                  {item.trialDate && (
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                      Trial / Fitting: {formatDateShort(item.trialDate)}
                    </p>
                  )}
                </div>

                {item.notes && (
                  <p className="text-xs text-[#8C857A] mt-2.5 leading-relaxed line-clamp-2">
                    {item.notes}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#EFEAE2]">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#8C857A]">Price</p>
                  <p className="font-display text-2xl font-semibold text-[#23211E] tabular-nums leading-none">
                    {formatCurrency(item.price, currency)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <select
                    value={item.status}
                    onChange={(e) => updateShoppingItem(item.id, { status: e.target.value })}
                    className="px-2 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#E2DAD0] text-[11px] font-medium text-[#23211E]"
                  >
                    {SHOPPING_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => openEdit(item)}
                    className="p-1.5 rounded-lg text-[#6E685F] hover:text-[#23211E] hover:bg-[#F4F0E8]"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(item)}
                    className="p-1.5 rounded-lg text-[#9A9389] hover:text-[#9F5252] hover:bg-[#F6ECEC]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Prep Item' : 'Add Bridal Prep / Shopping Item'}
        maxWidth="max-w-lg"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm text-[#6E685F] hover:bg-[#F4F0E8]">Cancel</button>
            <button type="submit" form="shopping-form" className="px-5 py-2 rounded-xl bg-[#23211E] text-white text-sm font-medium">Save Item</button>
          </>
        }
      >
        <form id="shopping-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">Item Name *</label>
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Ivory Zardozi Nikkah Sharara"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Event</label>
              <select
                value={form.event}
                onChange={(e) => setForm((p) => ({ ...p, event: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              >
                {SHOPPING_EVENTS.map((ev) => (
                  <option key={ev} value={ev}>{ev}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              >
                {SHOPPING_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Store / Designer</label>
              <input
                type="text"
                value={form.store}
                onChange={(e) => setForm((p) => ({ ...p, store: e.target.value }))}
                placeholder="Boutique or designer"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Price ({currency})</label>
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Trial / Alteration Date</label>
              <input
                type="date"
                value={form.trialDate}
                onChange={(e) => setForm((p) => ({ ...p, trialDate: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              >
                {SHOPPING_STATUSES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Styling pairing notes, alterations, pickup reminders..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059] resize-none"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteShoppingItem(deleteTarget.id)}
        title="Remove Item"
        message={deleteTarget ? `Remove "${deleteTarget.title}" from Bridal Prep?` : ''}
        confirmLabel="Remove Item"
      />
    </div>
  );
}
