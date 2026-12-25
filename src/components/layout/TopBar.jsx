import React from 'react';
import { UserPlus, Calendar } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';
import { getCountdownParts } from '../../utils/helpers';

const PAGE_TITLES = {
  dashboard: { title: 'Wedding Suite Overview', subtitle: 'Your calm, single-source-of-truth command center' },
  guests: { title: 'Master Guest List', subtitle: 'One record per family or individual — zero duplication across events' },
  invitations: { title: 'Invitation Tracker', subtitle: 'Delivery status and dynamic WhatsApp invites tailored to each guest' },
  events: { title: 'Event Management', subtitle: 'Schedules, venues, dress codes, and guest rosters for all three functions' },
  catering: { title: 'Catering & Plate Estimator', subtitle: 'Live headcount calculations with buffer sliders and plate costing' },
  budget: { title: 'Budget & Expenses', subtitle: 'Track target budget, allocations, payments, and remaining balance' },
  vendors: { title: 'Vendor Directory', subtitle: 'Quotes, advances paid, balances due, and instant contact links' },
  checklist: { title: 'Wedding Checklist', subtitle: 'Categorized tasks, owners, priorities, and milestone tracking' },
  shopping: { title: 'Shopping & Bridal Prep', subtitle: 'Outfits, jewelry, appointments, trials, and event-specific looks' },
  reports: { title: 'Reports & Analytics', subtitle: 'Interactive breakdowns and A4 print-friendly wedding summary' },
  backup: { title: 'Data, Export & Backup', subtitle: 'JSON backups, event-specific CSV exports, duplicate-safe imports & settings' },
};

export default function TopBar({ onQuickAddGuest }) {
  const { activeTab, state } = useWedding();
  const meta = PAGE_TITLES[activeTab] || PAGE_TITLES.dashboard;
  const cd = getCountdownParts(state.events.mehendi.targetIso);

  return (
    <header className="no-print sticky top-0 z-20 bg-[#FAF8F5]/85 backdrop-blur-xl border-b border-[#EAE4DC]/80 px-4 sm:px-6 lg:px-8 py-4">
      <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 lg:hidden mb-0.5">
            <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#A6823F] font-semibold">
              {state.profile.coupleNames} • Jan 23–24, 2027
            </span>
          </div>
          <h1 className="font-heading text-xl sm:text-2xl font-medium text-[#23211E] tracking-tight truncate">
            {meta.title}
          </h1>
          <p className="hidden sm:block text-xs text-[#6E685F] mt-0.5 truncate">{meta.subtitle}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/80 border border-[#EAE4DC] text-xs text-[#6E685F]">
            <Calendar className="w-3.5 h-3.5 text-[#C5A059]" />
            <span className="tabular-nums font-medium text-[#23211E]">
              {cd.isPast ? 'Celebration Days' : `${cd.days} days to Mehendi`}
            </span>
          </div>
          <button
            onClick={onQuickAddGuest}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-[#23211E] hover:bg-[#3A3530] text-white text-xs sm:text-sm font-medium transition-all shadow-sm hover:shadow active:scale-[0.98]"
          >
            <UserPlus className="w-4 h-4 text-[#DFC896]" />
            <span className="hidden sm:inline">Add Guest</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>
    </header>
  );
}
