'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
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
  TrendingUp,
  Activity,
  Shield,
  ArrowRight,
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════════════════════════
// MOCK: Replace these with your actual imports
// ═══════════════════════════════════════════════════════════════════════════════
// import { useAuth } from '../../context/AuthContext';
// import { useNavigate } from 'react-router-dom';
// import api from '../../api/axios';
// import LoadingSpinner from '../../shared/components/LoadingSpinner';
// import PageHeaderCard from '../../shared/components/PageHeaderCard';

// Mock implementations for demo
const useAuth = () => ({
  user: { first_name: 'Carlos', name: 'Carlos' },
  hasRole: (role: string) => role === 'ADMIN' || role === 'COORDINATOR',
});
const useNavigate = () => (path: string, options?: any) => console.log('Navigate to:', path, options);

interface DashboardStats {
  animals: { total: number; active: number; lost: number; for_adoption: number; deceased: number };
  stray_animals: { total: number; observed: number; rescued: number; in_treatment: number };
  adoptions: { available: number; in_process: number; completed: number };
  campaigns: { total: number; upcoming: number; finished: number };
  vaccinations_pending: number;
  users_total: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// ANIMATION VARIANTS
// ═══════════════════════════════════════════════════════════════════════════════
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15,
    },
  },
};

const statsVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 12,
    },
  },
};

