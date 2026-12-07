import type { DailyEntry, SimulationValues, SystemId, SystemIndicators } from '../data/types';
import { computeIndicators } from './bodyRules';

/**
 * Impact engine — compares two lifestyle states and explains,
 * with transparent rules, which body systems the change relates to.
 * Everything here is an educational estimate, never a medical prediction.
 */

export interface FactorStatus {
  key: string;
  label: string;
  value: number;
  unit: string;
  status: 'good' | 'fair' | 'poor';
  note: string;
}

export interface SystemImpact {
  system: SystemId;
  delta: number; // change in estimated indicator
  direction: 'improving' | 'declining' | 'stable';
  explanation: string;
}

export interface ImpactResult {
  originalIndicators: SystemIndicators;
  modifiedIndicators: SystemIndicators;
  impacts: SystemImpact[];
  overallDelta: number;
  biggestWinner?: SystemImpact;
  biggestLoser?: SystemImpact;
}

function entryToValues(e: DailyEntry | undefined): SimulationValues {
  return {
    sleepHours: e?.sleepHours ?? 7,
    exerciseMinutes: e?.exerciseMinutes ?? 30,
    waterLitres: e?.waterLitres ?? 2,
    stressLevel: e?.stressLevel ?? 3,
    proteinEstimate: e?.proteinEstimate ?? 80,
    fibreEstimate: e?.fibreEstimate ?? 25,
    sedentaryHours: e?.sedentaryHours ?? 8,
  };
}

export function entryStatuses(e: DailyEntry | undefined): FactorStatus[] {
  const v = entryToValues(e);
  return valueStatuses(v, e?.waterGoal ?? 2.5);
}

export function valueStatuses(v: SimulationValues, waterGoal = 2.5): FactorStatus[] {
  const band = (val: number, good: number, fair: number): FactorStatus['status'] =>
    val >= good ? 'good' : val >= fair ? 'fair' : 'poor';

  const sleep = band(v.sleepHours, 7, 6);
  const water = band(v.waterLitres, waterGoal, waterGoal * 0.7);
  const ex = band(v.exerciseMinutes, 30, 15);
  const sed = v.sedentaryHours <= 6 ? 'good' : v.sedentaryHours <= 9 ? 'fair' : 'poor';
  const stress = v.stressLevel <= 2 ? 'good' : v.stressLevel <= 3 ? 'fair' : 'poor';
  const protein = band(v.proteinEstimate, 90, 60);
  const fibre = band(v.fibreEstimate, 28, 18);

  return [
    {
      key: 'sleepHours',
      label: 'Sleep',
      value: v.sleepHours,
      unit: 'h',
      status: sleep,
      note:
        sleep === 'good'
          ? 'In the 7–9 h range associated with good daytime function.'
          : sleep === 'fair'
            ? 'Slightly below the commonly recommended 7–9 h.'
            : 'Short sleep is linked with reduced focus and recovery.',
    },
    {
      key: 'exerciseMinutes',
      label: 'Exercise',
      value: v.exerciseMinutes,
      unit: 'min',
      status: ex,
      note:
        ex === 'good'
          ? 'Meets a meaningful daily activity dose.'
          : ex === 'fair'
            ? 'Some movement — a bit more would help.'
            : 'Very little activity recorded for the day.',
    },
    {
      key: 'waterLitres',
      label: 'Hydration',
      value: v.waterLitres,
      unit: 'L',
      status: water,
      note:
        water === 'good'
          ? 'At or above your daily water goal.'
          : water === 'fair'
            ? 'Slightly below your water goal.'
            : 'Well below your water goal.',
    },
    {
      key: 'stressLevel',
      label: 'Stress',
      value: v.stressLevel,
      unit: '/5',
      status: stress,
      note:
        stress === 'good'
          ? 'Low reported stress supports recovery.'
          : stress === 'fair'
            ? 'Moderate stress — relaxation time may help.'
            : 'High stress affects sleep, focus and digestion.',
    },
    {
      key: 'proteinEstimate',
      label: 'Protein',
      value: v.proteinEstimate,
      unit: 'g',
      status: protein,
      note:
        protein === 'good'
          ? 'Good protein intake for muscle maintenance.'
          : protein === 'fair'
            ? 'Moderate protein — active days need more.'
            : 'Low protein intake for an active lifestyle.',
    },
    {
      key: 'fibreEstimate',
      label: 'Fibre',
      value: v.fibreEstimate,
      unit: 'g',
      status: fibre,
      note:
        fibre === 'good'
          ? 'Meets common fibre guidance (25–38 g/day).'
          : fibre === 'fair'
            ? 'A little below typical fibre guidance.'
            : 'Well below the 25–38 g/day fibre guidance.',
    },
    {
      key: 'sedentaryHours',
      label: 'Sedentary time',
      value: v.sedentaryHours,
      unit: 'h',
      status: sed,
      note:
        sed === 'good'
          ? 'Limited uninterrupted sitting.'
          : sed === 'fair'
            ? 'A fairly seated day — add movement breaks.'
            : 'Long sedentary stretches are linked with stiffness and reduced circulation.',
    },
  ];
}

