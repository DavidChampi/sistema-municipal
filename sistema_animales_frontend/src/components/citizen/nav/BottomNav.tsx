import type { FC } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Home, Dog, HeartHandshake, Bell, User, Stethoscope, Flag, MapPin, Newspaper, PieChart } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/app/dashboard', label: 'Inicio', icon: Home },
  { path: '/app/animals', label: 'Mascotas', icon: Dog },
  { path: '/app/health', label: 'Salud', icon: Stethoscope },
  { path: '/app/adoptions', label: 'Adopta', icon: HeartHandshake },
  { path: '/app/campaigns', label: 'Campañas', icon: Flag },
  { path: '/app/stray', label: 'Callejeros', icon: MapPin },
  { path: '/app/posts', label: 'Noticias', icon: Newspaper },
  { path: '/app/reports', label: 'Reportes', icon: PieChart },
  { path: '/app/notifications', label: 'Alertas', icon: Bell, badge: 2 },
  { path: '/app/profile', label: 'Yo', icon: User },
];

export const BottomNav: FC = () => {
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  const isActive = (path: string) => {
    if (path === '/app/dashboard') return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-[64px] items-center overflow-x-auto bg-white pb-[env(safe-area-inset-bottom)] px-2 shadow-[0_-4px_24px_rgba(0,0,0,0.04)] md:hidden hide-scrollbar">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item.path);
        return (
          <Link
            key={item.path}
            to={item.path}
            aria-label={item.label}
            className="group relative flex h-[44px] min-w-[64px] shrink-0 flex-col items-center justify-center pt-1"
          >
            {active && !prefersReduced && (
              <motion.div
                layoutId="bottom-nav-pill"
                className="absolute inset-0 mx-auto w-12 rounded-2xl bg-[#7C9E87]/15"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            {active && prefersReduced && (
              <div className="absolute inset-0 mx-auto w-12 rounded-2xl bg-[#7C9E87]/15" />
            )}
            
            <div className="relative z-10 flex flex-col items-center mt-1">
              <div className="relative">
                <item.icon 
                  size={24} 
                  strokeWidth={active ? 2.5 : 2} 
                  className={active ? 'text-[#7C9E87]' : 'text-[#8B7D76] group-hover:text-[#3D3530]'} 
                />
                {item.badge && item.badge > 0 && (
                  <span className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D4826A] px-1 text-[9px] font-bold text-white shadow-sm">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className={`mt-0.5 text-[10px] font-bold ${active ? 'text-[#7C9E87]' : 'text-[#8B7D76]'}`}>
                {item.label}
              </span>
            </div>
          </Link>
        );
      })}
    </nav>
  );
};