const floatingVariants = {
  animate: {
    y: [0, -10, 0],
    transition: {
      duration: 6,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// LOADING SPINNER COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
function LoadingSpinner() {
  return (
    <div className="flex flex-col h-full w-full items-center justify-center bg-gradient-to-br from-slate-50 via-[#3484A5]/5 to-slate-100 min-h-screen">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative"
      >
        {/* Outer ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 rounded-full border-4 border-[#3484A5]/20 border-t-[#3484A5]"
        />
        {/* Inner pulse */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <Shield className="w-6 h-6 text-[#3484A5]" />
        </motion.div>
      </motion.div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-4 text-sm text-slate-500 font-medium"
      >
        Cargando SIRACOM...
      </motion.p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// FLOATING BACKGROUND ELEMENTS
// ═══════════════════════════════════════════════════════════════════════════════
function FloatingElements() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <motion.div
        variants={floatingVariants}
        animate="animate"
        className="absolute -top-40 -right-40 w-96 h-96 bg-[#3484A5]/10 rounded-full blur-3xl"
      />
      <motion.div
        variants={floatingVariants}
        animate="animate"
        style={{ animationDelay: '2s' }}
        className="absolute top-1/2 -left-32 w-72 h-72 bg-[#3484A5]/8 rounded-full blur-3xl"
      />
      <motion.div
        variants={floatingVariants}
        animate="animate"
        style={{ animationDelay: '4s' }}
        className="absolute -bottom-20 right-1/3 w-80 h-80 bg-sky-200/30 rounded-full blur-3xl"
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// HEADER COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
interface HeaderProps {
  title: string;
  subtitle: string;
  icon: React.ElementType;
}

function DashboardHeader({ title, subtitle, icon: Icon }: HeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#3484A5] via-[#3484A5]/90 to-[#2a6a85] p-6 sm:p-8 shadow-xl shadow-[#3484A5]/20"
    >
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl transform -translate-x-1/2 translate-y-1/2" />
      </div>

      <div className="relative flex items-center gap-5">
        <motion.div
          whileHover={{ scale: 1.05, rotate: 5 }}
          className="flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 shadow-lg"
        >
          <Icon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
        </motion.div>

        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{title}</h1>
          <p className="text-white/80 text-sm sm:text-base mt-1 font-medium">{subtitle}</p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, type: 'spring' }}
          className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-white/90 font-medium">Sistema Activo</span>
        </motion.div>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// STATS CARD COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
interface StatCardProps {
  label: string;
  value: number;
  icon: React.ElementType;
  trend?: string;
  delay?: number;
}

function StatCard({ label, value, icon: Icon, trend, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      variants={statsVariants}
      initial="hidden"
      animate="visible"
      transition={{ delay }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="relative group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#3484A5]/20 to-[#3484A5]/5 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="relative bg-white/70 backdrop-blur-xl border border-white/60 rounded-2xl p-5 shadow-lg shadow-slate-200/50 hover:shadow-xl hover:shadow-[#3484A5]/10 transition-all duration-300">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              {label}
            </p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: delay + 0.2 }}
              className="text-3xl font-bold text-slate-800"
            >
              {value.toLocaleString()}
            </motion.p>
            {trend && (
              <div className="flex items-center gap-1 mt-2">
                <TrendingUp className="w-3 h-3 text-emerald-500" />
                <span className="text-xs font-medium text-emerald-600">{trend}</span>
              </div>
            )}
          </div>
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-[#3484A5]/10 to-[#3484A5]/5 border border-[#3484A5]/10 group-hover:from-[#3484A5]/20 group-hover:to-[#3484A5]/10 transition-all duration-300">
            <Icon className="w-5 h-5 text-[#3484A5]" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ADMIN MODULE CARD
// ═══════════════════════════════════════════════════════════════════════════════
interface ModuleCard {
  label: string;
  value?: number | string;
  sub: string;
  icon: React.ElementType;
  path: string;
  state?: any;
  color?: string;
  shadow?: string;
  roles?: string[];
}

interface AdminCardProps {
  card: ModuleCard;
  index: number;
  onClick: () => void;
}

function AdminCard({ card, index, onClick }: AdminCardProps) {
  const Icon = card.icon;

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -6, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="group relative cursor-pointer"
    >
      {/* Glow effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#3484A5]/30 to-sky-400/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="relative h-full bg-white/80 backdrop-blur-xl rounded-2xl border border-white/60 p-6 shadow-lg shadow-slate-200/50 hover:shadow-2xl hover:shadow-[#3484A5]/15 transition-all duration-300 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-gradient-to-br from-[#3484A5]/5 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <div className="relative flex flex-col h-full">
          <div className="flex items-start justify-between mb-4">
            <motion.div
              whileHover={{ rotate: 10 }}
              className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-[#3484A5] to-[#2a6a85] shadow-lg shadow-[#3484A5]/25"
            >
              <Icon className="w-5 h-5 text-white" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + index * 0.05 }}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            >
              <ArrowRight className="w-4 h-4 text-[#3484A5]" />
            </motion.div>
          </div>

          <h3 className="text-base font-bold text-slate-800 mb-1 tracking-tight group-hover:text-[#3484A5] transition-colors duration-300">
            {card.label}
          </h3>
          <p className="text-sm text-slate-500 font-medium">{card.sub}</p>
        </div>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CITIZEN CARD COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
interface CitizenCardProps {
  card: ModuleCard;
  index: number;
  onClick: () => void;
}

const citizenGradients = [
  { gradient: 'from-[#3484A5] to-[#2a6a85]', shadow: 'shadow-[#3484A5]/30' },
  { gradient: 'from-rose-400 to-pink-600', shadow: 'shadow-pink-500/30' },
  { gradient: 'from-emerald-400 to-teal-600', shadow: 'shadow-emerald-500/30' },
  { gradient: 'from-amber-400 to-orange-500', shadow: 'shadow-orange-500/30' },
];

function CitizenCard({ card, index, onClick }: CitizenCardProps) {
  const Icon = card.icon;
  const style = citizenGradients[index % citizenGradients.length];

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -8, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="group relative cursor-pointer"
    >
      {/* Glow effect */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${style.gradient} rounded-3xl blur-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-500`}
      />

      <div className="relative bg-white/80 backdrop-blur-xl rounded-3xl border border-white/60 p-6 shadow-xl shadow-slate-200/50 hover:shadow-2xl transition-all duration-300 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-gradient-to-br from-slate-100/50 to-transparent rounded-full" />

        <div className="relative flex items-center gap-5">
          <motion.div
            whileHover={{ rotate: 10, scale: 1.1 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className={`flex items-center justify-center shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br ${style.gradient} shadow-xl ${style.shadow}`}
          >
            <Icon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
          </motion.div>

          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-1 tracking-tight group-hover:text-[#3484A5] transition-colors duration-300">
              {card.label}
            </h3>
            <p className="text-sm text-slate-500 font-medium">{card.sub}</p>
          </div>

          <motion.div
            initial={{ opacity: 0, x: -10 }}
            whileHover={{ x: 0 }}
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-slate-50 opacity-0 group-hover:opacity-100 transition-all duration-300"
          >
            <ArrowRight className="w-5 h-5 text-slate-400" />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN DASHBOARD COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export default function Dashboard() {
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const canSeeStats =
    hasRole('ADMIN') || hasRole('COORDINATOR') || hasRole('VETERINARIAN') || hasRole('INSPECTOR');

  useEffect(() => {
    if (canSeeStats) {
      // Replace with: api.get('/reports/dashboard')
      //   .then(res => setStats(res.data))
      //   .catch(err => console.error('Dashboard stats error:', err))
      //   .finally(() => setLoading(false));

      // Mock data for demo
      setTimeout(() => {
        setStats({
          animals: { total: 12847, active: 9234, lost: 156, for_adoption: 423, deceased: 3034 },
          stray_animals: { total: 1289, observed: 456, rescued: 623, in_treatment: 210 },
          adoptions: { available: 423, in_process: 89, completed: 1567 },
          campaigns: { total: 156, upcoming: 12, finished: 144 },
          vaccinations_pending: 234,
          users_total: 8956,
        });
        setLoading(false);
      }, 1500);
    } else {
      setLoading(false);
    }
  }, [canSeeStats]);

  if (loading) return <LoadingSpinner />;

  // ── Admin cards ──
  const allAdminCards: ModuleCard[] = stats
    ? [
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
          label: 'Directorio',
          sub: 'Usuarios en el sistema',
          icon: Users,
          path: '/admin/users',
          roles: ['ADMIN', 'COORDINATOR', 'INSPECTOR'],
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
          roles: ['ADMIN', 'COORDINATOR', 'VETERINARIAN'],
        },
        {
          label: 'Métricas',
          sub: 'Ver análisis completo',
          icon: BarChart3,
          path: '/admin/reports',
          roles: ['ADMIN', 'COORDINATOR', 'VETERINARIAN'],
        },
      ]
    : [];

  const adminCards = allAdminCards.filter((card) => card.roles?.some((r) => hasRole(r)));

  // ── Citizen cards ──
  const citizenCards: ModuleCard[] = [
    { label: 'Mis Mascotas', sub: 'Gestiona tu registro', icon: Library, path: '/app/animals' },
    { label: 'Adopciones', sub: 'Encuentra compañero', icon: Home, path: '/app/adoptions' },
    { label: 'Campañas', sub: 'Zoonosis', icon: Flag, path: '/app/campaigns' },
    { label: 'Comunidad', sub: 'Avisos y noticias', icon: UsersRound, path: '/app/posts' },
  ];

  // ── Inspector cards ──
  const inspectorCards: ModuleCard[] = stats
    ? [
        {
          label: 'Registrar Ciudadano',
          sub: 'Inscripción rápida en campo',
          icon: Users,
          path: '/admin/users',
          state: { openNewUserModal: true },
        },
        {
          label: 'Registrar Mascota',
          sub: 'Añadir animal a un ciudadano',
          icon: PawPrint,
          path: '/admin/animals/new',
        },
      ]
    : [];

  const cards: ModuleCard[] =
    hasRole('INSPECTOR') && stats
      ? inspectorCards
      : canSeeStats && stats
        ? adminCards
        : citizenCards;

  const isAdminView = canSeeStats && !hasRole('INSPECTOR');

  return (
    <div className="relative flex flex-col min-h-screen w-full bg-gradient-to-br from-slate-50 via-[#3484A5]/5 to-slate-100">
      <FloatingElements />

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <DashboardHeader
            title={canSeeStats ? 'Overview Administrativo' : 'Portal Ciudadano'}
            subtitle={`Bienvenido de nuevo, ${user?.first_name || user?.name}.`}
            icon={canSeeStats ? PieChart : Home}
          />

          {/* Stats Section (Admin only) */}
          {canSeeStats && stats && (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={containerVariants}
              className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8"
            >
              <StatCard
                label="Total Mascotas"
                value={stats.animals.total}
                icon={PawPrint}
                trend="+12% este mes"
                delay={0}
              />
              <StatCard
                label="Adopciones"
                value={stats.adoptions.completed}
                icon={HeartHandshake}
                trend="+8% este mes"
                delay={0.1}
              />
              <StatCard
                label="Usuarios"
                value={stats.users_total}
                icon={Users}
                trend="+5% este mes"
                delay={0.2}
              />
              <StatCard
                label="Campañas Activas"
                value={stats.campaigns.upcoming}
                icon={Activity}
                delay={0.3}
              />
            </motion.div>
          )}

          {/* Section Title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-10 mb-6"
          >
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">
              {canSeeStats ? 'Módulos del Sistema' : 'Explora los Servicios'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">Gestión rápida e indicadores clave</p>
          </motion.div>

          {/* Cards Grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className={`grid grid-cols-1 sm:grid-cols-2 ${isAdminView ? 'lg:grid-cols-4' : 'lg:grid-cols-2'} gap-4 lg:gap-6`}
          >
            {cards.map((card, index) =>
              isAdminView ? (
                <AdminCard
                  key={card.label}
                  card={card}
                  index={index}
                  onClick={() => navigate(card.path, { state: card.state })}
                />
              ) : (
                <CitizenCard
                  key={card.label}
                  card={card}
                  index={index}
                  onClick={() => navigate(card.path, { state: card.state })}
                />
              )
            )}
          </motion.div>

          {/* Footer spacing */}
          <div className="h-8" />
        </div>
      </div>
    </div>
  );
}
