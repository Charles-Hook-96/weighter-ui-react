import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Dashboard.module.css';

export function Dashboard() {
  const { user } = useAuth();

  return (
    <div className={styles.dashboard}>
      <h1 className={styles.hero}>LIFT. LOG. PROGRESS.</h1>
      <p className={styles.sub}>
        Create programs, start workouts, and track every rep.
      </p>
      {!user && (
        <p className={styles.hint}>
          <Link to="/signin">Sign in</Link> or <Link to="/signup">Sign up</Link> to get started.
        </p>
      )}
      <div className={styles.actions}>
        <Link to="/plans" className={styles.card}>
          <span className={styles.cardTitle}>Programs</span>
          <span className={styles.cardDesc}>Create and manage workout templates</span>
        </Link>
        <Link to="/workouts" className={styles.card}>
          <span className={styles.cardTitle}>Workouts</span>
          <span className={styles.cardDesc}>Start a session and log your lifts</span>
        </Link>
      </div>
    </div>
  );
}
