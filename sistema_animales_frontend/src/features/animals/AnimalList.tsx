import {
  useState,
  useEffect,
  useCallback,
} from 'react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Eye,
  Trash2,
  PawPrint,
  AlertTriangle,
  HeartHandshake,
  Search,
  Camera,
  Mars,
  Venus,
} from 'lucide-react';

import {
  animalService,
  catalogService,
} from './services';
import type {
  Animal,
  AnimalFilters,
} from './types';
import type { PaginatedResponse } from '../../shared/types/api';
import type {
  AnimalStatus,
  Species,
} from '../../shared/types/common';

import StatusBadge from '../../shared/components/StatusBadge';
import LoadingSpinner from '../../shared/components/LoadingSpinner';
import EmptyState from '../../shared/components/EmptyState';
import SearchInput from '../../shared/components/SearchInput';
import Pagination from '../../shared/components/Pagination';
import Modal from '../../shared/components/Modal';
import { useBasePath } from '../../shared/hooks/useBasePath';
import { useAuth } from '../../context/AuthContext';
import { postService } from '../posts/services';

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

type PostType = {
  id: number;
  name: string;
};

type AnimalListFilters = AnimalFilters & {
  user_id?: number;
};

const genderLabel: Record<string, string> = {
  M: 'Macho',
  F: 'Hembra',
  UNKNOWN: 'Desc.',
};

function getAnimalPhoto(animal: Animal) {
  return (
    animal.cover_photo?.url ||
    animal.photos?.[0]?.url ||
    ''
  );
}

function getGenderIcon(gender: string) {
  if (gender === 'M') return Mars;
  if (gender === 'F') return Venus;
  return PawPrint;
}

