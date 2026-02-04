import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Layout.module.css';

export function Layout() {
  const { user, signOut } = useAuth();

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          WEIGHTER
        </Link>
        <nav className={styles.nav}>
          {user && (
            <>
              <Link to="/plans">Programs</Link>
              <Link to="/workouts">Workouts</Link>
            </>
          )}
        </nav>
        <div className={styles.user}>
          {user ? (
            <>
              <span className={styles.username}>{user.username}</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={signOut}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/signin" className="btn btn-ghost btn-sm">Sign in</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Sign up</Link>
            </>
          )}
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
