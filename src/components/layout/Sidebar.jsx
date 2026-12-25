import React from 'react';
import {
  LayoutDashboard,
  Users,
  Send,
  CalendarHeart,
  UtensilsCrossed,
  Wallet,
  Briefcase,
  CheckSquare,
  Sparkles,
  BarChart3,
  Database,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { NAV_ITEMS } from '../../types/schema';
import { useWedding } from '../../context/WeddingContext';

const ICONS = {
  LayoutDashboard,
  Users,
  Send,
  CalendarHeart,
  UtensilsCrossed,
  Wallet,
  Briefcase,
  CheckSquare,
  Sparkles,
  BarChart3,
  Database,
};

export default function Sidebar() {
  const {
    state,
    metrics,
    activeTab,
    setActiveTab,
    sidebarCollapsed,
    setSidebarCollapsed,
  } = useWedding();

  const groups = ['Core', 'Planning', 'Finance', 'Prep', 'Insights'];

  return (
    <aside
      className={`no-print hidden lg:flex flex-col shrink-0 sticky top-0 h-screen bg-white/75 backdrop-blur-xl border-r border-[#EAE4DC] transition-all duration-300 ease-out z-30 ${
        sidebarCollapsed ? 'w-[78px]' : 'w-[258px]'
      }`}
    >
      {/* Brand header */}
      <div className={`px-4 pt-6 pb-5 border-b border-[#EFEAE2] flex items-center ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
        {!sidebarCollapsed ? (
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#C5A059] to-[#A6823F] text-white flex items-center justify-center font-display text-lg font-semibold tracking-wider shadow-sm shrink-0">
                {(state.profile.coupleNames || 'M & N')
                  .split('&')
                  .map((s) => s.trim()[0])
                  .filter(Boolean)
                  .slice(0, 2)
                  .join('')}
              </div>
              <div className="min-w-0">
                <p className="font-heading text-[17px] font-medium text-[#23211E] truncate leading-tight">
                  {state.profile.coupleNames}
                </p>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#A6823F] font-medium mt-0.5">
                  Jan 23–24, 2027
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div
            title={`${state.profile.coupleNames} • Jan 23–24, 2027`}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#C5A059] to-[#A6823F] text-white flex items-center justify-center font-display text-lg font-semibold tracking-wider shadow-sm"
          >
            {(state.profile.coupleNames || 'M & N')
              .split('&')
              .map((s) => s.trim()[0])
              .filter(Boolean)
              .slice(0, 2)
              .join('')}
          </div>
        )}
        {!sidebarCollapsed && (
          <button
            onClick={() => setSidebarCollapsed(true)}
            className="p-1.5 rounded-lg text-[#9A9389] hover:text-[#23211E] hover:bg-[#F4F0E8] transition-colors"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {sidebarCollapsed && (
        <div className="px-3 pt-3 flex justify-center">
          <button
            onClick={() => setSidebarCollapsed(false)}
            className="p-2 rounded-xl text-[#9A9389] hover:text-[#23211E] hover:bg-[#F4F0E8] transition-colors"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groups.map((group) => {
          const items = NAV_ITEMS.filter((i) => i.group === group);
          return (
            <div key={group}>
              {!sidebarCollapsed && (
                <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A9389]">
                  {group}
                </p>
              )}
              <div className="space-y-0.5">
                {items.map((item) => {
                  const Icon = ICONS[item.icon];
                  const active = activeTab === item.id;
                  const badge =
                    item.id === 'invitations' && metrics.pendingInvitesToSend > 0
                      ? metrics.pendingInvitesToSend
                      : item.id === 'checklist' && metrics.totalTasks - metrics.completedTasks > 0
                      ? metrics.totalTasks - metrics.completedTasks
                      : null;

                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={`group relative w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all duration-150 ${
                        sidebarCollapsed ? 'justify-center px-0' : ''
                      } ${
                        active
                          ? 'bg-[#F4F0E8] text-[#23211E] shadow-[inset_0_0_0_1px_#E5DAC7]'
                          : 'text-[#6E685F] hover:text-[#23211E] hover:bg-[#FAF8F5]'
                      }`}
                    >
                      {active && (
                        <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#C5A059]" />
                      )}
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                          active ? 'text-[#A6823F]' : 'text-[#8C857A] group-hover:text-[#23211E]'
                        }`}
                      />
                      {!sidebarCollapsed && (
                        <>
                          <span className="truncate flex-1 text-left">{item.label}</span>
                          {badge !== null && (
                            <span
                              className={`text-[10.5px] px-1.5 py-0.5 rounded-full tabular-nums font-semibold ${
                                active
                                  ? 'bg-[#C5A059]/20 text-[#8C6C30]'
                                  : 'bg-[#F4F0E8] text-[#8C857A]'
                              }`}
                            >
                              {badge}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer note */}
      {!sidebarCollapsed && (
        <div className="p-4 border-t border-[#EFEAE2]">
          <div className="rounded-2xl bg-[#FAF8F5] border border-[#EAE4DC] px-3.5 py-3">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#6E685F]">
              <span>Unique Guests</span>
              <span className="text-[#23211E] font-semibold tabular-nums">
                {metrics.totalUniqueHeadcount} pax
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#8C857A] mt-1">
              <span>Invitations</span>
              <span className="tabular-nums">{metrics.totalUniqueInvites} records</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
