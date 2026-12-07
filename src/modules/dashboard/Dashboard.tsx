import { useMemo } from 'react';
import {
  LayoutDashboard, Moon, UtensilsCrossed, Droplets, Activity, Brain,
  Flame, Sparkles, History, HeartPulse, ChevronRight,
} from 'lucide-react';
import type { SystemId } from '../../data/types';
import { useStore } from '../../data/store';
import { formatDateLabel } from '../../data/demoData';
import { StatCard } from '../../components/StatCard';
import { SystemGrid } from '../../components/SystemGrid';
import { PageHeader, EducationalNote, DemoBadge } from '../../components/PageHeader';
import { computeIndicators, indicatorBand } from '../../engine/bodyRules';
import { entryStatuses } from '../../engine/impactEngine';
import { generateRecommendations } from '../../engine/recommendations';
import {
  ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis,
} from 'recharts';

interface Props {
  onSelectSystem: (id: SystemId) => void;
  onNavigate: (tab: 'journal' | 'simulator' | 'twin' | 'progress') => void;
}

export default function Dashboard({ onSelectSystem, onNavigate }: Props) {
  const { entries, user, isDemo } = useStore();
  const today = entries[0];
  const indicators = useMemo(() => computeIndicators(entries, 7), [entries]);
  const recommendations = useMemo(() => generateRecommendations(today, entries.slice(0, 7)), [today, entries]);

  const overall = useMemo(() => {
    const vals = Object.values(indicators);
    return Math.round(vals.reduce((s, v) => s + v, 0) / vals.length);
  }, [indicators]);
  const band = indicatorBand(overall);

  const statuses = today ? entryStatuses(today) : [];
  const statusColor = (s: 'good' | 'fair' | 'poor') =>
    s === 'good' ? 'text-emerald-400' : s === 'fair' ? 'text-amber-400' : 'text-rose-400';

  return (
    <div className="animate-fade-up">
      <PageHeader
        icon={LayoutDashboard}
        title={`Welcome back, ${user.name}`}
        subtitle="Your digital twin at a glance — every entry writes a story inside your body"
        actions={isDemo ? <DemoBadge /> : undefined}
      />

      {!today && (
        <div className="glass-card mb-6 flex flex-col items-start justify-between gap-4 border-amber-400/30 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-medium text-amber-300">No entry recorded for today yet</p>
            <p className="mt-1 text-sm text-slate-400">Log your day in the journal to bring your twin to life.</p>
          </div>
          <button type="button" className="btn-primary" onClick={() => onNavigate('journal')}>
            Open Journal <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Row 1 — overview stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="glass-card flex items-center gap-4 p-5 sm:col-span-2 xl:col-span-1">
          <div className="h-28 w-28 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                innerRadius="70%"
                outerRadius="100%"
                data={[{ value: overall }]}
                startAngle={90}
                endAngle={-270}
              >
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar dataKey="value" cornerRadius={20} fill={band.color} background={{ fill: '#16304f' }} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Lifestyle consistency</p>
            <p className="font-display text-3xl font-bold" style={{ color: band.color }}>{overall}</p>
            <p className="text-xs" style={{ color: band.color }}>{band.label}</p>
            <p className="mt-1 text-[11px] text-slate-500">7-day combined estimate</p>
          </div>
        </div>

        <StatCard icon={Moon} label="Sleep" accent="text-indigo-300"
          value={today ? `${today.sleepHours} h` : '—'}
          sub={today ? `Quality ${today.sleepQuality}/5 · bed ${today.bedtime}` : 'No entry yet'}
          progress={today ? (today.sleepHours / 9) * 100 : 0} />
        <StatCard icon={UtensilsCrossed} label="Nutrition" accent="text-amber-300"
          value={today ? `${today.proteinEstimate}g P` : '—'}
          sub={today ? `${today.fibreEstimate}g fibre · quality ${today.nutritionQuality}/5` : 'No entry yet'}
          progress={today ? (today.nutritionQuality / 5) * 100 : 0} />
        <StatCard icon={Droplets} label="Hydration" accent="text-sky-300"
          value={today ? `${today.waterLitres} L` : '—'}
          sub={today ? `${Math.round((today.waterLitres / today.waterGoal) * 100)}% of ${today.waterGoal} L goal` : 'No entry yet'}
          progress={today ? (today.waterLitres / today.waterGoal) * 100 : 0} />
        <StatCard icon={Activity} label="Activity" accent="text-rose-300"
          value={today ? `${today.exerciseMinutes} min` : '—'}
          sub={today ? `${today.exerciseType} · ${today.sedentaryHours} h sedentary` : 'No entry yet'}
          progress={today ? (today.exerciseMinutes / 60) * 100 : 0} />
      </div>

      {/* Row 2 — stress + insights */}
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <StatCard icon={Brain} label="Mental well-being" accent="text-cyan-300"
            value={today ? `Stress ${today.stressLevel}/5` : '—'}
            sub={today ? `Mood ${today.mood}/5 · ${today.relaxationMinutes} min relaxation` : 'No entry yet'}
            progress={today ? ((6 - today.stressLevel) / 5) * 100 : 0} />

          <div className="glass-card p-5">
            <div className="mb-3 flex items-center gap-2">
              <Flame className="h-5 w-5 text-amber-300" />
              <h3 className="font-display font-semibold text-white">Today's factor check</h3>
            </div>
            {statuses.length === 0 ? (
              <p className="text-sm text-slate-400">Record a day to see factor checks.</p>
            ) : (
              <ul className="space-y-2">
                {statuses.map((s) => (
                  <li key={s.key} className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-slate-200">{s.label}</p>
                      <p className="text-[11px] leading-relaxed text-slate-500">{s.note}</p>
                    </div>
                    <span className={`text-xs font-semibold ${statusColor(s.status)} capitalize`}>{s.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Body system overview */}
        <div className="lg:col-span-3">
          <div className="glass-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HeartPulse className="h-5 w-5 text-rose-400" />
                <h3 className="font-display font-semibold text-white">Body-system overview</h3>
              </div>
              <button type="button" className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
                onClick={() => onNavigate('twin')}>
                Open Digital Twin <ChevronRight className="inline h-3 w-3" />
              </button>
            </div>
            <SystemGrid indicators={indicators} onSelect={onSelectSystem} />
          </div>
        </div>
      </div>

      {/* Row 3 — insights + history */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="glass-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-300" />
            <h3 className="font-display font-semibold text-white">Key lifestyle insights</h3>
          </div>
          <ul className="space-y-3">
            {recommendations.slice(0, 4).map((r) => (
              <li key={r.id} className="rounded-xl border border-navy-700 bg-navy-900/60 p-3">
                <p className="text-sm font-medium text-white">{r.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{r.detail}</p>
              </li>
            ))}
          </ul>
          <button type="button" className="btn-ghost mt-4 w-full" onClick={() => onNavigate('simulator')}>
            Try the Impact Simulator <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="glass-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <History className="h-5 w-5 text-cyan-300" />
            <h3 className="font-display font-semibold text-white">Recent activity history</h3>
          </div>
          {entries.length === 0 ? (
            <p className="text-sm text-slate-400">No recorded days yet.</p>
          ) : (
            <ul className="space-y-2">
              {entries.slice(0, 5).map((e) => (
                <li key={e.id} className="flex items-center justify-between rounded-xl border border-navy-700 bg-navy-900/60 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-white">{formatDateLabel(e.date)}</p>
                    <p className="text-[11px] text-slate-400">
                      Sleep {e.sleepHours} h · {e.waterLitres} L · {e.exerciseMinutes} min · stress {e.stressLevel}/5
                    </p>
                  </div>
                  <span className="stat-chip">{e.exerciseMinutes > 0 ? e.exerciseType.split(' ')[0] : 'Rest day'}</span>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className="btn-ghost mt-4 w-full" onClick={() => onNavigate('progress')}>
            View full progress <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-6">
        <EducationalNote>
          All values come from your journal entries (or the preloaded sample data in demo mode).
          Indicators are educational lifestyle estimates — they do not measure your actual internal organs.
        </EducationalNote>
      </div>
    </div>
  );
}
