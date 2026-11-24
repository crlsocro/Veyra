export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  isCustom: boolean;
}

export interface WorkoutSet {
  setNumber: number;
  reps: number;
  weightKg: number;
}

export interface WorkoutExercise {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  sets: WorkoutSet[];
}

export interface Workout {
  id: string;
  name: string;
  performedAtUtc: string;
  notes?: string;
  durationMinutes: number;
  totalSets: number;
  exercises: WorkoutExercise[];
}

export interface RunningSession {
  id: string;
  performedAtUtc: string;
  distanceKm: number;
  durationSeconds: number;
  paceSecondsPerKm: number;
  averageHeartRate?: number;
  notes?: string;
}

export interface TrainingOverview {
  workoutsThisWeek: number;
  runningDistanceThisWeekKm: number;
  totalWorkoutMinutesThisWeek: number;
  exerciseCount: number;
  totalWorkouts: number;
}
