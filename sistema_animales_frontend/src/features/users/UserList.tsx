import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';

import {
  Plus,
  Eye,
  Edit,
  UserX,
  ShieldCheck,
  Users,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  Venus,
  PawPrint,
  Search,
  Filter,
  Sparkles,
  Key,
  ChevronDown,
  CheckCircle,
  Edit2,
} from 'lucide-react';

import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userService } from './services';

import type { User, UserFilters } from './types';
import type { PaginatedResponse } from '../../shared/types/api';

import LoadingSpinner from '../../shared/components/LoadingSpinner';
import EmptyState from '../../shared/components/EmptyState';
import SearchInput from '../../shared/components/SearchInput';
import Modal from '../../shared/components/Modal';
import Pagination from '../../shared/components/Pagination';
import PageHeaderCard from '../../shared/components/PageHeaderCard';

// ---------------------------------------------------------------
// ANIMATIONS
// ---------------------------------------------------------------

const containerVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 15,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
    },
  },
};

// ---------------------------------------------------------------
// ROLES
// ---------------------------------------------------------------

const ROLES = [
  { value: 'ADMIN', label: 'Administrador' },
  { value: 'COORDINATOR', label: 'Coordinador' },
  { value: 'VETERINARIAN', label: 'Veterinario' },
  { value: 'INSPECTOR', label: 'Inspector' },
  { value: 'CITIZEN', label: 'Ciudadano' },
];

// ---------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------

const getStatusDot = (user: User) => {
  if (user.deleted_at) {
    return (
      <div className="flex items-center gap-1.5 text-rose-600 text-[12px] font-medium">
        <span className="w-2 h-2 rounded-full bg-rose-500"></span>
        Eliminado
      </div>
    );
  }

  switch (user.status) {
    case 'ACTIVE':
      return (
        <div className="flex items-center gap-1.5 text-emerald-600 text-[12px] font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          Activo
        </div>
      );

    case 'SUSPENDED':
      return (
        <div className="flex items-center gap-1.5 text-orange-600 text-[12px] font-medium">
          <span className="w-2 h-2 rounded-full bg-orange-500"></span>
          Suspendido
        </div>
      );

    case 'INACTIVE':
      return (
        <div className="flex items-center gap-1.5 text-slate-500 text-[12px] font-medium">
          <span className="w-2 h-2 rounded-full bg-slate-400"></span>
          Inactivo
        </div>
      );

    default:
      return (
        <div className="flex items-center gap-1.5 text-slate-500 text-[12px] font-medium">
          <span className="w-2 h-2 rounded-full bg-slate-400"></span>
          {status}
        </div>
      );
  }
};

const formatActivity = (lastLoginAt?: string | null) => {
  if (!lastLoginAt) {
    return <span className="text-slate-400">Sin conexión</span>;
  }

  const lastLogin = new Date(lastLoginAt);
  const now = new Date();

  const diffTime = now.getTime() - lastLogin.getTime();

  const diffMinutes = Math.floor(diffTime / (1000 * 60));

  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  const dateStr = lastLogin.toLocaleDateString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  if (diffMinutes < 5) {
    return (
      <span className="text-emerald-500 font-medium">
        En línea
      </span>
    );
  }

  if (diffDays === 0 && now.getDate() === lastLogin.getDate()) {
    return (
      <span className="text-emerald-600 font-medium">
        Hoy
      </span>
    );
  }

  if (
    diffDays === 1 ||
    (diffDays === 0 &&
      now.getDate() !== lastLogin.getDate())
  ) {
    return <span className="text-slate-600">Ayer</span>;
  }

  return (
    <span className="text-slate-500">
      {dateStr}
    </span>
  );
};

// ---------------------------------------------------------------
// COMPONENT
// ---------------------------------------------------------------

