import { useMemo } from 'react';
import { LineChart as LineChartIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  Legend, RadialBarChart, RadialBar, PolarAngleAxis,
} from 'recharts';
import { useStore } from '../../data/store';
import { shortDayLabel } from '../../data/demoData';
import { PageHeader, EducationalNote } from '../../components/PageHeader';
import { computeIndicators, systemById } from '../../engine/bodyRules';
import type { SystemId } from '../../data/types';

const SERIES: { key: 'sleepHours' | 'waterLitres' | 'exerciseMinutes' | 'stressLevel' | 'proteinEstimate' | 'fibreEstimate'; label: string; color: string; unit: string }[] = [
  { key: 'sleepHours', label: 'Sleep (h)', color: '#818cf8', unit: 'h' },
  { key: 'exerciseMinutes', label: 'Exercise (min)', color: '#f43f5e', unit: 'min' },
  { key: 'waterLitres', label: 'Water (L)', color: '#38bdf8', unit: 'L' },
  { key: 'stressLevel', label: 'Stress (1-5)', color: '#fb923c', unit: '' },
  { key: 'proteinEstimate', label: 'Protein (g)', color: '#34d399', unit: 'g' },
  { key: 'fibreEstimate', label: 'Fibre (g)', color: '#fbbf24', unit: 'g' },
];

