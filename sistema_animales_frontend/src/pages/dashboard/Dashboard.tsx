import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

import {
  PawPrint,
  Syringe,
  Users,
  HeartHandshake,
  Megaphone,
  AlertCircle,
  BarChart3,
  Home,
  Library,
  Flag,
  UsersRound,
  PieChart,
  Activity,
  Database,
  MessageSquare,
  Bell,
  ArrowRight,
} from 'lucide-react';

import LoadingSpinner from '../../shared/components/LoadingSpinner';


interface DashboardStats {
  animals: {
    total: number;
    active: number;
    lost: number;
    for_adoption: number;
    deceased: number;
  };
  stray_animals: {
    total: number;
    observed: number;
    rescued: number;
    in_treatment: number;
  };
  adoptions: {
    available: number;
    in_process: number;
    completed: number;
  };
  campaigns: {
    total: number;
    upcoming: number;
    finished: number;
  };
  vaccinations_pending: number;
  vaccinations_pending: number;
  users_total: number;
  citizens_total?: number;
}

// ---------------------------------------------------------------
// ANIMATIONS
// ---------------------------------------------------------------

const containerVariants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
} as const;

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 100,
      damping: 15,
    },
  },
} as const;

const statsVariants = {
  hidden: {
    opacity: 0,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      type: 'spring' as const,
      stiffness: 100,
      damping: 12,
    },
  },
} as const;


// ---------------------------------------------------------------
// FLOATING BACKGROUND
// ---------------------------------------------------------------