const SYSTEM_FACTOR_WEIGHTS: Record<SystemId, Partial<Record<keyof SimulationValues, number>>> = {
  muscular: { proteinEstimate: 0.35, exerciseMinutes: 0.35, sleepHours: 0.2, waterLitres: 0.1 },
  cardiovascular: { exerciseMinutes: 0.45, sedentaryHours: 0.25, stressLevel: 0.15, waterLitres: 0.1, sleepHours: 0.05 },
  respiratory: { exerciseMinutes: 0.5, stressLevel: 0.3, waterLitres: 0.2 },
  digestive: { fibreEstimate: 0.45, waterLitres: 0.3, stressLevel: 0.25 },
  skeletal: { exerciseMinutes: 0.4, proteinEstimate: 0.3, sleepHours: 0.3 },
  nervous: { sleepHours: 0.45, stressLevel: 0.35, waterLitres: 0.1, exerciseMinutes: 0.1 },
};

/** Normalise each factor to a 0–100 "support" score. Higher is better. */
function factorScore(factor: keyof SimulationValues, value: number, waterGoal = 2.5): number {
  switch (factor) {
    case 'sleepHours':
      return Math.min(1, value / 8) * 100;
    case 'exerciseMinutes':
      return Math.min(1, value / 60) * 100;
    case 'waterLitres':
      return Math.min(1, value / waterGoal) * 100;
    case 'stressLevel':
      return ((6 - value) / 5) * 100; // lower stress = higher score
    case 'proteinEstimate':
      return Math.min(1, value / 100) * 100;
    case 'fibreEstimate':
      return Math.min(1, value / 30) * 100;
    case 'sedentaryHours':
      return Math.max(0, 1 - value / 12) * 100; // more sitting = lower score
  }
}

function systemScore(system: SystemId, v: SimulationValues, waterGoal: number): number {
  const weights = SYSTEM_FACTOR_WEIGHTS[system];
  let total = 0;
  let weightSum = 0;
  for (const [factor, w] of Object.entries(weights)) {
    const key = factor as keyof SimulationValues;
    total += factorScore(key, v[key], waterGoal) * (w ?? 0);
    weightSum += w ?? 0;
  }
  return weightSum > 0 ? total / weightSum : 50;
}

const EXPLANATIONS: Record<SystemId, { up: string; down: string }> = {
  muscular: {
    up:
      'More protein, activity and sleep give your muscles the raw material, the stimulus and the recovery window they use for maintenance and repair.',
    down:
      'With less protein, movement or sleep, the muscular system gets a weaker maintenance signal — over time this pattern is associated with gradual strength loss.',
  },
  cardiovascular: {
    up:
      'Aerobic movement, less sitting and lower stress are the classic inputs associated with a well-conditioned heart and healthy circulation.',
    down:
      'Less movement, more sitting and higher stress are the pattern most linked with reduced cardiovascular conditioning over time.',
  },
  respiratory: {
    up:
      'Aerobic exercise challenges your breathing muscles and lung capacity, while lower stress encourages slower, deeper breathing patterns.',
    down:
      'Without aerobic stimulus, and with stress driving shallow chest breathing, the respiratory system gets little conditioning input.',
  },
  digestive: {
    up:
      'Fibre, water and calmer meals are the three inputs most associated with comfortable, regular digestion and a healthy gut microbiome.',
    down:
      'Low fibre and dehydration are the most common contributors to sluggish digestion; stress can also disrupt gut rhythm.',
  },
  skeletal: {
    up:
      'Weight-bearing activity, adequate protein and good sleep provide the loading and building blocks bone tissue uses to maintain itself.',
    down:
      'Bones remodel in response to load — a lighter, more sedentary routine with less protein gives them less reason to stay dense.',
  },
  nervous: {
    up:
      'Sleep is the nervous system\'s recovery window — protecting it, lowering stress and staying hydrated supports focus, mood and reaction time.',
    down:
      'Short sleep and high stress are the fastest-acting inputs on the nervous system: expect reduced focus and a more reactive stress response.',
  },
};

export function runImpact(
  original: SimulationValues,
  modified: SimulationValues,
  waterGoal = 2.5
): ImpactResult {
  const systems: SystemId[] = ['muscular', 'cardiovascular', 'respiratory', 'digestive', 'skeletal', 'nervous'];

  const originalIndicators = {} as SystemIndicators;
  const modifiedIndicators = {} as SystemIndicators;
  for (const s of systems) {
    originalIndicators[s] = Math.round(systemScore(s, original, waterGoal));
    modifiedIndicators[s] = Math.round(systemScore(s, modified, waterGoal));
  }

  const impacts: SystemImpact[] = systems
    .map((s) => {
      const delta = modifiedIndicators[s] - originalIndicators[s];
      return {
        system: s,
        delta,
        direction: delta >= 3 ? 'improving' : delta <= -3 ? 'declining' : 'stable',
        explanation: delta >= 0 ? EXPLANATIONS[s].up : EXPLANATIONS[s].down,
      } satisfies SystemImpact;
    })
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

  const overallDelta =
    impacts.reduce((sum, i) => sum + i.delta, 0) / impacts.length;

  return {
    originalIndicators,
    modifiedIndicators,
    impacts,
    overallDelta,
    biggestWinner: impacts.find((i) => i.delta > 0),
    biggestLoser: impacts.find((i) => i.delta < 0),
  };
}

export { entryToValues };

/** Indicator snapshot used across dashboard/twin/progress for a set of entries. */
export function indicatorsFor(entries: DailyEntry[], window = 7): SystemIndicators {
  return computeIndicators(entries, window);
}
