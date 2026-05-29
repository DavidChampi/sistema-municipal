import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Redirects users to their appropriate dashboard based on their role.
 * Admin/Coordinator/Vet/Inspector → /admin/dashboard
 * Citizen (or no role) → /app/dashboard
 */
export default function RoleRedirect() {
  const { user, hasRole, isLoading } = useAuth();

  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const isStaff = hasRole('ADMIN') || hasRole('COORDINATOR') || hasRole('VETERINARIAN') || hasRole('INSPECTOR');

  if (isStaff) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Navigate to="/app/dashboard" replace />;
}
