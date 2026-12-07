import type { DailyEntry, SystemId, SystemIndicators } from '../data/types';

/**
 * BODYVERSE rule engine — transparent, educational estimates.
 * All outputs are educational indicators (0-100), not medical measurements.
 */

export interface SystemMeta {
  id: SystemId;
  name: string;
  icon: string;
  color: string;
  description: string;
  lifestyleFactors: string[];
  positiveAssociations: string[];
  negativeAssociations: string[];
  evidence: string[];
  position: { x: number; y: number };
}

export const BODY_SYSTEMS: SystemMeta[] = [
  {
    id: 'muscular',
    name: 'Muscular System',
    icon: 'Dumbbell',
    color: '#f97316',
    description:
      'Over 600 skeletal muscles that enable movement, maintain posture and act as the body\'s main protein reservoir. Muscles adapt to the demands placed on them and to the nutrients available for repair.',
    lifestyleFactors: ['Protein intake', 'Resistance & aerobic exercise', 'Sedentary time', 'Sleep', 'Hydration'],
    positiveAssociations: [
      'Regular resistance and aerobic exercise stimulates muscle maintenance and adaptation.',
      'Adequate protein across the day supports muscle repair after activity.',
      'Sufficient sleep supports recovery processes after exercise.',
    ],
    negativeAssociations: [
      'Prolonged inactivity is associated with gradual muscle loss, even in young adults.',
      'Low protein intake may limit the body\'s ability to maintain muscle tissue.',
      'Dehydration can reduce muscular performance during activity.',
    ],
    evidence: [
      'Physical Activity Guidelines for Americans, 2nd ed. (2018) — muscle-strengthening activity on 2+ days/week.',
      'WHO Guidelines on physical activity and sedentary behaviour (2020).',
      'Protein recommendations for active adults: 1.0–1.6 g/kg/day (position stands of sports-nutrition societies).',
    ],
    position: { x: 0, y: 0.02 },
  },
  {
    id: 'cardiovascular',
    name: 'Cardiovascular System',
    icon: 'HeartPulse',
    color: '#f43f5e',
    description:
      'The heart and blood vessels that circulate oxygen and nutrients throughout the body. This system adapts remarkably to aerobic exercise and is sensitive to hydration, stress and activity patterns.',
    lifestyleFactors: ['Aerobic exercise', 'Hydration', 'Stress', 'Sedentary time', 'Sleep'],
    positiveAssociations: [
      'Regular moderate aerobic activity is consistently associated with better cardiovascular fitness.',
      'Good hydration supports normal blood volume and circulation.',
      'Managing stress is associated with healthier blood-pressure patterns.',
    ],
    negativeAssociations: [
      'Long periods of uninterrupted sitting are associated with reduced vascular function.',
      'Chronic stress keeps the body in a heightened sympathetic state.',
      'Very short sleep is associated with increased cardiovascular strain over time.',
    ],
    evidence: [
      'WHO Guidelines on physical activity and sedentary behaviour (2020): 150–300 min moderate activity/week.',
      'American Heart Association lifestyle statements.',
      'Sedentary behaviour and vascular health — systematic reviews (2019).',
    ],
    position: { x: 0.02, y: -0.16 },
  },
  {
    id: 'respiratory',
    name: 'Respiratory System',
    icon: 'Wind',
    color: '#38bdf8',
    description:
      'The lungs and airways that exchange oxygen and carbon dioxide. Breathing capacity and breathing patterns respond strongly to aerobic conditioning, posture and stress levels.',
    lifestyleFactors: ['Aerobic exercise', 'Stress & breathing patterns', 'Hydration', 'Sedentary posture'],
    positiveAssociations: [
      'Aerobic exercise challenges the lungs and is associated with improved breathing efficiency.',
      'Slow, relaxed breathing activates the body\'s rest-and-digest response.',
      'Good posture during the day gives the lungs room to expand.',
    ],
    negativeAssociations: [
      'High stress often leads to shallow, rapid chest breathing.',
      'A fully sedentary day provides little stimulus for the respiratory system.',
      'Dehydration can make airway surfaces feel dry and irritated.',
    ],
    evidence: [
      'ACSM Guidelines for Exercise Testing and Prescription.',
      'Slow-breathing and autonomic-nervous-system research (2018 meta-analysis).',
    ],
    position: { x: -0.02, y: -0.06 },
  },
  {
    id: 'digestive',
    name: 'Digestive System',
    icon: 'Apple',
    color: '#fbbf24',
    description:
      'The stomach and intestines that break down food and host the gut microbiome. Fibre, hydration, stress and meal habits all influence how comfortable and effective digestion feels.',
    lifestyleFactors: ['Fibre intake', 'Hydration', 'Meal quality & regularity', 'Stress'],
    positiveAssociations: [
      'Dietary fibre feeds beneficial gut bacteria and supports regular digestion.',
      'Drinking enough water helps fibre do its job properly.',
      'Eating in a relaxed state supports comfortable digestion.',
    ],
    negativeAssociations: [
      'Low fibre intake is associated with sluggish digestion.',
      'High stress can disrupt normal gut motility (the gut–brain axis).',
      'Skipping meals or erratic eating patterns may cause digestive discomfort.',
    ],
    evidence: [
      'Dietary Guidelines for Americans: 25–38 g fibre/day.',
      'Gut–microbiota and fibre research (Makki et al., 2018).',
      'Brain–gut axis reviews (2020).',
    ],
    position: { x: 0, y: 0.1 },
  },
  {
    id: 'skeletal',
    name: 'Skeletal System',
    icon: 'Bone',
    color: '#e2e8f0',
    description:
      '206 bones plus joints that provide structure, protect organs and store minerals. Bone tissue is living and remodels in response to loading, nutrition and rest.',
    lifestyleFactors: ['Weight-bearing exercise', 'Protein & overall nutrition', 'Hydration', 'Sleep'],
    positiveAssociations: [
      'Weight-bearing and resistance activity stimulates bone maintenance.',
      'Adequate protein and minerals in a balanced diet support bone tissue.',
      'Enough sleep supports the hormonal balance involved in bone remodelling.',
    ],
    negativeAssociations: [
      'A highly sedentary lifestyle removes the loading stimulus bones need.',
      'Consistently poor nutrition can affect bone-mineral maintenance over time.',
    ],
    evidence: [
      'International Osteoporosis Foundation lifestyle recommendations.',
      'Mechanical loading and bone remodelling (Wolff\'s law literature).',
    ],
    position: { x: 0.03, y: 0.24 },
  },
  {
    id: 'nervous',
    name: 'Nervous System',
    icon: 'Brain',
    color: '#22d3ee',
    description:
      'The brain, spinal cord and nerves that coordinate everything you feel, think and do. Sleep, stress and recovery have a direct, daily-visible relationship with this system.',
    lifestyleFactors: ['Sleep duration & quality', 'Stress', 'Relaxation practice', 'Hydration', 'Exercise'],
    positiveAssociations: [
      '7–9 hours of sleep supports memory consolidation and daytime focus.',
      'Regular relaxation practice is associated with a calmer stress response.',
      'Exercise increases blood flow to the brain and is linked with better mood.',
    ],
    negativeAssociations: [
      'Short or broken sleep impairs attention, mood and next-day reaction time.',
      'Chronic stress keeps the nervous system in fight-or-flight mode.',
      'Dehydration is associated with headaches and reduced concentration.',
    ],
    evidence: [
      'National Sleep Foundation recommendations (7–9 h for adults).',
      'Walker, "Why We Sleep" (2017) — sleep and cognition literature.',
      'Exercise and mental-health meta-analyses (2019).',
    ],
    position: { x: 0, y: -0.3 },
  },
];