function FloatingElements() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <motion.div
        animate={{
          y: [0, -10, 0],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -top-40 -right-40 w-96 h-96 bg-[#3484A5]/10 rounded-full blur-3xl"
      />

      <motion.div
        animate={{
          y: [0, -10, 0],
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute top-1/2 -left-32 w-72 h-72 bg-[#3484A5]/8 rounded-full blur-3xl"
      />

      <motion.div
        animate={{
          y: [0, -10, 0],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -bottom-20 right-1/3 w-80 h-80 bg-sky-200/30 rounded-full blur-3xl"
      />
    </div>
  );
}
// ---------------------------------------------------------------
// HEADER
// ---------------------------------------------------------------

interface HeaderProps {
  title: string;
  subtitle: string;
  icon: React.ElementType;
}

function DashboardHeader({
  title,
  subtitle,
  icon: Icon,
}: HeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] p-6 sm:p-8 shadow-2xl shadow-[#3484A5]/20"
    >
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />

        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl -translate-x-1/2 translate-y-1/2" />
      </div>

      <div className="relative flex items-center gap-5">
        <motion.div
          whileHover={{ scale: 1.05, rotate: 5 }}
          className="flex items-center justify-center w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 shadow-lg"
        >
          <Icon className="w-8 h-8 text-white" />
        </motion.div>

        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {title}
          </h1>

          <p className="text-white/80 text-sm sm:text-base mt-1 font-medium">
            {subtitle}
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />

          <span className="text-xs text-white/90 font-medium">
            Sistema Activo
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------
// STATS CARD
// ---------------------------------------------------------------

interface StatCardProps {
  label: string;
  value: number;
  icon: React.ElementType;
  delay?: number;
}

function StatCard({
  label,
  value,
  icon: Icon,
  delay = 0,
}: StatCardProps) {
  return (
    <motion.div
      variants={statsVariants}
      initial="hidden"
      animate="visible"
      transition={{ delay }}
      whileHover={{ y: -4 }}
      className="relative group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#3484A5]/25 via-[#2C7290]/15 to-[#21586E]/10 rounded-2xl blur-xl opacity-60 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="relative bg-gradient-to-br from-white via-[#EAF5FA]/95 to-[#DCECF4]/90 backdrop-blur-xl border border-[#B7D6E3]/60 rounded-2xl p-5 shadow-lg shadow-[#3484A5]/10 hover:shadow-xl hover:shadow-[#3484A5]/18 transition-all duration-300 overflow-hidden">
        <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br from-[#3484A5]/16 via-[#2CA792]/12 to-transparent" />
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              {label}
            </p>

            <p className="text-3xl font-bold text-slate-800">
              {value.toLocaleString()}
            </p>
          </div>

          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] border border-white/50 shadow-lg shadow-[#3484A5]/25">
            <Icon className="w-5 h-5 text-white" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------

interface ModuleCard {
  label: string;
  value?: number | string;
  sub: string;
  icon: React.ElementType;
  path: string;
  state?: any;
  roles?: string[];
}

// ---------------------------------------------------------------
// ADMIN CARD
// ---------------------------------------------------------------

interface AdminCardProps {
  card: ModuleCard;
  index: number;
  onClick: () => void;
}

function AdminCard({
  card,
  index,
  onClick,
}: AdminCardProps) {
  const Icon = card.icon;

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -6, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="group relative cursor-pointer"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#3484A5]/30 via-[#2C7290]/20 to-[#21586E]/20 rounded-2xl blur-xl opacity-45 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="relative h-full bg-gradient-to-br from-white via-[#EAF5FA]/85 to-[#DCECF4]/75 backdrop-blur-xl rounded-2xl border border-[#B7D6E3]/55 p-6 shadow-lg shadow-[#3484A5]/10 hover:shadow-2xl hover:shadow-[#3484A5]/18 transition-all duration-300 overflow-hidden">
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-gradient-to-br from-[#3484A5]/18 via-[#2CA792]/12 to-transparent rounded-full opacity-70 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-[#3484A5] via-[#2CA792] to-[#21586E] opacity-70" />

        <div className="relative flex flex-col h-full">
          <div className="flex items-start justify-between mb-4">
            <motion.div
              whileHover={{ rotate: 10 }}
              className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] shadow-lg shadow-[#3484A5]/30 ring-1 ring-white/40"
            >
              <Icon className="w-5 h-5 text-white" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + index * 0.05 }}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-white/80 text-[#3484A5] shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            >
              <ArrowRight className="w-4 h-4 text-[#3484A5]" />
            </motion.div>
          </div>

          <h3 className="text-base font-bold text-slate-800 mb-1 tracking-tight group-hover:text-[#3484A5] transition-colors duration-300">
            {card.label}
          </h3>

          <p className="text-sm text-slate-500 font-medium">
            {card.sub}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------
// CITIZEN CARD
// ---------------------------------------------------------------

interface CitizenCardProps {
  card: ModuleCard;
  index: number;
  onClick: () => void;
}

const citizenGradients = [
  'from-[#3484A5] via-[#2C7290] to-[#21586E]',
  'from-rose-400 to-pink-600',
  'from-emerald-400 to-teal-600',
  'from-amber-400 to-orange-500',
];

function CitizenCard({
  card,
  index,
  onClick,
}: CitizenCardProps) {
  const Icon = card.icon;
  const gradient = citizenGradients[index % citizenGradients.length];

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -8, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="group relative cursor-pointer"
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${gradient} rounded-3xl blur-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-500`}
      />

      <div className="relative bg-gradient-to-br from-white via-[#EAF5FA]/85 to-[#DCECF4]/75 backdrop-blur-xl rounded-3xl border border-[#B7D6E3]/55 p-6 shadow-xl shadow-[#3484A5]/10 hover:shadow-2xl hover:shadow-[#3484A5]/18 transition-all duration-300 overflow-hidden">
        <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-gradient-to-br from-[#3484A5]/18 via-[#2CA792]/10 to-transparent rounded-full" />
        <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-[#3484A5] via-[#2CA792] to-[#21586E] opacity-70" />

        <div className="relative flex items-center gap-5">
          <motion.div
            whileHover={{ rotate: 10, scale: 1.1 }}
            className={`flex items-center justify-center shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br ${gradient} shadow-xl shadow-[#3484A5]/20 ring-1 ring-white/50`}
          >
            <Icon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
          </motion.div>

          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-1 tracking-tight group-hover:text-[#3484A5] transition-colors duration-300">
              {card.label}
            </h3>

            <p className="text-sm text-slate-500 font-medium">
              {card.sub}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------
// MAIN DASHBOARD
// ---------------------------------------------------------------

export default function Dashboard() {
  const { user, hasRole } = useAuth();

  const navigate = useNavigate();

  const [stats, setStats] = useState<DashboardStats | null>(null);

  const [loading, setLoading] = useState(true);

  const canSeeStats =
    hasRole('ADMIN') ||
    hasRole('COORDINATOR') ||
    hasRole('VETERINARIAN');

  useEffect(() => {
    if (canSeeStats) {
      api
        .get('/reports/dashboard')
        .then((res) => setStats(res.data))
        .catch((err) => console.error('Dashboard stats error:', err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [canSeeStats]);

  if (loading) return <LoadingSpinner />;

  const allAdminCards: ModuleCard[] = stats
    ? [
        {
          label: 'Directorio',
          sub: 'Usuarios en el sistema',
          icon: Users,
          path: '/admin/users',
          roles: ['ADMIN', 'COORDINATOR', 'INSPECTOR'],
        },
        {
          label: 'Catálogos y Tipos',
          sub: 'Configuración del sistema',
          icon: Database,
          path: '/admin/catalogs',
          roles: ['ADMIN', 'COORDINATOR'],
        },
        {
          label: 'Registro Municipal',
          sub: 'Mascotas registradas',
          icon: PawPrint,
          path: '/admin/animals',
          roles: ['ADMIN', 'VETERINARIAN', 'INSPECTOR'],
        },
        {
          label: 'Salud y Vacunas',
          sub: 'Historiales y atenciones',
          icon: Syringe,
          path: '/admin/health',
          roles: ['ADMIN', 'VETERINARIAN'],
        },
        {
          label: 'Adopciones',
          sub: 'Procesos de adopción',
          icon: HeartHandshake,
          path: '/admin/adoptions',
          roles: ['ADMIN', 'COORDINATOR'],
        },
        {
          label: 'Campañas',
          sub: 'Eventos de zoonosis',
          icon: Megaphone,
          path: '/admin/campaigns',
          roles: ['ADMIN', 'COORDINATOR', 'VETERINARIAN'],
        },
        {
          label: 'Reportes Callejeros',
          sub: 'Animales reportados',
          icon: AlertCircle,
          path: '/admin/stray',
          roles: ['ADMIN', 'COORDINATOR'],
        },
        {
          label: 'Publicaciones',
          sub: 'Avisos y comunidad',
          icon: MessageSquare,
          path: '/admin/posts',
          roles: ['ADMIN', 'COORDINATOR'],
        },
        {
          label: 'Notificaciones',
          sub: 'Alertas del sistema',
          icon: Bell,
          path: '/admin/notifications',
          roles: ['ADMIN', 'COORDINATOR'],
        },
        {
          label: 'Métricas',
          sub: 'Ver análisis completo',
          icon: BarChart3,
          path: '/admin/reports',
          roles: ['ADMIN', 'COORDINATOR'],
        },
      ]
    : [];

  const adminCards = allAdminCards.filter((card) =>
    card.roles?.some((r) => hasRole(r))
  );

  const citizenCards: ModuleCard[] = [
    {
      label: 'Mis Mascotas',
      sub: 'Gestiona tu registro',
      icon: Library,
      path: '/app/animals',
    },
    {
      label: 'Adopciones',
      sub: 'Encuentra compañero',
      icon: Home,
      path: '/app/adoptions',
    },
    {
      label: 'Campañas',
      sub: 'Zoonosis',
      icon: Flag,
      path: '/app/campaigns',
    },
    {
      label: 'Comunidad',
      sub: 'Avisos y noticias',
      icon: UsersRound,
      path: '/app/posts',
    },
  ];

  const inspectorCards: ModuleCard[] = [
    {
      label: '1. Registrar Ciudadano',
      sub: 'Inscripción rápida en campo',
      icon: Users,
      path: '/admin/users',
      state: { openNewUserModal: true },
    },
    {
      label: '2. Registrar Mascota',
      sub: 'Añadir animal a un ciudadano',
      icon: PawPrint,
      path: '/admin/animals/new',
    },
  ];

  const cards: ModuleCard[] =
    hasRole('INSPECTOR')
      ? inspectorCards
      : canSeeStats && stats
      ? adminCards
      : citizenCards;

  const isAdminView =
    canSeeStats && !hasRole('INSPECTOR');

  const getDashboardTitle = () => {
    if (hasRole('ADMIN')) return 'Overview Administrativo';
    if (hasRole('COORDINATOR')) return 'Centro de Coordinación';
    if (hasRole('VETERINARIAN')) return 'Panel Clínico Veterinario';
    if (hasRole('INSPECTOR')) return 'Panel de Inspección';
    return 'Portal Ciudadano';
  };

  return (
    <div className="relative flex flex-col min-h-screen w-full bg-gradient-to-br from-slate-50 via-[#3484A5]/5 to-slate-100">
      <FloatingElements />

      <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <DashboardHeader
            title={getDashboardTitle()}
            subtitle={`Bienvenido de nuevo, ${
              user?.first_name || user?.name
            }.`}
            icon={canSeeStats ? PieChart : Home}
          />

          {canSeeStats && stats && (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={containerVariants}
              className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8"
            >
              {hasRole('ADMIN') ? (
                <>
                  <StatCard label="Total Mascotas" value={stats.animals.total} icon={PawPrint} />
                  <StatCard label="Adopciones" value={stats.adoptions.completed} icon={HeartHandshake} />
                  <StatCard label="Usuarios Totales" value={stats.users_total} icon={Users} />
                  <StatCard label="Campañas" value={stats.campaigns.upcoming} icon={Activity} />
                </>
              ) : hasRole('COORDINATOR') ? (
                <>
                  <StatCard label="Campañas Activas" value={stats.campaigns.upcoming} icon={Megaphone} />
                  <StatCard label="Adopciones en Curso" value={stats.adoptions.in_process} icon={HeartHandshake} />
                  <StatCard label="Reportes Callejeros" value={stats.stray_animals.total} icon={AlertCircle} />
                  <StatCard label="Ciudadanos" value={stats.citizens_total ?? stats.users_total} icon={Users} />
                </>
              ) : null}
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-10 mb-6"
          >
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">
              {canSeeStats
                ? 'Módulos del Sistema'
                : 'Explora los Servicios'}
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Gestión rápida e indicadores clave
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              isAdminView
                ? 'lg:grid-cols-5'
                : 'lg:grid-cols-2'
            } gap-4 lg:gap-6`}
          >
            {cards.map((card, index) =>
              isAdminView ? (
                <AdminCard
                  key={card.label}
                  card={card}
                  index={index}
                  onClick={() =>
                    navigate(card.path, {
                      state: card.state,
                    })
                  }
                />
              ) : (
                <CitizenCard
                  key={card.label}
                  card={card}
                  index={index}
                  onClick={() =>
                    navigate(card.path, {
                      state: card.state,
                    })
                  }
                />
              )
            )}
          </motion.div>

          <div className="h-8" />
        </div>
      </div>
    </div>
  );
}

