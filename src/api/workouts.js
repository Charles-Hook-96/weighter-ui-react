import { api } from './client';

export async function listWorkouts(userId) {
  return api.get(`/workouts?userId=${encodeURIComponent(userId)}`);
}

export async function getWorkout(id) {
  return api.get(`/workouts/${id}`);
}

export async function startWorkout(userId, planId) {
  return api.post('/workouts', { userId, planId });
}

export async function saveWorkout(id, body) {
  return api.put(`/workouts/${id}`, body);
}
