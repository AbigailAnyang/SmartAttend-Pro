import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from '../components/ui/LoadingSpinner';

export default function ProtectedRoute({ role }) {
  const { loading, isAuthenticated, isLecturer, isStudent, user } = useAuth();

  if (loading) return <PageLoader />;

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (role === 'lecturer' && !isLecturer()) {
    return <Navigate to="/student" replace />;
  }

  if (role === 'student' && !isStudent()) {
    return <Navigate to="/lecturer" replace />;
  }

  return <Outlet />;
}

export function PublicRoute() {
  const { loading, isAuthenticated, isLecturer } = useAuth();

  if (loading) return <PageLoader />;

  if (isAuthenticated()) {
    return <Navigate to={isLecturer() ? '/lecturer' : '/student'} replace />;
  }

  return <Outlet />;
}