export default function AnimalList() {
  const navigate = useNavigate();
  const basePath = useBasePath();
  const { user, hasRole } = useAuth();

  const isAdmin = hasRole('ADMIN');
  const isCitizen = basePath === '/app';

  const [animals, setAnimals] = useState<Animal[]>([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [species, setSpecies] =
    useState<Species[]>([]);
  const [filters, setFilters] =
    useState<AnimalFilters>({ page: 1 });
  const [deleting, setDeleting] =
    useState<number | null>(null);

  const [selectedAnimal, setSelectedAnimal] =
    useState<Animal | null>(null);
  const [showLostModal, setShowLostModal] =
    useState(false);
  const [
    showAdoptionModal,
    setShowAdoptionModal,
  ] = useState(false);
  const [lostForm, setLostForm] = useState({
    lost_at: '',
    lost_location: '',
    contact: '',
    content: '',
  });
  const [adoptionForm, setAdoptionForm] =
    useState({
      reason: '',
      description: '',
      requirements: '',
      contact: '',
    });
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const fetchAnimals = useCallback(async () => {
    setLoading(true);

    try {
      const params: AnimalListFilters =
        isCitizen && user
          ? {
            ...filters,
            user_id: user.id,
          }
          : filters;

      const res = await animalService.list(params);
      const data =
        res.data as PaginatedResponse<Animal>;
      const meta = data.meta || data;

      setAnimals(data.data);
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
  }, [filters, isCitizen, user]);

  useEffect(() => {
    // The list owns its loading state and refreshes when filters change.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAnimals();
  }, [fetchAnimals]);

  useEffect(() => {
    catalogService
      .species()
      .then((r) => setSpecies(r.data))
      .catch(console.error);
  }, []);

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

  const openLostModal = (animal: Animal) => {
    setSelectedAnimal(animal);
    setShowLostModal(true);
  };

  const openAdoptionModal = (animal: Animal) => {
    setSelectedAnimal(animal);
    setShowAdoptionModal(true);
  };

  const handleReportLost = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!selectedAnimal) return;

    setIsSubmitting(true);

    try {
      const typesRes =
        await postService.postTypes();
      const type =
        typesRes.data.find(
          (t: PostType) =>
            t.name
              .toLowerCase()
              .includes('pérdida') ||
            t.name
              .toLowerCase()
              .includes('extrav')
        ) || typesRes.data[0];

      await postService.create({
        post_type_id: type.id,
        title: `Se busca: ${selectedAnimal.name}`,
        content:
          lostForm.content ||
          `He perdido a mi mascota ${selectedAnimal.name}. Por favor ayudenme a encontrarlo.`,
        is_lost_notice: true,
        animal_id: selectedAnimal.id,
        lost_at: lostForm.lost_at,
        lost_location: lostForm.lost_location,
        contact: lostForm.contact,
        photos: getAnimalPhoto(selectedAnimal)
          ? [getAnimalPhoto(selectedAnimal)]
          : [],
        allow_comments: true,
      });

      await animalService.updateStatus(
        selectedAnimal.id,
        'LOST'
      );

      setShowLostModal(false);
      setSelectedAnimal(null);
      setLostForm({
        lost_at: '',
        lost_location: '',
        contact: '',
        content: '',
      });
      fetchAnimals();
      alert(
        'Reporte de pérdida publicado en el Muro de la Comunidad.'
      );
    } catch {
      alert(
        'Error al reportar pérdida. Inténtalo de nuevo.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePutAdoption = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!selectedAnimal) return;

    setIsSubmitting(true);

    try {
      const typesRes =
        await postService.postTypes();
      const type =
        typesRes.data.find((t: PostType) =>
          t.name
            .toLowerCase()
            .includes('adopci')
        ) || typesRes.data[0];

      await postService.create({
        post_type_id: type.id,
        title: `En Adopcion: ${selectedAnimal.name}`,
        content: `**Motivo de Adopción:** ${adoptionForm.reason}\n\n**Descripción del Animal:** ${adoptionForm.description}\n\n**Requisitos o Condiciones:** ${adoptionForm.requirements}\n\n**Datos de Contacto:** ${adoptionForm.contact}`,
        photos: getAnimalPhoto(selectedAnimal)
          ? [getAnimalPhoto(selectedAnimal)]
          : [],
        allow_comments: true,
      });

      await animalService.updateStatus(
        selectedAnimal.id,
        'FOR_ADOPTION'
      );

      setShowAdoptionModal(false);
      setSelectedAnimal(null);
      setAdoptionForm({
        reason: '',
        description: '',
        requirements: '',
        contact: '',
      });
      fetchAnimals();
      alert(
        'Aviso de adopcion publicado en el Muro de la Comunidad.'
      );
    } catch {
      alert(
        'Error al publicar adopcion. Inténtalo de nuevo.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = useCallback(
    async (
      animalId: number,
      animalName: string
    ) => {
      if (
        !confirm(
          `Estas seguro de eliminar a "${animalName}"? Esta acción no se puede deshacer.`
        )
      ) {
        return;
      }

      setDeleting(animalId);

      try {
        await animalService.delete(animalId);
        fetchAnimals();
      } catch (err) {
        console.error('Error al eliminar:', err);
        alert('Error al eliminar el animal.');
      } finally {
        setDeleting(null);
      }
    },
    [fetchAnimals]
  );

  return (
    <div className="relative min-h-screen bg-[radial-gradient(circle_at_18%_12%,rgba(44,167,146,0.16),transparent_28%),radial-gradient(circle_at_82%_18%,rgba(92,166,197,0.22),transparent_30%),linear-gradient(135deg,#f8fbfd_0%,#eaf5fa_48%,#f5fbf9_100%)] p-4 sm:p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#3484A5]/15 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#2CA792]/14 rounded-full blur-3xl" />
        <div className="absolute left-1/2 top-[360px] h-64 w-64 -translate-x-1/2 rounded-full bg-[#F0C84F]/10 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div
          initial={{
            opacity: 0,
            y: -14,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] p-6 sm:p-8 shadow-2xl shadow-[#3484A5]/25 mb-6 ring-1 ring-white/25"
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl -translate-x-1/2 translate-y-1/2" />
          </div>

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 shadow-lg ring-1 ring-white/20">
                <PawPrint className="w-8 h-8 text-white" />
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {isCitizen
                    ? 'Mis Mascotas'
                    : 'Expedientes Animales'}
                </h1>

                <p className="text-white/80 text-sm sm:text-base mt-1 font-medium">
                  {pagination.total}{' '}
                  {isCitizen
                    ? 'mascotas registradas'
                    : 'registros oficiales'}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              {hasRole('COORDINATOR') && (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() =>
                    navigate(`${basePath}/animals/new`, {
                      state: { institutional: true },
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#F0C84F]/90 border border-[#F0C84F] text-amber-900 font-semibold shadow-xl shadow-[#F0C84F]/20 hover:bg-[#F0C84F] transition ring-1 ring-white/10"
                >
                  <Plus size={18} />
                  Registrar Animal Institucional
                </motion.button>
              )}

              <motion.button
                whileHover={{
                  scale: 1.03,
                }}
                whileTap={{
                  scale: 0.98,
                }}
                onClick={() =>
                  navigate(`${basePath}/animals/new`)
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/15 border border-white/25 text-white font-semibold shadow-xl shadow-[#3484A5]/20 hover:bg-white/25 transition ring-1 ring-white/10"
              >
                <Plus size={18} />
                Registrar Animal
              </motion.button>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{
            opacity: 0,
            y: 10,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="relative overflow-hidden bg-gradient-to-br from-white/95 via-[#F8FCFD]/90 to-[#EAF5FA]/80 backdrop-blur-xl border border-white/75 rounded-3xl p-4 shadow-xl shadow-[#3484A5]/10"
        >
          <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br from-[#3484A5]/14 via-[#2CA792]/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#3484A5] via-[#2CA792] to-[#5CA6C5] opacity-60" />
          <div className="relative flex flex-col lg:flex-row gap-4 lg:items-center">
            <div className="flex-1 min-w-[240px]">
              <SearchInput
                placeholder="Buscar por nombre o codigo..."
                onSearch={handleSearch}
              />
            </div>

            <div className="relative">
              <Search
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                className="h-12 w-full lg:w-56 pl-11 pr-8 rounded-2xl border border-[#B7D6E3]/70 bg-white/80 text-sm font-medium shadow-sm shadow-[#3484A5]/5 outline-none transition focus:border-[#3484A5]/45 focus:bg-white focus:ring-4 focus:ring-[#3484A5]/10"
                value={filters.species_id || ''}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    species_id:
                      e.target.value || undefined,
                    page: 1,
                  }))
                }
              >
                <option value="">
                  Todas las especies
                </option>
                {species.map((s) => (
                  <option
                    key={s.id}
                    value={s.id}
                  >
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {!isCitizen && (
              <select
                className="h-12 w-full lg:w-56 px-4 rounded-2xl border border-[#B7D6E3]/70 bg-white/80 text-sm font-medium shadow-sm shadow-[#3484A5]/5 outline-none transition focus:border-[#3484A5]/45 focus:bg-white focus:ring-4 focus:ring-[#3484A5]/10"
                value={filters.status || ''}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    status:
                      (e.target.value as AnimalStatus) ||
                      '',
                    page: 1,
                  }))
                }
              >
                <option value="">
                  Todos los estados
                </option>
                <option value="ACTIVE">Activo</option>
                <option value="LOST">Perdido</option>
                <option value="FOR_ADOPTION">
                  En Adopcion
                </option>
                <option value="DECEASED">
                  Fallecido
                </option>
              </select>
            )}
          </div>
        </motion.div>

        <div className="mt-6">
          {loading ? (
            <LoadingSpinner />
          ) : animals.length === 0 ? (
            <div className="bg-white/85 backdrop-blur-xl border border-white/70 rounded-3xl p-8 shadow-xl shadow-[#3484A5]/10">
              <EmptyState message="No se encontraron expedientes animales con los filtros aplicados." />
            </div>
          ) : (
            <>
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="relative bg-gradient-to-br from-white/95 via-[#F8FCFD]/90 to-[#EAF5FA]/75 backdrop-blur-xl rounded-3xl border border-white/75 shadow-xl shadow-[#3484A5]/10 overflow-hidden"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#3484A5] via-[#2CA792] to-[#5CA6C5]" />
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-gradient-to-r from-[#F4FBFD]/95 via-[#EAF5FA]/95 to-[#E8F8F5]/95 border-b border-[#D9E7EE] text-[#256B88] font-bold uppercase text-[11px] tracking-wider">
                      <tr>
                        <th className="px-5 py-4">
                          Animal
                        </th>
                        {!isCitizen && (
                          <>
                            <th className="px-5 py-4">
                              Codigo ID
                            </th>
                            <th className="px-5 py-4">
                              Sexo
                            </th>
                            <th className="px-5 py-4">
                              Estado
                            </th>
                          </>
                        )}
                        <th className="px-5 py-4 text-right">
                          Acciones
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {animals.map((animal) => {
                        const photoUrl =
                          getAnimalPhoto(animal);
                        const GenderIcon =
                          getGenderIcon(animal.gender);

                        return (
                          <motion.tr
                            key={animal.id}
                            variants={rowVariants}
                            className="bg-white/70 hover:bg-gradient-to-r hover:from-[#EAF5FA]/90 hover:to-[#E8F8F5]/75 transition-colors"
                          >
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#EAF5FA] to-[#DCECF4] border border-[#B7D6E3]/60 flex items-center justify-center overflow-hidden shrink-0 shadow-md shadow-[#3484A5]/10 ring-1 ring-white/70">
                                  {photoUrl ? (
                                    <img
                                      src={photoUrl}
                                      alt={animal.name}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <Camera
                                      size={20}
                                      className="text-[#3484A5]"
                                    />
                                  )}
                                </div>

                                <div className="min-w-0">
                                  <p className="font-bold text-slate-800 truncate">
                                    {animal.name}
                                  </p>
                                  <p className="text-xs text-slate-500 font-medium truncate">
                                    {animal.species?.name ||
                                      'Sin especie'}{' '}
                                    •{' '}
                                    {animal.breed?.name ||
                                      'Mestizo'}
                                  </p>
                                </div>
                              </div>
                            </td>

                            {!isCitizen && (
                              <>
                                <td className="px-5 py-4">
                                  <span className="font-mono text-xs font-bold text-[#256B88] bg-gradient-to-r from-[#EAF5FA] to-[#E8F8F5] border border-[#B7D6E3]/60 px-3 py-1.5 rounded-xl">
                                    {animal.municipal_code}
                                  </span>
                                </td>

                                <td className="px-5 py-4">
                                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                                    <GenderIcon size={15} />
                                    {
                                      genderLabel[
                                      animal.gender
                                      ]
                                    }
                                  </div>
                                </td>

                                <td className="px-5 py-4">
                                  <StatusBadge
                                    status={animal.status}
                                    size="sm"
                                  />
                                </td>
                              </>
                            )}

                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[#B7D6E3]/70 bg-white/85 text-slate-600 shadow-sm shadow-[#3484A5]/5 hover:text-[#3484A5] hover:bg-[#EAF5FA] hover:border-[#3484A5]/25 text-xs font-bold transition"
                                  onClick={() =>
                                    navigate(
                                      `${basePath}/animals/${animal.id}`
                                    )
                                  }
                                >
                                  <Eye size={15} />
                                  {isCitizen
                                    ? 'Ver Perfil'
                                    : 'Ver'}
                                </button>

                                {isAdmin && (
                                  <button
                                    className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-red-100 bg-red-50 text-red-500 hover:bg-red-100 transition disabled:opacity-50"
                                    disabled={
                                      deleting === animal.id
                                    }
                                    onClick={() =>
                                      handleDelete(
                                        animal.id,
                                        animal.name
                                      )
                                    }
                                    title="Eliminar"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                )}
                              </div>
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
                  currentPage={
                    pagination.current_page
                  }
                  lastPage={pagination.last_page}
                  total={pagination.total}
                  onPageChange={(p) =>
                    setFilters((f) => ({
                      ...f,
                      page: p,
                    }))
                  }
                  perPage={filters.per_page || 15}
                  onPerPageChange={(pp) =>
                    setFilters((f) => ({
                      ...f,
                      per_page: pp,
                      page: 1,
                    }))
                  }
                />
              </div>
            </>
          )}
        </div>

        {selectedAnimal && (
          <>
            <Modal
              isOpen={showLostModal}
              onClose={() => {
                setShowLostModal(false);
                setSelectedAnimal(null);
              }}
              title={`Reportar pérdida de ${selectedAnimal.name}`}
              size="sm"
            >
              <form
                onSubmit={handleReportLost}
                className="space-y-5 py-2"
              >
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 text-sm text-amber-700 shadow-sm shadow-amber-500/10">
                  Se creara un aviso de pérdida en el
                  Muro de la Comunidad.
                </div>

                <input
                  type="date"
                  className="form-control"
                  required
                  value={lostForm.lost_at}
                  onChange={(e) =>
                    setLostForm({
                      ...lostForm,
                      lost_at: e.target.value,
                    })
                  }
                />

                <input
                  type="text"
                  className="form-control"
                  placeholder="Lugar donde se perdio"
                  required
                  value={lostForm.lost_location}
                  onChange={(e) =>
                    setLostForm({
                      ...lostForm,
                      lost_location:
                        e.target.value,
                    })
                  }
                />

                <input
                  type="text"
                  className="form-control"
                  placeholder="Numero de contacto"
                  required
                  value={lostForm.contact}
                  onChange={(e) =>
                    setLostForm({
                      ...lostForm,
                      contact: e.target.value,
                    })
                  }
                />

                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="Detalles adicionales"
                  value={lostForm.content}
                  onChange={(e) =>
                    setLostForm({
                      ...lostForm,
                      content: e.target.value,
                    })
                  }
                />

                <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => {
                      setShowLostModal(false);
                      setSelectedAnimal(null);
                    }}
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    className="btn btn--primary bg-amber-500 hover:bg-amber-600 border-none"
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? 'Publicando...'
                      : 'Publicar Reporte'}
                  </button>
                </div>
              </form>
            </Modal>

            <Modal
              isOpen={showAdoptionModal}
              onClose={() => {
                setShowAdoptionModal(false);
                setSelectedAnimal(null);
              }}
              title={`Dar en adopcion a ${selectedAnimal.name}`}
              size="sm"
            >
              <form
                onSubmit={handlePutAdoption}
                className="space-y-5 py-2"
              >
                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#EAF5FA] to-[#E8F8F5] border border-[#B7D6E3]/70 text-sm text-slate-600 shadow-sm shadow-[#3484A5]/10">
                  Al publicar este aviso, el estado de
                  la mascota cambiara a adopcion.
                </div>

                <div className="space-y-4">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Motivo de adopción (Ej. Falta de espacio, rescate temporal...)"
                    required
                    value={adoptionForm.reason}
                    onChange={(e) =>
                      setAdoptionForm({
                        ...adoptionForm,
                        reason: e.target.value,
                      })
                    }
                  />

                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="Descripción del animal (Personalidad, energia...)"
                    required
                    value={adoptionForm.description}
                    onChange={(e) =>
                      setAdoptionForm({
                        ...adoptionForm,
                        description: e.target.value,
                      })
                    }
                  />

                  <textarea
                    className="form-control"
                    rows={2}
                    placeholder="Requisitos o condiciones (Ej. Casa con patio cerrado...)"
                    required
                    value={adoptionForm.requirements}
                    onChange={(e) =>
                      setAdoptionForm({
                        ...adoptionForm,
                        requirements: e.target.value,
                      })
                    }
                  />

                  <input
                    type="text"
                    className="form-control"
                    placeholder="Datos de contacto (Teléfono o correo)"
                    required
                    value={adoptionForm.contact}
                    onChange={(e) =>
                      setAdoptionForm({
                        ...adoptionForm,
                        contact: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => {
                      setShowAdoptionModal(false);
                      setSelectedAnimal(null);
                    }}
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    className="btn btn--primary bg-[#3484A5] hover:bg-[#2a6a85] border-none"
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? 'Publicando...'
                      : 'Publicar Adopcion'}
                  </button>
                </div>
              </form>
            </Modal>
          </>
        )}
      </div>
    </div>
  );
}

