import {
  useState,
  useEffect,
  useCallback,
} from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import {
  Plus,
  Calendar,
  MapPin,
  Eye,
  Megaphone,
  Users,
  ClipboardList,
  Clock,
  AlertTriangle,
  FileText,
  Syringe,
  Dog,
  Activity,
  Info,
  Type,
} from 'lucide-react';
import { useLocation } from 'react-router-dom';

import { campaignService } from './services';
import { catalogService } from '../catalogs/services';
import { animalService } from '../animals/services';
import type {
  Campaign,
  CampaignFilters,
  CampaignFormData,
} from './types';
import type { Species } from '../catalogs/types';
import type { PaginatedResponse } from '../../shared/types/api';
import type { CampaignType } from '../../shared/types/common';

import LoadingSpinner from '../../shared/components/LoadingSpinner';
import EmptyState from '../../shared/components/EmptyState';
import Modal from '../../shared/components/Modal';
import { Badge } from '../../shared/components/Badge';
import Pagination from '../../shared/components/Pagination';
import CampaignAttendanceDialog from './CampaignAttendanceDialog';
import { useAuth } from '../../context/AuthContext';

type StatusUI = {
  label: string;
  dotClass: string;
  textClass: string;
  bgClass: string;
};

type CampaignParticipant = {
  user_id: number;
};

type CampaignView = Campaign & {
  participants?: CampaignParticipant[];
  procedure_type_id?: number | string;
};

type ProcedureType = {
  id: number;
  name: string;
};

type ApiError = {
  response?: {
    data?: {
      message?: string;
      error?: string;
    };
  };
};

type ConfirmDialog = {
  isOpen: boolean;
  title: string;
  message: string;
  type: 'danger' | 'warning' | 'info';
  action: () => void;
};

const STATUS_MAP: Record<string, StatusUI> = {
  DRAFT: {
    label: 'Borrador',
    dotClass: 'bg-slate-400',
    textClass: 'text-slate-600',
    bgClass: 'bg-slate-50 border-slate-200',
  },
  PUBLISHED: {
    label: 'Publicada',
    dotClass: 'bg-sky-500',
    textClass: 'text-sky-700',
    bgClass: 'bg-sky-50 border-sky-100',
  },
  IN_PROGRESS: {
    label: 'En Progreso',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700',
    bgClass: 'bg-amber-50 border-amber-100',
  },
  FINISHED: {
    label: 'Finalizada',
    dotClass: 'bg-emerald-500',
    textClass: 'text-emerald-700',
    bgClass: 'bg-emerald-50 border-emerald-100',
  },
  CANCELLED: {
    label: 'Cancelada',
    dotClass: 'bg-rose-500',
    textClass: 'text-rose-700',
    bgClass: 'bg-rose-50 border-rose-100',
  },
};

const containerVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const rowVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
    },
  },
};

const emptyForm: CampaignFormData = {
  title: '',
  campaign_type_id: '',
  scheduled_at: '',
  location: '',
  capacity: '',
  description: '',
  target_audience: '',
  requirements: '',
  procedure_type_id: '',
  vaccine_catalog_id: '',
  veterinarian_id: '',
};

const fieldClass =
  'w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition-all duration-300 hover:border-[#3484A5]/40 hover:bg-white hover:shadow-sm focus:bg-white focus:border-[#3484A5] focus:ring-4 focus:ring-[#3484A5]/15 outline-none placeholder:text-slate-400 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200';

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

function getStatusUI(status: string) {
  return STATUS_MAP[status] || STATUS_MAP.DRAFT;
}

