import React, { useState, useMemo } from 'react';
import { Plus, Edit3, Trash2, Wallet, Check } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { EXPENSE_CATEGORIES } from '../types/schema';
import { formatCurrency, formatDateShort } from '../utils/helpers';
import { PaymentBadge } from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';

const EMPTY_EXPENSE = {
  item: '',
  category: 'Venue',
  event: 'All Events',
  estimatedCost: '',
  actualCost: '',
  paidStatus: 'Pending',
  paymentDate: '',
  notes: '',
};

export default function BudgetModule() {
  const {
    state,
    metrics,
    updateProfile,
    addExpense,
    updateExpense,
    deleteExpense,
  } = useWedding();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_EXPENSE);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(state.profile.totalBudget || 0));

  const currency = state.profile.currency;

  const filteredExpenses = useMemo(
    () =>
      state.expenses.filter(
        (e) => categoryFilter === 'all' || e.category === categoryFilter
      ),
    [state.expenses, categoryFilter]
  );

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_EXPENSE);
    setModalOpen(true);
  };

  const openEdit = (exp) => {
    setEditing(exp);
    setForm({
      item: exp.item || '',
      category: exp.category || 'Venue',
      event: exp.event || 'All Events',
      estimatedCost: exp.estimatedCost ?? '',
      actualCost: exp.actualCost ?? '',
      paidStatus: exp.paidStatus || 'Pending',
      paymentDate: exp.paymentDate || '',
      notes: exp.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.item.trim()) return;
    const payload = {
      ...form,
      item: form.item.trim(),
      estimatedCost: Math.max(0, Number(form.estimatedCost) || 0),
      actualCost: Math.max(0, Number(form.actualCost) || 0),
    };
    if (editing) updateExpense(editing.id, payload);
    else addExpense(payload);
    setModalOpen(false);
  };

  const saveBudgetTarget = () => {
    updateProfile({ totalBudget: Math.max(0, Number(budgetDraft) || 0) });
    setEditingBudget(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Budget Hero Progress */}
      <div className="luxury-card rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#A6823F] font-semibold">
              Overall Wedding Budget
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              {editingBudget ? (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={budgetDraft}
                    onChange={(e) => setBudgetDraft(e.target.value)}
                    className="w-44 px-3 py-1.5 rounded-xl bg-white border border-[#C5A059] text-lg font-semibold tabular-nums focus:outline-none"
                    autoFocus
                  />
                  <button
                    onClick={saveBudgetTarget}
                    className="p-2 rounded-xl bg-[#23211E] text-white"
                    aria-label="Save budget target"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#23211E] tabular-nums leading-none">
                    {formatCurrency(metrics.totalBudget, currency)}
                  </h2>
                  <button
                    onClick={() => {
                      setBudgetDraft(String(metrics.totalBudget));
                      setEditingBudget(true);
                    }}
                    className="p-1.5 rounded-lg text-[#8C857A] hover:text-[#23211E] hover:bg-[#F4F0E8]"
                    title="Edit target budget"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#23211E] hover:bg-[#3A3530] text-white text-xs sm:text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4 text-[#DFC896]" />
            Add Expense
          </button>
        </div>

        {/* Visual Progress Bar */}
        <div>
          <div className="h-3.5 rounded-full bg-[#F4F0E8] overflow-hidden relative">
            <div
              className="absolute inset-y-0 left-0 bg-[#DFC896]/70 rounded-full transition-all duration-500"
              style={{ width: `${metrics.budgetAllocatedPercent}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 bg-[#6B7F73] rounded-full transition-all duration-500"
              style={{ width: `${metrics.budgetUsedPercent}%` }}
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            <div className="rounded-2xl bg-[#FAF8F5] border border-[#EFEAE2] p-3.5">
              <p className="text-[11px] text-[#8C857A]">Total Target</p>
              <p className="font-display text-2xl font-semibold text-[#23211E] tabular-nums mt-0.5">
                {formatCurrency(metrics.totalBudget, currency)}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F7F1E3]/70 border border-[#EAE0C8] p-3.5">
              <p className="text-[11px] text-[#9B7E45]">Allocated (Est.)</p>
              <p className="font-display text-2xl font-semibold text-[#8C6C30] tabular-nums mt-0.5">
                {formatCurrency(metrics.totalEstimatedExpenses, currency)}
              </p>
            </div>
            <div className="rounded-2xl bg-[#EBF0EC]/70 border border-[#D4E0D8] p-3.5">
              <p className="text-[11px] text-[#5C7365]">Paid to Date</p>
              <p className="font-display text-2xl font-semibold text-[#44584C] tabular-nums mt-0.5">
                {formatCurrency(metrics.totalPaidExpenses, currency)}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF8F5] border border-[#EFEAE2] p-3.5">
              <p className="text-[11px] text-[#8C857A]">Remaining</p>
              <p
                className={`font-display text-2xl font-semibold tabular-nums mt-0.5 ${
                  metrics.budgetRemaining < 0 ? 'text-[#9F5252]' : 'text-[#23211E]'
                }`}
              >
                {formatCurrency(metrics.budgetRemaining, currency)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setCategoryFilter('all')}
          className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
            categoryFilter === 'all'
              ? 'bg-[#23211E] border-[#23211E] text-white'
              : 'bg-white/80 border-[#EAE4DC] text-[#6E685F] hover:text-[#23211E]'
          }`}
        >
          All Categories ({state.expenses.length})
        </button>
        {EXPENSE_CATEGORIES.filter((cat) =>
          state.expenses.some((e) => e.category === cat)
        ).map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              categoryFilter === cat
                ? 'bg-[#F7F1E3] border-[#C5A059] text-[#8C6C30]'
                : 'bg-white/80 border-[#EAE4DC] text-[#6E685F] hover:text-[#23211E]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Expense Ledger */}
      {filteredExpenses.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No expense entries yet"
          description="Track deposits, venues, catering, attire, and miscellaneous costs cleanly in one ledger."
          action={
            <button
              onClick={openAdd}
              className="px-4 py-2 rounded-xl bg-[#23211E] text-white text-xs font-medium"
            >
              Add First Expense
            </button>
          }
        />
      ) : (
        <div className="luxury-card rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE4DC] bg-[#FAF8F5]/80 text-[11px] uppercase tracking-[0.12em] text-[#8C857A]">
                  <th className="py-3.5 pl-5 pr-3 font-semibold">Item</th>
                  <th className="py-3.5 px-3 font-semibold">Category</th>
                  <th className="py-3.5 px-3 font-semibold">Event</th>
                  <th className="py-3.5 px-3 font-semibold text-right">Estimated</th>
                  <th className="py-3.5 px-3 font-semibold text-right">Paid / Actual</th>
                  <th className="py-3.5 px-3 font-semibold">Status</th>
                  <th className="py-3.5 px-3 font-semibold">Payment Date</th>
                  <th className="py-3.5 pl-3 pr-5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EBE3] text-sm">
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-[#FAF8F5]/75 transition-colors">
                    <td className="py-3.5 pl-5 pr-3">
                      <p className="font-medium text-[#23211E]">{exp.item}</p>
                      {exp.notes && (
                        <p className="text-[11px] text-[#8C857A] mt-0.5 line-clamp-1">{exp.notes}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#6E685F]">{exp.category}</td>
                    <td className="py-3.5 px-3 text-xs text-[#6E685F]">{exp.event}</td>
                    <td className="py-3.5 px-3 text-right font-medium text-[#23211E] tabular-nums">
                      {formatCurrency(exp.estimatedCost, currency)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-medium text-[#44584C] tabular-nums">
                      {formatCurrency(exp.actualCost, currency)}
                    </td>
                    <td className="py-3.5 px-3">
                      <PaymentBadge status={exp.paidStatus} />
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#6E685F] whitespace-nowrap">
                      {formatDateShort(exp.paymentDate)}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <button
                        onClick={() => openEdit(exp)}
                        className="p-2 rounded-xl text-[#6E685F] hover:text-[#23211E] hover:bg-[#F4F0E8]"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(exp)}
                        className="p-2 rounded-xl text-[#9A9389] hover:text-[#9F5252] hover:bg-[#F6ECEC]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Expense Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Expense Entry' : 'Add Expense Entry'}
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-[#6E685F] hover:bg-[#F4F0E8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="expense-form"
              className="px-5 py-2 rounded-xl bg-[#23211E] hover:bg-[#3A3530] text-white text-sm font-medium"
            >
              Save Expense
            </button>
          </>
        }
      >
        <form id="expense-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">Item / Description *</label>
            <input
              required
              type="text"
              value={form.item}
              onChange={(e) => setForm((p) => ({ ...p, item: e.target.value }))}
              placeholder="e.g., Ballroom Lighting & Floral Arch"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Event</label>
              <select
                value={form.event}
                onChange={(e) => setForm((p) => ({ ...p, event: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              >
                <option value="All Events">All Events</option>
                <option value="Mehendi">Mehendi Night</option>
                <option value="Nikkah">Nikkah</option>
                <option value="Reception">Reception</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Estimated Cost ({currency})</label>
              <input
                type="number"
                min={0}
                value={form.estimatedCost}
                onChange={(e) => setForm((p) => ({ ...p, estimatedCost: e.target.value }))}
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Actual / Paid ({currency})</label>
              <input
                type="number"
                min={0}
                value={form.actualCost}
                onChange={(e) => setForm((p) => ({ ...p, actualCost: e.target.value }))}
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Payment Status</label>
              <select
                value={form.paidStatus}
                onChange={(e) => setForm((p) => ({ ...p, paidStatus: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              >
                <option value="Pending">Pending</option>
                <option value="Partial">Partial</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Payment Date</label>
              <input
                type="date"
                value={form.paymentDate}
                onChange={(e) => setForm((p) => ({ ...p, paymentDate: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Receipt ref, payment terms, notes..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059] resize-none"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteExpense(deleteTarget.id)}
        title="Delete Expense"
        message={deleteTarget ? `Remove "${deleteTarget.item}" from the budget ledger?` : ''}
        confirmLabel="Delete Expense"
      />
    </div>
  );
}
