import { useAuth } from './AuthContext';

/**
 * Backward-compatible alias: useUser() returns the same shape as before auth
 * (userId from the logged-in user). Use useAuth() for full auth API.
 */
export function useUser() {
  const auth = useAuth();
  return {
    userId: auth.userId,
    user: auth.user,
    setUserId: () => {}, // no-op; userId comes from auth now
  };
}
