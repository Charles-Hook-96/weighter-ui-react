import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getWorkout, saveWorkout } from '../api/workouts';
import styles from './ActiveWorkout.module.css';

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ActiveWorkout() {
  const { userId } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [exercises, setExercises] = useState([]);
  const intervalRef = useRef(null);

  const isCompleted = workout?.completedAt != null;

  const tick = useCallback(() => {
    setElapsed((e) => e + 1);
  }, []);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    getWorkout(id)
      .then((w) => {
        setWorkout(w);
        setExercises(
          (w.exercises ?? []).map((e) => ({
            ...e,
            actualWeight: e.actualWeight ?? e.targetWeight ?? null,
            actualReps: e.actualReps ?? e.targetReps ?? null,
            actualDurationSeconds: e.actualDurationSeconds ?? e.targetDurationSeconds ?? null,
          }))
        );
        if (w.startedAt && !w.completedAt) {
          const start = new Date(w.startedAt).getTime();
          setElapsed(Math.floor((Date.now() - start) / 1000));
        } else if (w.completedAt) {
          setElapsed(w.durationSeconds ?? 0);
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!workout || workout.completedAt) return;
    intervalRef.current = setInterval(tick, 1000);
    return () => clearInterval(intervalRef.current);
  }, [workout, tick]);

  const updateExercise = (index, field, value) => {
    setExercises((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    try {
      await saveWorkout(id, {
        durationSeconds: elapsed,
        exercises: exercises.map((e) => ({
          name: e.name,
          description: e.description,
          type: e.type,
          targetWeight: e.targetWeight,
          targetReps: e.targetReps,
          targetDurationSeconds: e.targetDurationSeconds,
          actualWeight: e.actualWeight != null ? Number(e.actualWeight) : null,
          actualReps: e.actualReps != null ? Number(e.actualReps) : null,
          actualDurationSeconds: e.actualDurationSeconds != null ? Number(e.actualDurationSeconds) : null,
        })),
      });
      navigate('/workouts');
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (!userId) {
    return (
      <div className="empty-state">
        <h3>Enter a User ID</h3>
        <p>Set your User ID in the header to view this workout.</p>
      </div>
    );
  }

  if (loading) return <div className="empty-state"><p>Loading workout…</p></div>;
  if (error && !workout) {
    return (
      <div className="empty-state">
        <h3>Error</h3>
        <p>{error}</p>
        <Link to="/workouts" className="btn btn-primary" style={{ marginTop: '1rem' }}>Back to Workouts</Link>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <Link to="/workouts" className="btn btn-ghost">← Workouts</Link>
        <h1>{workout?.planName ?? 'Workout'}</h1>
      </div>

      <div className={styles.timerWrap}>
        <span className="timer-display">{formatTime(elapsed)}</span>
        <span className={styles.timerLabel}>
          {isCompleted ? 'Duration' : 'Elapsed'}
        </span>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.exercises}>
        <h2>Exercises</h2>
        {exercises.map((ex, i) => (
          <div key={i} className={styles.exCard}>
            <div className={styles.exHeader}>
              <span className={styles.exName}>{ex.name}</span>
              <span className={ex.type === 'TIME' ? 'badge badge-time' : 'badge'}>
                {ex.type === 'REPS' ? 'Reps' : 'Time'}
              </span>
            </div>
            {ex.description && (
              <p className={styles.exDesc}>{ex.description}</p>
            )}
            <div className={styles.exTargets}>
              Target: {ex.targetWeight} kg
              {ex.type === 'REPS' && ` × ${ex.targetReps ?? '—'} reps`}
              {ex.type === 'TIME' && ` × ${ex.targetDurationSeconds ?? '—'}s`}
            </div>
            <div className={styles.exActuals}>
              {ex.type === 'REPS' ? (
                <>
                  <div className={styles.inputGroup}>
                    <label className="label">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      className="input"
                      value={ex.actualWeight ?? ''}
                      onChange={(e) => updateExercise(i, 'actualWeight', e.target.value)}
                      placeholder={ex.targetWeight}
                      readOnly={isCompleted}
                    />
                  </div>
                  <div className={styles.inputGroup}>
                    <label className="label">Reps</label>
                    <input
                      type="number"
                      min="0"
                      className="input"
                      value={ex.actualReps ?? ''}
                      onChange={(e) => updateExercise(i, 'actualReps', e.target.value)}
                      placeholder={ex.targetReps}
                      readOnly={isCompleted}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className={styles.inputGroup}>
                    <label className="label">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      className="input"
                      value={ex.actualWeight ?? ''}
                      onChange={(e) => updateExercise(i, 'actualWeight', e.target.value)}
                      placeholder={ex.targetWeight}
                      readOnly={isCompleted}
                    />
                  </div>
                  <div className={styles.inputGroup}>
                    <label className="label">Duration (sec)</label>
                    <input
                      type="number"
                      min="0"
                      className="input"
                      value={ex.actualDurationSeconds ?? ''}
                      onChange={(e) => updateExercise(i, 'actualDurationSeconds', e.target.value)}
                      placeholder={ex.targetDurationSeconds}
                      readOnly={isCompleted}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {!isCompleted && (
        <div className={styles.actions}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving…' : 'Save workout'}
          </button>
        </div>
      )}

      {isCompleted && (
        <div className={styles.actions}>
          <Link to="/workouts" className="btn btn-primary">Back to Workouts</Link>
        </div>
      )}
    </div>
  );
}
