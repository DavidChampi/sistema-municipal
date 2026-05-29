import { useLocation } from 'react-router-dom';

/**
 * Returns the current route prefix ('/admin' or '/app') based on the current location.
 * Components use this to build navigation paths that work under both layouts.
 *
 * Example:
 *   const basePath = useBasePath(); // '/admin' or '/app'
 *   navigate(`${basePath}/animals/new`);
 */
export function useBasePath(): string {
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) return '/admin';
  if (location.pathname.startsWith('/app')) return '/app';
  return '';
}
