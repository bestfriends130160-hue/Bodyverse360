import { lazy, Suspense, useEffect, useState } from 'react';
import { Brain, HeartPulse, Wind, Apple, Bone, Dumbbell, Info } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { SystemId } from '../../data/types';
import { useStore } from '../../data/store';
import { computeIndicators, indicatorBand, systemById } from '../../engine/bodyRules';
import { systemRecommendation } from '../../engine/recommendations';
import { PageHeader, EducationalNote } from '../../components/PageHeader';
import { CanvasErrorBoundary } from '../../components/CanvasErrorBoundary';
const TwinCanvas = lazy(() => import('./TwinCanvas'));
const AnatomyIllustration = lazy(() => import('./AnatomyIllustration'));

const ICON_MAP: Record<string, LucideIcon> = {
  Dumbbell,
  HeartPulse,
  Wind,
  Apple,
  Bone,
  Brain,
};

interface Props {
  focusSystem?: SystemId | null;
}

export default function DigitalTwin({ focusSystem = null }: Props) {
  const { entries } = useStore();
  const [active, setActive] = useState<SystemId | null>(focusSystem);
  const [hovered, setHovered] = useState<SystemId | null>(null);
  const [mode3d, setMode3d] = useState(true);

  useEffect(() => {
    if (focusSystem) setActive(focusSystem);
  }, [focusSystem]);

  const indicators = computeIndicators(entries, 7);
  const today = entries[0];
  const meta = active ? systemById(active) : null;
  const intensity = active ? indicators[active] / 100 : 1;
  const band = active ? indicatorBand(indicators[active]) : null;

  const ActiveIcon = meta ? ICON_MAP[meta.icon] ?? Brain : Brain;

  return (
    <div className="animate-fade-up">
      <PageHeader
        icon={Brain}
        title="Digital Twin"
        subtitle="Your interactive physiological model — select a system to explore its lifestyle links"
        actions={
          <button
            type="button"
            onClick={() => setMode3d((m) => !m)}
            className="btn-ghost"
          >
            {mode3d ? '2D view' : '3D view'}
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-5">
        {/* 3D / illustration viewer */}
        <div className="lg:col-span-2">
          <div className="glass-card relative h-[440px] overflow-hidden lg:h-[560px]">
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-4">
              <span className="stat-chip">Drag to rotate · scroll to zoom</span>
              {active && (
                <span
                  className="stat-chip"
                  style={{ borderColor: systemById(active).color, color: systemById(active).color }}
                >
                  {systemById(active).name}
                </span>
              )}
            </div>
            <CanvasErrorBoundary
              fallback={
                <Suspense fallback={<LoadingPlaceholder />}>
                  <AnatomyIllustration activeSystem={active} onSelect={setActive} intensity={intensity} />
                </Suspense>
              }
            >
              {mode3d ? (
                <Suspense fallback={<LoadingPlaceholder />}>
                  <TwinCanvas
                    activeSystem={active}
                    hovered={hovered}
                    setHovered={setHovered}
                    onSelect={setActive}
                    intensity={intensity}
                  />
                </Suspense>
              ) : (
                <Suspense fallback={<LoadingPlaceholder />}>
                  <AnatomyIllustration activeSystem={active} onSelect={setActive} intensity={intensity} />
                </Suspense>
              )}
            </CanvasErrorBoundary>
          </div>
        </div>

        {/* System detail */}
        <div className="lg:col-span-3">
          {!meta || !active || !band ? (
            <div className="glass-card flex h-full flex-col items-center justify-center p-10 text-center">
              <Info className="mb-3 h-8 w-8 text-cyan-300" />
              <p className="text-slate-300">Select a system on the model to see its lifestyle story.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="glass-card p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl"
                      style={{ background: `${meta.color}1a`, color: meta.color }}
                    >
                      <ActiveIcon className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">{meta.name}</h2>
                      <p className="text-xs text-slate-400">Lifestyle support indicator</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-3xl font-bold" style={{ color: meta.color }}>
                      {indicators[active]}
                    </p>
                    <p className="text-xs" style={{ color: band.color }}>{band.label}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-300">{meta.description}</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="glass-card p-5">
                  <h3 className="mb-3 text-sm font-semibold text-emerald-300">Supportive lifestyle patterns</h3>
                  <ul className="space-y-2">
                    {meta.positiveAssociations.map((a) => (
                      <li key={a} className="flex gap-2 text-xs leading-relaxed text-slate-300">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="glass-card p-5">
                  <h3 className="mb-3 text-sm font-semibold text-rose-300">Patterns that work against it</h3>
                  <ul className="space-y-2">
                    {meta.negativeAssociations.map((a) => (
                      <li key={a} className="flex gap-2 text-xs leading-relaxed text-slate-300">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {today && (
                <div className="glass-card p-5">
                  <h3 className="mb-2 text-sm font-semibold text-cyan-300">Your recorded data</h3>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Based on your last 7 days of journal entries — sleep {today.sleepHours} h, hydration {today.waterLitres} L,
                    {' '}{today.exerciseMinutes} min activity, stress {today.stressLevel}/5.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {meta.lifestyleFactors.map((f) => (
                      <span key={f} className="stat-chip">{f}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="glass-card p-5">
                <h3 className="mb-2 text-sm font-semibold text-cyan-300">Personalised suggestion</h3>
                <p className="text-sm leading-relaxed text-slate-300">{systemRecommendation(active, today)}</p>
                <div className="mt-4">
                  <h3 className="mb-2 text-sm font-semibold text-slate-300">Evidence references</h3>
                  <ul className="space-y-1">
                    {meta.evidence.map((e) => (
                      <li key={e} className="text-[11px] leading-relaxed text-slate-500">• {e}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <EducationalNote>
          The Digital Twin is an educational model. It illustrates how lifestyle habits are commonly associated with
          body systems — it does not measure, diagnose or display the actual condition of your internal organs.
          Indicators are derived only from the lifestyle data you record.
        </EducationalNote>
      </div>
    </div>
  );
}

function LoadingPlaceholder() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-400/30 border-t-cyan-400" />
        <p className="text-sm text-slate-400">Preparing your digital twin…</p>
      </div>
    </div>
  );
}
