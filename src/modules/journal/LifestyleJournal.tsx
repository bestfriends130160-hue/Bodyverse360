import { useEffect, useMemo, useState } from 'react';
import {
  NotebookPen, Save, Trash2, Moon, UtensilsCrossed, Droplets, Activity, Brain,
  Plus, X, ChevronLeft, ChevronRight,
} from 'lucide-react';
import type { MealType, DailyEntry } from '../../data/types';
import { emptyEntry, useStore } from '../../data/store';
import { formatDateLabel, todayISO } from '../../data/demoData';
import { PageHeader, EducationalNote, DemoBadge } from '../../components/PageHeader';

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

interface MealDraft {
  type: MealType;
  items: string;
}

export default function LifestyleJournal() {
  const { entries, getEntry, saveEntry, deleteEntry, isDemo } = useStore();
  const [date, setDate] = useState(todayISO());
  const [meals, setMeals] = useState<MealDraft[]>([]);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState<DailyEntry>(() => emptyEntry());

  const existing = useMemo(() => getEntry(date), [date, getEntry]);

  useEffect(() => {
    const e = existing ?? emptyEntry(date);
    setForm(e);
    setMeals(e.meals.length ? e.meals.map((m) => ({ ...m })) : [{ type: 'breakfast', items: '' }]);
    setSaved(false);
  }, [date, existing]);

  const set = <K extends keyof DailyEntry>(key: K, value: DailyEntry[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const validSleep = form.sleepHours >= 0 && form.sleepHours <= 14;
  const validWater = form.waterLitres >= 0 && form.waterLitres <= 8;
  const validMinutes = form.exerciseMinutes >= 0 && form.exerciseMinutes <= 300;
  const isValid = validSleep && validWater && validMinutes && date !== '';

  const handleSave = () => {
    if (!isValid) return;
    saveEntry({ ...form, date, meals: meals.filter((m) => m.items.trim() !== '') });
    setSaved(true);
    setTimeout(() => setSaved(false), 2400);
  };

  const handleDelete = () => {
    if (existing) deleteEntry(existing.id);
  };

  const shiftDay = (delta: number) => {
    const d = new Date(date + 'T12:00:00');
    d.setDate(d.getDate() + delta);
    const iso = d.toISOString().slice(0, 10);
    if (iso <= todayISO()) setDate(iso);
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        icon={NotebookPen}
        title="Lifestyle Journal"
        subtitle="Record your day — every entry updates your Twin, dashboard and insights"
        actions={isDemo ? <DemoBadge /> : undefined}
      />

      {/* Date navigation */}
      <div className="glass-card mb-6 flex items-center justify-between gap-3 p-4">
        <button type="button" className="btn-ghost px-3" onClick={() => shiftDay(-1)} aria-label="Previous day">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="text-center">
          <p className="font-display font-semibold text-white">{formatDateLabel(date)}</p>
          <p className="text-xs text-slate-400">
            {date === todayISO() ? 'Today' : existing ? 'Past entry — editing' : 'No entry yet'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            max={todayISO()}
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            className="input-field hidden w-40 sm:block"
            aria-label="Pick a date"
          />
          <button
            type="button"
            className="btn-ghost px-3"
            onClick={() => shiftDay(1)}
            disabled={date >= todayISO()}
            aria-label="Next day"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sleep */}
        <Section icon={Moon} title="Sleep" accent="text-indigo-300">
          <div className="grid grid-cols-2 gap-4">
            <Field label={`Sleep duration — ${form.sleepHours} h`} hint={!validSleep ? 'Enter 0–14 h' : undefined}>
              <input type="range" min={0} max={12} step={0.5} value={form.sleepHours}
                onChange={(e) => set('sleepHours', Number(e.target.value))} />
            </Field>
            <Field label={`Sleep quality — ${form.sleepQuality}/5`}>
              <input type="range" min={1} max={5} step={1} value={form.sleepQuality}
                onChange={(e) => set('sleepQuality', Number(e.target.value))} />
            </Field>
            <Field label="Bedtime">
              <input type="time" value={form.bedtime} onChange={(e) => set('bedtime', e.target.value)} className="input-field" />
            </Field>
            <Field label="Wake-up time">
              <input type="time" value={form.wakeTime} onChange={(e) => set('wakeTime', e.target.value)} className="input-field" />
            </Field>
          </div>
        </Section>

        {/* Nutrition */}
        <Section icon={UtensilsCrossed} title="Nutrition" accent="text-amber-300">
          <div className="space-y-3">
            {meals.map((meal, i) => (
              <div key={i} className="flex gap-2">
                <select
                  value={meal.type}
                  onChange={(e) => setMeals((ms) => ms.map((m, j) => (j === i ? { ...m, type: e.target.value as MealType } : m)))}
                  className="input-field w-32"
                  aria-label="Meal type"
                >
                  {MEAL_TYPES.map((t) => (
                    <option key={t} value={t} className="capitalize">{t}</option>
                  ))}
                </select>
                <input
                  value={meal.items}
                  onChange={(e) => setMeals((ms) => ms.map((m, j) => (j === i ? { ...m, items: e.target.value } : m)))}
                  placeholder="Food items…"
                  className="input-field flex-1"
                />
                <button type="button" onClick={() => setMeals((ms) => ms.filter((_, j) => j !== i))}
                  className="rounded-lg px-2 text-slate-500 hover:text-rose-400" aria-label="Remove meal">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button type="button" className="btn-ghost w-full" onClick={() => setMeals((ms) => [...ms, { type: 'snack', items: '' }])}>
              <Plus className="h-4 w-4" /> Add meal
            </button>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Field label={`Protein — ${form.proteinEstimate} g`}>
              <input type="range" min={0} max={200} step={5} value={form.proteinEstimate}
                onChange={(e) => set('proteinEstimate', Number(e.target.value))} />
            </Field>
            <Field label={`Fibre — ${form.fibreEstimate} g`}>
              <input type="range" min={0} max={60} step={1} value={form.fibreEstimate}
                onChange={(e) => set('fibreEstimate', Number(e.target.value))} />
            </Field>
            <Field label={`Overall quality — ${form.nutritionQuality}/5`}>
              <input type="range" min={1} max={5} value={form.nutritionQuality}
                onChange={(e) => set('nutritionQuality', Number(e.target.value))} />
            </Field>
          </div>
        </Section>

        {/* Hydration */}
        <Section icon={Droplets} title="Hydration" accent="text-sky-300">
          <div className="grid grid-cols-2 gap-4">
            <Field label={`Water intake — ${form.waterLitres.toFixed(1)} L`} hint={!validWater ? 'Enter 0–8 L' : undefined}>
              <input type="range" min={0} max={5} step={0.1} value={form.waterLitres}
                onChange={(e) => set('waterLitres', Number(e.target.value))} />
            </Field>
            <Field label={`Daily goal — ${form.waterGoal.toFixed(1)} L`}>
              <input type="range" min={1} max={4} step={0.1} value={form.waterGoal}
                onChange={(e) => set('waterGoal', Number(e.target.value))} />
            </Field>
          </div>
        </Section>

        {/* Activity */}
        <Section icon={Activity} title="Physical Activity" accent="text-rose-300">
          <div className="grid grid-cols-2 gap-4">
            <Field label={`Duration — ${form.exerciseMinutes} min`} hint={!validMinutes ? 'Enter 0–300 min' : undefined}>
              <input type="range" min={0} max={120} step={5} value={form.exerciseMinutes}
                onChange={(e) => set('exerciseMinutes', Number(e.target.value))} />
            </Field>
            <Field label="Activity type">
              <input value={form.exerciseType} onChange={(e) => set('exerciseType', e.target.value)}
                placeholder="e.g. Running" className="input-field" />
            </Field>
            <Field label="Intensity">
              <select value={form.exerciseIntensity} onChange={(e) => set('exerciseIntensity', e.target.value as DailyEntry['exerciseIntensity'])}
                className="input-field">
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
              </select>
            </Field>
            <Field label={`Sedentary time — ${form.sedentaryHours} h`}>
              <input type="range" min={0} max={16} step={0.5} value={form.sedentaryHours}
                onChange={(e) => set('sedentaryHours', Number(e.target.value))} />
            </Field>
          </div>
        </Section>

        {/* Mental */}
        <Section icon={Brain} title="Mental Well-being" accent="text-cyan-300">
          <div className="grid grid-cols-2 gap-4">
            <Field label={`Stress level — ${form.stressLevel}/5`}>
              <input type="range" min={1} max={5} value={form.stressLevel}
                onChange={(e) => set('stressLevel', Number(e.target.value))} />
            </Field>
            <Field label={`Mood — ${form.mood}/5`}>
              <input type="range" min={1} max={5} value={form.mood}
                onChange={(e) => set('mood', Number(e.target.value))} />
            </Field>
            <Field label={`Relaxation — ${form.relaxationMinutes} min`}>
              <input type="range" min={0} max={120} step={5} value={form.relaxationMinutes}
                onChange={(e) => set('relaxationMinutes', Number(e.target.value))} />
            </Field>
            <Field label="Relaxation activities">
              <input value={form.relaxationActivities} onChange={(e) => set('relaxationActivities', e.target.value)}
                placeholder="e.g. Reading, breathing" className="input-field" />
            </Field>
          </div>
        </Section>

        {/* Save */}
        <div className="glass-card flex flex-col justify-between gap-4 p-5 sm:col-span-2 lg:col-span-1">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Save this day</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Saving updates your dashboard, Digital Twin indicators and progress charts instantly.
              Entries are stored on this device.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn-primary" onClick={handleSave} disabled={!isValid}>
              <Save className="h-4 w-4" />
              {existing ? 'Update entry' : 'Save entry'}
            </button>
            {existing && (
              <button type="button" className="btn-ghost text-rose-300 hover:text-rose-200" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            )}
            {saved && <span className="text-sm font-medium text-emerald-400">Saved — modules updated</span>}
          </div>
        </div>
      </div>

      {/* Recent entries */}
      <div className="glass-card mt-6 p-5">
        <h3 className="mb-3 font-display text-lg font-semibold text-white">Recorded days ({entries.length})</h3>
        {entries.length === 0 ? (
          <p className="text-sm text-slate-400">No entries yet — save your first day above.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {entries.slice(0, 9).map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setDate(e.date)}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                  e.date === date
                    ? 'border-cyan-400/50 bg-cyan-400/10'
                    : 'border-navy-700 bg-navy-900/60 hover:border-cyan-400/30'
                }`}
              >
                <div>
                  <p className="text-sm font-medium text-white">{formatDateLabel(e.date)}</p>
                  <p className="text-[11px] text-slate-400">
                    {e.sleepHours} h sleep · {e.waterLitres} L · {e.exerciseMinutes} min · stress {e.stressLevel}/5
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6">
        <EducationalNote>
          The journal stores your self-reported lifestyle information only. It does not collect medical records or
          sensitive personal data, and nothing is sent to an external service — your entries stay in this browser.
        </EducationalNote>
      </div>
    </div>
  );
}

function Section({
  icon: Icon, title, accent, children,
}: { icon: typeof Moon; title: string; accent: string; children: React.ReactNode }) {
  return (
    <div className="glass-card p-5">
      <div className="mb-4 flex items-center gap-2">
        <Icon className={`h-5 w-5 ${accent}`} />
        <h3 className="font-display font-semibold text-white">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-slate-300">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-amber-400">{hint}</span>}
    </label>
  );
}