function StatusPill({ status }: { status: string }) {
  const ui = getStatusUI(status);

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 ${ui.bgClass}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${ui.dotClass}`}
      />
      <span
        className={`text-[11px] font-black uppercase tracking-wider ${ui.textClass}`}
      >
        {ui.label}
      </span>
    </span>
  );
}

function DetailItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: ReactNode;
  icon: React.ElementType;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#B7D6E3]/50 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/75 p-4 shadow-sm shadow-[#3484A5]/5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2CA792]/18 via-[#5CA6C5]/16 to-[#F0C84F]/12 text-[#3484A5] shadow-sm shadow-[#3484A5]/10 ring-1 ring-[#B7D6E3]/50">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <div className="mt-1 text-sm font-bold text-slate-700 break-words">
          {value}
        </div>
      </div>
    </div>
  );
}

function FieldLabel({
  children,
  icon: _Icon, // keep it in props to avoid TS errors, but don't render it
}: {
  children: ReactNode;
  icon?: React.ElementType;
}) {
  return (
    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
      {children}
    </label>
  );
}

function SectionHeader({ title, icon: Icon }: { title: string; icon: React.ElementType }) {
  return (
    <div className="flex items-center gap-2 border-b border-slate-100 pb-2 mb-3">
      <div className="p-1 rounded-md bg-gradient-to-br from-[#3484A5]/10 to-[#2CA792]/10 text-[#3484A5]">
        <Icon size={14} strokeWidth={2.5} />
      </div>
      <h4 className="text-[10px] font-black uppercase tracking-widest text-[#3484A5]">
        {title}
      </h4>
    </div>
  );
}

function renderTextWithLinks(text: string) {
  if (!text) return text;
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return text.split(urlRegex).map((part, i) => {
    if (part.match(urlRegex)) {
      return (
        <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
          {part}
        </a>
      );
    }
    return part;
  });
}

export default function CampaignList() {
  const { hasRole, user } = useAuth();
  const location = useLocation();

  const hasInspectorRole = hasRole('INSPECTOR');
  const canManageFull =
    hasRole('ADMIN') ||
    hasRole('COORDINATOR') ||
    hasRole('VETERINARIAN');
  const canManage =
    canManageFull || hasInspectorRole;

  const [campaigns, setCampaigns] = useState<
    CampaignView[]
  >([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] =
    useState<CampaignFilters>({ page: 1 });
  const [types, setTypes] =
    useState<CampaignType[]>([]);
  const [procedureTypes, setProcedureTypes] =
    useState<ProcedureType[]>([]);
  const [vaccineCatalogs, setVaccineCatalogs] =
    useState<any[]>([]);
  const [speciesList, setSpeciesList] =
    useState<Species[]>([]);

  // Inline campaign type creation
  const [isCreatingType, setIsCreatingType] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [isSavingType, setIsSavingType] = useState(false);

  const [showAttendance, setShowAttendance] =
    useState(false);
  const [showForm, setShowForm] =
    useState(false);
  const [showDetail, setShowDetail] =
    useState<CampaignView | null>(null);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] =
    useState<number | null>(null);
  const [form, setForm] =
    useState<CampaignFormData>(emptyForm);
  const [confirmDialog, setConfirmDialog] =
    useState<ConfirmDialog | null>(null);

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
  };

  const openForm = () => {
    resetForm();
    setShowForm(true);
  };

  const fetchList = useCallback(async () => {
    setLoading(true);

    try {
      const res =
        await campaignService.list(filters);
      const data =
        res.data as PaginatedResponse<CampaignView>;
      const meta = data.meta || data;

      setCampaigns(data.data);
      setPagination({
        current_page: meta.current_page || 1,
        last_page: meta.last_page || 1,
        total: meta.total || 0,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    // CampaignList owns its loading state and reloads when filters change.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchList();
  }, [fetchList]);

  const fetchTypes = async () => {
    try {
      const res = await campaignService.campaignTypes();
      setTypes(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchTypes();

    campaignService
      .procedureTypes()
      .then((res) =>
        setProcedureTypes(res.data as ProcedureType[])
      )
      .catch(console.error);

    campaignService
      .vaccineCatalogs()
      .then((res) => setVaccineCatalogs(res.data))
      .catch((error) => {
        console.error(error);
      });

    catalogService
      .getSpecies()
      .then((res) => setSpeciesList(res.data))
      .catch(console.error);
  }, []);

  const handleCreateType = async () => {
    if (!newTypeName.trim()) return;
    setIsSavingType(true);
    try {
      const res = await catalogService.createCampaignType({ name: newTypeName.trim().toUpperCase() });
      await fetchTypes();
      setForm(current => ({ ...current, campaign_type_id: String(res.data.id) }));
      setIsCreatingType(false);
      setNewTypeName('');
    } catch (error) {
      console.error(error);
      alert('Error al crear el tipo. Asegúrate de que no exista ya un tipo con ese nombre.');
    } finally {
      setIsSavingType(false);
    }
  };

  useEffect(() => {
    const state = location.state as {
      openCampaignId?: number;
    } | null;

    if (state?.openCampaignId) {
      campaignService
        .get(state.openCampaignId)
        .then((res) => {
          setShowDetail(res.data as CampaignView);
          window.history.replaceState(
            {},
            document.title
          );
        })
        .catch(console.error);
    }
  }, [location.state]);

  const fetchDetail = async (id: number) => {
    const res = await campaignService.get(id);
    setShowDetail(res.data as CampaignView);
  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = { ...form };
      if (payload.scheduled_at) {
        payload.scheduled_at = new Date(payload.scheduled_at).toISOString();
      }

      if (editId) {
        await campaignService.update(editId, payload);
      } else {
        await campaignService.create(payload);
      }

      setShowForm(false);
      resetForm();
      fetchList();

      if (showDetail?.id === editId) {
        setShowDetail(null);
      }
    } catch (err) {
      const apiError = err as ApiError;
      console.error(err);
      alert(
        apiError.response?.data?.message ||
        apiError.response?.data?.error ||
        'Ocurrio un error. Revisa los datos e intenta de nuevo.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (campaign: CampaignView) => {
    setEditId(campaign.id);
    
    let localScheduledAt = '';
    if (campaign.scheduled_at) {
      const d = new Date(campaign.scheduled_at);
      const pad = (n: number) => n.toString().padStart(2, '0');
      localScheduledAt = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    setForm({
      title: campaign.title,
      campaign_type_id:
        campaign.campaign_type_id.toString(),
      scheduled_at: localScheduledAt,
      location: campaign.location || '',
      capacity: campaign.capacity
        ? campaign.capacity.toString()
        : '',
      description: campaign.description || '',
      target_audience:
        campaign.target_audience || '',
      requirements: campaign.requirements || '',
      procedure_type_id:
        campaign.procedure_type?.id?.toString() ||
        campaign.procedure_type_id?.toString() ||
        '',
      vaccine_catalog_id:
        campaign.vaccine_catalog?.id?.toString() ||
        campaign.vaccine_catalog_id?.toString() ||
        '',
      veterinarian_id:
        campaign.veterinarian?.id?.toString() || '',
    });
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Eliminar borrador',
      message:
        'Esta acción eliminara el borrador permanentemente y no se puede deshacer.',
      type: 'danger',
      action: async () => {
        try {
          await campaignService.delete(id);

          if (showDetail?.id === id) {
            setShowDetail(null);
          }

          fetchList();
        } catch (err) {
          const apiError = err as ApiError;
          alert(
            apiError.response?.data?.message ||
            'Error al eliminar la campaña'
          );
        } finally {
          setConfirmDialog(null);
        }
      },
    });
  };

  const handleStatusChange = (
    id: number,
    status: string
  ) => {
    let title = '';
    let message = '';
    let type: ConfirmDialog['type'] = 'info';

    if (status === 'PUBLISHED') {
      title = 'Publicar oficialmente';
      message =
        'Una vez publicada, los ciudadanos podran inscribirse y el estado no podra volver a borrador.';
      type = 'info';
    } else if (status === 'IN_PROGRESS') {
      title = 'Iniciar campaña';
      message =
        'La campaña pasará a estado En Progreso y podrás empezar a registrar atenciones.';
      type = 'info';
    } else if (status === 'FINISHED') {
      title = 'Finalizar campaña';
      message =
        'Al finalizar, se cerrara la sala de atencion y no se podran realizar mas registros medicos.';
      type = 'warning';
    } else if (status === 'CANCELLED') {
      title = 'Cancelar campaña';
      message =
        'Esta acción es irreversible. Los ciudadanos inscritos perderan su cupo y la campaña se anulara.';
      type = 'danger';
    }

    setConfirmDialog({
      isOpen: true,
      title,
      message,
      type,
      action: async () => {
        try {
          await campaignService.updateStatus(
            id,
            status
          );
          fetchList();

          if (showDetail?.id === id) {
            const res =
              await campaignService.get(id);
            setShowDetail(res.data as CampaignView);
          }
        } catch (err) {
          const apiError = err as ApiError;
          alert(
            apiError.response?.data?.message ||
            'Error al actualizar el estado.'
          );
        } finally {
          setConfirmDialog(null);
        }
      },
    });
  };

  const handlePreParticipate = async (id: number) => {
    if (!user) return;

    if (hasRole('CITIZEN')) {
      try {
        const animalsRes = await animalService.list({});
        const listData = animalsRes.data as any;
        if (!listData.data || listData.data.length === 0) {
          alert('Para inscribirte en una campaña, primero debes registrar al menos un animal a tu nombre.');
          return;
        }
      } catch (error) {
        console.error('Error al verificar los animales', error);
        alert('Hubo un error al verificar tus datos, por favor intenta de nuevo.');
        return;
      }
    }
    
    fetchDetail(id);
  };

  const handleParticipate = async (id: number) => {
    if (!user) return;

    if (hasRole('CITIZEN')) {
      try {
        const animalsRes = await animalService.list({});
        const listData = animalsRes.data as any;
        if (!listData.data || listData.data.length === 0) {
          alert('Para inscribirte en una campaña, primero debes registrar al menos un animal a tu nombre.');
          return;
        }
      } catch (error) {
        console.error('Error al verificar los animales', error);
        alert('Hubo un error al verificar tus datos, por favor intenta de nuevo.');
        return;
      }
    }

    setConfirmDialog({
      isOpen: true,
      title: 'Confirmar asistencia',
      message:
        '¿Quieres registrar tu participación en esta campaña? Por favor asiste a la hora indicada.',
      type: 'info',
      action: async () => {
        try {
          await campaignService.registerParticipant(
            id,
            user.id
          );
          alert('Te has registrado exitosamente.');

          if (showDetail?.id === id) {
            const res =
              await campaignService.get(id);
            setShowDetail(res.data as CampaignView);
          }
        } catch (err) {
          const apiError = err as ApiError;
          alert(
            apiError.response?.data?.message ||
            'Error al registrar participación'
          );
        } finally {
          setConfirmDialog(null);
        }
      },
    });
  };

  const renderDetailActions = (
    campaign: CampaignView
  ) => {
    const buttons: ReactNode[] = [];

    if (
      canManageFull &&
      campaign.status === 'DRAFT'
    ) {
      buttons.push(
        <button
          key="publish"
          className="px-4 py-2.5 rounded-xl bg-[#3484A5] text-white text-sm font-bold shadow-lg hover:bg-[#2a6a85] transition"
          onClick={() =>
            handleStatusChange(
              campaign.id,
              'PUBLISHED'
            )
          }
        >
          Publicar
        </button>
      );
      buttons.push(
        <button
          key="edit"
          className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-600 text-sm font-bold hover:bg-slate-100 transition"
          onClick={() => handleEdit(campaign)}
        >
          Editar
        </button>
      );
      buttons.push(
        <button
          key="delete"
          className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-sm font-bold hover:bg-rose-100 transition"
          onClick={() => handleDelete(campaign.id)}
        >
          Eliminar
        </button>
      );
    }

    if (canManage) {
      if (campaign.status === 'PUBLISHED') {
        buttons.push(
          <button
            key="attendees"
            className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition"
            onClick={() => setShowAttendance(true)}
          >
            Ver Inscritos
          </button>
        );
        buttons.push(
          <button
            key="start"
            className="px-4 py-2.5 rounded-xl border border-[#3484A5]/20 bg-[#3484A5]/10 text-[#3484A5] text-sm font-bold hover:bg-[#3484A5]/15 transition"
            onClick={() =>
              handleStatusChange(
                campaign.id,
                'IN_PROGRESS'
              )
            }
          >
            Iniciar
          </button>
        );
      }

      if (campaign.status === 'IN_PROGRESS') {
        buttons.push(
          <button
            key="room"
            className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition"
            onClick={() => setShowAttendance(true)}
          >
            Sala de Atencion
          </button>
        );
        buttons.push(
          <button
            key="finish"
            className="px-4 py-2.5 rounded-xl bg-[#3484A5] text-white text-sm font-bold shadow-lg hover:bg-[#2a6a85] transition"
            onClick={() =>
              handleStatusChange(
                campaign.id,
                'FINISHED'
              )
            }
          >
            Finalizar
          </button>
        );
      }

      if (campaign.status === 'FINISHED') {
        buttons.push(
          <button
            key="report"
            className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition"
            onClick={() => setShowAttendance(true)}
          >
            Ver Participantes
          </button>
        );
      }
    }

    if (
      canManageFull &&
      !['FINISHED', 'CANCELLED', 'DRAFT'].includes(
        campaign.status
      )
    ) {
      buttons.push(
        <button
          key="cancel"
          className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-sm font-bold hover:bg-rose-100 transition"
          onClick={() =>
            handleStatusChange(
              campaign.id,
              'CANCELLED'
            )
          }
        >
          Cancelar
        </button>
      );
    }

    if (
      hasRole('CITIZEN') && !canManage &&
      campaign.status === 'PUBLISHED'
    ) {
      const isRegistered =
        campaign.participants?.some(
          (participant) =>
            participant.user_id === user?.id
        ) || false;

      if (isRegistered) {
        buttons.push(
          <span
            key="registered"
            className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm font-bold"
          >
            Ya estas inscrito/a
          </span>
        );
      } else {
        const isFull =
          !!campaign.capacity &&
          (campaign.participants_count ?? 0) >=
          campaign.capacity;

        buttons.push(
          isFull ? (
            <span
              key="full"
              className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-sm font-bold"
            >
              Campaña llena
            </span>
          ) : (
            <button
              key="participate"
              className="px-4 py-2.5 rounded-xl bg-[#3484A5] text-white text-sm font-bold shadow-lg hover:bg-[#2a6a85] transition"
              onClick={() =>
                handleParticipate(campaign.id)
              }
            >
              Me interesa / Agendar
            </button>
          )
        );
      }
    }

    return buttons;
  };

  return (
    <div className="relative min-h-screen bg-white p-4 sm:p-6">
      {/* Las figuras difuminadas de fondo se han eliminado para un fondo blanco sólido */}

      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] p-6 sm:p-8 shadow-2xl shadow-[#3484A5]/25 mb-6 ring-1 ring-white/30"
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl -translate-x-1/2 translate-y-1/2" />
          </div>

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 shadow-lg">
                <Megaphone className="w-8 h-8 text-white" />
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Campañas de Zoonosis
                </h1>
                <p className="text-white/80 text-sm sm:text-base mt-1 font-medium">
                  Ordenadas por fecha programada - {pagination.total} registros
                </p>
              </div>
            </div>

            {canManageFull && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/15 border border-white/20 text-white font-semibold shadow-xl shadow-[#3484A5]/20 hover:bg-white/20 transition"
                onClick={openForm}
              >
                <Plus size={18} />
                Nueva Campaña
              </motion.button>
            )}
          </div>
        </motion.div>

        {canManage && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white/95 via-[#F8FCFD]/90 to-[#EAF5FA]/85 p-4 shadow-2xl shadow-[#3484A5]/10 backdrop-blur-xl ring-1 ring-[#B7D6E3]/30 mb-6"
          >
            <div className="absolute -right-16 -top-20 h-44 w-44 rounded-full bg-[#3484A5]/10 blur-3xl" />
            <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-[#2CA792] via-[#5CA6C5] to-[#F0C84F]" />
            <select
              className="relative h-12 w-full md:w-72 px-4 rounded-2xl border border-[#B7D6E3]/70 bg-white/85 text-sm font-semibold text-slate-700 shadow-sm shadow-[#3484A5]/5 outline-none transition focus:border-[#3484A5]/45 focus:bg-white focus:ring-4 focus:ring-[#3484A5]/10"
              value={filters.status || ''}
              onChange={(e) =>
                setFilters({
                  status:
                    e.target.value || undefined,
                  page: 1,
                })
              }
            >
              <option value="">
                Todos los estados
              </option>
              {Object.entries(STATUS_MAP).map(
                ([value, status]) => (
                  <option key={value} value={value}>
                    {status.label}
                  </option>
                )
              )}
            </select>
          </motion.div>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : campaigns.length === 0 ? (
          <div className="relative overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white/95 via-[#F8FCFD]/90 to-[#EAF5FA]/85 p-8 shadow-2xl shadow-[#3484A5]/10 backdrop-blur-xl ring-1 ring-[#B7D6E3]/30">
            <div className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-[#2CA792]/12 blur-3xl" />
            <div className="absolute -bottom-12 left-10 h-32 w-32 rounded-full bg-[#F0C84F]/10 blur-3xl" />
            <div className="relative">
              <EmptyState message="No hay campañas que coincidan con los filtros." />
            </div>
          </div>
        ) : (
          <>
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white/95 via-[#F8FCFD]/90 to-[#EAF5FA]/80 shadow-2xl shadow-[#3484A5]/10 backdrop-blur-xl ring-1 ring-[#B7D6E3]/30"
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-left text-sm text-slate-600">
                  <thead className="border-b border-[#B7D6E3]/50 bg-gradient-to-r from-[#F8FCFD] via-white to-[#EAF5FA] text-[#5B7290] font-black uppercase text-[11px] tracking-wider">
                    <tr>
                      <th className="px-5 py-4">
                        Campaña
                      </th>
                      <th className="px-5 py-4 hidden md:table-cell">
                        Estado
                      </th>
                      <th className="px-5 py-4">
                        Fecha
                      </th>
                      <th className="px-5 py-4 hidden lg:table-cell">
                        Ubicacion
                      </th>
                      <th className="px-5 py-4 hidden md:table-cell">
                        Inscritos
                      </th>
                      <th className="px-5 py-4 text-right">
                        Acciones
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {campaigns.map((campaign) => (
                      <motion.tr
                        key={campaign.id}
                        variants={rowVariants}
                        className="bg-white/70 transition-colors hover:bg-gradient-to-r hover:from-[#F8FCFD] hover:to-[#EAF5FA]/80"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#2CA792]/18 via-[#5CA6C5]/16 to-[#F0C84F]/12 border border-[#B7D6E3]/60 flex items-center justify-center shrink-0 shadow-lg shadow-[#3484A5]/10">
                              <Megaphone
                                size={20}
                                className="text-[#3484A5]"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-black text-slate-800 truncate">
                                {campaign.title}
                              </p>
                              <p className="text-xs text-slate-500 font-medium truncate">
                                {campaign.campaign_type
                                  ?.name || 'Sin tipo'}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 hidden md:table-cell">
                          <StatusPill
                            status={campaign.status}
                          />
                        </td>

                        <td className="px-5 py-4">
                          <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-600">
                            <Calendar size={15} />
                            {formatDate(
                              campaign.scheduled_at
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4 hidden lg:table-cell">
                          <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 max-w-[240px]">
                            <MapPin
                              size={15}
                              className="shrink-0"
                            />
                            <span className="truncate">
                              {campaign.location || '-'}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 hidden md:table-cell">
                          <span className="inline-flex items-center gap-1 rounded-xl border border-[#B7D6E3]/50 bg-gradient-to-r from-white to-[#EAF5FA] px-3 py-1.5 text-xs font-black text-slate-700 shadow-sm shadow-[#3484A5]/5">
                            <Users size={14} />
                            <span className="text-[#3484A5]">
                              {campaign.participants_count ||
                                0}
                            </span>
                            <span className="text-slate-400">
                              /
                            </span>
                            <span>
                              {campaign.capacity ||
                                'Sin limite'}
                            </span>
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          {hasRole('CITIZEN') && !canManage &&
                            campaign.status ===
                            'PUBLISHED' ? (
                            <button
                              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] text-white text-xs font-black shadow-lg shadow-[#3484A5]/20 hover:shadow-xl hover:shadow-[#3484A5]/30 transition"
                              onClick={() =>
                                handlePreParticipate(campaign.id)
                              }
                            >
                              Inscribirse
                            </button>
                          ) : (
                            <button
                              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-white to-[#EAF5FA] text-[#3484A5] shadow-sm shadow-[#3484A5]/10 ring-1 ring-[#B7D6E3]/50 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#3484A5]/15"
                              onClick={() =>
                                fetchDetail(campaign.id)
                              }
                              title="Ver detalle"
                            >
                              <Eye size={16} />
                            </button>
                          )}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>

            <div className="mt-5">
              <Pagination
                currentPage={pagination.current_page}
                lastPage={pagination.last_page}
                total={pagination.total}
                onPageChange={(page) =>
                  setFilters((current) => ({
                    ...current,
                    page,
                  }))
                }
                perPage={filters.per_page || 15}
                onPerPageChange={(perPage) =>
                  setFilters((current) => ({
                    ...current,
                    per_page: perPage,
                    page: 1,
                  }))
                }
              />
            </div>
          </>
        )}

        <Modal
          isOpen={!!showDetail}
          onClose={() => setShowDetail(null)}
          title={showDetail?.title || ''}
          size="md"
        >
          {showDetail && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={showDetail.status} />
                {showDetail.campaign_type && (
                  <Badge variant="info">
                    {showDetail.campaign_type.name}
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DetailItem
                  icon={Calendar}
                  label="Fecha Programada"
                  value={formatDate(
                    showDetail.scheduled_at
                  )}
                />
                <DetailItem
                  icon={MapPin}
                  label="Ubicacion"
                  value={renderTextWithLinks(showDetail.location || '-')}
                />
                <DetailItem
                  icon={Users}
                  label="Capacidad"
                  value={
                    showDetail.capacity
                      ? String(showDetail.capacity)
                      : 'Sin limite'
                  }
                />
                <DetailItem
                  icon={ClipboardList}
                  label="Publico Objetivo"
                  value={
                    showDetail.target_audience || '-'
                  }
                />
                {showDetail.procedure_type && (
                  <DetailItem
                    icon={Clock}
                    label="Procedimiento"
                    value={showDetail.procedure_type.name}
                  />
                )}
                {showDetail.vaccine_catalog && (
                  <DetailItem
                    icon={Clock}
                    label="Vacuna"
                    value={showDetail.vaccine_catalog.name}
                  />
                )}
                {!showDetail.procedure_type && !showDetail.vaccine_catalog && (
                  <DetailItem
                    icon={Clock}
                    label="Tipo de atención"
                    value="General"
                  />
                )}
              </div>

              {showDetail.description && (
                <div className="rounded-2xl border border-[#B7D6E3]/50 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/70 p-4 shadow-sm shadow-[#3484A5]/5">
                  <p className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2">
                    Descripcion
                  </p>
                  <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-wrap break-words">
                    {renderTextWithLinks(showDetail.description)}
                  </p>
                </div>
              )}

              {showDetail.requirements && (
                <div className="rounded-2xl border border-[#B7D6E3]/50 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/70 p-4 shadow-sm shadow-[#3484A5]/5">
                  <p className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2">
                    Requisitos
                  </p>
                  <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-wrap">
                    {showDetail.requirements}
                  </p>
                </div>
              )}

              {renderDetailActions(showDetail).length >
                0 && (
                  <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-4">
                    {renderDetailActions(showDetail)}
                  </div>
                )}
            </div>
          )}
        </Modal>

        {showAttendance && showDetail && (
          <CampaignAttendanceDialog
            campaign={showDetail}
            onClose={() => setShowAttendance(false)}
            onVaccineApplied={() => {
              campaignService
                .get(showDetail.id)
                .then((res) =>
                  setShowDetail(
                    res.data as CampaignView
                  )
                );
              fetchList();
            }}
          />
        )}

        <Modal
          isOpen={showForm}
          onClose={() => {
            setShowForm(false);
            resetForm();
          }}
          title={
            editId ? 'Editar Campaña' : 'Nueva Campaña'
          }
          size="md"
        >
          <form
            onSubmit={handleSubmit}
            className="space-y-4 py-1"
          >
            <div className="space-y-4 bg-[#F8FAFC]/30 p-1 rounded-xl">
              {/* Sección 1: Información General */}
              <div className="bg-white p-3.5 rounded-xl shadow-sm border border-slate-100/60">
                <SectionHeader title="Información Principal para la Campaña" icon={Megaphone} />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-3">
                    <FieldLabel icon={Type}>
                      Título de campaña *
                    </FieldLabel>
                    <input
                      className={fieldClass}
                      value={form.title}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          title:
                            e.target.value.toUpperCase(),
                        }))
                      }
                      required
                      placeholder="Ej: Vacunacion antirrabica"
                    />
                  </div>

                  <div>
                    <FieldLabel icon={ClipboardList}>Tipo *</FieldLabel>
                    {isCreatingType ? (
                      <div className="flex flex-col gap-1.5">
                        <input
                          className={fieldClass}
                          value={newTypeName}
                          onChange={e => setNewTypeName(e.target.value.toUpperCase())}
                          placeholder="NUEVO (Ej: CENSO)"
                          autoFocus
                        />
                        <div className="flex justify-between gap-2">
                          <button
                            type="button"
                            className="flex-1 px-2 py-1.5 rounded-lg border border-slate-300 text-[10px] font-bold text-slate-600 hover:bg-slate-100 transition"
                            onClick={() => {
                              setIsCreatingType(false);
                              setNewTypeName('');
                            }}
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            className="flex-1 px-2 py-1.5 rounded-lg bg-[#3484A5] text-white text-[10px] font-bold hover:bg-[#21586E] transition disabled:opacity-50"
                            disabled={!newTypeName.trim() || isSavingType}
                            onClick={handleCreateType}
                          >
                            {isSavingType ? '...' : 'Guardar'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <select
                          className={fieldClass}
                          value={form.campaign_type_id}
                          onChange={(e) =>
                            setForm((current) => ({
                              ...current,
                              campaign_type_id:
                                e.target.value,
                            }))
                          }
                          required
                        >
                          <option value="">
                            Seleccionar...
                          </option>
                          {types.map((type) => (
                            <option
                              key={type.id}
                              value={type.id}
                            >
                              {type.name}
                            </option>
                          ))}
                        </select>
                        <div className="mt-1.5">
                          <button
                            type="button"
                            onClick={() => setIsCreatingType(true)}
                            className="w-full flex items-center justify-center gap-1.5 bg-[#3484A5]/10 hover:bg-[#3484A5]/20 text-[#3484A5] px-2 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors"
                          >
                            <Plus size={12} strokeWidth={3} />
                            Crear Nuevo Tipo
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  <div>
                    <FieldLabel icon={Calendar}>
                      Fecha *
                    </FieldLabel>
                    <input
                      className={fieldClass}
                      type="date"
                      value={form.scheduled_at ? form.scheduled_at.split('T')[0] : ''}
                      onChange={(e) => {
                        const date = e.target.value;
                        const time = form.scheduled_at ? (form.scheduled_at.split('T')[1]?.slice(0, 5) || '00:00') : '00:00';
                        setForm((current) => ({
                          ...current,
                          scheduled_at: `${date}T${time}`,
                        }));
                      }}
                      required
                    />
                  </div>

                  <div>
                    <FieldLabel icon={Clock}>
                      Hora *
                    </FieldLabel>
                    <input
                      className={fieldClass}
                      type="time"
                      value={form.scheduled_at ? (form.scheduled_at.split('T')[1]?.slice(0, 5) || '') : ''}
                      onChange={(e) => {
                        const time = e.target.value;
                        const date = form.scheduled_at ? form.scheduled_at.split('T')[0] : new Date().toISOString().split('T')[0];
                        setForm((current) => ({
                          ...current,
                          scheduled_at: `${date}T${time}`,
                        }));
                      }}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Sección 2: Logística y Alcance */}
              <div className="bg-white p-3.5 rounded-xl shadow-sm border border-slate-100/60">
                <SectionHeader title="Logística y Alcance" icon={MapPin} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <FieldLabel icon={MapPin}>Ubicación</FieldLabel>
                    <input
                      className={fieldClass}
                      value={form.location || ''}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          location:
                            e.target.value.toUpperCase(),
                        }))
                      }
                      placeholder="Lugar del evento"
                    />
                  </div>

                  <div>
                    <FieldLabel icon={Users}>Cupos disponibles</FieldLabel>
                    <input
                      className={fieldClass}
                      type="number"
                      min="1"
                      value={form.capacity || ''}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          capacity: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (
                          ['-', 'e', '.'].includes(e.key)
                        ) {
                          e.preventDefault();
                        }
                      }}
                      placeholder="Vacio = ilimitado"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <FieldLabel icon={Dog}>Público objetivo</FieldLabel>
                    <select
                      className={fieldClass}
                      value={form.target_audience || ''}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          target_audience:
                            e.target.value,
                        }))
                      }
                    >
                      <option value="">Seleccionar público...</option>
                      <option value="PERROS Y GATOS">AMBAS (PERROS Y GATOS)</option>
                      {speciesList.map((species) => (
                        <option key={species.id} value={species.name.toUpperCase()}>
                          SOLO {species.name.toUpperCase()}
                        </option>
                      ))}
                      <option value="TODAS LAS ESPECIES">TODAS LAS ESPECIES</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Sección 3: Configuración Clínica */}
              <div className="bg-white p-3.5 rounded-xl shadow-sm border border-slate-100/60">
                <SectionHeader title="Configuración Clínica" icon={Activity} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <FieldLabel icon={Activity}>Procedimiento medico</FieldLabel>
                    <select
                      className={fieldClass}
                      value={form.procedure_type_id}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          procedure_type_id:
                            e.target.value,
                        }))
                      }
                    >
                      <option value="">
                        Ninguno / general
                      </option>
                      {procedureTypes.map((procedure) => (
                        <option
                          key={procedure.id}
                          value={procedure.id}
                        >
                          {procedure.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <FieldLabel icon={Syringe}>Vacuna a aplicar</FieldLabel>
                    <select
                      className={fieldClass}
                      value={form.vaccine_catalog_id}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          vaccine_catalog_id:
                            e.target.value,
                        }))
                      }
                    >
                      <option value="">
                        Ninguna / general
                      </option>
                      {vaccineCatalogs.map((vaccine) => (
                        <option
                          key={vaccine.id}
                          value={vaccine.id}
                        >
                          {vaccine.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Sección 4: Detalles Adicionales */}
              <div className="bg-white p-3.5 rounded-xl shadow-sm border border-slate-100/60">
                <SectionHeader title="Detalles Adicionales" icon={Info} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="md:col-span-2">
                    <FieldLabel icon={FileText}>Descripción</FieldLabel>
                    <textarea
                      className={fieldClass}
                      rows={4}
                      value={form.description || ''}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          description:
                            e.target.value,
                        }))
                      }
                      placeholder="Detalles de la campaña..."
                    />
                  </div>

                  <div className="md:col-span-2">
                    <FieldLabel icon={AlertTriangle}>Requisitos</FieldLabel>
                    <textarea
                      className={fieldClass}
                      rows={3}
                      value={form.requirements || ''}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          requirements:
                            e.target.value,
                        }))
                      }
                      placeholder="Ej: ayuno de 12 horas"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white/95 pt-4 pb-1 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3 border-t border-[#B7D6E3]/50 backdrop-blur">
              <button
                type="button"
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-100 transition"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] text-white font-semibold shadow-lg shadow-[#3484A5]/20 hover:shadow-xl hover:shadow-[#3484A5]/30 transition disabled:opacity-50"
                disabled={saving}
              >
                {saving ? (
                  'Guardando...'
                ) : (
                  <>
                    <Plus size={16} />
                    {editId
                      ? 'Actualizar'
                      : 'Crear Campaña'}
                  </>
                )}
              </button>
            </div>
          </form>
        </Modal>

        {confirmDialog && (
          <Modal
            isOpen={confirmDialog.isOpen}
            onClose={() => setConfirmDialog(null)}
            title={confirmDialog.title}
            size="sm"
          >
            <div className="py-2">
              <div
                className={`flex gap-3 p-4 rounded-2xl font-medium text-sm mb-6 ${confirmDialog.type === 'danger'
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : confirmDialog.type === 'warning'
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-[#3484A5]/10 text-[#3484A5] border border-[#3484A5]/15'
                  }`}
              >
                <AlertTriangle
                  size={20}
                  className="shrink-0"
                />
                <p>{confirmDialog.message}</p>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-100 transition"
                  onClick={() =>
                    setConfirmDialog(null)
                  }
                >
                  Cancelar
                </button>
                <button
                  className={`px-5 py-2.5 rounded-xl text-white font-semibold shadow-lg transition ${confirmDialog.type === 'danger'
                    ? 'bg-rose-500 hover:bg-rose-600'
                    : 'bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] hover:shadow-xl hover:shadow-[#3484A5]/25'
                    }`}
                  onClick={confirmDialog.action}
                >
                  Confirmar
                </button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
}

