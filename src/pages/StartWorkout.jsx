import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { listPlans } from '../api/plans';
import { startWorkout } from '../api/workouts';
import styles from './StartWorkout.module.css';

export function StartWorkout() {
  const { userId } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const planIdFromQuery = searchParams.get('planId');

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) {
      setPlans([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    listPlans(userId)
      .then(setPlans)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [userId]);

  useEffect(() => {
    if (!userId || !planIdFromQuery || plans.length === 0 || starting) return;
    const plan = plans.find((p) => p.id === planIdFromQuery);
    if (plan) {
      setStarting(true);
      startWorkout(userId, planIdFromQuery)
        .then((workout) => navigate(`/workouts/${workout.id}`, { replace: true }))
        .catch((e) => {
          setError(e.message);
          setStarting(false);
        });
    }
  }, [userId, planIdFromQuery, plans, navigate, starting]);

  const handleStart = async (id) => {
    setError(null);
    setStarting(true);
    try {
      const workout = await startWorkout(userId, id);
      navigate(`/workouts/${workout.id}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setStarting(false);
    }
  };

  if (!userId) {
    return (
      <div className="empty-state">
        <h3>Enter a User ID</h3>
        <p>Set your User ID in the header to start a workout.</p>
      </div>
    );
  }

  if (planIdFromQuery && (loading || starting)) {
    return <div className="empty-state"><p>Starting workout…</p></div>;
  }

  if (loading) return <div className="empty-state"><p>Loading programs…</p></div>;
  if (error && !planIdFromQuery) {
    return (
      <div className="empty-state">
        <h3>Error</h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <h1>Start Workout</h1>
      <p className={styles.sub}>Choose a program to start a new session.</p>
      {error && <p className={styles.error}>{error}</p>}
      {plans.length === 0 ? (
        <div className="empty-state">
          <h3>No programs</h3>
          <p>Create a program first, then start a workout from it.</p>
        </div>
      ) : (
        <ul className={styles.list}>
          {plans.map((plan) => (
            <li key={plan.id} className={styles.item}>
              <div>
                <span className={styles.name}>{plan.name}</span>
                <span className={styles.meta}>{plan.exercises?.length ?? 0} exercises</span>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleStart(plan.id)}
                disabled={starting}
              >
                {starting ? 'Starting…' : 'Start'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
