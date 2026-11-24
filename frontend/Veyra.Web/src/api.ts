import type { Exercise, RunningSession, TrainingOverview, Workout } from "./types";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:5080";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers
    }
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed: ${response.status}`);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const trainingApi = {
  overview: () => request<TrainingOverview>("/api/training/overview"),
  exercises: () => request<Exercise[]>("/api/training/exercises"),
  workouts: () => request<Workout[]>("/api/training/workouts"),
  runs: () => request<RunningSession[]>("/api/training/runs"),
  createRun: (body: {
    performedAtUtc: string;
    distanceKm: number;
    durationSeconds: number;
    averageHeartRate?: number | null;
    notes?: string;
  }) => request<RunningSession>("/api/training/runs", {
    method: "POST",
    body: JSON.stringify(body)
  }),
  createWorkout: (body: {
    name: string;
    performedAtUtc: string;
    notes?: string;
    durationMinutes: number;
    exercises: { exerciseId: string; sets: { reps: number; weightKg: number }[] }[];
  }) => request<Workout>("/api/training/workouts", {
    method: "POST",
    body: JSON.stringify(body)
  })
};