export default function Progress() {
  const { entries } = useStore();

  const ordered = useMemo(() => [...entries].sort((a, b) => (a.date < b.date ? -1 : 1)), [entries]);

  const trendData = ordered.map((e) => ({
    day: shortDayLabel(e.date),
    date: e.date,
    sleepHours: e.sleepHours,
    exerciseMinutes: e.exerciseMinutes,
    waterLitres: e.waterLitres,
    stressLevel: e.stressLevel,
    proteinEstimate: e.proteinEstimate,
    fibreEstimate: e.fibreEstimate,
  }));

  const week = ordered.slice(-7);
  const prevWeek = ordered.slice(-14, -7);

  const avg = (list: typeof ordered, pick: (e: typeof ordered[number]) => number) =>
    list.length ? list.reduce((s, e) => s + pick(e), 0) / list.length : 0;

  const compare = [
    { label: 'Sleep', unit: 'h', now: avg(week, (e) => e.sleepHours), before: avg(prevWeek, (e) => e.sleepHours), decimals: 1, higherBetter: true },
    { label: 'Exercise', unit: 'min', now: avg(week, (e) => e.exerciseMinutes), before: avg(prevWeek, (e) => e.exerciseMinutes), decimals: 0, higherBetter: true },
    { label: 'Water', unit: 'L', now: avg(week, (e) => e.waterLitres), before: avg(prevWeek, (e) => e.waterLitres), decimals: 1, higherBetter: true },
    { label: 'Stress', unit: '/5', now: avg(week, (e) => e.stressLevel), before: avg(prevWeek, (e) => e.stressLevel), decimals: 1, higherBetter: false },
    { label: 'Protein', unit: 'g', now: avg(week, (e) => e.proteinEstimate), before: avg(prevWeek, (e) => e.proteinEstimate), decimals: 0, higherBetter: true },
    { label: 'Fibre', unit: 'g', now: avg(week, (e) => e.fibreEstimate), before: avg(prevWeek, (e) => e.fibreEstimate), decimals: 0, higherBetter: true },
  ];

  // Consistency: share of the last 14 days with a saved entry
  const consistency = Math.round((ordered.slice(-14).length / 14) * 100);

  const indicators = computeIndicators(entries, 7);
  const prevIndicators = computeIndicators(prevWeek.length ? prevWeek : entries, 7);
  const radarData = (Object.keys(indicators) as SystemId[]).map((id) => ({
    name: systemById(id).name.replace(' System', ''),
    now: indicators[id],
    before: prevIndicators[id],
  }));

  if (entries.length === 0) {
    return (
      <div className="animate-fade-up">
        <PageHeader icon={LineChartIcon} title="My Body Progress" subtitle="Historical lifestyle analytics" />
        <div className="glass-card flex flex-col items-center justify-center p-16 text-center">
          <LineChartIcon className="mb-4 h-10 w-10 text-cyan-300" />
          <p className="text-slate-300">No history yet.</p>
          <p className="mt-1 text-sm text-slate-400">Save entries in the Lifestyle Journal to build your trends.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        icon={LineChartIcon}
        title="My Body Progress"
        subtitle="Historical lifestyle analytics — how your habits are trending"
      />

      {/* Period comparison */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {compare.map((c) => {
          const diff = c.now - c.before;
          const positive = c.higherBetter ? diff >= 0 : diff <= 0;
          const Trend = Math.abs(diff) < 0.05 ? Minus : positive ? TrendingUp : TrendingDown;
          const color = Math.abs(diff) < 0.05 ? 'text-slate-400' : positive ? 'text-emerald-400' : 'text-rose-400';
          return (
            <div key={c.label} className="glass-card p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{c.label}</p>
              <p className="mt-1 font-display text-xl font-bold text-white">
                {c.now.toFixed(c.decimals)}
                <span className="ml-1 text-xs font-normal text-slate-500">{c.unit}</span>
              </p>
              <p className={`mt-1 flex items-center gap-1 text-[11px] ${color}`}>
                <Trend className="h-3 w-3" />
                {prevWeek.length
                  ? `${diff >= 0 ? '+' : ''}${diff.toFixed(c.decimals)} vs prev. week`
                  : 'building baseline…'}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Lifestyle trends */}
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="mb-4 font-display font-semibold text-white">Daily lifestyle trends</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#16304f" />
                <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#0a1a33', border: '1px solid rgba(34,211,238,0.3)', borderRadius: 12 }} />
                <Legend wrapperStyle={{ color: '#94a3b8' }} />
                {SERIES.map((s) => (
                  <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color}
                    strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* System indicators now vs before */}
        <div className="glass-card p-6">
          <h3 className="mb-4 font-display font-semibold text-white">System indicators — last 7 days vs previous</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={radarData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#16304f" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} interval={0} angle={-20} dy={8} height={54} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#0a1a33', border: '1px solid rgba(34,211,238,0.3)', borderRadius: 12 }} />
                <Legend wrapperStyle={{ color: '#94a3b8' }} />
                <Line type="monotone" dataKey="before" name="Previous period" stroke="#475569" strokeWidth={2} dot />
                <Line type="monotone" dataKey="now" name="Last 7 days" stroke="#22d3ee" strokeWidth={2.5} dot />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Consistency */}
        <div className="glass-card p-6">
          <h3 className="mb-4 font-display font-semibold text-white">Journal consistency</h3>
          <div className="flex items-center gap-6">
            <div className="h-44 w-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart innerRadius="72%" outerRadius="100%" data={[{ name: 'consistency', value: consistency }]} startAngle={90} endAngle={-270}>
                  <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                  <RadialBar dataKey="value" cornerRadius={20} fill="#22d3ee" background={{ fill: '#16304f' }} />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div>
              <p className="font-display text-4xl font-bold text-cyan-300">{consistency}%</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Of the last 14 days have at least one journal entry. Regular recording makes your trends and
                indicators more meaningful.
              </p>
              <p className="mt-3 text-xs text-slate-500">{ordered.length} total days recorded</p>
            </div>
          </div>
        </div>

        {/* History list */}
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="mb-4 font-display font-semibold text-white">Daily history</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-slate-400">
                  <th className="pb-2 pr-4 font-medium">Date</th>
                  <th className="pb-2 pr-4 font-medium">Sleep</th>
                  <th className="pb-2 pr-4 font-medium">Exercise</th>
                  <th className="pb-2 pr-4 font-medium">Water</th>
                  <th className="pb-2 pr-4 font-medium">Protein</th>
                  <th className="pb-2 pr-4 font-medium">Fibre</th>
                  <th className="pb-2 pr-4 font-medium">Stress</th>
                  <th className="pb-2 font-medium">Mood</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-700">
                {[...entries].sort((a, b) => (a.date < b.date ? 1 : -1)).map((e) => (
                  <tr key={e.id} className="text-slate-300">
                    <td className="py-2.5 pr-4 font-medium text-white">{e.date}</td>
                    <td className="py-2.5 pr-4">{e.sleepHours} h</td>
                    <td className="py-2.5 pr-4">{e.exerciseMinutes} min</td>
                    <td className="py-2.5 pr-4">{e.waterLitres} L</td>
                    <td className="py-2.5 pr-4">{e.proteinEstimate} g</td>
                    <td className="py-2.5 pr-4">{e.fibreEstimate} g</td>
                    <td className="py-2.5 pr-4">{e.stressLevel}/5</td>
                    <td className="py-2.5">{e.mood}/5</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <EducationalNote>
          These charts show your recorded lifestyle patterns only — not fabricated health improvements.
          The system indicator comparison reflects how the lifestyle inputs behind each estimate changed between periods.
        </EducationalNote>
      </div>
    </div>
  );
}
