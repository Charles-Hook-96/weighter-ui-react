import { api } from './client';

export async function signUp(username, password) {
  return api.post('/auth/signup', { username, password });
}

export async function signIn(username, password) {
  return api.post('/auth/signin', { username, password });
}

export async function me() {
  return api.get('/auth/me');
}

export async function signOut() {
  return api.post('/auth/signout');
}
