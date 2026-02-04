import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { listWorkouts } from '../api/workouts';
import styles from './WorkoutsList.module.css';

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDuration(sec) {
  if (sec == null) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function WorkoutsList() {
  const { userId } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) {
      setWorkouts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    listWorkouts(userId)
      .then(setWorkouts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [userId]);

  if (!userId) {
    return (
      <div className="empty-state">
        <h3>Enter a User ID</h3>
        <p>Set your User ID in the header to view workouts.</p>
      </div>
    );
  }

  if (loading) return <div className="empty-state"><p>Loading workouts…</p></div>;
  if (error) {
    return (
      <div className="empty-state">
        <h3>Error</h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <h1>Workouts</h1>
        <Link to="/workouts/start" className="btn btn-primary">Start Workout</Link>
      </div>
      {workouts.length === 0 ? (
        <div className="empty-state">
          <h3>No workouts yet</h3>
          <p>Start a workout from a program to log your session.</p>
          <Link to="/workouts/start" className="btn btn-primary" style={{ marginTop: '1rem' }}>Start Workout</Link>
        </div>
      ) : (
        <ul className={styles.list}>
          {workouts.map((w) => (
            <li key={w.id} className={styles.item}>
              <Link to={`/workouts/${w.id}`} className={styles.link}>
                <span className={styles.name}>{w.planName || 'Workout'}</span>
                <span className={styles.meta}>
                  {formatDate(w.startedAt)}
                  {w.completedAt != null && (
                    <> · {formatDuration(w.durationSeconds)}</>
                  )}
                </span>
              </Link>
              <span className={w.completedAt ? styles.badgeDone : styles.badgeLive}>
                {w.completedAt ? 'Done' : 'In progress'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
