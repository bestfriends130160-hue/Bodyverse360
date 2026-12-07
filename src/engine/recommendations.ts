import type { DailyEntry, SystemId } from '../data/types';
import { entryStatuses } from './impactEngine';
import { systemById } from './bodyRules';

export interface Recommendation {
  id: string;
  icon: string;
  title: string;
  detail: string;
  systems: SystemId[];
  priority: 'high' | 'medium' | 'low';
}

/**
 * Recommendation engine — contextual, practical, non-judgmental habits
 * derived from recorded lifestyle patterns via transparent rules.
 */
export function generateRecommendations(entry: DailyEntry | undefined, recent: DailyEntry[]): Recommendation[] {
  if (!entry) {
    return [
      {
        id: 'start-journal',
        icon: 'NotebookPen',
        title: 'Record your first day',
        detail: 'Log sleep, food, water, movement and stress in the Lifestyle Journal to unlock personalised insights.',
        systems: ['nervous'],
        priority: 'high',
      },
    ];
  }

  const statuses = entryStatuses(entry);
  const statusOf = (key: string) => statuses.find((s) => s.key === key);
  const recs: Recommendation[] = [];
  const recentAvg = (pick: (e: DailyEntry) => number) =>
    recent.length ? recent.reduce((s, e) => s + pick(e), 0) / recent.length : undefined;

  const sleep = statusOf('sleepHours');
  const ex = statusOf('exerciseMinutes');
  const water = statusOf('waterLitres');
  const stress = statusOf('stressLevel');
  const protein = statusOf('proteinEstimate');
  const fibre = statusOf('fibreEstimate');
  const sed = statusOf('sedentaryHours');

  if (sleep && sleep.status !== 'good') {
    recs.push({
      id: 'sleep-window',
      icon: 'MoonStar',
      title: 'Protect a consistent 7–9 h sleep window',
      detail:
        'Your recent sleep averages below the commonly recommended range. A steady bedtime and wake time — even on weekends — is the single highest-leverage habit for focus, recovery and mood.',
      systems: ['nervous', 'muscular'],
      priority: sleep.status === 'poor' ? 'high' : 'medium',
    });
  } else {
    recs.push({
      id: 'sleep-maintain',
      icon: 'MoonStar',
      title: 'Keep your steady sleep rhythm',
      detail:
        'Your sleep duration is in a healthy range. Keeping a consistent schedule is just as valuable as the hours themselves.',
      systems: ['nervous'],
      priority: 'low',
    });
  }

  if (ex && ex.status !== 'good') {
    recs.push({
      id: 'move-more',
      icon: 'Activity',
      title: 'Add a short daily movement block',
      detail:
        'Aim for about 30 minutes of moderate activity most days — a brisk walk counts. Regular movement is the strongest lifestyle input for your cardiovascular and muscular systems.',
      systems: ['cardiovascular', 'muscular', 'respiratory'],
      priority: ex.status === 'poor' ? 'high' : 'medium',
    });
  } else {
    recs.push({
      id: 'move-maintain',
      icon: 'Activity',
      title: 'Maintain your activity habit',
      detail: 'You are meeting a meaningful daily activity dose. Variety — mixing cardio and strength — keeps all systems engaged.',
      systems: ['cardiovascular', 'muscular'],
      priority: 'low',
    });
  }

  if (water && water.status !== 'good') {
    recs.push({
      id: 'hydrate',
      icon: 'Droplets',
      title: 'Keep water within reach',
      detail:
        'Hydration supports circulation, digestion, focus and joint comfort. A bottle on your desk or refilling after each break builds the habit passively.',
      systems: ['digestive', 'cardiovascular', 'nervous'],
      priority: water.status === 'poor' ? 'high' : 'medium',
    });
  }

  if (stress && stress.status === 'poor') {
    recs.push({
      id: 'relax',
      icon: 'Brain',
      title: 'Schedule short recovery breaks',
      detail:
        'Your stress level has been high. Even 10–15 minutes of slow breathing, walking outside or a screen-free pause helps shift the nervous system toward recovery mode.',
      systems: ['nervous', 'digestive', 'cardiovascular'],
      priority: 'high',
    });
  }

  if (protein && protein.status !== 'good') {
    recs.push({
      id: 'protein',
      icon: 'Dumbbell',
      title: 'Spread protein across your meals',
      detail:
        'Your protein estimate is on the lower side. Including a protein source at each meal — eggs, dairy, legumes, fish or meat — supports muscle maintenance, especially on active days.',
      systems: ['muscular', 'skeletal'],
      priority: 'medium',
    });
  }

  if (fibre && fibre.status !== 'good') {
    recs.push({
      id: 'fibre',
      icon: 'Apple',
      title: 'Add one fibre-rich food per meal',
      detail:
        'Vegetables, whole grains, fruit, legumes or nuts. Fibre feeds your gut microbiome and supports regular digestion — most adults do well with 25–38 g per day.',
      systems: ['digestive'],
      priority: 'medium',
    });
  }

  if (sed && sed.status !== 'good') {
    recs.push({
      id: 'breaks',
      icon: 'Timer',
      title: 'Break up long sitting periods',
      detail:
        'Standing or walking for 2–3 minutes every 45–60 minutes supports circulation, posture and focus on long seated days.',
      systems: ['cardiovascular', 'skeletal'],
      priority: sed.status === 'poor' ? 'medium' : 'low',
    });
  }

  const avgSleep = recentAvg((e) => e.sleepHours);
  if (avgSleep !== undefined && recent.length >= 5) {
    recs.push({
      id: 'consistency',
      icon: 'LineChart',
      title: 'Watch the weekly pattern, not single days',
      detail:
        'Your 7-day averages matter more than any one day. The Progress tab shows whether your habits are trending in the right direction.',
      systems: ['nervous', 'cardiovascular'],
      priority: 'low',
    });
  }

  const priorityOrder = { high: 0, medium: 1, low: 2 } as const;
  return recs.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]).slice(0, 6);
}

export function systemRecommendation(system: SystemId, entry: DailyEntry | undefined): string {
  const meta = systemById(system);
  if (!entry) return `Record lifestyle data in the Journal to see habits related to your ${meta.name.toLowerCase()}.`;
  return `${meta.positiveAssociations[0]} Start from the habit above and build gradually — consistency beats intensity.`;
}