export default function UserList() {
  const { hasRole } = useAuth();

  const isCurrentUserAdmin = hasRole('ADMIN');

  const isCurrentUserInspector =
    hasRole('INSPECTOR');

  const isCurrentUserCoordinator =
    hasRole('COORDINATOR');

  const isCurrentUserVeterinarian =
    hasRole('VETERINARIAN');

  const location = useLocation();

  const navigate = useNavigate();

  const [users, setUsers] = useState<User[]>([]);

  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });

  const [loading, setLoading] = useState(true);

  const [filters, setFilters] =
    useState<UserFilters>({
      page: 1,
      role: isCurrentUserAdmin
        ? undefined
        : 'CITIZEN',
      sort: 'newest',
      type: isCurrentUserAdmin ? 'institutional' : undefined,
      include_deleted: isCurrentUserAdmin,
    });

  const [showForm, setShowForm] =
    useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [showDetail, setShowDetail] =
    useState<User | null>(null);

  const [roleDialogUser, setRoleDialogUser] =
    useState<User | null>(null);

  const [roleDraft, setRoleDraft] =
    useState('CITIZEN');

  const [roleSaving, setRoleSaving] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [resetDialogUser, setResetDialogUser] = useState<User | null>(null);
  const [resetForm, setResetForm] = useState({
    new_password: '',
    confirm_password: '',
    admin_password: '',
  });
  const [resetSaving, setResetSaving] = useState(false);

  const [message, setMessage] = useState({
    text: '',
    type: '',
  });

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    identity_document: '',
    email: '',
    username: '',
    password: '',
    phone: '',
    address: '',
    sector: '',
    role: 'CITIZEN',
  });

  // ---------------------------------------------------------------
  // FETCH USERS
  // ---------------------------------------------------------------

  const fetchUsers = useCallback(async () => {
    setLoading(true);

    try {
      const activeFilters = isCurrentUserAdmin
        ? filters
        : {
          ...filters,
          role: 'CITIZEN',
        };

      const res = await userService.list(
        activeFilters
      );

      const data =
        res.data as PaginatedResponse<User>;

      setUsers(data.data);

      const meta = data.meta || data;

      setPagination({
        current_page:
          meta.current_page || 1,
        last_page: meta.last_page || 1,
        total: meta.total || 0,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters, isCurrentUserAdmin]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    if (location.state?.openNewUserModal) {
      setShowForm(true);

      navigate(location.pathname, {
        replace: true,
        state: {},
      });
    }
  }, [location, navigate]);

  // ---------------------------------------------------------------
  // ACTIONS
  // ---------------------------------------------------------------

  const handleSearch = useCallback(
    (search: string) => {
      setFilters((f) => ({
        ...f,
        search,
        page: 1,
      }));
    },
    []
  );

  const handleCreate = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (form.role !== 'CITIZEN' && form.email && !form.email.endsWith('@munisanjeronimocusco.gob.pe')) {
      window.alert('El correo para usuarios institucionales debe terminar en @munisanjeronimocusco.gob.pe');
      document.getElementById('email-input')?.focus();
      return;
    }

    if (form.role !== 'CITIZEN' && form.username) {
      const usernameRegex = /^[a-z]+\.[a-z]+$/;
      if (!usernameRegex.test(form.username)) {
        window.alert('El usuario debe tener el formato inicial.apellido (ejemplo: j.mamani) en minúsculas.');
        document.getElementById('username-input')?.focus();
        return;
      }
    }

    setSaving(true);

    setMessage({
      text: '',
      type: '',
    });

    try {
      const payload = { ...form };
      if (editingId && !payload.password) {
        delete (payload as any).password;
      }

      if (editingId) {
        await userService.update(editingId, payload);
        setMessage({
          text: 'Usuario actualizado correctamente',
          type: 'success',
        });
        
        fetchUsers();
        setTimeout(() => {
          setShowForm(false);
          setMessage({ text: '', type: '' });
          setEditingId(null);
          setForm({
            first_name: '',
            last_name: '',
            identity_document: '',
            email: '',
            username: '',
            password: '',
            phone: '',
            address: '',
            sector: '',
            role: form.role,
          });
        }, 1500);
      } else {
        const res = await userService.create(payload) as any;
        setMessage({
          text: 'Usuario registrado correctamente',
          type: 'success',
        });
        
        fetchUsers();
        
        const newUserId = res.data?.data?.id || res.data?.id;
        if (newUserId && window.confirm(`¿Desea registrarle una mascota a ${payload.first_name} ahora mismo?`)) {
          setShowForm(false);
          setMessage({ text: '', type: '' });
          setEditingId(null);
          navigate('/admin/animals/new', { state: { prefilledOwnerId: newUserId } });
          return;
        }

        setTimeout(() => {
          setShowForm(false);
          setMessage({ text: '', type: '' });
          setEditingId(null);
          setForm({
            first_name: '',
            last_name: '',
            identity_document: '',
            email: '',
            username: '',
            password: '',
            phone: '',
            address: '',
            sector: '',
            role: form.role,
          });
        }, 1000);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Error al guardar usuario';
      window.alert(errorMsg);
      setMessage({
        text: errorMsg,
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (
    id: number,
    status: string
  ) => {
    try {
      await userService.updateStatus(id, status);
      fetchUsers();
    } catch (err) {
      alert('Error al actualizar el estado');
    }
  };

  const handleEditClick = (user: User) => {
    setEditingId(user.id);
    setForm({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      identity_document: user.identity_document || '',
      email: user.email || '',
      username: user.username || '',
      password: '',
      phone: user.phone || '',
      address: user.address || '',
      sector: user.sector || '',
      role: user.roles?.[0]?.name || 'CITIZEN',
    });
    setMessage({ text: '', type: '' });
    setShowForm(true);
  };

  const handleRoleChange = async (
    userId: number,
    role: string
  ) => {
    try {
      await userService.updateRole(
        userId,
        role
      );

      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const openRoleDialog = (targetUser: User) => {
    setRoleDialogUser(targetUser);
    setRoleDraft(
      targetUser.roles?.[0]?.name || 'CITIZEN'
    );
  };

  const closeRoleDialog = () => {
    if (roleSaving) return;
    setRoleDialogUser(null);
    setRoleDraft('CITIZEN');
  };

  const submitRoleChange = async () => {
    if (!roleDialogUser) return;

    setRoleSaving(true);

    try {
      await userService.updateRole(
        roleDialogUser.id,
        roleDraft
      );

      setMessage({
        text: 'Rol actualizado correctamente',
        type: 'success',
      });

      setRoleDialogUser(null);
      setRoleDraft('CITIZEN');
      fetchUsers();
    } catch (err: any) {
      setMessage({
        text:
          err.response?.data?.message ||
          'Error al actualizar el rol',
        type: 'error',
      });
    } finally {
      setRoleSaving(false);
    }
  };

  const openResetDialog = (targetUser: User) => {
    setResetDialogUser(targetUser);
    setResetForm({
      new_password: '',
      confirm_password: '',
      admin_password: '',
    });
  };

  const closeResetDialog = () => {
    if (resetSaving) return;
    setResetDialogUser(null);
  };

  const submitResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetDialogUser) return;

    if (resetForm.new_password !== resetForm.confirm_password) {
      setMessage({ text: 'Las contraseñas no coinciden', type: 'error' });
      return;
    }

    if (resetForm.new_password.length < 8) {
      setMessage({ text: 'La contraseña debe tener al menos 8 caracteres', type: 'error' });
      return;
    }

    setResetSaving(true);
    try {
      await userService.resetPassword(resetDialogUser.id, {
        new_password: resetForm.new_password,
        admin_password: resetForm.admin_password,
      });

      setMessage({ text: 'Contraseña actualizada correctamente', type: 'success' });
      closeResetDialog();
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Error al actualizar la contraseña',
        type: 'error',
      });
    } finally {
      setResetSaving(false);
    }
  };

  const handleDelete = async (
    userId: number
  ) => {
    if (
      !confirm(
        '¿Está seguro de eliminar este usuario?'
      )
    ) {
      return;
    }

    try {
      await userService.delete(userId);

      fetchUsers();
    } catch (err: any) {
      setMessage({
        text:
          err.response?.data?.message ||
          'Error al eliminar usuario',
        type: 'error',
      });
    }
  };

  const handleRestore = async (userId: number) => {
    if (!confirm('¿Está seguro de restaurar este usuario?')) {
      return;
    }

    try {
      await userService.restore(userId);
      fetchUsers();
      setMessage({
        text: 'Usuario restaurado correctamente',
        type: 'success',
      });
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Error al restaurar usuario',
        type: 'error',
      });
    }
  };

  // ---------------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------------

  return (
    <div className="relative min-h-screen bg-transparent p-3 sm:p-5">
      {/* Background removed for performance */}

      <div className="relative z-10">
        {/* HEADER */}

        <PageHeaderCard
          title={
            isCurrentUserInspector || isCurrentUserVeterinarian
              ? 'Directorio de Ciudadanos'
              : 'Gestión de Usuarios'
          }
          subtitle={
            isCurrentUserInspector || isCurrentUserVeterinarian
              ? `${pagination.total} ciudadanos registrados`
              : `${pagination.total} usuarios registrados`
          }
          icon={Users}
          actionButton={
            isCurrentUserAdmin ||
              isCurrentUserInspector ||
              isCurrentUserCoordinator ||
              isCurrentUserVeterinarian ? (
              <motion.button
                whileHover={{
                  scale: 1.03,
                }}
                whileTap={{
                  scale: 0.98,
                }}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] text-white font-semibold shadow-xl shadow-[#3484A5]/20"
                onClick={() => {
                  setEditingId(null);
                  setForm({
                    first_name: '',
                    last_name: '',
                    identity_document: '',
                    email: '',
                    username: '',
                    password: '',
                    phone: '',
                    address: '',
                    sector: '',
                    role: 'CITIZEN',
                  });
                  setShowForm(true);
                }}
              >
                <Plus size={18} />

                {isCurrentUserInspector ||
                  isCurrentUserCoordinator ||
                  isCurrentUserVeterinarian
                  ? 'Nuevo Ciudadano'
                  : 'Nuevo Usuario'}
              </motion.button>
            ) : undefined
          }
        />

        {/* MESSAGE */}

        {message.text && (
          <motion.div
            initial={{
              opacity: 0,
              y: -10,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className={`mt-5 rounded-2xl px-5 py-4 shadow-lg ${message.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
              : 'bg-red-50 border border-red-200 text-red-700'
              }`}
          >
            {message.text}
          </motion.div>
        )}

        {/* TABS (Sólo Administrador) */}
        {isCurrentUserAdmin && (
          <div className="mt-6 flex gap-4 border-b border-slate-200/60 pb-px">
            <button
              onClick={() => setFilters((f) => ({ ...f, type: 'institutional', role: undefined, page: 1 }))}
              className={`px-6 py-3 font-bold text-sm border-b-2 transition-all ${filters.type === 'institutional'
                  ? 'border-[#3484A5] text-[#3484A5]'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
            >
              Personal Institucional
            </button>
            <button
              onClick={() => setFilters((f) => ({ ...f, type: 'citizen', role: undefined, page: 1 }))}
              className={`px-6 py-3 font-bold text-sm border-b-2 transition-all ${filters.type !== 'institutional'
                  ? 'border-[#3484A5] text-[#3484A5]'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
            >
              Ciudadanos
            </button>
          </div>
        )}

        {/* TOOLBAR */}

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 flex flex-col md:flex-row gap-3 items-center w-full"
        >
          <div className="w-full md:w-[40%] lg:w-[35%]">
            <SearchInput
              placeholder="Buscar por nombre, DNI o email..."
              onSearch={handleSearch}
            />
          </div>

          <div className="flex flex-wrap md:flex-nowrap gap-3 w-full md:w-auto md:ml-auto items-center">
            <select
              className="h-9 px-3 text-[12px] rounded-xl border border-slate-200/80 bg-white/70 backdrop-blur-md text-[13px] font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#3484A5]/25 focus:border-[#3484A5]/40 transition-all shadow-sm cursor-pointer hover:bg-white"
              value={filters.sort || 'newest'}
              onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value, page: 1 }))}
            >
              <option value="newest">Último registro</option>
              <option value="oldest">Primer registro</option>
            </select>

            {isCurrentUserAdmin && filters.type === 'institutional' && (
              <>
                <select
                  className="h-9 px-3 text-[12px] rounded-xl border border-slate-200/80 bg-white/70 backdrop-blur-md text-[13px] font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#3484A5]/25 focus:border-[#3484A5]/40 transition-all shadow-sm cursor-pointer hover:bg-white"
                  value={filters.role || ''}
                  onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value || undefined, page: 1 }))}
                >
                  <option value="">Todos los roles</option>
                  {ROLES.filter(r => r.value !== 'CITIZEN').map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>

                <select
                  className="h-9 px-3 text-[12px] rounded-xl border border-slate-200/80 bg-white/70 backdrop-blur-md text-[13px] font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#3484A5]/25 focus:border-[#3484A5]/40 transition-all shadow-sm cursor-pointer hover:bg-white"
                  value={filters.status || ''}
                  onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value || undefined, page: 1 }))}
                >
                  <option value="">Todos los estados</option>
                  <option value="ACTIVE">Activo</option>
                  <option value="SUSPENDED">Suspendido</option>
                  <option value="INACTIVE">Inactivo</option>
                </select>
              </>
            )}
          </div>
        </motion.div>

        {/* TABLE */}

        {loading ? (
          <LoadingSpinner />
        ) : users.length === 0 ? (
          <EmptyState message="No se encontraron usuarios." />
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mt-6"
          >
            <div className="overflow-hidden rounded-2xl border border-white/60 bg-white/80 backdrop-blur-xl shadow-2xl shadow-slate-200/40">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] whitespace-nowrap">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200">
                      <th className="px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Usuario
                      </th>

                      <th className="px-3 py-2 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        DNI
                      </th>

                      {filters.type !== 'institutional' && (
                        <th className="px-3 py-2 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Sexo
                        </th>
                      )}

                      {filters.type !== 'institutional' ? (
                        <th className="px-3 py-2 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Contacto
                        </th>
                      ) : (
                        <th className="px-3 py-2 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Gerencia
                        </th>
                      )}

                      {isCurrentUserAdmin && (
                        <>
                          <th className="px-3 py-2 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Rol
                          </th>

                          <th className="px-3 py-2 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Estado
                          </th>

                          <th className="px-3 py-2 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Actividad
                          </th>
                        </>
                      )}

                      <th className="px-3 py-2 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Acciones
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((u, index) => {
                      const isAdmin =
                        u.roles?.some(
                          (r) =>
                            r.name === 'ADMIN'
                        );

                      return (
                        <motion.tr
                          key={u.id}
                          variants={itemVariants}
                          className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors"
                        >
                          {/* USER */}

                          <td className="px-3 py-2">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-8 h-8 text-xs rounded-xl flex items-center justify-center font-bold text-sm shadow-sm ${isAdmin
                                  ? 'bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] text-white'
                                  : 'bg-slate-100 text-slate-700'
                                  }`}
                              >
                                {u.first_name.charAt(
                                  0
                                )}
                                {u.last_name.charAt(
                                  0
                                )}
                              </div>

                              <div>
                                <div className="font-medium text-slate-800 text-[13px] leading-tight">
                                  {u.first_name}{' '}
                                  {u.last_name}
                                </div>

                                <div className="mt-0.5">
                                  {u.username || u.email ? (
                                    <span className="text-[11px] text-slate-500 font-medium">
                                      {u.username || u.email}
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-400">
                                      Sin usuario
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* DNI */}

                          <td className="px-3 py-2 text-[13px] font-medium text-slate-700 text-center">
                            {u.identity_document}
                          </td>

                          {/* SEX */}

                          {filters.type !== 'institutional' && (
                            <td className="px-3 py-2 text-[13px] text-slate-600 font-medium text-center">
                              {u.gender === 'M'
                                ? 'Masculino'
                                : u.gender === 'F'
                                  ? 'Femenino'
                                  : u.gender === 'O'
                                    ? 'Otro'
                                    : '-'}
                            </td>
                          )}

                          {/* CONTACT / GERENCIA */}

                          {filters.type !== 'institutional' ? (
                            <td className="px-3 py-2 text-center">
                              <div className="flex flex-col items-center gap-0.5">
                                <span className="text-[13px] text-slate-700 font-medium">
                                  {u.phone || '-'}
                                </span>

                                {u.sector ? (
                                  <span className="text-[11px] text-slate-500">
                                    {u.sector}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-1.5 py-0.5 w-max rounded text-[10px] font-medium bg-slate-50 text-slate-400">
                                    Sin distrito
                                  </span>
                                )}
                              </div>
                            </td>
                          ) : (
                            <td className="px-3 py-2 text-center">
                              <span className="text-[13px] font-medium text-slate-700">
                                {u.sector || '-'}
                              </span>
                            </td>
                          )}

                          {/* ADMIN */}

                          {isCurrentUserAdmin && (
                            <>
                              <td className="px-3 py-2 text-center">
                                <div className="flex flex-wrap gap-1.5 justify-center">
                                  {u.roles &&
                                    u.roles.length >
                                    0 ? (
                                    u.roles.map(
                                      (r) => (
                                        <span
                                          key={
                                            r.id
                                          }
                                          className="px-2 py-0.5 rounded-lg text-[10px] font-medium uppercase bg-[#3484A5]/10 text-[#3484A5]"
                                        >
                                          {
                                            r.name
                                          }
                                        </span>
                                      )
                                    )
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-lg text-[10px] font-medium uppercase bg-slate-100 text-slate-500">
                                      CITIZEN
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="px-3 py-2 text-center">
                                <div className="flex justify-center">
                                  {getStatusDot(u)}
                                </div>
                              </td>

                              <td className="px-3 py-2 text-[12px] font-medium text-center">
                                {formatActivity(
                                  u.last_login_at
                                )}
                              </td>
                            </>
                          )}

                          {/* ACTIONS */}

                          <td className="px-3 py-2">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
                                onClick={() =>
                                  setShowDetail(
                                    u
                                  )
                                }
                              >
                                <Eye size={16} />
                              </button>

                              {isCurrentUserInspector && (
                                <button
                                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-700 transition"
                                  onClick={() =>
                                    navigate(
                                      '/admin/animals/new',
                                      {
                                        state: {
                                          prefilledOwnerId:
                                            u.id,
                                        },
                                      }
                                    )
                                  }
                                >
                                  <PawPrint
                                    size={14}
                                  />

                                  <span className="text-[11px] font-bold">
                                    Mascota
                                  </span>
                                </button>
                              )}

                              {(isCurrentUserAdmin ||
                                (isCurrentUserCoordinator &&
                                  (!u.roles ||
                                    u.roles.length === 0 ||
                                    (u.roles.length === 1 &&
                                      u.roles[0].name === 'CITIZEN')))) && (
                                  <>
                                    {isCurrentUserAdmin && (
                                      <>
                                        <button
                                          className="p-2 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-700 transition"
                                          onClick={() =>
                                            openResetDialog(u)
                                          }
                                          title="Restablecer contraseña"
                                        >
                                          <Key size={16} />
                                        </button>
                                        <button
                                          className="p-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-700 transition"
                                          onClick={() =>
                                            openRoleDialog(
                                              u
                                            )
                                          }
                                          title="Cambiar rol"
                                        >
                                          <ShieldCheck
                                            size={
                                              16
                                            }
                                          />
                                        </button>
                                        <button
                                          className="p-2 rounded-xl bg-blue-100 hover:bg-blue-200 text-blue-700 transition"
                                          onClick={() =>
                                            handleEditClick(u)
                                          }
                                          title="Editar datos"
                                        >
                                          <Edit2 size={16} />
                                        </button>
                                      </>
                                    )}

                                    {u.status ===
                                      'ACTIVE' ? (
                                      <button
                                        className="p-2 rounded-xl bg-orange-100 hover:bg-orange-200 text-orange-700 transition"
                                        onClick={() =>
                                          handleStatusChange(
                                            u.id,
                                            'SUSPENDED'
                                          )
                                        }
                                      >
                                        <UserX
                                          size={
                                            16
                                          }
                                        />
                                      </button>
                                    ) : (
                                      <button
                                        className="p-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-700 transition"
                                        onClick={() =>
                                          handleStatusChange(
                                            u.id,
                                            'ACTIVE'
                                          )
                                        }
                                      >
                                        <Edit
                                          size={
                                            16
                                          }
                                        />
                                      </button>
                                    )}

                                    {u.deleted_at ? (
                                      <button
                                        className="p-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-700 transition"
                                        onClick={() => handleRestore(u.id)}
                                        title="Restaurar usuario"
                                      >
                                        <Sparkles size={16} />
                                      </button>
                                    ) : (
                                      <button
                                        className="p-2 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 transition"
                                        onClick={() => handleDelete(u.id)}
                                      >
                                        <Trash2 size={16} />
                                      </button>
                                    )}
                                  </>
                                )}
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <Pagination
                currentPage={
                  pagination.current_page
                }
                lastPage={
                  pagination.last_page
                }
                total={pagination.total}
                onPageChange={(p) =>
                  setFilters((f) => ({
                    ...f,
                    page: p,
                  }))
                }
                perPage={
                  filters.per_page || 15
                }
                onPerPageChange={(pp) =>
                  setFilters((f) => ({
                    ...f,
                    per_page: pp,
                    page: 1,
                  }))
                }
              />
            </div>
          </motion.div>
        )}

        <Modal
          isOpen={!!roleDialogUser}
          onClose={closeRoleDialog}
          title="Cambiar rol de usuario"
          size="md"
        >
          {roleDialogUser && (
            <div className="space-y-5 py-2">
              <div className="rounded-2xl border border-[#B7D6E3]/70 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/80 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] text-white flex items-center justify-center font-black shadow-lg shadow-[#3484A5]/20">
                    {roleDialogUser.first_name.charAt(0)}
                    {roleDialogUser.last_name.charAt(0)}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-base font-black text-slate-800 truncate">
                      {roleDialogUser.first_name}{' '}
                      {roleDialogUser.last_name}
                    </h3>

                    <p className="text-sm text-slate-500 truncate">
                      {roleDialogUser.email ||
                        roleDialogUser.username ||
                        'Sin correo registrado'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-xl bg-slate-100 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-slate-500">
                    Rol actual:{' '}
                    {roleDialogUser.roles?.[0]?.name ||
                      'CITIZEN'}
                  </span>

                  {roleDialogUser.identity_document && (
                    <span className="rounded-xl bg-[#3484A5]/10 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#3484A5]">
                      DNI:{' '}
                      {roleDialogUser.identity_document}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <p className="mb-3 text-sm font-bold text-slate-700">
                  Selecciona el nuevo rol
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ROLES.map((role) => {
                    const selected =
                      roleDraft === role.value;

                    return (
                      <button
                        key={role.value}
                        type="button"
                        onClick={() =>
                          setRoleDraft(role.value)
                        }
                        className={`group rounded-2xl border p-4 text-left transition-all ${selected
                            ? 'border-[#3484A5] bg-gradient-to-br from-[#3484A5]/12 via-white to-[#2CA792]/10 shadow-lg shadow-[#3484A5]/12'
                            : 'border-slate-200 bg-white hover:border-[#B7D6E3] hover:bg-slate-50'
                          }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-black text-slate-800">
                              {role.label}
                            </div>

                            <div className="mt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              {role.value}
                            </div>
                          </div>

                          <span
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selected
                                ? 'border-[#3484A5] bg-[#3484A5]'
                                : 'border-slate-300 bg-white'
                              }`}
                          >
                            {selected && (
                              <span className="w-2 h-2 rounded-full bg-white" />
                            )}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-bold hover:bg-slate-50 transition"
                  onClick={closeRoleDialog}
                  disabled={roleSaving}
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#3484A5] to-[#2CA792] text-white text-sm font-black shadow-lg shadow-[#3484A5]/20 hover:brightness-105 disabled:opacity-60 transition"
                  onClick={submitRoleChange}
                  disabled={roleSaving}
                >
                  {roleSaving
                    ? 'Guardando...'
                    : 'Actualizar rol'}
                </button>
              </div>
            </div>
          )}
        </Modal>

        {/* Create / Edit User Modal */}
        <Modal
          isOpen={showForm}
          onClose={() => { setShowForm(false); setEditingId(null); }}
          title={
            editingId
              ? 'Editar Usuario'
              : (isCurrentUserInspector ||
                isCurrentUserCoordinator ||
                isCurrentUserVeterinarian)
                ? 'Registrar Nuevo Ciudadano'
                : 'Registrar Nuevo Usuario'
          }
          size="lg"
          preventOverlayClose
        >
          <div className="max-h-[calc(100vh-220px)] overflow-y-auto px-2 sm:px-4 pb-2">
            {message.text && (
              <div
                className={`mb-4 rounded-xl px-4 py-3 text-sm font-medium ${
                  message.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                    : 'bg-red-50 border border-red-200 text-red-700'
                }`}
              >
                {message.text}
              </div>
            )}
            <form
              onSubmit={handleCreate}
              className="space-y-6 py-3"
            >

              {/* Selección de Rol */}
              {!isCurrentUserInspector &&
                !isCurrentUserCoordinator &&
                !isCurrentUserVeterinarian && !editingId && (
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100/70 p-5 rounded-2xl border border-slate-200 shadow-sm">

                    <label className="block text-sm font-semibold text-slate-700 mb-3">
                      Tipo de Perfil a Crear *
                    </label>

                    <div className="relative flex flex-col w-full text-sm">

                      {/* BOTÓN */}
                      <button
                        type="button"
                        className="peer group w-full text-left px-4 pr-3 py-3 border rounded-xl bg-white text-slate-700 border-slate-300 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[var(--moss-dark)] transition"
                      >
                        <span className="font-medium">
                          {
                            ROLES.find((r) => r.value === form.role)?.label
                          }
                        </span>

                        <svg
                          className="w-5 h-5 inline float-right transition-transform duration-200 -rotate-90 peer-focus:rotate-0"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="#64748B"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="m19 9-7 7-7-7"
                          />
                        </svg>
                      </button>

                      {/* MENU */}
                      <ul className="hidden peer-focus:block absolute top-full left-0 z-50 overflow-hidden w-full bg-white border border-slate-200 rounded-xl shadow-xl mt-2 py-2">

                        {ROLES.map((role) => (
                          <li
                            key={role.value}
                            onMouseDown={() =>
                              setForm((f) => ({
                                ...f,
                                role: role.value,
                              }))
                            }
                            className={`px-3 py-2 cursor-pointer transition font-medium
              ${form.role === role.value
                                ? 'bg-[var(--moss-dark)] text-white'
                                : 'hover:bg-slate-100 text-slate-700'
                              }`}
                          >
                            {role.label}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                      {form.role === 'CITIZEN'
                        ? 'Los ciudadanos acceden usando su DNI.'
                        : 'Personal municipal con acceso administrativo.'}
                    </p>
                  </div>
                )}

              {/* DATOS PERSONALES */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="mb-5">
                  <h3 className="text-base font-bold text-slate-800">
                    Datos Personales
                  </h3>

                  <p className="text-sm text-slate-500 mt-1">
                    Complete la información básica del usuario.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  {/* Nombres */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      Nombres *
                    </label>

                    <input
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[var(--moss-dark)]"
                      value={form.first_name}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          first_name: e.target.value.toUpperCase(),
                        }))
                      }
                      required
                    />
                  </div>

                  {/* Apellidos */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      Apellidos *
                    </label>

                    <input
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[var(--moss-dark)]"
                      value={form.last_name}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          last_name: e.target.value.toUpperCase(),
                        }))
                      }
                      required
                    />
                  </div>

                  {/* DNI */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      {form.role === 'CITIZEN'
                        ? 'DNI (Usuario de Acceso) *'
                        : 'DNI *'}
                    </label>

                    <input
                      id="identity-document-input"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[var(--moss-dark)]"
                      value={form.identity_document}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          identity_document: e.target.value
                            .replace(/\D/g, '')
                            .slice(0, 8),
                        }))
                      }
                      required
                      pattern="\d{8}"
                      placeholder="12345678"
                    />
                  </div>

                  {/* Celular */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      Celular
                    </label>

                    <input
                      type="tel"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[var(--moss-dark)]"
                      value={form.phone}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          phone: e.target.value
                            .replace(/\D/g, '')
                            .slice(0, 9),
                        }))
                      }
                      pattern="^9\d{8}$"
                      maxLength={9}
                      title="Debe empezar con 9 y tener 9 dígitos"
                      placeholder="999888777"
                    />
                  </div>
                </div>
              </div>

              {/* ACCESO */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="mb-5">
                  <h3 className="text-base font-bold text-slate-800">
                    Información de Acceso
                  </h3>

                  <p className="text-sm text-slate-500 mt-1">
                    Credenciales y datos de ingreso.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  {/* Username */}
                  {form.role !== 'CITIZEN' && (
                    <div className="space-y-2 md:col-span-2">
                      <label className="block text-sm font-semibold text-slate-700">
                        Nombre de Usuario *
                      </label>

                      <input
                        id="username-input"
                        type="text"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[var(--moss-dark)]"
                        value={form.username}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            username: e.target.value.toLowerCase(),
                          }))
                        }
                        required
                        placeholder="ej: j.perez"
                      />
                    </div>
                  )}

                  {/* Email */}
                  <div className="space-y-2 md:col-span-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      Correo Electrónico {form.role !== 'CITIZEN' ? '(Institucional)' : ''}
                    </label>

                    <input
                      id="email-input"
                      type="email"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[var(--moss-dark)]"
                      value={form.email}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          email: e.target.value.toLowerCase(),
                        }))
                      }
                      placeholder={form.role !== 'CITIZEN' ? "usuario@munisanjeronimocusco.gob.pe" : "usuario@email.com"}
                    />
                  </div>

                  {/* Password */}
                  {!editingId && (
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-slate-700">
                        Contraseña Inicial *
                      </label>

                      <input
                        type="password"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[var(--moss-dark)]"
                        value={form.password}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            password: e.target.value,
                          }))
                        }
                        required
                        minLength={8}
                        placeholder="Mínimo 8 caracteres"
                      />
                    </div>
                  )}

                  {/* Sector / Gerencia */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      {form.role === 'CITIZEN'
                        ? 'Distrito'
                        : 'Gerencia - Oficina'}
                    </label>

                    {form.role === 'CITIZEN' ? (
                      <input
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[var(--moss-dark)]"
                        value={form.sector}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            sector: e.target.value.toUpperCase(),
                          }))
                        }
                        placeholder="San Jerónimo"
                      />
                    ) : (
                      <div className="relative">
                        <select
                          className="w-full appearance-none rounded-xl border border-slate-300 bg-white px-3 py-2 pr-10 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[var(--moss-dark)]"
                          value={form.sector}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              sector: e.target.value,
                            }))
                          }
                          required
                        >
                          <option value="">Seleccione una gerencia u oficina</option>
                          <option value="GERENCIA DE MEDIO AMBIENTE">Gerencia de Medio Ambiente</option>
                          <option value="SUBGERENCIA DE MEDIO AMBIENTE">Subgerencia de Medio Ambiente</option>
                          <option value="VETERINARIA MUNICIPAL">Veterinaria Municipal</option>
                          <option value="SUBGERENCIA DE SALUD Y SANIDAD">Subgerencia de Salud y Sanidad</option>
                          <option value="GERENCIA DE DESARROLLO SOCIAL">Gerencia de Desarrollo Social</option>
                          <option value="SEGURIDAD CIUDADANA">Seguridad Ciudadana</option>
                          <option value="ALCALDÍA">Alcaldía</option>
                          <option value="OTRA">Otra</option>
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Buttons */}
              <div className="sticky bottom-0 bg-white pt-4 pb-1 flex items-center justify-end gap-3 border-t border-slate-200">
                <button
                  type="button"
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-100 transition"
                  onClick={() => { setShowForm(false); setEditingId(null); }}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-[var(--moss-dark)] text-white font-semibold shadow-lg hover:opacity-90 transition disabled:opacity-50"
                >
                  {saving ? 'Guardando...' : editingId ? 'Actualizar Usuario' : 'Registrar Usuario'}
                </button>
              </div>
            </form>
          </div>
        </Modal>

        {/* USER DETAIL MODAL */}
        <Modal
          isOpen={!!showDetail}
          onClose={() => setShowDetail(null)}
          title="Detalles del Usuario"
          size="md"
        >
          {showDetail && (
            <div className="flex flex-col gap-6 p-2">

              {/* HEADER */}
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] text-white flex items-center justify-center text-2xl font-bold shadow-xl">
                  {showDetail.first_name.charAt(0)}
                  {showDetail.last_name.charAt(0)}
                </div>

                <div className="mt-4">
                  <h3 className="text-xl font-bold text-slate-800">
                    {showDetail.first_name} {showDetail.last_name}
                  </h3>

                  <div className="flex items-center justify-center gap-2 mt-2 flex-wrap">
                    {showDetail.roles &&
                      showDetail.roles.length > 0 ? (
                      showDetail.roles.map((r) => (
                        <span
                          key={r.id}
                          className="px-3 py-1 rounded-xl text-[11px] font-bold uppercase bg-[#3484A5]/10 text-[#3484A5]"
                        >
                          {r.name}
                        </span>
                      ))
                    ) : (
                      <span className="px-3 py-1 rounded-xl text-[11px] font-bold uppercase bg-slate-100 text-slate-500">
                        CITIZEN
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex justify-center">
                    {getStatusDot(showDetail)}
                  </div>
                </div>
              </div>

              {/* INFO */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm mt-4">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-slate-200">
                    <tr className="divide-x divide-slate-200">
                      <th className="bg-slate-50 px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider w-1/3 align-middle">
                        <div className="flex flex-col items-center justify-center gap-1">
                          <CreditCard className="text-[#3484A5]" size={18} />
                          Documento
                        </div>
                      </th>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700 w-2/3 align-middle">
                        {showDetail.identity_document || 'No registrado'}
                      </td>
                    </tr>

                    <tr className="divide-x divide-slate-200">
                      <th className="bg-slate-50 px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider w-1/3 align-middle">
                        <div className="flex flex-col items-center justify-center gap-1">
                          <Venus className="text-[#3484A5]" size={18} />
                          Sexo
                        </div>
                      </th>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700 w-2/3 align-middle">
                        {showDetail.gender === 'M'
                          ? 'Masculino'
                          : showDetail.gender === 'F'
                            ? 'Femenino'
                            : showDetail.gender === 'O'
                              ? 'Otro'
                              : 'Sin registrar'}
                      </td>
                    </tr>

                    <tr className="divide-x divide-slate-200">
                      <th className="bg-slate-50 px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider w-1/3 align-middle">
                        <div className="flex flex-col items-center justify-center gap-1">
                          <Mail className="text-[#3484A5]" size={18} />
                          Usu / Correo
                        </div>
                      </th>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700 break-all w-2/3 align-middle">
                        {[showDetail.username, showDetail.email].filter(Boolean).join(' / ') || 'No registrado'}
                      </td>
                    </tr>

                    <tr className="divide-x divide-slate-200">
                      <th className="bg-slate-50 px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider w-1/3 align-middle">
                        <div className="flex flex-col items-center justify-center gap-1">
                          <Phone className="text-[#3484A5]" size={18} />
                          Celular
                        </div>
                      </th>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700 w-2/3 align-middle">
                        {showDetail.phone || 'No registrado'}
                      </td>
                    </tr>

                    <tr className="divide-x divide-slate-200">
                      <th className="bg-slate-50 px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider w-1/3 align-middle">
                        <div className="flex flex-col items-center justify-center gap-1">
                          <MapPin className="text-[#3484A5]" size={18} />
                          Dirección
                        </div>
                      </th>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700 w-2/3 align-middle">
                        {showDetail.address || 'No registrada'}
                      </td>
                    </tr>

                    <tr className="divide-x divide-slate-200">
                      <th className="bg-slate-50 px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider w-1/3 align-middle">
                        <div className="flex flex-col items-center justify-center gap-1">
                          <Calendar className="text-[#3484A5]" size={18} />
                          Registro
                        </div>
                      </th>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700 w-2/3 align-middle">
                        {showDetail.created_at
                          ? new Date(showDetail.created_at).toLocaleDateString('es-PE')
                          : '-'}
                      </td>
                    </tr>

                    <tr className="divide-x divide-slate-200">
                      <th className="bg-slate-50 px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider w-1/3 align-middle">
                        <div className="flex flex-col items-center justify-center gap-1">
                          <Calendar className="text-[#3484A5]" size={18} />
                          Ult. Acceso
                        </div>
                      </th>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700 w-2/3 align-middle">
                        {showDetail.last_login_at
                          ? new Date(showDetail.last_login_at).toLocaleDateString('es-PE')
                          : '-'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </Modal>

        {/* RESET PASSWORD MODAL */}
        <Modal
          isOpen={!!resetDialogUser}
          onClose={closeResetDialog}
          title="Restablecer Contraseña"
          size="md"
        >
          {resetDialogUser && (
            <div className="space-y-5 py-2">
              <div className="rounded-2xl border border-violet-200 bg-violet-50 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-600 text-white flex items-center justify-center font-bold">
                    <Key size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-violet-900">
                      {resetDialogUser.first_name} {resetDialogUser.last_name}
                    </h3>
                    <p className="text-xs text-violet-700">
                      Vas a restablecer la contraseña de este usuario.
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={submitResetPassword} className="space-y-4">
                {message.text && (
                  <div className={`p-3 rounded-xl text-sm font-semibold ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-emerald-50 text-emerald-600 border border-emerald-200'}`}>
                    {message.text}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Nueva Contraseña
                  </label>
                  <input
                    type="password"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-violet-500"
                    value={resetForm.new_password}
                    onChange={(e) => setResetForm(f => ({ ...f, new_password: e.target.value }))}
                    placeholder="Mínimo 8 caracteres"
                    required
                    minLength={8}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Confirmar Nueva Contraseña
                  </label>
                  <input
                    type="password"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-violet-500"
                    value={resetForm.confirm_password}
                    onChange={(e) => setResetForm(f => ({ ...f, confirm_password: e.target.value }))}
                    placeholder="Debe coincidir con la de arriba"
                    required
                    minLength={8}
                  />
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Tu Contraseña de Administrador
                  </label>
                  <p className="text-xs text-slate-500 mb-2">
                    Por seguridad, ingresa tu propia contraseña para confirmar esta acción.
                  </p>
                  <input
                    type="password"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-violet-500"
                    value={resetForm.admin_password}
                    onChange={(e) => setResetForm(f => ({ ...f, admin_password: e.target.value }))}
                    placeholder="Tu contraseña de admin"
                    required
                  />
                </div>

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4">
                  <button
                    type="button"
                    className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-bold hover:bg-slate-50 transition"
                    onClick={closeResetDialog}
                    disabled={resetSaving}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-black shadow-lg shadow-violet-600/20 hover:bg-violet-700 disabled:opacity-60 transition"
                    disabled={resetSaving}
                  >
                    {resetSaving ? 'Restableciendo...' : 'Restablecer'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </Modal>

      </div>
    </div>
  );
}

