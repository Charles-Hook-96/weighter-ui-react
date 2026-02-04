import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { listPlans, deletePlan } from '../api/plans';
import styles from './PlansList.module.css';

export function PlansList() {
  const { userId } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(null);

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

  const handleDelete = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Delete this program?')) return;
    setDeleting(id);
    try {
      await deletePlan(id);
      setPlans((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      setError(e.message);
    } finally {
      setDeleting(null);
    }
  };

  if (!userId) {
    return (
      <div className="empty-state">
        <h3>Enter a User ID</h3>
        <p>Set your User ID in the header to view and create programs.</p>
      </div>
    );
  }

  if (loading) {
    return <div className="empty-state"><p>Loading programs…</p></div>;
  }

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
        <h1>Programs</h1>
        <Link to="/plans/new" className="btn btn-primary">New Program</Link>
      </div>
      {plans.length === 0 ? (
        <div className="empty-state">
          <h3>No programs yet</h3>
          <p>Create a workout program to get started.</p>
          <Link to="/plans/new" className="btn btn-primary" style={{ marginTop: '1rem' }}>Create Program</Link>
        </div>
      ) : (
        <ul className={styles.list}>
          {plans.map((plan) => (
            <li key={plan.id} className={styles.item}>
              <Link to={`/plans/${plan.id}`} className={styles.link}>
                <span className={styles.name}>{plan.name}</span>
                <span className={styles.meta}>
                  {plan.exercises?.length ?? 0} exercises
                </span>
              </Link>
              <div className={styles.actions}>
                <Link to={`/workouts/start?planId=${plan.id}`} className="btn btn-secondary btn-sm">
                  Start Workout
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost btn-danger btn-sm"
                  onClick={(e) => handleDelete(plan.id, e)}
                  disabled={deleting === plan.id}
                >
                  {deleting === plan.id ? '…' : 'Delete'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
