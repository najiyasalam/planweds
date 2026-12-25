import React from 'react';
import { UtensilsCrossed, Info } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { EVENT_KEYS, EVENT_META_SHORT } from '../types/schema';
import { formatCurrency } from '../utils/helpers';

export default function CateringModule() {
  const { state, metrics, updateCateringSettings } = useWedding();
  const includePending = state.catering.includePending;
  const currency = state.profile.currency;

  const rows = EVENT_KEYS.map((key) => {
    const ev = state.events[key];
    const st = metrics.eventStats[key];
    const cfg = state.catering.events[key] || { bufferPercent: 10, costPerPlate: 0 };
    const baseCount = includePending ? st.confirmedPax + st.pendingPax : st.confirmedPax;
    const bufferPlates = Math.ceil((baseCount * (Number(cfg.bufferPercent) || 0)) / 100);
    const recommendedPlates = baseCount + bufferPlates;
    const costPerPlate = Number(cfg.costPerPlate) || 0;
    const estimatedCost = recommendedPlates * costPerPlate;
    return {
      key,
      ev,
      st,
      cfg,
      baseCount,
      bufferPlates,
      recommendedPlates,
      costPerPlate,
      estimatedCost,
    };
  });

  const totalPlates = rows.reduce((s, r) => s + r.recommendedPlates, 0);
  const totalBufferPlates = rows.reduce((s, r) => s + r.bufferPlates, 0);
  const totalEstimatedCost = rows.reduce((s, r) => s + r.estimatedCost, 0);

  const updateEventCatering = (eventKey, patch) => {
    updateCateringSettings({
      events: {
        [eventKey]: {
          ...state.catering.events[eventKey],
          ...patch,
        },
      },
    });
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Grand Summary Bar */}
      <div className="luxury-card rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 flex-1">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#8C857A] font-semibold">
              Recommended Total Plates
            </p>
            <p className="font-display text-4xl font-semibold text-[#23211E] tabular-nums mt-1 leading-none">
              {totalPlates}
            </p>
            <p className="text-xs text-[#6E685F] mt-1">Across all 3 celebrations</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#8C857A] font-semibold">
              Buffer Plates Included
            </p>
            <p className="font-display text-4xl font-semibold text-[#A6823F] tabular-nums mt-1 leading-none">
              +{totalBufferPlates}
            </p>
            <p className="text-xs text-[#6E685F] mt-1">Safety cushion for walk-ins</p>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#8C857A] font-semibold">
              Est. Total Catering Cost
            </p>
            <p className="font-display text-4xl font-semibold text-[#44584C] tabular-nums mt-1 leading-none">
              {formatCurrency(totalEstimatedCost, currency)}
            </p>
            <p className="text-xs text-[#6E685F] mt-1">Live based on plate rates</p>
          </div>
        </div>

        <div className="lg:border-l lg:border-[#EAE4DC] lg:pl-6 flex flex-col items-start gap-2">
          <span className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#8C857A]">
            Base Headcount Mode
          </span>
          <div className="inline-flex p-1 rounded-xl bg-[#F4F0E8] border border-[#EAE4DC]">
            <button
              onClick={() => updateCateringSettings({ includePending: true })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                includePending ? 'bg-white text-[#23211E] shadow-sm' : 'text-[#6E685F]'
              }`}
            >
              Confirmed + Pending
            </button>
            <button
              onClick={() => updateCateringSettings({ includePending: false })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                !includePending ? 'bg-white text-[#23211E] shadow-sm' : 'text-[#6E685F]'
              }`}
            >
              Confirmed Only
            </button>
          </div>
        </div>
      </div>

      {/* Per-Event Catering Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {rows.map((r) => {
          const meta = EVENT_META_SHORT[r.key];
          return (
            <div key={r.key} className="luxury-card rounded-3xl p-5 sm:p-6 flex flex-col gap-5 relative overflow-hidden">
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{ backgroundColor: meta.color }}
              />

              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] font-semibold" style={{ color: meta.color }}>
                    {r.ev.dateLabel}
                  </p>
                  <h3 className="font-heading text-2xl font-medium text-[#23211E] mt-0.5">
                    {r.ev.title}
                  </h3>
                </div>
                <div
                  style={{ backgroundColor: meta.softBg }}
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center ${meta.textClass}`}
                >
                  <UtensilsCrossed className="w-4.5 h-4.5" />
                </div>
              </div>

              {/* Headcount breakdown */}
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-[#EBF0EC]/70 border border-[#D4E0D8] p-2.5 text-center">
                  <p className="font-display text-2xl font-semibold text-[#44584C] tabular-nums leading-none">
                    {r.st.confirmedPax}
                  </p>
                  <p className="text-[10.5px] text-[#5C7365] mt-1">Confirmed</p>
                </div>
                <div className="rounded-xl bg-[#F7F1E3]/70 border border-[#EAE0C8] p-2.5 text-center">
                  <p className="font-display text-2xl font-semibold text-[#8C6C30] tabular-nums leading-none">
                    {r.st.pendingPax}
                  </p>
                  <p className="text-[10.5px] text-[#9B7E45] mt-1">Pending</p>
                </div>
                <div className="rounded-xl bg-[#FAF8F5] border border-[#EAE4DC] p-2.5 text-center">
                  <p className="font-display text-2xl font-semibold text-[#23211E] tabular-nums leading-none">
                    {r.baseCount}
                  </p>
                  <p className="text-[10.5px] text-[#8C857A] mt-1">Base</p>
                </div>
              </div>

              {/* Buffer slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#575148]">Safety Buffer</span>
                  <span className="font-semibold text-[#A6823F] tabular-nums">
                    {r.cfg.bufferPercent}% (+{r.bufferPlates} plates)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={30}
                  step={1}
                  value={r.cfg.bufferPercent}
                  onChange={(e) =>
                    updateEventCatering(r.key, { bufferPercent: Number(e.target.value) })
                  }
                  className="gold-slider"
                />
                <div className="flex justify-between text-[10px] text-[#9A9389] tabular-nums">
                  <span>0%</span>
                  <span>15%</span>
                  <span>30%</span>
                </div>
              </div>

              {/* Cost per plate */}
              <div>
                <label className="block text-xs font-medium text-[#575148] mb-1.5">
                  Cost per Plate ({currency})
                </label>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={r.cfg.costPerPlate}
                  onChange={(e) =>
                    updateEventCatering(r.key, { costPerPlate: Math.max(0, Number(e.target.value) || 0) })
                  }
                  placeholder="0"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-sm font-medium text-[#23211E] tabular-nums focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              {/* Result panel */}
              <div className="mt-auto rounded-2xl bg-[#23211E] text-white p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/70">Recommended Plates</span>
                  <span className="font-display text-3xl font-semibold text-[#DFC896] tabular-nums leading-none">
                    {r.recommendedPlates}
                  </span>
                </div>
                <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-white/70">Estimated Event Cost</span>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatCurrency(r.estimatedCost, currency)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Helpful Note */}
      <div className="rounded-2xl bg-[#F4F0E8]/70 border border-[#E5DDD0] px-4 py-3 flex items-start gap-2.5 text-xs text-[#6E685F]">
        <Info className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          All plate counts pull live from your Master Guest Records using each family’s{' '}
          <strong className="text-[#23211E]">per-event count overrides</strong> (if set), so a
          family sending 2 guests to Mehendi and 6 to Reception is catered with complete accuracy.
          Declined RSVPs are automatically excluded.
        </p>
      </div>
    </div>
  );
}
