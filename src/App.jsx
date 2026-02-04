import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Dashboard } from './pages/Dashboard';
import { SignIn } from './pages/SignIn';
import { SignUp } from './pages/SignUp';
import { PlansList } from './pages/PlansList';
import { PlanForm } from './pages/PlanForm';
import { WorkoutsList } from './pages/WorkoutsList';
import { StartWorkout } from './pages/StartWorkout';
import { ActiveWorkout } from './pages/ActiveWorkout';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="signin" element={<SignIn />} />
          <Route path="signup" element={<SignUp />} />
          <Route path="plans" element={<ProtectedRoute><PlansList /></ProtectedRoute>} />
          <Route path="plans/new" element={<ProtectedRoute><PlanForm /></ProtectedRoute>} />
          <Route path="plans/:id" element={<ProtectedRoute><PlanForm /></ProtectedRoute>} />
          <Route path="workouts" element={<ProtectedRoute><WorkoutsList /></ProtectedRoute>} />
          <Route path="workouts/start" element={<ProtectedRoute><StartWorkout /></ProtectedRoute>} />
          <Route path="workouts/:id" element={<ProtectedRoute><ActiveWorkout /></ProtectedRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
