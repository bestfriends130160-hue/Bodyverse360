import { systemById, indicatorBand } from '../engine/bodyRules';
import type { SystemId, SystemIndicators } from '../data/types';

interface SystemGridProps {
  indicators: SystemIndicators;
  selected?: SystemId | null;
  onSelect?: (id: SystemId) => void;
}

export function SystemGrid({ indicators, selected, onSelect }: SystemGridProps) {  const systems = (Object.keys(indicators) as SystemId[]).map((id) => ({
    id,
    meta: systemById(id),
    value: indicators[id],
  }));

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {systems.map(({ id, meta, value }) => {
        const band = indicatorBand(value);
        const isSelected = selected === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect?.(id)}
            className={`glass-card group relative overflow-hidden p-4 text-left transition-all duration-300 ${
              onSelect ? 'cursor-pointer hover:border-cyan-400/30 hover:shadow-glow' : 'cursor-default'
            } ${isSelected ? 'border-cyan-400/50 shadow-glow' : ''}`}
          >
            <div
              className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-10 blur-xl transition-opacity group-hover:opacity-25"
              style={{ background: meta.color }}
            />
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ background: meta.color }} />
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{meta.name}</p>
            </div>
            <p className="mt-2 font-display text-2xl font-bold" style={{ color: meta.color }}>
              {value}
              <span className="ml-1 text-xs font-normal text-slate-500">/ 100</span>
            </p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-navy-700">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${value}%`, background: band.color }}
              />
            </div>
            <p className="mt-1.5 text-[11px]" style={{ color: band.color }}>
              {band.label}
            </p>
          </button>
        );
      })}
    </div>
  );
}