export function systemById(id: SystemId): SystemMeta {
  return BODY_SYSTEMS.find((s) => s.id === id) ?? BODY_SYSTEMS[0];
}

const clamp = (v: number, min = 0, max = 100) => Math.min(max, Math.max(min, v));

/**
 * Estimated lifestyle indicators per system (0–100), derived from a day's entries.
 * These are educational indicators of *lifestyle support*, not organ health.
 */
export function computeIndicators(entries: DailyEntry[], window = 7): SystemIndicators {
  const recent = entries.slice(0, window);
  if (recent.length === 0) {
    return { muscular: 50, cardiovascular: 50, respiratory: 50, digestive: 50, skeletal: 50, nervous: 50 };
  }
  const n = recent.length;
  const avg = (pick: (e: DailyEntry) => number) => recent.reduce((s, e) => s + pick(e), 0) / n;

  const sleep = avg((e) => e.sleepHours);
  const sleepQ = avg((e) => e.sleepQuality);
  const water = avg((e) => e.waterLitres);
  const exMin = avg((e) => e.exerciseMinutes);
  const sedentary = avg((e) => e.sedentaryHours);
  const protein = avg((e) => e.proteinEstimate);
  const fibre = avg((e) => e.fibreEstimate);
  const nutritionQ = avg((e) => e.nutritionQuality);
  const stress = avg((e) => e.stressLevel);

  const sleepScore = clamp(((sleep / 8) * 65 + (sleepQ / 5) * 35) * 1.0);
  const exScore = clamp((Math.min(exMin, 60) / 60) * 80 + (sedentary <= 6 ? 20 : sedentary <= 8 ? 10 : 0));
  const stressScore = clamp((6 - stress) * 20);
  const waterScore = clamp((water / 2.5) * 100);
  const proteinScore = clamp((protein / 100) * 100);
  const fibreScore = clamp((fibre / 30) * 100);
  const nutritionScore = clamp((nutritionQ / 5) * 100);
  const moveLoad = clamp(exScore * 0.6 + (100 - clamp((sedentary / 12) * 100)) * 0.4);

  return {
    muscular: clamp(proteinScore * 0.35 + exScore * 0.35 + sleepScore * 0.2 + waterScore * 0.1),
    cardiovascular: clamp(exScore * 0.45 + moveLoad * 0.25 + stressScore * 0.15 + waterScore * 0.1 + sleepScore * 0.05),
    respiratory: clamp(exScore * 0.45 + stressScore * 0.3 + waterScore * 0.15 + moveLoad * 0.1),
    digestive: clamp(fibreScore * 0.4 + nutritionScore * 0.25 + waterScore * 0.25 + stressScore * 0.1),
    skeletal: clamp(exScore * 0.4 + proteinScore * 0.25 + sleepScore * 0.2 + nutritionScore * 0.15),
    nervous: clamp(sleepScore * 0.45 + stressScore * 0.3 + exScore * 0.1 + waterScore * 0.1 + (avg((e) => e.mood) / 5) * 5),
  };
}

export function indicatorBand(value: number): { label: string; color: string } {
  if (value >= 75) return { label: 'Well supported', color: '#34d399' };
  if (value >= 55) return { label: 'Moderately supported', color: '#fbbf24' };
  if (value >= 35) return { label: 'Needs attention', color: '#fb923c' };
  return { label: 'Low support', color: '#f43f5e' };
}
