import {
  useLocation,
  Link,
  useNavigate,
  Outlet,
} from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  Home,
  Dog,
  CalendarHeart,
  Bell,
  LogOut,
  HeartHandshake,
  UserCircle,
  Menu,
  HelpCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import municipalLogo from '../assets/ESCUDO BLANCO.png';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../features/notifications/services';
import SetupSecurityQuestions from '../components/SetupSecurityQuestions';

type NavItem = {
  name: string;
  path: string;
  icon: LucideIcon;
};

const navItems: NavItem[] = [
  {
    name: 'Publicaciones',
    path: '/app/posts',
    icon: Home,
  },
  {
    name: 'Mis Mascotas',
    path: '/app/animals',
    icon: Dog,
  },
  {
    name: 'Adóptame',
    path: '/app/adoptions',
    icon: HeartHandshake,
  },
  {
    name: 'Campañas',
    path: '/app/campaigns',
    icon: CalendarHeart,
  },
  {
    name: 'Notificaciones',
    path: '/app/notifications',
    icon: Bell,
  },
  {
    name: 'Mi Perfil',
    path: '/app/profile',
    icon: UserCircle,
  },
];

export default function CitizenLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [unreadCount, setUnreadCount] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] =
    useState(true);
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const fetchUnreadCount = async () => {
    try {
      const res =
        await notificationService.unreadCount();
      setUnreadCount(res.data.count);
    } catch {
      // ignore notification polling failures
    }
  };

  useEffect(() => {
    if (!user) return;

    // Load the first unread count as soon as the citizen session is ready.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUnreadCount();
    const interval = setInterval(
      fetchUnreadCount,
      30000
    );

    return () => clearInterval(interval);
  }, [user]);

  const isActive = (path: string) =>
    location.pathname.startsWith(path);

  const tutorialSteps = [
    {
      name: 'Publicaciones',
      title: 'Publicaciones',
      description:
        'Aquí puedes ver noticias, avisos, alertas, campañas externas y publicaciones de la comunidad.',
      cardTop: 82,
      arrowTop: 116,
    },
    {
      name: 'Mis Mascotas',
      title: 'Mis Mascotas',
      description:
        'Este módulo permite registrar tus mascotas, revisar sus datos y acceder a su información municipal.',
      cardTop: 154,
      arrowTop: 190,
    },
    {
      name: 'Adóptame',
      title: 'Adóptame',
      description:
        'Aquí puedes revisar mascotas disponibles para adopción y conocer sus datos antes de iniciar una solicitud.',
      cardTop: 232,
      arrowTop: 268,
    },
    {
      name: 'Campañas',
      title: 'Campañas',
      description:
        'Permite consultar campañas municipales activas, ver sus detalles e inscribirte cuando haya cupos disponibles.',
      cardTop: 308,
      arrowTop: 344,
    },
    {
      name: 'Notificaciones',
      title: 'Notificaciones',
      description:
        'Muestra avisos importantes del sistema, como campañas nuevas, publicaciones o cambios relacionados con tu cuenta.',
      cardTop: 382,
      arrowTop: 428,
    },
    {
      name: 'Mi Perfil',
      title: 'Mi Perfil',
      description:
        'Desde aquí puedes revisar tus datos personales y solicitar cambios de información de tu cuenta ciudadana.',
      cardTop: 452,
      arrowTop: 492,
    },
  ];

  const currentTutorial = tutorialSteps[tutorialStep];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden w-[288px] flex-col bg-gradient-to-b from-[#3484A5] via-[#2C7290] to-[#21586E] border-r border-white/10 shadow-2xl shadow-slate-900/10 transition-transform duration-300 ease-out md:flex ${
          isSidebarOpen
            ? 'translate-x-0'
            : '-translate-x-full'
        }`}
      >
        <div className="flex h-[78px] items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 shadow-lg border border-white/15">
              <img
                src={municipalLogo}
                alt="Municipalidad"
                className="h-9 w-9 object-contain"
              />
            </div>

            <div className="min-w-0">
              <h2 className="text-white font-black text-xl tracking-wide leading-none">
                SIRACOM
              </h2>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                Portal ciudadano
              </p>
            </div>
          </div>

          <button
            onClick={() =>
              setIsSidebarOpen((value) => !value)
            }
            className="p-2 text-white/70 hover:text-white rounded-xl hover:bg-white/10 transition-colors shrink-0"
            aria-label="Ocultar menu"
          >
            <Menu size={22} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <div className="space-y-2">
            {navItems.map((item) => {
              const active = isActive(item.path);
              const Icon = item.icon;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`group relative flex items-center gap-3 rounded-2xl px-3 py-3 transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#2CA792] to-[#5CA6C5] text-white shadow-lg shadow-[#2CA792]/25'
                      : 'text-white/65 hover:bg-white/10 hover:text-white'
                  } ${
                    showTutorial &&
                    item.name === currentTutorial.name
                      ? 'z-[60] ring-2 ring-white/90 shadow-[0_0_0_6px_rgba(44,167,146,0.35),0_18px_36px_rgba(0,0,0,0.28)]'
                      : ''
                  }`}
                >
                  <div
                    className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition ${
                      active
                        ? 'bg-white/18 text-white shadow-inner'
                        : 'bg-black/15 text-white/75 group-hover:bg-white/10 group-hover:text-white'
                    }`}
                  >
                    <div className={item.path === '/app/notifications' && unreadCount > 0 && !active ? 'animate-bounce' : ''}>
                      <Icon
                        size={21}
                        strokeWidth={active ? 2.6 : 2.1}
                        className={item.path === '/app/notifications' && unreadCount > 0 && !active ? 'text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]' : ''}
                      />
                    </div>

                    {item.path ===
                      '/app/notifications' &&
                      unreadCount > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center border-2 border-[#3484A5]">
                          {unreadCount > 99
                            ? '+99'
                            : unreadCount}
                        </span>
                      )}
                  </div>

                  <span className="whitespace-nowrap text-[15px] font-bold">
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-white/10 p-4">
          <button
            onClick={() => {
              setTutorialStep(0);
              setShowTutorial(true);
            }}
            className="mb-3 flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-3 py-3 text-white/80 hover:text-white hover:bg-white/15 transition"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-black/15">
              <HelpCircle size={20} />
            </div>
            <span className="whitespace-nowrap text-[15px] font-bold">
              Ayuda / Tutorial
            </span>
          </button>

          <div className="mb-3 rounded-2xl bg-white/10 border border-white/10 p-4">
            <p className="font-black text-sm text-white truncate uppercase">
              {user?.first_name || user?.name}
            </p>
            <p className="mt-1 text-xs text-white/55 truncate">
              {user?.email}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-rose-200 hover:text-white hover:bg-rose-500/20 transition"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-black/15">
              <LogOut size={20} />
            </div>
            <span className="whitespace-nowrap text-[15px] font-bold">
              Cerrar Sesión
            </span>
          </button>

          {/* OTI Credit */}
          <div className="mt-3 pt-3 border-t border-white/10 text-left">
            <p className="text-[9px] text-white/40 leading-tight font-medium">
              Desarrollado por OTI
            </p>
            <p className="text-[8px] text-white/25 leading-tight mt-0.5">
              Oficina de Tecnologías de la Información
            </p>
          </div>
        </div>
      </aside>

      {!isSidebarOpen && (
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="fixed left-4 top-4 z-50 hidden h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3484A5] to-[#21586E] text-white shadow-xl shadow-slate-900/20 border border-white/15 hover:brightness-110 transition md:flex"
          aria-label="Mostrar menu"
        >
          <Menu size={22} />
        </button>
      )}

      {showTutorial && isSidebarOpen && (
        <div
          className="fixed inset-y-0 right-0 z-40 bg-gradient-to-br from-slate-950/72 via-[#0E5368]/68 to-[#2CA792]/55 backdrop-blur-[2px]"
          style={{ left: '288px' }}
        >
          <div
            className="absolute left-3 hidden h-0 w-0 border-y-[14px] border-r-[18px] border-y-transparent border-r-white/90 md:block"
            style={{
              top: `${currentTutorial.arrowTop}px`,
            }}
          />

          <div
            className="absolute left-8 w-[min(420px,calc(100vw-340px))] rounded-[28px] border border-white/45 bg-white/82 p-5 shadow-2xl shadow-slate-950/25 backdrop-blur-xl"
            style={{
              top: `${currentTutorial.cardTop}px`,
            }}
          >
            <span className="inline-flex rounded-full bg-white px-3 py-1 text-[11px] font-black uppercase tracking-[0.25em] text-[#087C90] shadow-sm">
              Paso {tutorialStep + 1} de {tutorialSteps.length}
            </span>

            <h2 className="mt-4 text-2xl font-black text-slate-900">
              {currentTutorial.title}
            </h2>
            <p className="mt-2 text-[15px] font-medium leading-7 text-slate-700">
              {currentTutorial.description}
            </p>

            <div className="mt-7 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowTutorial(false)}
                className="rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-700 shadow-md shadow-slate-900/10 transition hover:bg-slate-50"
              >
                Cerrar
              </button>

              {tutorialStep > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setTutorialStep((step) =>
                      Math.max(0, step - 1)
                    )
                  }
                  className="rounded-2xl border border-white/60 bg-white/45 px-5 py-3 text-sm font-black text-slate-700 transition hover:bg-white/70"
                >
                  Atrás
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (tutorialStep >= tutorialSteps.length - 1) {
                    setShowTutorial(false);
                    return;
                  }

                  setTutorialStep((step) => step + 1);
                }}
                className="rounded-2xl bg-gradient-to-r from-[#2CA792] to-[#087C90] px-5 py-3 text-sm font-black text-white shadow-lg shadow-[#087C90]/25 transition hover:brightness-105"
              >
                {tutorialStep >= tutorialSteps.length - 1
                  ? 'Entendido'
                  : 'Siguiente'}
              </button>
            </div>
          </div>
        </div>
      )}

      <main
        className={`flex-1 h-full overflow-y-auto pb-20 md:pb-0 relative bg-slate-50 transition-[padding] duration-300 ${
          isSidebarOpen ? 'md:pl-[288px]' : 'md:pl-0'
        }`}
      >
        <header className="md:hidden sticky top-0 z-30 h-16 flex items-center justify-between px-4 bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] border-b border-white/10 shadow-lg shadow-slate-900/10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 border border-white/15">
              <img
                src={municipalLogo}
                alt="Municipalidad"
                className="h-8 w-8 object-contain"
              />
            </div>
            <span className="font-black text-lg text-white tracking-wide">
              SIRACOM
            </span>
          </div>
          <Menu className="text-white/75" size={22} />
        </header>

        <div className="w-full">
          <Outlet />
        </div>
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 flex items-center justify-around z-50 bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] border-t border-white/10 shadow-2xl shadow-slate-900/20">
        {navItems.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`relative p-2 flex flex-col items-center justify-center rounded-2xl transition ${
                active
                  ? 'text-white bg-gradient-to-r from-[#2CA792] to-[#5CA6C5] shadow-lg shadow-[#2CA792]/20'
                  : 'text-white/55'
              }`}
              title={item.name}
            >
              <div className={item.path === '/app/notifications' && unreadCount > 0 && !active ? 'animate-bounce' : ''}>
                <Icon
                  size={23}
                  strokeWidth={active ? 2.6 : 2}
                  className={item.path === '/app/notifications' && unreadCount > 0 && !active ? 'text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]' : ''}
                />
              </div>

              {item.path === '/app/notifications' &&
                unreadCount > 0 && (
                  <span className="absolute top-0 right-0 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center border-2 border-[#3484A5]">
                    {unreadCount > 99
                      ? '+99'
                      : unreadCount}
                  </span>
                )}
            </Link>
          );
        })}
      </nav>

      {user && user.has_security_questions === false && (
        <SetupSecurityQuestions />
      )}
    </div>
  );
}
