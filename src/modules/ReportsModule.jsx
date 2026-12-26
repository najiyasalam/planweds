import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Printer } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { EVENT_KEYS } from '../types/schema';
import {
  formatCurrency,
  formatPhoneDisplay,
  getGuestEventCount,
  getGuestUniqueHeadcount,
} from '../utils/helpers';

const PALETTE = ['#C5A059', '#6B7F73', '#C28C8C', '#4E5D6C', '#9E856A', '#7A8B99', '#B69A7B'];

function ChartTooltip({ active, payload, label, currencyFormatter }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl bg-white/95 backdrop-blur-md border border-[#EAE4DC] px-3.5 py-2.5 shadow-lg text-xs">
      {label && <p className="font-semibold text-[#23211E] mb-1">{label}</p>}
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-[#6E685F]">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.payload?.fill }} />
            {entry.name}
          </span>
          <span className="font-semibold text-[#23211E] tabular-nums">
            {currencyFormatter ? currencyFormatter(entry.value) : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function ReportsModule() {
  const { state, metrics } = useWedding();
  const currency = state.profile.currency;

  const overlapData = [
    { name: 'All 3 Events', value: metrics.overlap.all3, fill: '#C5A059' },
    { name: '2 Events', value: metrics.overlap.two, fill: '#6B7F73' },
    { name: '1 Event Only', value: metrics.overlap.one, fill: '#C28C8C' },
  ].filter((d) => d.value > 0);

  const eventAttendanceData = EVENT_KEYS.map((k) => ({
    event: state.events[k].title,
    Confirmed: metrics.eventStats[k].confirmedPax,
    Pending: metrics.eventStats[k].pendingPax,
    Declined: metrics.eventStats[k].declinedPax,
  }));

  const sideData = [
    { name: 'Bride', Invitations: metrics.sideCounts.Bride || 0, Guests: metrics.sidePax.Bride || 0 },
    { name: 'Groom', Invitations: metrics.sideCounts.Groom || 0, Guests: metrics.sidePax.Groom || 0 },
    { name: 'Mutual', Invitations: metrics.sideCounts.Mutual || 0, Guests: metrics.sidePax.Mutual || 0 },
  ];

  const categoryData = Object.entries(metrics.categoryCounts).map(([name, value], i) => ({
    name,
    value,
    fill: PALETTE[i % PALETTE.length],
  }));

  const budgetPieData = Object.entries(metrics.expenseByCategory).map(([name, value], i) => ({
    name,
    value,
    fill: PALETTE[i % PALETTE.length],
  }));

  const paidVsPendingData = [
    { name: 'Paid Expenses', amount: metrics.totalPaidExpenses, fill: '#6B7F73' },
    {
      name: 'Pending Balance',
      amount: Math.max(0, metrics.totalEstimatedExpenses - metrics.totalPaidExpenses),
      fill: '#C28C8C',
    },
    {
      name: 'Unallocated Budget',
      amount: Math.max(0, metrics.totalBudget - metrics.totalEstimatedExpenses),
      fill: '#DFC896',
    },
  ].filter((d) => d.amount > 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header action bar (hidden in print) */}
      <div className="no-print luxury-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-xl font-medium text-[#23211E]">
            Live Analytics &amp; Executive Summary
          </h3>
          <p className="text-xs text-[#6E685F] mt-0.5">
            All metrics derive cleanly from single master guest records with zero double-counting.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#23211E] hover:bg-[#3A3530] text-white text-xs sm:text-sm font-medium transition-colors"
        >
          <Printer className="w-4 h-4 text-[#DFC896]" />
          Print A4 Summary
        </button>
      </div>

      {/* Print-only executive header */}
      <div className="hidden print-only border-b-2 border-[#23211E] pb-4 mb-5">
        <h1 className="font-display text-3xl font-semibold text-[#23211E]">
          {state.profile.coupleNames} — Wedding Summary Report
        </h1>
        <p className="text-xs text-[#6E685F] mt-1">
          January 23–24, 2027 • {state.profile.city} • Generated {new Date().toLocaleDateString()}
        </p>
      </div>

      {/* Executive KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 print-break-inside-avoid">
        <div className="luxury-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#8C857A] font-semibold">Unique Invites</p>
          <p className="font-display text-3xl font-semibold text-[#23211E] tabular-nums mt-1">{metrics.totalUniqueInvites}</p>
        </div>
        <div className="luxury-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#8C857A] font-semibold">Unique Headcount</p>
          <p className="font-display text-3xl font-semibold text-[#23211E] tabular-nums mt-1">{metrics.totalUniqueHeadcount}</p>
        </div>
        <div className="luxury-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#5C7365] font-semibold">Paid to Date</p>
          <p className="font-display text-3xl font-semibold text-[#44584C] tabular-nums mt-1">{formatCurrency(metrics.totalPaidExpenses, currency)}</p>
        </div>
        <div className="luxury-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#965C5C] font-semibold">Vendor Balance Due</p>
          <p className="font-display text-3xl font-semibold text-[#965252] tabular-nums mt-1">{formatCurrency(metrics.totalVendorBalance, currency)}</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. Guest Overlap Donut */}
        <div className="luxury-card rounded-3xl p-5 sm:p-6 print-break-inside-avoid">
          <h4 className="font-heading text-xl font-medium text-[#23211E]">Guest Overlap Distribution</h4>
          <p className="text-xs text-[#6E685F] mt-0.5 mb-4">All 3 Events vs. 2 Events vs. 1 Event Only</p>
          <div className="h-64">
            {overlapData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={overlapData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={90}
                    paddingAngle={4}
                  >
                    {overlapData.map((d, i) => (
                      <Cell key={i} fill={d.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#8C857A]">No guest data yet</div>
            )}
          </div>
        </div>

        {/* 2. Event Attendance Comparison */}
        <div className="luxury-card rounded-3xl p-5 sm:p-6 print-break-inside-avoid">
          <h4 className="font-heading text-xl font-medium text-[#23211E]">Event Attendance Comparison</h4>
          <p className="text-xs text-[#6E685F] mt-0.5 mb-4">Expected guest headcount by RSVP status</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventAttendanceData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" vertical={false} />
                <XAxis dataKey="event" tick={{ fill: '#6E685F', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#8C857A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Confirmed" fill="#6B7F73" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Pending" fill="#C5A059" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Declined" fill="#C28C8C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Side & Category Breakdown */}
        <div className="luxury-card rounded-3xl p-5 sm:p-6 print-break-inside-avoid">
          <h4 className="font-heading text-xl font-medium text-[#23211E]">Side Breakdown</h4>
          <p className="text-xs text-[#6E685F] mt-0.5 mb-4">Bride vs. Groom vs. Mutual (Invitations &amp; Unique Guests)</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sideData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#6E685F', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#8C857A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Invitations" fill="#23211E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Guests" fill="#C5A059" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Category Breakdown */}
        <div className="luxury-card rounded-3xl p-5 sm:p-6 print-break-inside-avoid">
          <h4 className="font-heading text-xl font-medium text-[#23211E]">Guest Categories</h4>
          <p className="text-xs text-[#6E685F] mt-0.5 mb-4">Relatives, Friends, Colleagues, Neighbors, VIPs &amp; Others</p>
          <div className="h-64">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} paddingAngle={3}>
                    {categoryData.map((d, i) => (
                      <Cell key={i} fill={d.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#8C857A]">No category data yet</div>
            )}
          </div>
        </div>

        {/* 5. Budget Allocation Pie */}
        <div className="luxury-card rounded-3xl p-5 sm:p-6 print-break-inside-avoid">
          <h4 className="font-heading text-xl font-medium text-[#23211E]">Budget Allocation by Category</h4>
          <p className="text-xs text-[#6E685F] mt-0.5 mb-4">Estimated spend distribution across categories</p>
          <div className="h-64">
            {budgetPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={budgetPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={90} paddingAngle={3}>
                    {budgetPieData.map((d, i) => (
                      <Cell key={i} fill={d.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip currencyFormatter={(v) => formatCurrency(v, currency)} />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#8C857A]">Add expenses to view budget allocation</div>
            )}
          </div>
        </div>

        {/* 6. Paid vs Pending Balances */}
        <div className="luxury-card rounded-3xl p-5 sm:p-6 print-break-inside-avoid">
          <h4 className="font-heading text-xl font-medium text-[#23211E]">Paid vs. Pending Balances</h4>
          <p className="text-xs text-[#6E685F] mt-0.5 mb-4">Cleared payments vs. outstanding allocations</p>
          <div className="h-64">
            {paidVsPendingData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={paidVsPendingData} dataKey="amount" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={90} paddingAngle={3}>
                    {paidVsPendingData.map((d, i) => (
                      <Cell key={i} fill={d.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip currencyFormatter={(v) => formatCurrency(v, currency)} />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#8C857A]">Set a budget target to compare balances</div>
            )}
          </div>
        </div>
      </div>

      {/* Print-Friendly Master Guest Roster (visible cleanly on screen & A4 print) */}
      <div className="luxury-card rounded-3xl p-5 sm:p-6 print-break-before">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h4 className="font-heading text-xl font-medium text-[#23211E]">Master Guest Roster</h4>
            <p className="text-xs text-[#6E685F]">Compact printable view across all three celebrations</p>
          </div>
          <span className="text-xs text-[#6E685F] tabular-nums">
            {state.guests.length} invites • {metrics.totalUniqueHeadcount} unique guests
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#EAE4DC] text-[10.5px] uppercase tracking-wider text-[#8C857A]">
                <th className="py-2 pr-3 font-semibold">Guest / Family</th>
                <th className="py-2 px-2 font-semibold">Side</th>
                <th className="py-2 px-2 font-semibold">Phone</th>
                <th className="py-2 px-2 font-semibold text-center">Unique</th>
                <th className="py-2 px-2 font-semibold text-center">Mehendi</th>
                <th className="py-2 px-2 font-semibold text-center">Nikkah</th>
                <th className="py-2 px-2 font-semibold text-center">Reception</th>
                <th className="py-2 pl-2 font-semibold">Invite</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EBE3]">
              {state.guests.map((g) => (
                <tr key={g.id}>
                  <td className="py-2 pr-3 font-medium text-[#23211E]">{g.name}</td>
                  <td className="py-2 px-2 text-[#6E685F]">{g.side}</td>
                  <td className="py-2 px-2 text-[#6E685F] tabular-nums">{formatPhoneDisplay(g.phone)}</td>
                  <td className="py-2 px-2 text-center font-semibold tabular-nums">{getGuestUniqueHeadcount(g)}</td>
                  <td className="py-2 px-2 text-center tabular-nums">
                    {g.events.mehendi.invited ? `${getGuestEventCount(g, 'mehendi')} (${g.events.mehendi.rsvp[0]})` : '—'}
                  </td>
                  <td className="py-2 px-2 text-center tabular-nums">
                    {g.events.nikkah.invited ? `${getGuestEventCount(g, 'nikkah')} (${g.events.nikkah.rsvp[0]})` : '—'}
                  </td>
                  <td className="py-2 px-2 text-center tabular-nums">
                    {g.events.reception.invited ? `${getGuestEventCount(g, 'reception')} (${g.events.reception.rsvp[0]})` : '—'}
                  </td>
                  <td className="py-2 pl-2 text-[#6E685F]">{g.invitationStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
