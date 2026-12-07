import type { DailyEntry, User } from './types';

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export function formatDateLabel(iso: string): string {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export function shortDayLabel(iso: string): string {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString(undefined, { weekday: 'short' });
}

export const DEMO_USER: User = {
  id: 'demo-user-alex',
  name: 'Alex',
  createdAt: isoDaysAgo(30),
  isDemo: true,
};

export function demoEntries(): DailyEntry[] {
  const base = {
    id: '',
    meals: [
      { type: 'breakfast' as const, items: 'Oatmeal with banana and almonds' },
      { type: 'lunch' as const, items: 'Grilled chicken, rice, mixed vegetables' },
      { type: 'dinner' as const, items: 'Salmon, quinoa, spinach salad' },
    ],
    bedtime: '23:00',
    wakeTime: '07:00',
    waterGoal: 2.5,
    exerciseType: 'Mixed cardio + strength',
    createdAt: '',
    updatedAt: '',
  };

  const mk = (
    day: number,
    d: Partial<DailyEntry>
  ): DailyEntry => ({
    ...base,
    id: `demo-${day}`,
    date: isoDaysAgo(day),
    sleepHours: 7,
    sleepQuality: 4,
    proteinEstimate: 90,
    fibreEstimate: 25,
    nutritionQuality: 4,
    waterLitres: 2,
    exerciseMinutes: 40,
    exerciseIntensity: 'moderate',
    sedentaryHours: 8,
    stressLevel: 3,
    mood: 4,
    relaxationMinutes: 20,
    relaxationActivities: 'Walking, breathing exercises',
    ...d,
    createdAt: isoDaysAgo(day),
    updatedAt: isoDaysAgo(day),
  });

  // A realistic, slightly imperfect two-week pattern
  return [
    mk(0, { sleepHours: 6.5, sleepQuality: 3, waterLitres: 2.2, exerciseMinutes: 45, stressLevel: 3, sedentaryHours: 7, proteinEstimate: 100, fibreEstimate: 28 }),
    mk(1, { sleepHours: 7.5, sleepQuality: 4, waterLitres: 2.5, exerciseMinutes: 50, stressLevel: 2, sedentaryHours: 6, proteinEstimate: 110, fibreEstimate: 30 }),
    mk(2, { sleepHours: 6, sleepQuality: 3, waterLitres: 1.8, exerciseMinutes: 0, stressLevel: 4, sedentaryHours: 10, proteinEstimate: 70, fibreEstimate: 20 }),
    mk(3, { sleepHours: 8, sleepQuality: 5, waterLitres: 2.6, exerciseMinutes: 60, stressLevel: 2, sedentaryHours: 5, proteinEstimate: 115, fibreEstimate: 32 }),
    mk(4, { sleepHours: 7, sleepQuality: 4, waterLitres: 2.3, exerciseMinutes: 35, stressLevel: 3, sedentaryHours: 8, proteinEstimate: 95, fibreEstimate: 26 }),
    mk(5, { sleepHours: 5.5, sleepQuality: 2, waterLitres: 1.5, exerciseMinutes: 15, stressLevel: 5, sedentaryHours: 11, proteinEstimate: 60, fibreEstimate: 18, mood: 2 }),
    mk(6, { sleepHours: 8.5, sleepQuality: 5, waterLitres: 2.8, exerciseMinutes: 30, stressLevel: 2, sedentaryHours: 4, proteinEstimate: 105, fibreEstimate: 33, exerciseType: 'Cycling' }),
    mk(7, { sleepHours: 7, sleepQuality: 4, waterLitres: 2.2, exerciseMinutes: 40, stressLevel: 3, sedentaryHours: 7, proteinEstimate: 90, fibreEstimate: 25 }),
    mk(8, { sleepHours: 6.5, sleepQuality: 3, waterLitres: 2, exerciseMinutes: 45, stressLevel: 3, sedentaryHours: 8, proteinEstimate: 100, fibreEstimate: 27 }),
    mk(9, { sleepHours: 7.5, sleepQuality: 4, waterLitres: 2.4, exerciseMinutes: 55, stressLevel: 2, sedentaryHours: 6, proteinEstimate: 108, fibreEstimate: 31 }),
    mk(10, { sleepHours: 6, sleepQuality: 3, waterLitres: 1.9, exerciseMinutes: 0, stressLevel: 4, sedentaryHours: 10, proteinEstimate: 75, fibreEstimate: 21 }),
    mk(11, { sleepHours: 7.5, sleepQuality: 4, waterLitres: 2.5, exerciseMinutes: 50, stressLevel: 3, sedentaryHours: 6, proteinEstimate: 105, fibreEstimate: 29 }),
    mk(12, { sleepHours: 7, sleepQuality: 4, waterLitres: 2.3, exerciseMinutes: 40, stressLevel: 3, sedentaryHours: 7, proteinEstimate: 95, fibreEstimate: 26 }),
    mk(13, { sleepHours: 6.5, sleepQuality: 3, waterLitres: 2.1, exerciseMinutes: 35, stressLevel: 3, sedentaryHours: 8, proteinEstimate: 92, fibreEstimate: 24 }),
  ];
}
