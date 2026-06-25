import {
  useState,
  useEffect,
  useCallback,
} from 'react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import {
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  Plus,
  MapPin,
  AlertTriangle,
  Eye,
  Search,
  Camera,
  PawPrint,
  ShieldAlert,
  Calendar,
  Activity,
  User,
} from 'lucide-react';

import { strayAnimalService } from './services';
import type {
  StrayAnimal,
  StrayAnimalFormData,
} from './services';
import type { PaginatedResponse } from '../../shared/types/api';
import type { Species } from '../../shared/types/common';

import LoadingSpinner from '../../shared/components/LoadingSpinner';
import EmptyState from '../../shared/components/EmptyState';
import Modal from '../../shared/components/Modal';
import Pagination from '../../shared/components/Pagination';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { compressImage } from '../../shared/utils/imageCompression';
import { getThumbnailUrl } from '../../shared/utils/thumbnail';

type StatusUI = {
  label: string;
  dotClass: string;
  textClass: string;
  bgClass: string;
};

type StrayFilters = {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
};

type ApiError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

type WrappedResponse<T> = T | { data: T };

const STATUS_MAP: Record<string, StatusUI> = {
  OBSERVED: {
    label: 'Observado',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700',
    bgClass: 'bg-amber-50 border-amber-100',
  },
  RESCUED: {
    label: 'Rescatado',
    dotClass: 'bg-sky-500',
    textClass: 'text-sky-700',
    bgClass: 'bg-sky-50 border-sky-100',
  },
  IN_TREATMENT: {
    label: 'En Tratamiento',
    dotClass: 'bg-orange-500',
    textClass: 'text-orange-700',
    bgClass: 'bg-orange-50 border-orange-100',
  },
  RELEASED: {
    label: 'Liberado',
    dotClass: 'bg-emerald-500',
    textClass: 'text-emerald-700',
    bgClass: 'bg-emerald-50 border-emerald-100',
  },
  ADOPTED: {
    label: 'Adoptado',
    dotClass: 'bg-[#3484A5]',
    textClass: 'text-[#3484A5]',
    bgClass: 'bg-[#3484A5]/10 border-[#3484A5]/15',
  },
  DECEASED: {
    label: 'Fallecido',
    dotClass: 'bg-slate-400',
    textClass: 'text-slate-600',
    bgClass: 'bg-slate-50 border-slate-200',
  },
};

const RISK_MAP: Record<string, StatusUI> = {
  BAJO: {
    label: 'Bajo',
    dotClass: 'bg-emerald-500',
    textClass: 'text-emerald-700',
    bgClass: 'bg-emerald-50 border-emerald-100',
  },
  MEDIO: {
    label: 'Medio',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700',
    bgClass: 'bg-amber-50 border-amber-100',
  },
  ALTO: {
    label: 'Alto',
    dotClass: 'bg-rose-500',
    textClass: 'text-rose-700',
    bgClass: 'bg-rose-50 border-rose-100',
  },
  LOW: {
    label: 'Bajo',
    dotClass: 'bg-emerald-500',
    textClass: 'text-emerald-700',
    bgClass: 'bg-emerald-50 border-emerald-100',
  },
  MEDIUM: {
    label: 'Medio',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700',
    bgClass: 'bg-amber-50 border-amber-100',
  },
  HIGH: {
    label: 'Alto',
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
      staggerChildren: 0,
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

const emptyForm: StrayAnimalFormData = {
  species_id: '',
  approx_gender: 'UNKNOWN',
  location: '',
  description: '',
  risk_level: '',
  estimated_age: '',
  color: '',
  size: '',
  health_condition: '',
  notes: '',
};

const fieldClass =
  'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-[#3484A5] focus:ring-2 focus:ring-[#3484A5]/30 disabled:bg-slate-50 disabled:text-slate-400';

function getStatusUI(status?: string) {
  return (
    STATUS_MAP[status || ''] || STATUS_MAP.OBSERVED
  );
}

function getRiskUI(risk?: string) {
  return (
    RISK_MAP[risk?.toUpperCase() || ''] || {
      label: risk || '-',
      dotClass: 'bg-slate-300',
      textClass: 'text-slate-500',
      bgClass: 'bg-slate-50 border-slate-200',
    }
  );
}

function unwrapResponse<T extends object>(
  payload: WrappedResponse<T>
) {
  if (
    'data' in payload &&
    typeof payload.data === 'object' &&
    payload.data
  ) {
    return payload.data;
  }

  return payload as T;
}

function Pill({
  ui,
  prefix,
}: {
  ui: StatusUI;
  prefix?: string;
}) {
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
        {prefix ? `${prefix} ` : ''}
        {ui.label}
      </span>
    </span>
  );
}

function FieldLabel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-semibold text-slate-700 mb-2">
      {children}
    </label>
  );
}

function DetailItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ElementType;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3484A5]/10 text-[#3484A5]">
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

function DetailActions({
  animal,
  isAdmin,
  onStatusChange,
}: {
  animal: StrayAnimal;
  isAdmin: boolean;
  onStatusChange: (
    id: number,
    status: string
  ) => void;
}) {
  if (!isAdmin) return null;

  return (
    <div className="flex flex-col gap-2">
      <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1">
        Cambiar Estado
      </label>
      <select
        className="w-full rounded-xl border-slate-200 focus:border-[#3484A5] focus:ring focus:ring-[#3484A5]/20 font-bold text-slate-700 bg-slate-50"
        value={animal.status}
        onChange={(e) => {
          if (confirm(`¿Estás seguro de cambiar el estado a ${e.target.options[e.target.selectedIndex].text}?`)) {
            onStatusChange(animal.id, e.target.value);
          }
        }}
      >
        <option value="OBSERVED">Observado</option>
        <option value="RESCUED">Rescatado</option>
        <option value="IN_TREATMENT">En tratamiento</option>
        <option value="FOR_ADOPTION">En adopción</option>
        <option value="DECEASED">Fallecido</option>
        <option value="RELEASED">Liberado / Resuelto</option>
      </select>
    </div>
  );
}

export default function StrayAnimalList() {
  const { hasRole, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isAdmin =
    hasRole('ADMIN') ||
    hasRole('COORDINATOR') ||
    hasRole('VETERINARIAN') ||
    hasRole('INSPECTOR');

  const [animals, setAnimals] = useState<
    StrayAnimal[]
  >([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] =
    useState<StrayFilters>({ page: 1 });
  const [species, setSpecies] =
    useState<Species[]>([]);
  const [showForm, setShowForm] =
    useState(false);
  const [showDetail, setShowDetail] =
    useState<StrayAnimal | null>(null);
  const [saving, setSaving] = useState(false);
  const [searchValue, setSearchValue] =
    useState('');
  const [imageFiles, setImageFiles] =
    useState<File[]>([]);
  const [form, setForm] =
    useState<StrayAnimalFormData>(emptyForm);
  const [formMessage, setFormMessage] = useState('');
  const [isAnalyzingIA, setIsAnalyzingIA] = useState(false);

  const fetchList = useCallback(
    async (options?: { showLoader?: boolean }) => {
      const showLoader = options?.showLoader ?? true;

      if (showLoader) {
        setLoading(true);
      }

      try {
        const res =
          await strayAnimalService.list(filters);
        const data =
          res.data as PaginatedResponse<StrayAnimal>;
        const meta = data.meta || data;

        setAnimals(data.data || []);
        setPagination({
          current_page: meta.current_page || 1,
          last_page: meta.last_page || 1,
          total: meta.total || 0,
        });
      } catch (err) {
        console.error(err);
      } finally {
        if (showLoader) {
          setLoading(false);
        }
      }
    },
    [filters]
  );

  useEffect(() => {
    // This list refreshes whenever filters or pagination change.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchList();
  }, [fetchList]);

  useEffect(() => {
    api
      .get<Species[]>('/catalogs/species')
      .then((res) => setSpecies(res.data))
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (location.state?.openNewForm) {
      // Route state is consumed once when dashboard opens this modal.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowForm(true);
      navigate(location.pathname, {
        replace: true,
        state: {},
      });
    }
  }, [location, navigate]);

  const resetForm = () => {
    setForm(emptyForm);
    setImageFiles([]);
  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();
    setSaving(true);
    setFormMessage('');

    try {
      const uploadedUrls: string[] = [];

      if (imageFiles.length > 0) {
        setIsAnalyzingIA(true);
        for (const file of imageFiles) {
          const compressedFile = await compressImage(file, 1024, 0.8);
          const data = new FormData();
          data.append('file', compressedFile);
          data.append('context', 'animal_report');
          
          const selectedSpecies = species.find(s => s.id.toString() === form.species_id?.toString());
          const sNameLower = selectedSpecies?.name?.toLowerCase() || '';
          if (sNameLower.includes('canino') || sNameLower.includes('perro')) {
            data.append('expected_species', 'dog');
          } else if (sNameLower.includes('felino') || sNameLower.includes('gato')) {
            data.append('expected_species', 'cat');
          }

          const uploadRes = await api.post<{
            url: string;
          }>('/upload', data, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          });

          uploadedUrls.push(uploadRes.data.url);
        }
        setIsAnalyzingIA(false);
      }

      const res = await strayAnimalService.create(form);
      const createdAnimal = unwrapResponse(
        res.data as WrappedResponse<StrayAnimal>
      );

      if (createdAnimal.id && uploadedUrls.length > 0) {
        await strayAnimalService.addPhotos(
          createdAnimal.id,
          uploadedUrls
        );
      }

      resetForm();
      setShowForm(false);
      fetchList();
      setFormMessage('Informe enviado correctamente. Puedes registrar otro reporte.');
      alert('Informe enviado correctamente.');
    } catch (err) {
      setIsAnalyzingIA(false);
      const apiError = err as ApiError;
      setFormMessage(
        apiError.response?.data?.message ||
        'Error al guardar el reporte'
      );
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (
    id: number,
    status: string
  ) => {
    await strayAnimalService.updateStatus(id, status);
    fetchList();

    if (showDetail?.id === id) {
      const res = await strayAnimalService.get(id);
      setShowDetail(res.data);
    }
  };

  const openDetail = async (id: number) => {
    const res = await strayAnimalService.get(id);
    setShowDetail(res.data);
  };

  return (
    <div className="relative min-h-screen bg-transparent p-4 sm:p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#3484A5]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-sky-200/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] p-6 sm:p-8 shadow-2xl shadow-[#3484A5]/20 mb-6"
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl -translate-x-1/2 translate-y-1/2" />
          </div>

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 shadow-lg">
                <AlertTriangle className="w-8 h-8 text-white" />
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Animales Callejeros
                </h1>
                <p className="text-white/80 text-sm sm:text-base mt-1 font-medium">
                  Reportes de avistamiento y rescate - {pagination.total} registros
                </p>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/15 border border-white/20 text-white font-semibold shadow-xl shadow-[#3484A5]/20 hover:bg-white/20 transition"
              onClick={() => setShowForm(true)}
            >
              <Plus size={18} />
              Nuevo Reporte
            </motion.button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-xl border border-white/60 rounded-3xl p-4 shadow-xl shadow-slate-200/40 mb-6"
        >
          <div className="flex flex-col lg:flex-row gap-4 lg:items-center">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                className="h-12 w-full pl-11 pr-4 rounded-2xl border border-slate-200 bg-white text-sm font-medium shadow-sm outline-none focus:ring-2 focus:ring-[#3484A5]/30"
                value={searchValue}
                onChange={(e) =>
                  setSearchValue(e.target.value)
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setFilters((current) => ({
                      ...current,
                      search:
                        searchValue || undefined,
                      page: 1,
                    }));
                  }
                }}
                placeholder="Buscar por ubicacion..."
              />
            </div>

            <select
              className="h-12 w-full lg:w-64 px-4 rounded-2xl border border-slate-200 bg-white text-sm font-medium shadow-sm outline-none focus:ring-2 focus:ring-[#3484A5]/30"
              value={filters.status || ''}
              onChange={(e) =>
                setFilters((current) => ({
                  ...current,
                  status:
                    e.target.value || undefined,
                  page: 1,
                }))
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
          </div>
        </motion.div>

        {loading ? (
          <LoadingSpinner />
        ) : animals.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-xl border border-white/60 rounded-3xl p-8 shadow-xl shadow-slate-200/40">
            <EmptyState message="No hay reportes de animales callejeros que coincidan." />
          </div>
        ) : (
          <>
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white/60 shadow-xl shadow-slate-200/40 overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-black uppercase text-[11px] tracking-wider">
                    <tr>
                      <th className="px-5 py-4">
                        Reporte
                      </th>
                      {isAdmin && (
                        <>
                          <th className="px-5 py-4">
                            Ubicacion
                          </th>
                          <th className="px-5 py-4">
                            Estado
                          </th>
                          <th className="px-5 py-4">
                            Riesgo
                          </th>
                        </>
                      )}
                      <th className="px-5 py-4">
                        Fecha
                      </th>
                      <th className="px-5 py-4 text-right">
                        Acciones
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {animals.map((animal) => {
                      const statusUI = getStatusUI(
                        animal.status
                      );
                      const riskUI = getRiskUI(
                        animal.risk_level
                      );
                      const coverPhoto =
                        animal.photos?.[0]?.url;

                      return (
                        <motion.tr
                          key={animal.id}
                          variants={rowVariants}
                          className="bg-white/70 hover:bg-[#3484A5]/5 transition-colors"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-2xl bg-[#3484A5]/10 border border-[#3484A5]/10 flex items-center justify-center overflow-hidden shrink-0">
                                {coverPhoto ? (
                                  <img
                                    src={getThumbnailUrl(coverPhoto)}
                                    alt=""
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <PawPrint
                                    size={20}
                                    className="text-[#3484A5]"
                                  />
                                )}
                              </div>
                              <div>
                                <p className="font-black text-slate-800">
                                  Reporte #{animal.id}
                                </p>
                                <p className="text-xs text-slate-500 font-medium">
                                  {animal.species?.name ||
                                    'Animal'}
                                </p>
                              </div>
                            </div>
                          </td>

                          {isAdmin && (
                            <>
                              <td className="px-5 py-4">
                                <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 max-w-[260px]">
                                  <MapPin
                                    size={15}
                                    className="shrink-0"
                                  />
                                  <span className="truncate">
                                    {animal.location}
                                  </span>
                                </div>
                              </td>

                              <td className="px-5 py-4">
                                <Pill ui={statusUI} />
                              </td>

                              <td className="px-5 py-4">
                                {animal.risk_level ? (
                                  <Pill ui={riskUI} />
                                ) : (
                                  <span className="text-slate-400 text-xs">
                                    -
                                  </span>
                                )}
                              </td>
                            </>
                          )}

                          <td className="px-5 py-4">
                            <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-600">
                              <Calendar size={15} />
                              {new Date(
                                animal.created_at
                              ).toLocaleDateString('es-PE')}
                            </div>
                          </td>

                          <td className="px-5 py-4 text-right">
                            <button
                              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-[#3484A5] hover:bg-[#3484A5]/5 hover:border-[#3484A5]/20 transition"
                              onClick={() =>
                                openDetail(animal.id)
                              }
                              title="Ver detalle"
                            >
                              <Eye size={16} />
                            </button>
                          </td>
                        </motion.tr>
                      );
                    })}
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
          title={`Reporte #${showDetail?.id}`}
          size="md"
        >
          {showDetail && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                <Pill ui={getStatusUI(showDetail.status)} />
                {showDetail.risk_level && (
                  <Pill
                    ui={getRiskUI(showDetail.risk_level)}
                    prefix="Riesgo"
                  />
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DetailItem
                  icon={PawPrint}
                  label="Especie"
                  value={
                    showDetail.species?.name || '-'
                  }
                />
                <DetailItem
                  icon={MapPin}
                  label="Ubicacion"
                  value={showDetail.location}
                />
                <DetailItem
                  icon={Activity}
                  label="Color"
                  value={showDetail.color || '-'}
                />
                <DetailItem
                  icon={ShieldAlert}
                  label="Tamano"
                  value={showDetail.size || '-'}
                />
                <DetailItem
                  icon={Calendar}
                  label="Edad Estimada"
                  value={
                    showDetail.estimated_age || '-'
                  }
                />
                <DetailItem
                  icon={AlertTriangle}
                  label="Condicion de Salud"
                  value={
                    showDetail.health_condition || '-'
                  }
                />
                <DetailItem
                  icon={Calendar}
                  label="Reportado en fecha"
                  value={new Date(
                    showDetail.created_at
                  ).toLocaleString('es-PE')}
                />
                <DetailItem
                  icon={User}
                  label="Responsable del registro"
                  value={
                    showDetail.reporter 
                      ? `${showDetail.reporter.first_name} ${showDetail.reporter.last_name}`
                      : 'Desconocido'
                  }
                />
              </div>

              {showDetail.description && (
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2">
                    Descripcion
                  </p>
                  <p className="text-sm leading-relaxed text-slate-600 uppercase font-medium">
                    {showDetail.description}
                  </p>
                </div>
              )}

              {showDetail.photos &&
                showDetail.photos.length > 0 && (
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-3">
                      Evidencia Fotografica
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {showDetail.photos.map((photo) => (
                        <div
                          key={photo.id}
                          className="aspect-square rounded-2xl overflow-hidden border border-slate-200"
                        >
                          <img
                            src={photo.url}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {(isAdmin || showDetail.reported_by === user?.id) && (
                <div className="border-t border-slate-200 pt-4">
                  <DetailActions
                    animal={showDetail}
                    isAdmin={isAdmin || showDetail.reported_by === user?.id}
                    onStatusChange={handleStatusChange}
                  />
                </div>
              )}
            </div>
          )}
        </Modal>

        <Modal
          isOpen={showForm}
          onClose={() => {
            setShowForm(false);
            setFormMessage('');
            resetForm();
          }}
          title="Reportar Animal Callejero"
          size="md"
          preventOverlayClose
        >
          <form
            onSubmit={handleSubmit}
            className="space-y-5 py-2"
          >
            {formMessage && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
                {formMessage}
              </div>
            )}

            <div>
              <FieldLabel>Evidencia Fotografica</FieldLabel>
              <div className="border-2 border-dashed border-slate-200 bg-slate-50 rounded-2xl p-4 text-center hover:bg-[#3484A5]/5 hover:border-[#3484A5]/30 transition-colors cursor-pointer relative flex items-center gap-3">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={(e) => {
                    if (e.target.files) {
                      setImageFiles(
                        Array.from(e.target.files)
                      );
                    }
                  }}
                />
                <div className="w-11 h-11 rounded-2xl bg-[#3484A5]/10 flex items-center justify-center shrink-0">
                  <Camera
                    size={20}
                    className="text-[#3484A5]"
                  />
                </div>
                <div className="text-left">
                  <p className="text-sm font-black text-slate-800 leading-tight">
                    {imageFiles.length > 0
                      ? `${imageFiles.length} foto(s) seleccionada(s)`
                      : 'Adjuntar fotos del animal'}
                  </p>
                  <p className="text-xs font-medium text-slate-400 mt-0.5">
                    Opcional ? Haz clic para subir
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <FieldLabel>Especie *</FieldLabel>
                <select
                  className={fieldClass}
                  value={form.species_id || ''}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      species_id: e.target.value,
                    }))
                  }
                  required
                >
                  <option value="">Seleccionar</option>
                  {species.map((item) => (
                    <option
                      key={item.id}
                      value={item.id}
                    >
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <FieldLabel>Genero *</FieldLabel>
                <select
                  className={fieldClass}
                  value={form.approx_gender}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      approx_gender: e.target.value,
                    }))
                  }
                  required
                >
                  <option value="UNKNOWN">
                    Desconocido
                  </option>
                  <option value="M">Macho</option>
                  <option value="F">Hembra</option>
                </select>
              </div>

              <div>
                <FieldLabel>Tamano</FieldLabel>
                <select
                  className={fieldClass}
                  value={form.size || ''}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      size: e.target.value,
                    }))
                  }
                >
                  <option value="">
                    No especificado
                  </option>
                  <option value="SMALL">
                    Pequeno
                  </option>
                  <option value="MEDIUM">
                    Mediano
                  </option>
                  <option value="LARGE">
                    Grande
                  </option>
                  <option value="GIANT">
                    Gigante
                  </option>
                </select>
              </div>
            </div>

            <div>
              <FieldLabel>
                Ubicacion del avistamiento *
              </FieldLabel>
              <input
                className={fieldClass}
                value={form.location}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    location:
                      e.target.value.toUpperCase(),
                  }))
                }
                placeholder="Ej: Av. La Cultura con Huascar"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <FieldLabel>Color / Marcas</FieldLabel>
                <input
                  className={fieldClass}
                  value={form.color || ''}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      color:
                        e.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="Negro, manchas..."
                />
              </div>

              <div>
                <FieldLabel>Riesgo</FieldLabel>
                <select
                  className={fieldClass}
                  value={form.risk_level || ''}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      risk_level: e.target.value,
                    }))
                  }
                >
                  <option value="">
                    No evaluado
                  </option>
                  <option value="BAJO">Bajo</option>
                  <option value="MEDIO">Medio</option>
                  <option value="ALTO">Alto</option>
                </select>
              </div>

              <div>
                <FieldLabel>Salud</FieldLabel>
                <input
                  className={fieldClass}
                  value={form.health_condition || ''}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      health_condition:
                        e.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="Cojea, herido..."
                />
              </div>
            </div>

            <div>
              <FieldLabel>Descripcion</FieldLabel>
              <textarea
                className={fieldClass}
                rows={3}
                value={form.description || ''}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    description:
                      e.target.value.toUpperCase(),
                  }))
                }
                placeholder="Detalles adicionales sobre el animal y la situacion..."
              />
            </div>

            <div className="sticky bottom-0 bg-white pt-4 pb-1 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3 border-t border-slate-200">
              <button
                type="button"
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-100 transition"
                onClick={() => {
                  setShowForm(false);
                  setFormMessage('');
                  resetForm();
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] text-white font-semibold shadow-lg shadow-[#3484A5]/20 hover:opacity-95 transition disabled:opacity-50"
                disabled={saving}
              >
                {saving ? (
                  'Guardando...'
                ) : (
                  <>
                    <Plus size={15} />
                    Enviar Reporte
                  </>
                )}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
}

