import { api } from './client';

export async function listPlans(userId) {
  return api.get(`/plans?userId=${encodeURIComponent(userId)}`);
}

export async function getPlan(id) {
  return api.get(`/plans/${id}`);
}

export async function createPlan(body) {
  return api.post('/plans', body);
}

export async function updatePlan(id, body) {
  return api.put(`/plans/${id}`, body);
}

export async function deletePlan(id) {
  return api.delete(`/plans/${id}`);
}
