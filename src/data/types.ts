export type SystemId =
  | 'muscular'
  | 'cardiovascular'
  | 'respiratory'
  | 'digestive'
  | 'skeletal'
  | 'nervous';

export interface User {
  id: string;
  name: string;
  createdAt: string;
  isDemo?: boolean;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface DailyEntry {
  id: string;
  date: string; // YYYY-MM-DD
  // Sleep
  sleepHours: number;
  sleepQuality: number; // 1-5
  bedtime: string; // HH:MM
  wakeTime: string; // HH:MM
  // Nutrition
  meals: { type: MealType; items: string }[];
  proteinEstimate: number; // grams
  fibreEstimate: number; // grams
  nutritionQuality: number; // 1-5
  // Hydration
  waterLitres: number;
  waterGoal: number;
  // Activity
  exerciseMinutes: number;
  exerciseType: string;
  exerciseIntensity: 'low' | 'moderate' | 'high';
  sedentaryHours: number;
  // Mental
  stressLevel: number; // 1-5
  mood: number; // 1-5
  relaxationMinutes: number;
  relaxationActivities: string;
  createdAt: string;
  updatedAt: string;
}

export interface SystemIndicators {
  muscular: number;
  cardiovascular: number;
  respiratory: number;
  digestive: number;
  skeletal: number;
  nervous: number;
}

export interface Simulation {
  originalValues: SimulationValues;
  modifiedValues: SimulationValues;
  affectedSystems: SystemId[];
  explanations: string[];
}

export interface SimulationValues {
  sleepHours: number;
  exerciseMinutes: number;
  waterLitres: number;
  stressLevel: number; // 1-5
  proteinEstimate: number;
  fibreEstimate: number;
  sedentaryHours: number;
}
