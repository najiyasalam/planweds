import React, { useState } from 'react';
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
  MoreHorizontal,
  X,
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

const PRIMARY_IDS = ['dashboard', 'guests', 'invitations', 'budget'];

export default function MobileNav() {
  const { activeTab, setActiveTab } = useWedding();
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryItems = PRIMARY_IDS.map((id) => NAV_ITEMS.find((n) => n.id === id)).filter(Boolean);
  const moreItems = NAV_ITEMS.filter((n) => !PRIMARY_IDS.includes(n.id));
  const isMoreActive = moreItems.some((m) => m.id === activeTab);

  return (
    <>
      {/* More sheet */}
      {moreOpen && (
        <div
          className="no-print lg:hidden fixed inset-0 z-50 bg-[#23211E]/35 backdrop-blur-[2px] flex items-end animate-fade-in"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full bg-[#FAF8F5] rounded-t-3xl border-t border-[#EAE4DC] p-5 pb-8 shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-heading text-lg font-medium text-[#23211E]">All Wedding Modules</p>
                <p className="text-xs text-[#6E685F]">January 23–24, 2027 Suite</p>
              </div>
              <button
                onClick={() => setMoreOpen(false)}
                className="p-2 rounded-full hover:bg-[#F4F0E8] text-[#6E685F]"
                aria-label="Close menu"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {moreItems.map((item) => {
                const Icon = ICONS[item.icon];
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMoreOpen(false);
                    }}
                    className={`flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl border transition-all ${
                      active
                        ? 'bg-[#F4F0E8] border-[#C5A059]/60 text-[#23211E]'
                        : 'bg-white/80 border-[#EAE4DC] text-[#6E685F]'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? 'text-[#A6823F]' : 'text-[#8C857A]'}`} />
                    <span className="text-[11.5px] font-medium text-center leading-tight">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Sleek bottom tab bar */}
      <nav
        className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-xl border-t border-[#EAE4DC] px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_-14px_rgba(35,33,30,0.12)]"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 h-16">
          {primaryItems.map((item) => {
            const Icon = ICONS[item.icon];
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="relative flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition-colors"
              >
                {active && (
                  <span className="absolute top-0 w-8 h-[2.5px] rounded-b-full bg-[#C5A059]" />
                )}
                <Icon
                  className={`w-[19px] h-[19px] ${
                    active ? 'text-[#A6823F]' : 'text-[#8C857A]'
                  }`}
                />
                <span className={active ? 'text-[#23211E]' : 'text-[#8C857A]'}>
                  {item.label === 'Guest List' ? 'Guests' : item.label}
                </span>
              </button>
            );
          })}
          <button
            onClick={() => setMoreOpen(true)}
            className="relative flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition-colors"
          >
            {isMoreActive && (
              <span className="absolute top-0 w-8 h-[2.5px] rounded-b-full bg-[#C5A059]" />
            )}
            <MoreHorizontal
              className={`w-[19px] h-[19px] ${isMoreActive ? 'text-[#A6823F]' : 'text-[#8C857A]'}`}
            />
            <span className={isMoreActive ? 'text-[#23211E]' : 'text-[#8C857A]'}>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
