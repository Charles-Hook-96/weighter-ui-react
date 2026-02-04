import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPlan, createPlan, updatePlan } from '../api/plans';
import styles from './PlanForm.module.css';

const EXERCISE_TYPES = [
  { value: 'REPS', label: 'Reps' },
  { value: 'TIME', label: 'Time (sec)' },
];

const emptyExercise = () => ({
  name: '',
  description: '',
  type: 'REPS',
  weight: 0,
  reps: null,
  durationSeconds: null,
});

export function PlanForm() {
  const { userId } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [exercises, setExercises] = useState([emptyExercise()]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    getPlan(id)
      .then((plan) => {
        setName(plan.name);
        setExercises(
          plan.exercises?.length
            ? plan.exercises.map((e) => ({
                name: e.name ?? '',
                description: e.description ?? '',
                type: e.type ?? 'REPS',
                weight: e.weight ?? 0,
                reps: e.reps ?? null,
                durationSeconds: e.durationSeconds ?? null,
              }))
            : [emptyExercise()]
        );
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  if (!userId) {
    return (
      <div className="empty-state">
        <h3>Enter a User ID</h3>
        <p>Set your User ID in the header to create or edit programs.</p>
      </div>
    );
  }

  const updateExercise = (index, field, value) => {
    setExercises((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      if (field === 'type') {
        next[index].reps = value === 'REPS' ? 0 : null;
        next[index].durationSeconds = value === 'TIME' ? 0 : null;
      }
      return next;
    });
  };

  const addExercise = () => setExercises((prev) => [...prev, emptyExercise()]);
  const removeExercise = (index) => {
    if (exercises.length <= 1) return;
    setExercises((prev) => prev.filter((_, i) => i !== index));
  };

  const buildBody = () => ({
    name,
    userId,
    exercises: exercises.map((e) => ({
      name: e.name,
      description: e.description,
      type: e.type,
      weight: Number(e.weight) || 0,
      reps: e.type === 'REPS' ? (Number(e.reps) || 0) : null,
      durationSeconds: e.type === 'TIME' ? (Number(e.durationSeconds) || 0) : null,
    })),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (isEdit) {
        await updatePlan(id, { name, exercises: buildBody().exercises });
      } else {
        await createPlan(buildBody());
      }
      navigate('/plans');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="empty-state"><p>Loading…</p></div>;

  return (
    <div className={styles.wrap}>
      <h1>{isEdit ? 'Edit Program' : 'New Program'}</h1>
      {error && <p className={styles.error}>{error}</p>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label className="label" htmlFor="name">Program name</label>
          <input
            id="name"
            type="text"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Push Day"
            required
          />
        </div>

        <div className={styles.exercisesHead}>
          <h2>Exercises</h2>
          <button type="button" className="btn btn-secondary" onClick={addExercise}>
            + Add exercise
          </button>
        </div>

        {exercises.map((ex, i) => (
          <div key={i} className={styles.exerciseCard}>
            <div className={styles.exRow}>
              <input
                type="text"
                className="input"
                placeholder="Exercise name"
                value={ex.name}
                onChange={(e) => updateExercise(i, 'name', e.target.value)}
                required
              />
              <select
                value={ex.type}
                onChange={(e) => updateExercise(i, 'type', e.target.value)}
                className="input"
                style={{ width: '120px' }}
              >
                {EXERCISE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              className="input"
              placeholder="Description (optional)"
              value={ex.description}
              onChange={(e) => updateExercise(i, 'description', e.target.value)}
            />
            <div className={styles.exRow}>
              <div className={styles.inputGroup}>
                <label className="label">Weight (kg)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  className="input"
                  value={ex.weight || ''}
                  onChange={(e) => updateExercise(i, 'weight', e.target.value)}
                />
              </div>
              {ex.type === 'REPS' ? (
                <div className={styles.inputGroup}>
                  <label className="label">Reps</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={ex.reps ?? ''}
                    onChange={(e) => updateExercise(i, 'reps', e.target.value)}
                  />
                </div>
              ) : (
                <div className={styles.inputGroup}>
                  <label className="label">Duration (sec)</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={ex.durationSeconds ?? ''}
                    onChange={(e) => updateExercise(i, 'durationSeconds', e.target.value)}
                  />
                </div>
              )}
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => removeExercise(i)}
                disabled={exercises.length <= 1}
              >
                Remove
              </button>
            </div>
          </div>
        ))}

        <div className={styles.actions}>
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/plans')}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create program'}
          </button>
        </div>
      </form>
    </div>
  );
}
