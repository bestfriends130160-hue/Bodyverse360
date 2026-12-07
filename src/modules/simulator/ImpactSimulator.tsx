import { useMemo, useState } from 'react';
import {
  SlidersHorizontal, Moon, Activity, Droplets, Brain, Dumbbell, Apple, Timer,
  TrendingUp, TrendingDown, Minus, RotateCcw, Wand2,
} from 'lucide-react';
import type { SimulationValues } from '../../data/types';
import { useStore } from '../../data/store';
import { entryToValues, runImpact } from '../../engine/impactEngine';
import { systemById } from '../../engine/bodyRules';
import { PageHeader, EducationalNote } from '../../components/PageHeader';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, ReferenceLine } from 'recharts';

export default function ImpactSimulator() {
  const { entries } = useStore();
  const [modified, setModified] = useState<SimulationValues | null>(null);
  const [baseline, setBaseline] = useState<SimulationValues>(() => entryToValues(entries[0]));

  const original = baseline;
  const current: SimulationValues = modified ?? baseline;

  const result = useMemo(() => runImpact(original, current, entries[0]?.waterGoal ?? 2.5), [original, current, entries]);

  const dirty = useMemo(
    () => (Object.keys(original) as (keyof SimulationValues)[]).some((k) => original[k] !== current[k]),
    [original, current]
  );

  const loadFromJournal = () => {
    const v = entryToValues(entries[0]);
    setBaseline(v);
    setModified({ ...v });
  };

  const reset = () => setModified({ ...baseline });

  const chartData = result.impacts.map((i) => {
    const meta = systemById(i.system);
    return {
      name: meta.name.replace(' System', ''),
      Before: result.originalIndicators[i.system],
      After: result.modifiedIndicators[i.system],
    };
  });

  const changedFactors = (Object.keys(original) as (keyof SimulationValues)[]).filter(
    (k) => original[k] !== current[k]
  );

  return (
    <div className="animate-fade-up">
      <PageHeader
        icon={SlidersHorizontal}
        title="Impact Simulator"
        subtitle="Adjust lifestyle inputs and watch the estimated system indicators respond in real time"
        actions={
          <>
            <button type="button" className="btn-ghost" onClick={loadFromJournal}>
              <Wand2 className="h-4 w-4" /> Load today's data
            </button>
            <button type="button" className="btn-ghost" onClick={reset} disabled={!dirty}>
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Controls */}
        <div className="glass-card space-y-6 p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-white">Simulate a different day</h3>
            {dirty && <span className="stat-chip border-amber-400/40 text-amber-300">Modified</span>}
          </div>

          <Slider icon={Moon} label="Sleep duration" value={current.sleepHours} onChange={(v) => setModified({ ...current, sleepHours: v })}
            min={0} max={12} step={0.5} unit="h" originalValue={original.sleepHours} />
          <Slider icon={Activity} label="Exercise" value={current.exerciseMinutes} onChange={(v) => setModified({ ...current, exerciseMinutes: v })}
            min={0} max={120} step={5} unit="min" originalValue={original.exerciseMinutes} />
          <Slider icon={Droplets} label="Water intake" value={current.waterLitres} onChange={(v) => setModified({ ...current, waterLitres: v })}
            min={0} max={4} step={0.1} unit="L" originalValue={original.waterLitres} decimals={1} />
          <Slider icon={Brain} label="Stress level" value={current.stressLevel} onChange={(v) => setModified({ ...current, stressLevel: v })}
            min={1} max={5} step={1} unit="/5" originalValue={original.stressLevel} />
          <Slider icon={Dumbbell} label="Protein estimate" value={current.proteinEstimate} onChange={(v) => setModified({ ...current, proteinEstimate: v })}
            min={0} max={200} step={5} unit="g" originalValue={original.proteinEstimate} />
          <Slider icon={Apple} label="Fibre estimate" value={current.fibreEstimate} onChange={(v) => setModified({ ...current, fibreEstimate: v })}
            min={0} max={60} step={1} unit="g" originalValue={original.fibreEstimate} />
          <Slider icon={Timer} label="Sedentary time" value={current.sedentaryHours} onChange={(v) => setModified({ ...current, sedentaryHours: v })}
            min={0} max={16} step={0.5} unit="h" originalValue={original.sedentaryHours} />
        </div>

        {/* Results */}
        <div className="space-y-6 lg:col-span-3">
          {/* Side-by-side comparison */}
          <div className="glass-card p-6">
            <h3 className="mb-4 font-display font-semibold text-white">Side-by-side comparison</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-slate-400">
                    <th className="pb-2 pr-4 font-medium">Factor</th>
                    <th className="pb-2 pr-4 font-medium">Original</th>
                    <th className="pb-2 pr-4 font-medium">Modified</th>
                    <th className="pb-2 font-medium">Change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-700">
                  {(
                    [
                      ['sleepHours', 'Sleep', 'h', 1],
                      ['exerciseMinutes', 'Exercise', 'min', 0],
                      ['waterLitres', 'Water', 'L', 1],
                      ['stressLevel', 'Stress', '/5', 0],
                      ['proteinEstimate', 'Protein', 'g', 0],
                      ['fibreEstimate', 'Fibre', 'g', 0],
                      ['sedentaryHours', 'Sedentary', 'h', 1],
                    ] as [keyof SimulationValues, string, string, number][]
                  ).map(([key, label, unit, decimals]) => {
                    const o = original[key];
                    const c = current[key];
                    const diff = c - o;
                    return (
                      <tr key={key} className={diff !== 0 ? 'bg-cyan-400/5' : ''}>
                        <td className="py-2.5 pr-4 text-slate-300">{label}</td>
                        <td className="py-2.5 pr-4 text-slate-400">{o} {unit}</td>
                        <td className="py-2.5 pr-4 font-semibold text-white">{Number(c.toFixed(decimals))} {unit}</td>
                        <td className="py-2.5">
                          {diff === 0 ? (
                            <span className="inline-flex items-center gap-1 text-slate-500"><Minus className="h-3.5 w-3.5" /> —</span>
                          ) : (
                            <span className={`inline-flex items-center gap-1 font-medium ${key === 'stressLevel' || key === 'sedentaryHours' ? (diff < 0 ? 'text-emerald-400' : 'text-rose-400') : diff > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {diff > 0 ? '+' : ''}{Number(diff.toFixed(decimals))} {unit}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Charts */}
          <div className="glass-card p-6">
            <h3 className="mb-4 font-display font-semibold text-white">Estimated system indicators</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#16304f" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} interval={0} angle={-16} dy={8} height={50} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: '#0a1a33', border: '1px solid rgba(34,211,238,0.3)', borderRadius: 12, color: '#e2e8f0' }}
                  />
                  <Legend wrapperStyle={{ color: '#94a3b8' }} />
                  <ReferenceLine y={0} stroke="#334155" />
                  <Bar dataKey="Before" fill="#475569" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="After" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Affected systems with explanations */}
          <div className="space-y-3">
            <h3 className="font-display font-semibold text-white">Systems affected by this change</h3>
            {result.impacts.map((imp) => {
              const meta = systemById(imp.system);
              const Trend = imp.direction === 'improving' ? TrendingUp : imp.direction === 'declining' ? TrendingDown : Minus;
              const color = imp.direction === 'improving' ? 'text-emerald-400' : imp.direction === 'declining' ? 'text-rose-400' : 'text-slate-400';
              return (
                <div key={imp.system} className="glass-card glass-card-hover flex items-start gap-4 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: `${meta.color}1a`, color: meta.color }}>
                    <Trend className={`h-5 w-5 ${color}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-white">{meta.name}</p>
                      <span className={`text-sm font-semibold ${color}`}>
                        {imp.delta > 0 ? '+' : ''}{imp.delta} pts
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{imp.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {changedFactors.length === 0 && (
            <p className="text-center text-sm text-slate-400">
              Move any slider to simulate a lifestyle change and compare it against your baseline.
            </p>
          )}
        </div>
      </div>

      <div className="mt-6">
        <EducationalNote>
          This simulator provides educational estimates based on general lifestyle–health associations, not
          predictions of your actual physiology. Changing a slider does not guarantee a specific improvement —
          it shows how lifestyle patterns are commonly linked with body systems in population research.
        </EducationalNote>
      </div>
    </div>
  );
}

function Slider({
  icon: Icon, label, value, onChange, min, max, step, unit, originalValue, decimals = 0,
}: {
  icon: typeof Moon;
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  unit: string;
  originalValue: number;
  decimals?: number;
}) {
  const changed = value !== originalValue;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <Icon className="h-4 w-4 text-cyan-300" /> {label}
        </span>
        <span className="flex items-baseline gap-2">
          {changed && (
            <span className="text-[11px] text-slate-500 line-through">
              {Number(originalValue.toFixed(decimals))}{unit}
            </span>
          )}
          <span className={`font-display text-sm font-bold ${changed ? 'text-cyan-300' : 'text-slate-200'}`}>
            {Number(value.toFixed(decimals))}{unit}
          </span>
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
