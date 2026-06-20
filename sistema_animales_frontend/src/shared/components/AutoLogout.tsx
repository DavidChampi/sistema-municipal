import { useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

const ADMIN_ROLES = ['ADMIN', 'COORDINATOR', 'VETERINARIAN', 'INSPECTOR'];

export default function AutoLogout() {
  const { user, logout, hasRole } = useAuth();
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    // If there's no user, we don't need to track inactivity
    if (!user) {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      return;
    }

    // Determine timeout duration based on role
    // 2 horas para roles de administrador, 60 minutos para ciudadanos
    const isAdmin = ADMIN_ROLES.some(role => hasRole(role));
    const TIMEOUT_MS = isAdmin ? 120 * 60 * 1000 : 60 * 60 * 1000;

    let lastActivity = Date.now();
    let timeoutId: number | null = null;

    const resetTimer = () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
      timeoutId = window.setTimeout(() => {
        logout();
        toast.info('Sesión cerrada por inactividad', {
          description: 'Por tu seguridad, hemos cerrado tu sesión debido a un largo periodo sin actividad.',
          duration: 8000,
        });
      }, TIMEOUT_MS);
    };

    const handleInactivity = () => {
      const now = Date.now();
      // Throttle event handling to at most once per second (1000ms) to save CPU
      if (now - lastActivity > 1000) {
        lastActivity = now;
        resetTimer();
      }
    };

    // Initialize the timeout when the component mounts or user logs in
    resetTimer();

    // Events to monitor for activity
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];

    // Add event listeners
    events.forEach(event => {
      window.addEventListener(event, handleInactivity, { passive: true });
    });

    // Cleanup on unmount or user change
    return () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
      events.forEach(event => {
        window.removeEventListener(event, handleInactivity);
      });
    };
  }, [user, logout, hasRole]);

  return null; // This component doesn't render anything visually
}
