import React, { useEffect, useState } from 'react';
import {
  Users,
  UserCheck,
  Clock,
  Wallet,
  MailCheck,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Circle,
  Send,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { EVENT_KEYS, EVENT_META_SHORT } from '../types/schema';
import { formatCurrency, getCountdownParts, formatDateShort } from '../utils/helpers';

function CountdownBlock({ label, value }) {
  return (
    <div className="flex flex-col items-center min-w-[52px] sm:min-w-[62px] px-2 py-2 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
      <span className="font-display text-2xl sm:text-3xl font-semibold text-white tabular-nums leading-none">
        {String(value).padStart(2, '0')}
      </span>
      <span className="text-[9.5px] uppercase tracking-[0.16em] text-[#DFC896] mt-1 font-medium">
        {label}
      </span>
    </div>
  );
}

export default function DashboardModule({ onAddGuest }) {
  const {
    state,
    metrics,
    setActiveTab,
    navigateToGuestsWithFilter,
    toggleTask,
  } = useWedding();

  const [nowMs, setNowMs] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const mehendiCd = getCountdownParts(state.events.mehendi.targetIso, nowMs);
  const weddingCd = getCountdownParts(state.events.nikkah.targetIso, nowMs);

  const upcomingTasks = state.checklist
    .filter((t) => !t.completed)
    .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'))
    .slice(0, 4);

  const kpis = [
    {
      label: 'Unique Invitations',
      value: metrics.totalUniqueInvites,
      sub: 'Single master records',
      icon: MailCheck,
      accent: 'text-[#A6823F]',
      bg: 'bg-[#F7F1E3]',
      onClick: () => setActiveTab('guests'),
    },
    {
      label: 'Unique Headcount',
      value: metrics.totalUniqueHeadcount,
      sub: 'Zero double-counting',
      icon: Users,
      accent: 'text-[#23211E]',
      bg: 'bg-[#F4F0E8]',
      onClick: () => setActiveTab('guests'),
    },
    {
      label: 'Confirmed',
      value: metrics.confirmedInvites,
      sub: `${metrics.confirmedUniquePax} unique guests`,
      icon: UserCheck,
      accent: 'text-[#44584C]',
      bg: 'bg-[#EBF0EC]',
      onClick: () => navigateToGuestsWithFilter({ rsvp: 'Confirmed' }),
    },
    {
      label: 'Pending',
      value: metrics.pendingInvites,
      sub: `${metrics.pendingUniquePax} awaiting RSVP`,
      icon: Clock,
      accent: 'text-[#965C5C]',
      bg: 'bg-[#F6ECEC]',
      onClick: () => navigateToGuestsWithFilter({ rsvp: 'Pending' }),
    },
    {
      label: 'Budget Used',
      value: `${metrics.budgetUsedPercent}%`,
      sub: formatCurrency(metrics.totalPaidExpenses, state.profile.currency),
      icon: Wallet,
      accent: 'text-[#A6823F]',
      bg: 'bg-[#F7F1E3]',
      onClick: () => setActiveTab('budget'),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Luxury Editorial Hero Banner with Live Countdowns */}
      <section className="relative overflow-hidden rounded-[28px] bg-[#23211E] text-white p-6 sm:p-8 lg:p-10 shadow-[0_24px_60px_-24px_rgba(35,33,30,0.45)]">
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#C5A059]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-[#C28C8C]/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 border border-white/10 rounded-[28px]" />

        <div className="relative z-10 flex flex-col xl:flex-row xl:items-end justify-between gap-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] uppercase tracking-[0.18em] text-[#DFC896] font-medium mb-4">
              <Sparkles className="w-3 h-3" />
              January 23–24, 2027 • {state.profile.city}
            </div>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.04]">
              {state.profile.coupleNames}
            </h2>
            <p className="text-sm sm:text-[15px] text-white/75 mt-3 leading-relaxed max-w-md">
              Three timeless celebrations, one serene guest suite. Track invitations,
              RSVPs, hospitality, and budgets with effortless clarity.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 mt-6">
              <button
                onClick={onAddGuest}
                className="px-4 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#D2AE67] text-[#23211E] text-xs sm:text-sm font-semibold transition-all shadow-sm"
              >
                Add Master Guest
              </button>
              <button
                onClick={() => setActiveTab('invitations')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs sm:text-sm font-medium transition-all"
              >
                <Send className="w-3.5 h-3.5 text-[#DFC896]" />
                Send Invites ({metrics.pendingInvitesToSend})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 shrink-0">
            <div className="rounded-2xl bg-white/[0.06] border border-white/12 p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="text-xs font-medium text-[#E8C5C5] tracking-wide">
                  Mehendi Night
                </span>
                <span className="text-[11px] text-white/60">Jan 23, 2027</span>
              </div>
              {mehendiCd.isPast ? (
                <p className="font-display text-2xl text-[#DFC896]">Celebrating Today</p>
              ) : (
                <div className="flex items-center gap-2">
                  <CountdownBlock label="Days" value={mehendiCd.days} />
                  <CountdownBlock label="Hrs" value={mehendiCd.hours} />
                  <CountdownBlock label="Min" value={mehendiCd.minutes} />
                  <CountdownBlock label="Sec" value={mehendiCd.seconds} />
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white/[0.06] border border-white/12 p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="text-xs font-medium text-[#DFC896] tracking-wide">
                  Nikkah &amp; Reception
                </span>
                <span className="text-[11px] text-white/60">Jan 24, 2027</span>
              </div>
              {weddingCd.isPast ? (
                <p className="font-display text-2xl text-[#DFC896]">Celebrating Today</p>
              ) : (
                <div className="flex items-center gap-2">
                  <CountdownBlock label="Days" value={weddingCd.days} />
                  <CountdownBlock label="Hrs" value={weddingCd.hours} />
                  <CountdownBlock label="Min" value={weddingCd.minutes} />
                  <CountdownBlock label="Sec" value={weddingCd.seconds} />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Top 5 KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              onClick={kpi.onClick}
              className="luxury-card luxury-card-hover rounded-2xl p-4 sm:p-5 text-left flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11.5px] font-medium text-[#6E685F] leading-snug">
                  {kpi.label}
                </span>
                <div className={`w-8 h-8 rounded-xl ${kpi.bg} ${kpi.accent} flex items-center justify-center shrink-0`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <p className="font-display text-3xl sm:text-[34px] font-semibold text-[#23211E] leading-none tabular-nums">
                  {kpi.value}
                </p>
                <p className="text-[11px] text-[#8C857A] mt-1.5 truncate">{kpi.sub}</p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Quick Overlap Pills */}
      <section className="luxury-card rounded-2xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C857A]">
            Guest Overlap Summary
          </p>
          <p className="text-xs text-[#6E685F] mt-0.5">
            Unique invitations grouped by how many functions they attend
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => navigateToGuestsWithFilter({ overlap: '3' })}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F7F1E3] hover:bg-[#EFE5CE] border border-[#E5D5B2] text-xs font-medium text-[#7A5D28] transition-colors"
          >
            All 3 Events
            <span className="px-1.5 py-0.5 rounded-full bg-white/80 text-[11px] font-semibold tabular-nums">
              {metrics.overlap.all3}
            </span>
          </button>
          <button
            onClick={() => navigateToGuestsWithFilter({ overlap: '2' })}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#EBF0EC] hover:bg-[#DDE6DF] border border-[#C8D6CD] text-xs font-medium text-[#44584C] transition-colors"
          >
            2 Events
            <span className="px-1.5 py-0.5 rounded-full bg-white/80 text-[11px] font-semibold tabular-nums">
              {metrics.overlap.two}
            </span>
          </button>
          <button
            onClick={() => navigateToGuestsWithFilter({ overlap: '1' })}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F6ECEC] hover:bg-[#EEDDDD] border border-[#E5C9C9] text-xs font-medium text-[#8C5050] transition-colors"
          >
            1 Event Only
            <span className="px-1.5 py-0.5 rounded-full bg-white/80 text-[11px] font-semibold tabular-nums">
              {metrics.overlap.one}
            </span>
          </button>
        </div>
      </section>

      {/* Per-Event Live Cards */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h3 className="font-heading text-xl font-medium text-[#23211E]">
            Live Celebration Cards
          </h3>
          <button
            onClick={() => setActiveTab('events')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#A6823F] hover:text-[#8C6C30]"
          >
            Manage events <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {EVENT_KEYS.map((key) => {
            const ev = state.events[key];
            const st = metrics.eventStats[key];
            const theme = EVENT_META_SHORT[key];
            const confirmPct = st.invitedPax > 0 ? Math.round((st.confirmedPax / st.invitedPax) * 100) : 0;

            return (
              <div
                key={key}
                className="luxury-card luxury-card-hover rounded-3xl p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden"
              >
                <div
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{ backgroundColor: theme.color }}
                />
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] font-semibold" style={{ color: theme.color }}>
                        {ev.dateLabel}
                      </p>
                      <h4 className="font-heading text-2xl font-medium text-[#23211E] mt-0.5">
                        {ev.title}
                      </h4>
                    </div>
                    <span
                      style={{ backgroundColor: theme.softBg }}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold tabular-nums ${theme.textClass}`}
                    >
                      {ev.startTime}
                    </span>
                  </div>
                  <p className="text-xs text-[#6E685F] mt-2 line-clamp-1">{ev.venue || 'Venue to be confirmed'}</p>

                  <div className="grid grid-cols-3 gap-2 mt-5">
                    <div className="rounded-xl bg-[#FAF8F5] border border-[#EFEAE2] p-2.5 text-center">
                      <p className="font-display text-2xl font-semibold text-[#23211E] tabular-nums leading-none">
                        {st.invitedPax}
                      </p>
                      <p className="text-[10.5px] text-[#8C857A] mt-1">Invited</p>
                    </div>
                    <div className="rounded-xl bg-[#EBF0EC]/70 border border-[#D4E0D8] p-2.5 text-center">
                      <p className="font-display text-2xl font-semibold text-[#44584C] tabular-nums leading-none">
                        {st.confirmedPax}
                      </p>
                      <p className="text-[10.5px] text-[#5C7365] mt-1">Confirmed</p>
                    </div>
                    <div className="rounded-xl bg-[#F7F1E3]/70 border border-[#EAE0C8] p-2.5 text-center">
                      <p className="font-display text-2xl font-semibold text-[#8C6C30] tabular-nums leading-none">
                        {st.pendingPax}
                      </p>
                      <p className="text-[10.5px] text-[#9B7E45] mt-1">Pending</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#EFEAE2]">
                  <div className="flex items-center justify-between text-[11px] text-[#6E685F] mb-1.5">
                    <span>Confirmation rate</span>
                    <span className="font-semibold text-[#23211E] tabular-nums">{confirmPct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#EFEAE2] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${confirmPct}%`, backgroundColor: theme.color }}
                    />
                  </div>
                  <button
                    onClick={() => navigateToGuestsWithFilter({ event: key })}
                    className="mt-3.5 w-full py-2 rounded-xl text-xs font-medium text-[#23211E] bg-[#FAF8F5] hover:bg-[#F4F0E8] border border-[#EAE4DC] transition-colors"
                  >
                    View {ev.title} Guests ({st.invitedInvites} invites)
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-column snapshot: Budget Progress & Upcoming Checklist */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="luxury-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading text-xl font-medium text-[#23211E]">Budget Snapshot</h3>
              <p className="text-xs text-[#6E685F]">Target vs. paid &amp; allocated expenses</p>
            </div>
            <button
              onClick={() => setActiveTab('budget')}
              className="text-xs font-medium text-[#A6823F] hover:text-[#8C6C30] inline-flex items-center gap-1"
            >
              Open ledger <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div>
              <p className="text-[11px] text-[#8C857A]">Target</p>
              <p className="font-display text-2xl font-semibold text-[#23211E] tabular-nums">
                {formatCurrency(metrics.totalBudget, state.profile.currency)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#8C857A]">Paid to Date</p>
              <p className="font-display text-2xl font-semibold text-[#44584C] tabular-nums">
                {formatCurrency(metrics.totalPaidExpenses, state.profile.currency)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#8C857A]">Remaining</p>
              <p className="font-display text-2xl font-semibold text-[#A6823F] tabular-nums">
                {formatCurrency(metrics.budgetRemaining, state.profile.currency)}
              </p>
            </div>
          </div>
          <div className="h-3 rounded-full bg-[#F4F0E8] overflow-hidden relative">
            <div
              className="absolute inset-y-0 left-0 bg-[#DFC896]/60 rounded-full transition-all duration-500"
              style={{ width: `${metrics.budgetAllocatedPercent}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 bg-[#6B7F73] rounded-full transition-all duration-500"
              style={{ width: `${metrics.budgetUsedPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#6E685F] mt-2">
            <span>{metrics.budgetUsedPercent}% paid</span>
            <span>{metrics.budgetAllocatedPercent}% allocated</span>
          </div>
        </div>

        <div className="luxury-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading text-xl font-medium text-[#23211E]">Upcoming Milestones</h3>
              <p className="text-xs text-[#6E685F]">
                {metrics.completedTasks} of {metrics.totalTasks} checklist tasks completed ({metrics.checklistProgress}%)
              </p>
            </div>
            <button
              onClick={() => setActiveTab('checklist')}
              className="text-xs font-medium text-[#A6823F] hover:text-[#8C6C30] inline-flex items-center gap-1"
            >
              All tasks <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {upcomingTasks.length === 0 ? (
            <div className="py-6 text-center text-xs text-[#8C857A]">
              <CheckCircle2 className="w-6 h-6 text-[#6B7F73] mx-auto mb-2" />
              All caught up! Add tasks in the Checklist module.
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcomingTasks.map((task) => (
                <button
                  key={task.id}
                  onClick={() => toggleTask(task.id)}
                  className="w-full flex items-center gap-3 p-3 rounded-2xl bg-[#FAF8F5] hover:bg-[#F4F0E8] border border-[#EFEAE2] text-left transition-colors"
                >
                  <Circle className="w-4 h-4 text-[#C5A059] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-medium text-[#23211E] truncate">
                      {task.title}
                    </p>
                    <p className="text-[11px] text-[#8C857A] mt-0.5">
                      {task.category} • {task.assignee} • Due {formatDateShort(task.dueDate)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
