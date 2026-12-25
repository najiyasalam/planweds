import React, { useState, useMemo } from 'react';
import {
  Plus,
  CheckCircle2,
  Circle,
  Edit3,
  Trash2,
  CheckSquare,
  Calendar,
  User,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { CHECKLIST_CATEGORIES, PRIORITY_LEVELS } from '../types/schema';
import { formatDateShort, isOverdue } from '../utils/helpers';
import { PriorityBadge } from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';

const EMPTY_TASK = {
  title: '',
  category: 'Invitations',
  priority: 'Medium',
  assignee: 'Najiya',
  dueDate: '',
  completed: false,
};

export default function ChecklistModule() {
  const { state, metrics, addTask, updateTask, toggleTask, deleteTask } = useWedding();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // all | open | done
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_TASK);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredTasks = useMemo(() => {
    return state.checklist
      .filter((t) => {
        if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
        if (statusFilter === 'open' && t.completed) return false;
        if (statusFilter === 'done' && !t.completed) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
      });
  }, [state.checklist, categoryFilter, statusFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_TASK);
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditing(task);
    setForm({
      title: task.title || '',
      category: task.category || 'Invitations',
      priority: task.priority || 'Medium',
      assignee: task.assignee || '',
      dueDate: task.dueDate || '',
      completed: Boolean(task.completed),
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editing) updateTask(editing.id, { ...form, title: form.title.trim() });
    else addTask({ ...form, title: form.title.trim() });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Progress Banner */}
      <div className="luxury-card rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex-1 space-y-2.5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#A6823F] font-semibold">
                Planning Progress
              </p>
              <h2 className="font-display text-4xl font-semibold text-[#23211E] tabular-nums leading-none mt-1">
                {metrics.checklistProgress}% Complete
              </h2>
            </div>
            <p className="text-xs text-[#6E685F] tabular-nums">
              <strong className="text-[#23211E]">{metrics.completedTasks}</strong> of {metrics.totalTasks} tasks done
            </p>
          </div>
          <div className="h-2.5 rounded-full bg-[#F4F0E8] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#6B7F73] transition-all duration-500"
              style={{ width: `${metrics.checklistProgress}%` }}
            />
          </div>
        </div>

        <button
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#23211E] hover:bg-[#3A3530] text-white text-xs sm:text-sm font-medium shrink-0"
        >
          <Plus className="w-4 h-4 text-[#DFC896]" />
          Add Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border ${
              categoryFilter === 'all'
                ? 'bg-[#23211E] border-[#23211E] text-white'
                : 'bg-white/80 border-[#EAE4DC] text-[#6E685F]'
            }`}
          >
            All
          </button>
          {CHECKLIST_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border ${
                categoryFilter === cat
                  ? 'bg-[#F7F1E3] border-[#C5A059] text-[#8C6C30]'
                  : 'bg-white/80 border-[#EAE4DC] text-[#6E685F]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white/80 border border-[#EAE4DC]">
          {[
            { id: 'all', label: 'All' },
            { id: 'open', label: 'Open' },
            { id: 'done', label: 'Completed' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setStatusFilter(opt.id)}
              className={`px-3 py-1 rounded-lg text-xs font-medium ${
                statusFilter === opt.id ? 'bg-[#23211E] text-white' : 'text-[#6E685F]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks list */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks in this view"
          description="Keep your countdown calm and organized with categorized milestones, owners, and due dates."
          action={
            <button onClick={openAdd} className="px-4 py-2 rounded-xl bg-[#23211E] text-white text-xs font-medium">
              Create First Task
            </button>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {filteredTasks.map((task) => {
            const overdue = isOverdue(task.dueDate, task.completed);
            return (
              <div
                key={task.id}
                className={`luxury-card rounded-2xl p-4 flex items-start sm:items-center gap-3.5 transition-all ${
                  task.completed ? 'opacity-65' : ''
                }`}
              >
                <button
                  onClick={() => toggleTask(task.id)}
                  className="mt-0.5 sm:mt-0 shrink-0 transition-transform active:scale-90"
                  aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#6B7F73]" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#C5A059] hover:text-[#A6823F]" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p
                      className={`text-sm font-medium ${
                        task.completed ? 'line-through text-[#8C857A]' : 'text-[#23211E]'
                      }`}
                    >
                      {task.title}
                    </p>
                    <PriorityBadge priority={task.priority} />
                    {overdue && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FDF0EE] text-[#9F5252] border border-[#EBC7C2]">
                        Overdue
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[#8C857A] mt-1">
                    <span className="font-medium text-[#6E685F]">{task.category}</span>
                    {task.assignee && (
                      <span className="inline-flex items-center gap-1">
                        <User className="w-3 h-3" /> {task.assignee}
                      </span>
                    )}
                    {task.dueDate && (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3 h-3" /> Due {formatDateShort(task.dueDate)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openEdit(task)}
                    className="p-2 rounded-xl text-[#6E685F] hover:text-[#23211E] hover:bg-[#F4F0E8]"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(task)}
                    className="p-2 rounded-xl text-[#9A9389] hover:text-[#9F5252] hover:bg-[#F6ECEC]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Task Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Checklist Task' : 'Add Checklist Task'}
        maxWidth="max-w-lg"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm text-[#6E685F] hover:bg-[#F4F0E8]">Cancel</button>
            <button type="submit" form="task-form" className="px-5 py-2 rounded-xl bg-[#23211E] text-white text-sm font-medium">Save Task</button>
          </>
        }
      >
        <form id="task-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#575148] mb-1.5">Task Title *</label>
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Confirm floral stage layout with Atelier Marigold"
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
                {CHECKLIST_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              >
                {PRIORITY_LEVELS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Assigned To</label>
              <input
                type="text"
                value={form.assignee}
                onChange={(e) => setForm((p) => ({ ...p, assignee: e.target.value }))}
                placeholder="e.g., Najiya / Mufas"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#575148] mb-1.5">Due Date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteTask(deleteTarget.id)}
        title="Delete Task"
        message={deleteTarget ? `Remove "${deleteTarget.title}" from the wedding checklist?` : ''}
        confirmLabel="Delete Task"
      />
    </div>
  );
}
