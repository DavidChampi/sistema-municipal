import { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../features/notifications/services';
import {
  PawPrint, Menu, HelpCircle, LogOut, FileText, X,
  AlertTriangle, MessageSquare, Bell, HeartHandshake, Megaphone,
  Syringe, Users, LayoutDashboard, Dog, Database, DatabaseBackup
} from 'lucide-react';


const menuItems = [
  { name: 'Inicio', path: '/admin/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'COORDINATOR', 'VETERINARIAN', 'INSPECTOR'] },
  { name: 'Usuarios', path: '/admin/users', icon: Users, roles: ['ADMIN', 'COORDINATOR', 'INSPECTOR', 'VETERINARIAN'] },
  { name: 'Catálogos y Tipos', path: '/admin/catalogs', icon: Database, roles: ['ADMIN', 'COORDINATOR'] },
  { name: 'Animales', path: '/admin/animals', icon: Dog, roles: ['ADMIN', 'COORDINATOR', 'VETERINARIAN', 'INSPECTOR'] },
  { name: 'Salud Animal', path: '/admin/health', icon: Syringe, roles: ['ADMIN', 'COORDINATOR', 'VETERINARIAN'] },
  { name: 'Adopciones', path: '/admin/adoptions', icon: HeartHandshake, roles: ['ADMIN', 'COORDINATOR'] },
  { name: 'Campañas', path: '/admin/campaigns', icon: Megaphone, roles: ['ADMIN', 'COORDINATOR', 'VETERINARIAN'] },
  { name: 'Callejeros', path: '/admin/stray', icon: AlertTriangle, roles: ['ADMIN', 'COORDINATOR'] },
  { name: 'Publicaciones', path: '/admin/posts', icon: MessageSquare, roles: ['ADMIN', 'COORDINATOR'] },
  { name: 'Notificaciones', path: '/admin/notifications', icon: Bell, roles: ['ADMIN', 'COORDINATOR'] },
  { name: 'Reportes', path: '/admin/reports', icon: FileText, roles: ['ADMIN', 'COORDINATOR'] },
  { name: 'Copias de Seguridad', path: '/admin/backups', icon: DatabaseBackup, roles: ['ADMIN'] },
];

export default function AdminLayout() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  const [unreadCount, setUnreadCount] = useState(0);
  const [isCollapsed, setIsCollapsed] = useState(window.innerWidth < 1024 && window.innerWidth >= 768);
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Close mobile sidebar on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  // Auto-collapse sidebar on smaller screens
  useEffect(() => {
    const handleResize = () => {
      const isMobile = window.innerWidth < 768;
      const isTablet = window.innerWidth < 1024 && window.innerWidth >= 768;
      
      if (isTablet) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
      
      // Update CSS var for modals to center properly in workspace
      if (isMobile) {
        document.documentElement.style.setProperty('--sidebar-offset', '0px');
      } else {
        document.documentElement.style.setProperty('--sidebar-offset', (isTablet || isCollapsed) ? '76px' : '240px');
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [isCollapsed]);

  const fetchUnreadCount = async () => {
    try {
      const res = await notificationService.unreadCount();
      setUnreadCount(res.data.count);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (user) {
      // Load the first unread count when the admin session is ready.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchUnreadCount();
      // Poll every 30 seconds
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const filteredMenu = menuItems.filter(item =>
    item.roles.some(role => hasRole(role))
  );

  const isActive = (path: string) => {
    if (path === '/admin/dashboard') return location.pathname === '/admin/dashboard';
    return location.pathname.startsWith(path);
  };

  const isFieldRole = hasRole('INSPECTOR') || hasRole('VETERINARIAN');

  const tutorialSteps = [
    {
      name: 'Usuarios',
      title: 'Usuarios',
      description:
        'Este módulo permite crear usuarios, administrar sus datos, asignar roles del sistema y controlar los accesos del personal o ciudadanos registrados.',
      cardTop: 105,
      arrowTop: 150,
    },
    {
      name: 'Animales',
      title: 'Animales',
      description:
        'Este módulo permite registrar mascotas, revisar sus expedientes, consultar datos del propietario y dar seguimiento al estado municipal de cada animal.',
      cardTop: 168,
      arrowTop: 213,
    },
    {
      name: 'Salud Animal',
      title: 'Salud Animal',
      description:
        'Aquí se gestionan controles veterinarios, vacunas, procedimientos clínicos y catálogos médicos para el seguimiento sanitario de las mascotas.',
      cardTop: 231,
      arrowTop: 276,
    },
    {
      name: 'Adopciones',
      title: 'Adopciones',
      description:
        'Este módulo ayuda a publicar animales disponibles, revisar solicitudes y dar seguimiento a los procesos de adopción responsable.',
      cardTop: 294,
      arrowTop: 339,
    },
    {
      name: 'Campañas',
      title: 'Campañas',
      description:
        'Permite crear campañas municipales, controlar cupos, revisar inscritos y registrar asistencias en actividades de zoonosis.',
      cardTop: 357,
      arrowTop: 402,
    },
    {
      name: 'Callejeros',
      title: 'Callejeros',
      description:
        'Centraliza los reportes de animales callejeros, su ubicación, nivel de riesgo y seguimiento por parte del personal municipal.',
      cardTop: 420,
      arrowTop: 465,
    },
    {
      name: 'Publicaciones',
      title: 'Publicaciones',
      description:
        'Desde aquí se administran avisos, noticias y publicaciones visibles para la comunidad dentro del portal.',
      cardTop: 483,
      arrowTop: 528,
    },
    {
      name: 'Notificaciones',
      title: 'Notificaciones',
      description:
        'Muestra alertas y mensajes importantes del sistema, como nuevas campañas, publicaciones o avisos pendientes.',
      cardTop: 546,
      arrowTop: 591,
    },
    {
      name: 'Reportes',
      title: 'Reportes',
      description:
        'Permite revisar indicadores, generar informes, exportar datos e imprimir reportes con el formato municipal.',
      cardTop: 609,
      arrowTop: 654,
    },
  ];

  const currentTutorial = tutorialSteps[tutorialStep];

  return (
    <div className="admin-layout flex-col md:flex-row">
      {/* MOBILE TOPBAR */}
      <div className="md:hidden bg-gradient-to-r from-[#3484A5] to-[#21586E] text-white p-4 flex items-center justify-between shadow-md relative z-30 shrink-0">
        <div className="flex items-center gap-2">
          <PawPrint size={20} />
          <h2 className="font-bold tracking-wider">SIRACOM</h2>
        </div>
        <div className="flex gap-2">
          {isFieldRole && (
            <button onClick={handleLogout} className="p-2 bg-white/10 rounded-lg hover:bg-red-500 transition text-white shadow-sm" title="Cerrar Sesión">
              <LogOut size={20} />
            </button>
          )}
          <button onClick={() => setIsMobileOpen(true)} className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition">
            <Menu size={20} />
          </button>
        </div>
      </div>

      {/* MOBILE OVERLAY */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 z-[45] md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* ── PANEL 1: SIDEBAR (Collapsible) ── */}
      <aside
        className={`fixed md:relative flex flex-col shrink-0 z-50 h-[100dvh] md:h-auto bg-gradient-to-b from-[#3484A5] via-[#2C7290] to-[#21586E] shadow-[4px_0_20px_rgba(15,23,42,0.08)] transition-transform duration-300 ease-in-out md:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ width: isCollapsed ? '76px' : '240px', transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s ease-in-out' }}
      >
        <div className="sidebar-header" style={{ justifyContent: isCollapsed ? 'center' : 'space-between', padding: isCollapsed ? '0' : '0 16px', transition: 'all 0.3s' }}>
          {!isCollapsed && (
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="logo-icon" style={{ flexShrink: 0 }}><PawPrint size={14} /></div>
              <h2>SIRACOM</h2>
            </div>
          )}
          <button
            onClick={() => {
              if (window.innerWidth < 768) {
                setIsMobileOpen(false);
              } else {
                const newCollapsed = !isCollapsed;
                setIsCollapsed(newCollapsed);
                document.documentElement.style.setProperty('--sidebar-offset', newCollapsed ? '76px' : '240px');
              }
            }}
            className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors flex-shrink-0"
          >
            <Menu size={18} className="hidden md:block" />
            <X size={18} className="md:hidden" />
          </button>
        </div>



        <nav className="sidebar-nav">
          <ul>
            {filteredMenu.map(item => (
              <li
                key={item.path}
                className={`${isActive(item.path) ? 'active' : ''} ${showTutorial && item.name === currentTutorial.name ? 'relative z-[60]' : ''
                  }`}
                title={isCollapsed ? item.name : undefined}
              >
                <Link
                  to={item.path}
                  data-tutorial={item.name.toLowerCase()}
                  style={{ justifyContent: isCollapsed ? 'center' : 'flex-start', padding: isCollapsed ? '10px 0' : '8px 10px' }}
                  className={showTutorial && item.name === currentTutorial.name ? 'ring-2 ring-white/90 shadow-[0_0_0_6px_rgba(44,167,146,0.35),0_18px_36px_rgba(0,0,0,0.28)]' : undefined}
                >
                  <div className="icon-container relative" style={{ margin: isCollapsed ? '0 auto' : '0' }}>
                    <item.icon size={18} strokeWidth={2} />
                    {item.path === '/admin/notifications' && unreadCount > 0 && (
                      <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[9px] font-bold px-1 min-w-[16px] h-4 flex items-center justify-center rounded-full" style={{ border: '1.5px solid var(--moss-dark)' }}>
                        {unreadCount > 99 ? '+99' : `+${unreadCount}`}
                      </span>
                    )}
                  </div>
                  {!isCollapsed && <span className="whitespace-nowrap">{item.name}</span>}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6 mb-2 px-3" style={{ textAlign: isCollapsed ? 'center' : 'left' }}>
            <span className="text-[10px] font-semibold tracking-wider text-[var(--text-tertiary)] uppercase">
              {isCollapsed ? 'SYS' : 'Sistema'}
            </span>
          </div>
          <ul>
            <li>
              <button onClick={() => { setTutorialStep(0); setShowTutorial(true); }} title={isCollapsed ? "Ayuda / Tutorial" : undefined} style={{ justifyContent: isCollapsed ? 'center' : 'flex-start', padding: isCollapsed ? '10px 0' : '8px 10px' }}>
                <div className="icon-container" style={{ margin: isCollapsed ? '0 auto' : '0' }}>
                  <HelpCircle size={18} strokeWidth={2} />
                </div>
                {!isCollapsed && <span className="whitespace-nowrap">Ayuda / Tutorial</span>}
              </button>
            </li>
            <li>
              <button onClick={handleLogout} title={isCollapsed ? "Cerrar Sesión" : undefined} style={{ justifyContent: isCollapsed ? 'center' : 'flex-start', padding: isCollapsed ? '10px 0' : '8px 10px' }}>
                <div className="icon-container" style={{ margin: isCollapsed ? '0 auto' : '0' }}>
                  <LogOut size={18} strokeWidth={2} />
                </div>
                {!isCollapsed && <span className="whitespace-nowrap">Cerrar Sesión</span>}
              </button>
            </li>
          </ul>
        </nav>

        {/* OTI Credit */}
        <div className="mt-auto px-3 pb-4 pt-2 border-t border-white/10" style={{ textAlign: isCollapsed ? 'center' : 'left' }}>
          <p className="text-[9px] text-[var(--text-tertiary)] leading-tight font-medium">
            {isCollapsed ? 'OTI' : 'Desarrollado por OTI'}
          </p>
          {!isCollapsed && (
            <p className="text-[8px] text-[var(--text-tertiary)]/60 leading-tight mt-0.5">
              Oficina de Tecnologías de la Información
            </p>
          )}
        </div>
      </aside>

      {/* â”€â”€ CONTENIDO DINÃMICO â”€â”€ */}
      <div className="main-wrapper">
        {showTutorial && (
          <div
            className="fixed inset-y-0 right-0 z-40 bg-gradient-to-br from-slate-950/72 via-[#0E5368]/68 to-[#2CA792]/55 backdrop-blur-[2px]"
            style={{ left: isCollapsed ? '76px' : '240px' }}
          >
            <div
              className="absolute left-6 hidden h-0 w-0 border-y-[14px] border-r-[18px] border-y-transparent border-r-white/90 md:block"
              style={{ top: `${currentTutorial.arrowTop}px` }}
            />
            <div
              className="absolute left-11 w-[min(420px,calc(100vw-320px))] rounded-[28px] border border-white/45 bg-white/82 p-5 shadow-2xl shadow-slate-950/25 backdrop-blur-xl"
              style={{ top: `${currentTutorial.cardTop}px` }}
            >
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#EAF5FA] px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-[#156E83]">
                Paso {tutorialStep + 1} de {tutorialSteps.length}
              </div>
              <h2 className="text-2xl font-black text-slate-900">
                {currentTutorial.title}
              </h2>
              <p className="mt-2 text-sm font-medium leading-relaxed text-slate-600">
                {currentTutorial.description}
              </p>
              <div className="mt-5 flex justify-between gap-2">
                <button
                  onClick={() => setShowTutorial(false)}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:bg-slate-50"
                >
                  Cerrar
                </button>
                <div className="flex gap-2">
                  {tutorialStep > 0 && (
                    <button
                      onClick={() => setTutorialStep((step) => Math.max(0, step - 1))}
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:bg-slate-50"
                    >
                      Atrás
                    </button>
                  )}
                  <button
                    onClick={() => {
                      if (tutorialStep >= tutorialSteps.length - 1) {
                        setShowTutorial(false);
                      } else {
                        setTutorialStep((step) => step + 1);
                      }
                    }}
                    className="rounded-2xl bg-gradient-to-r from-[#2CA792] to-[#3484A5] px-4 py-2 text-sm font-black text-white shadow-lg shadow-[#3484A5]/25 transition hover:-translate-y-0.5"
                  >
                    {tutorialStep >= tutorialSteps.length - 1 ? 'Entendido' : 'Siguiente'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}



        <div className={`flex-1 overflow-y-auto relative ${isFieldRole ? 'pb-24' : ''} ${(!location.pathname.includes('/animals') && location.pathname !== '/admin/dashboard') ? 'p-4 md:p-8' : ''}`}>
          
          {/* STATIC USER BADGE (TOP RIGHT) */}
          {user && (
            <div className="w-full flex justify-end px-4 sm:px-6 pt-4 pb-2 relative z-[60]">
              <div className="hidden md:flex items-center gap-3 px-2 py-2 transition-all duration-300 opacity-90 hover:opacity-100 group cursor-default">
              <div className="text-right min-w-0">
                <p className="text-[13px] font-bold text-slate-700 group-hover:text-slate-900 transition-colors truncate leading-tight">
                  {user.first_name} {user.last_name || user.name?.split(' ')[1] || ''}
                </p>
                <p className="text-[10px] text-[#3484A5]/80 font-bold tracking-wider uppercase truncate mt-0.5 group-hover:text-[#3484A5] transition-colors">
                  {user.roles?.[0]?.name === 'ADMIN' ? 'Administrador' :
                   user.roles?.[0]?.name === 'COORDINATOR' ? 'Coordinador' :
                   user.roles?.[0]?.name === 'VETERINARIAN' ? 'Veterinario' :
                   user.roles?.[0]?.name === 'INSPECTOR' ? 'Inspector' :
                   user.roles?.[0]?.name === 'CITIZEN' ? 'Ciudadano' : 'Activo'}
                </p>
              </div>
              <div className="relative shrink-0 transition-transform duration-300 group-hover:scale-105">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#3484A5] to-[#21586E] flex items-center justify-center text-white font-black text-base shadow-sm ring-2 ring-white/50 group-hover:ring-white">
                  {user.first_name?.[0]?.toUpperCase() || user.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#F8FCFD] shadow-sm"></span>
              </div>
              </div>
            </div>
          )}

          <Outlet />
        </div>
      </div>

      {/* MOBILE BOTTOM NAVIGATION FOR FIELD ROLES */}
      {isFieldRole && (
        <nav
          className="md:hidden fixed bottom-0 left-0 right-0 flex items-center bg-[#21586E] shadow-[0_-10px_20px_rgba(0,0,0,0.15)] z-[100] pb-[env(safe-area-inset-bottom)] overflow-x-auto overflow-y-hidden no-scrollbar"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <div className="flex w-full items-center justify-between gap-2 px-6 py-2 min-w-max mx-auto">
            {filteredMenu.map(item => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="relative group flex flex-col items-center justify-center flex-shrink-0 w-12 h-12"
                  title={item.name}
                >
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${active
                        ? 'bg-gradient-to-br from-[#2CA792] to-[#3484A5] text-white shadow-lg shadow-[#2CA792]/40 scale-110'
                        : 'text-white/60 hover:text-white/90 hover:bg-white/10'
                      }`}
                  >
                    <item.icon size={20} strokeWidth={active ? 2.5 : 2} />
                  </div>
                  {/* Tooltip visible only on long press or depending on device, but we hide text to match the design */}
                </Link>
              );
            })}
          </div>
        </nav>
      )}

    </div>
  );
}
