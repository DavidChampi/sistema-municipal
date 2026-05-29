import type { FC } from 'react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Dog, HeartHandshake, Bell, User, PawPrint, ChevronLeft, ChevronRight, Stethoscope, Flag, MapPin, Newspaper, PieChart } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

const NAV_ITEMS = [
  { path: '/app/dashboard', label: 'Inicio', icon: Home },
  { path: '/app/animals', label: 'Mascotas', icon: Dog },
  { path: '/app/health', label: 'Salud Animal', icon: Stethoscope },
  { path: '/app/adoptions', label: 'Adopciones', icon: HeartHandshake },
  { path: '/app/campaigns', label: 'Campañas', icon: Flag },
  { path: '/app/stray', label: 'Callejeros', icon: MapPin },
  { path: '/app/posts', label: 'Publicaciones', icon: Newspaper },
  { path: '/app/reports', label: 'Reportes', icon: PieChart },
  { path: '/app/notifications', label: 'Alertas', icon: Bell, badge: 2 },
  { path: '/app/profile', label: 'Yo', icon: User },
];

export const SidebarNav: FC = () => {
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (path: string) => {
    if (path === '/app/dashboard') return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <aside 
      className={`hidden md:flex flex-col border-r border-[#EAE3D9] bg-white transition-all duration-300 z-40 relative ${
        collapsed ? 'w-[72px]' : 'w-[160px]'
      }`}
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-4">
        <Link to="/app/dashboard" className="flex items-center gap-2 overflow-hidden text-[#7C9E87]">
          <PawPrint size={28} className="shrink-0" strokeWidth={2.5} />
          <AnimatePresence>
            {!collapsed && (
              <motion.span 
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.2 }}
                className="whitespace-nowrap text-lg font-bold tracking-tight text-[#3D3530]"
              >
                SIRACOM
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-3 p-3 mt-4">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-label={item.label}
              title={collapsed ? item.label : undefined}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-3 transition-colors ${
                active 
                  ? 'bg-[#7C9E87]/10 text-[#7C9E87]' 
                  : 'text-[#8B7D76] hover:bg-[#FAF7F2] hover:text-[#3D3530]'
              }`}
            >
              <div className="relative shrink-0 flex items-center justify-center">
                <item.icon size={22} strokeWidth={active ? 2.5 : 2} />
                {item.badge && item.badge > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D4826A] px-1 text-[9px] font-bold text-white shadow-sm">
                    {item.badge}
                  </span>
                )}
              </div>
              
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: prefersReduced ? 0 : 0.2 }}
                    className="whitespace-nowrap text-sm font-bold"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>

              {active && (
                <div className="absolute right-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-l-full bg-[#7C9E87]" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#EAE3D9]">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex w-full items-center justify-center rounded-xl p-3 text-[#8B7D76] hover:bg-[#FAF7F2] hover:text-[#3D3530]"
          aria-label={collapsed ? 'Expandir menú' : 'Colapsar menú'}
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>
    </aside>
  );
};
