import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';

import {
  ArrowLeft,
  Clock,
  Camera,
  Edit2,
  Trash2,
  Syringe,
  Stethoscope,
  Printer,
  AlertTriangle,
  HeartHandshake,
  Megaphone,
  PawPrint,
  Sparkles,
  Info,
  FileText,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';
import type { AnimalStatus } from '../../shared/types/common';

import {
  useParams,
  useNavigate,
  useOutletContext,
} from 'react-router-dom';

import { animalService } from './services';

import type { Animal } from './types';

import { useBasePath } from '../../shared/hooks/useBasePath';

import LoadingSpinner from '../../shared/components/LoadingSpinner';

import { useAuth } from '../../context/AuthContext';

import InfoTab from './tabs/InfoTab';
import HistoryTab from './tabs/HistoryTab';
import MedicalTab from './tabs/MedicalTab';
import PetCareTab from './tabs/PetCareTab';
import PhotosTab from './tabs/PhotosTab';

import AnimalCarnet from './components/AnimalCarnet';

import Modal from '../../shared/components/Modal';

import { postService } from '../posts/services';

type TabKey =
  | 'info'
  | 'history'
  | 'medical'
  | 'pet_care'
  | 'photos'
  | 'publications';

type PostType = {
  id: number;
  name: string;
};

const tabs: {
  key: TabKey;
  label: string;
  icon: LucideIcon;
}[] = [
  {
    key: 'info',
    label: 'Información',
    icon: FileText,
  },
  {
    key: 'history',
    label: 'Historial',
    icon: Clock,
  },
  {
    key: 'medical',
    label: 'Atenciones Médicas',
    icon: Stethoscope,
  },
  {
    key: 'pet_care',
    label: 'Cuidado Estético',
    icon: Sparkles,
  },
  {
    key: 'photos',
    label: 'Fotos',
    icon: Camera,
  },
];

const getCatalogName = (
  value?: string | { name?: string } | null
) => {
  if (!value) return '';

  return typeof value === 'string'
    ? value
    : value.name || '';
};

const genderLabel = (gender?: string) => {
  if (gender === 'M') return 'Macho';
  if (gender === 'F') return 'Hembra';
  return 'No definido';
};

const sizeLabel = (size?: string) => {
  const labels: Record<string, string> = {
    SMALL: 'Pequeno',
    MEDIUM: 'Mediano',
    LARGE: 'Grande',
    GIANT: 'Gigante',
  };

  return size ? labels[size] || size : 'Sin tamano';
};

function DetailChip({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 shadow-sm">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3484A5]/10 text-[#3484A5]">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </p>

        <p className="truncate text-sm font-bold text-slate-700">
          {value}
        </p>
      </div>
    </div>
  );
}

function PublicationAction({
  icon: Icon,
  title,
  text,
  tone,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  tone: 'amber' | 'sky';
  onClick: () => void;
}) {
  const toneClasses =
    tone === 'amber'
      ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
      : 'border-[#3484A5]/20 bg-[#3484A5]/10 text-[#3484A5] hover:bg-[#3484A5]/15';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-start gap-4 rounded-3xl border p-5 text-left transition ${toneClasses}`}
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/75 shadow-sm">
        <Icon size={22} />
      </span>

      <span className="min-w-0">
        <span className="block text-base font-black text-slate-800">
          {title}
        </span>

        <span className="mt-1 block text-sm font-medium leading-relaxed text-slate-600">
          {text}
        </span>
      </span>
    </button>
  );
}

export default function AnimalDetail() {
  const { id } = useParams();

  const navigate = useNavigate();

  const basePath = useBasePath();

  const isCitizen = basePath === '/app';

  const { user, hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN');

  const [animal, setAnimal] =
    useState<Animal | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [activeTab, setActiveTab] =
    useState<TabKey>('info');

  const [deleting, setDeleting] =
    useState(false);

  const [showCarnet, setShowCarnet] =
    useState(false);

  const {
    refreshAnimals,
  } = useOutletContext<{
    refreshAnimals?: () => void;
  }>() || {};

  const [showLostModal, setShowLostModal] =
    useState(false);

  const [showAdoptionModal, setShowAdoptionModal] =
    useState(false);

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

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusForm, setStatusForm] = useState({
    status: 'ACTIVE',
    death_date: '',
    death_reason: '',
    password: '',
  });

  // ---------------------------------------------------------------
  // FETCH
  // ---------------------------------------------------------------

  const fetchAnimal = useCallback(() => {
    if (!id) return;

    setLoading(true);

    animalService
      .get(Number(id))
      .then((r) => {
        const data = r.data as
          | Animal
          | { data: Animal };

        setAnimal(
          'data' in data ? data.data : data
        );
      })
      .catch(() =>
        navigate(`${basePath}/animals`)
      )
      .finally(() => setLoading(false));
  }, [id, basePath, navigate]);

  useEffect(() => {
    // fetchAnimal also drives the local loading state for this detail screen.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAnimal();
  }, [fetchAnimal]);

  // ---------------------------------------------------------------
  // LOST REPORT
  // ---------------------------------------------------------------

  const handleReportLost = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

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

        title: `Se busca: ${animal?.name}`,

        content:
          lostForm.content ||
          `He perdido a mi mascota ${animal?.name}.`,

        is_lost_notice: true,

        animal_id: animal?.id,

        lost_at: lostForm.lost_at,

        lost_location:
          lostForm.lost_location,

        contact: lostForm.contact,

        photos: animal?.cover_photo
          ? [animal.cover_photo.url]
          : animal?.photos?.[0]
            ? [animal.photos[0].url]
            : [],

        allow_comments: true,
      });

      await animalService.updateStatus(
        animal!.id,
        'LOST'
      );

      setShowLostModal(false);

      setLostForm({
        lost_at: '',
        lost_location: '',
        contact: '',
        content: '',
      });

      fetchAnimal();

      alert(
        'Reporte publicado correctamente.'
      );
    } catch {
      alert(
        'Error al reportar pérdida.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------------------------------------------------------------
  // ADOPTION
  // ---------------------------------------------------------------

  const handlePutAdoption = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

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

        title: `En Adopción: ${animal?.name}`,

        content: `**Motivo de Adopción:** ${adoptionForm.reason}\n\n**Descripción del Animal:** ${adoptionForm.description}\n\n**Requisitos o Condiciones:** ${adoptionForm.requirements}\n\n**Datos de Contacto:** ${adoptionForm.contact}`,

        photos: animal?.cover_photo
          ? [animal.cover_photo.url]
          : animal?.photos?.[0]
            ? [animal.photos[0].url]
            : [],

        allow_comments: true,
      });

      await animalService.updateStatus(
        animal!.id,
        'FOR_ADOPTION'
      );

      setShowAdoptionModal(false);

      setAdoptionForm({
        reason: '',
        description: '',
        requirements: '',
        contact: '',
      });

      fetchAnimal();

      alert(
        'Aviso publicado correctamente.'
      );
    } catch {
      alert(
        'Error al publicar adopción.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await animalService.updateStatus(
        animal!.id,
        statusForm.status,
        {
          death_date: statusForm.status === 'DECEASED' ? statusForm.death_date : undefined,
          death_reason: statusForm.status === 'DECEASED' ? statusForm.death_reason : undefined,
          password: statusForm.status === 'DECEASED' ? statusForm.password : undefined,
        }
      );
      setShowStatusModal(false);
      fetchAnimal();
      alert('Estado del animal actualizado correctamente.');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al actualizar el estado.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------------------------------------------------------------
  // LOADING
  // ---------------------------------------------------------------

  if (loading || !animal) {
    return <LoadingSpinner />;
  }

  // ---------------------------------------------------------------
  // STATUS
  // ---------------------------------------------------------------

  const statusConfig: Record<
    AnimalStatus,
    {
      dot: string;
      badge: string;
      label: string;
      panel: string;
    }
  > = {
    ACTIVE: {
      dot: 'bg-emerald-500',
      badge:
        'bg-emerald-50 text-emerald-700 border-emerald-100',
      label: 'ACTIVO',
      panel: 'from-emerald-500/15 to-emerald-50',
    },

    LOST: {
      dot: 'bg-amber-500',
      badge:
        'bg-amber-50 text-amber-700 border-amber-100',
      label: 'PERDIDO',
      panel: 'from-amber-500/15 to-amber-50',
    },

    FOR_ADOPTION: {
      dot: 'bg-sky-500',
      badge:
        'bg-sky-50 text-sky-700 border-sky-100',
      label: 'EN ADOPCION',
      panel: 'from-sky-500/15 to-sky-50',
    },

    DECEASED: {
      dot: 'bg-slate-700',
      badge:
        'bg-slate-100 text-slate-700 border-slate-200',
      label: 'FALLECIDO',
      panel: 'from-slate-500/15 to-slate-50',
    },
  };

  const currentStatus =
    statusConfig[animal.status] ||
    statusConfig.ACTIVE;

  const isOwner = Boolean(user && (animal.user_id === user.id || animal.owner?.id === user.id));

  const photoUrl =
    animal.cover_photo?.url ||
    animal.photos?.[0]?.url;

  const speciesName =
    getCatalogName(animal.species) ||
    'Sin especie';

  const breedName =
    getCatalogName(animal.breed) ||
    'Sin raza';

  const registeredAt = new Date(
    animal.created_at
  ).toLocaleDateString('es-PE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-50 via-[#3484A5]/5 to-slate-100 p-4 sm:p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#3484A5]/10 rounded-full blur-3xl" />

        <div className="absolute bottom-0 left-0 w-80 h-80 bg-sky-200/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-6">

        {/* BACK BUTTON */}

        <motion.button
          whileHover={{ x: -3 }}
          whileTap={{ scale: 0.97 }}
          onClick={() =>
            navigate(`${basePath}/animals`)
          }
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/60 text-slate-700 hover:bg-white shadow-lg shadow-slate-200/40 font-semibold"
        >
          <ArrowLeft size={18} />

          Volver
        </motion.button>

        {/* HERO */}

        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="relative overflow-hidden rounded-[32px] bg-white/80 backdrop-blur-xl border border-white/60 shadow-2xl shadow-slate-200/40"
        >
          {/* BACKGROUND */}

          <div className={`absolute top-0 right-0 w-96 h-96 bg-gradient-to-br ${currentStatus.panel} rounded-full blur-3xl`} />

          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-sky-200/20 rounded-full blur-3xl" />

          <div className="relative z-10 p-5 md:p-8">

            <div className="flex flex-col lg:flex-row gap-8">

              {/* IMAGE */}

              <div className="relative w-full lg:w-72 shrink-0">

                <div className="aspect-square rounded-3xl overflow-hidden border border-white/80 bg-slate-100 shadow-2xl shadow-slate-300/40">

                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={animal.name}
                      className="w-full h-full object-cover transition duration-500 hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
                      <Camera
                        size={48}
                      />

                      <span className="mt-3 text-sm font-medium">
                        Sin foto
                      </span>
                    </div>
                  )}
                </div>

                <div className="absolute top-4 left-4">
                  <div
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-black tracking-wider shadow-lg ${currentStatus.badge}`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${currentStatus.dot}`}
                    />

                    {
                      currentStatus.label
                    }
                  </div>
                </div>
              </div>

              {/* INFO */}

              <div className="flex-1 flex flex-col">

                <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-5">

                  <div>

                    <div className="flex items-center gap-2 mb-3">

                      <Sparkles
                        size={16}
                        className="text-[#3484A5]"
                      />

                      <span className="text-xs uppercase tracking-[0.3em] text-slate-400 font-black">
                        Código #
                        {
                          animal.municipal_code
                        }
                      </span>
                    </div>

                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-800 break-words">
                      {animal.name}
                    </h1>

                    <div className="mt-4 flex flex-wrap items-center gap-3">

                      <div className="px-4 py-2 rounded-2xl bg-slate-100 text-slate-700 text-sm font-bold">
                        {speciesName}
                      </div>

                      <div className="px-4 py-2 rounded-2xl bg-slate-100 text-slate-700 text-sm font-bold">
                        {breedName}
                      </div>

                      <div className="px-4 py-2 rounded-2xl bg-slate-100 text-slate-700 text-sm font-bold">
                        {genderLabel(animal.gender)}
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                      <DetailChip
                        icon={PawPrint}
                        label="Tamano"
                        value={sizeLabel(animal.size)}
                      />

                      <DetailChip
                        icon={Stethoscope}
                        label="Condicion"
                        value={
                          animal.reproductive_status ||
                          'Sin registrar'
                        }
                      />

                      <DetailChip
                        icon={Clock}
                        label="Edad"
                        value={
                          animal.approximate_age ||
                          'Sin registrar'
                        }
                      />
                    </div>
                  </div>

                  {/* ACTIONS */}

                  <div className="flex flex-wrap gap-3">

                    {!isCitizen && (
                      <motion.button
                        whileHover={{
                          scale: 1.03,
                        }}
                        whileTap={{
                          scale: 0.97,
                        }}
                        onClick={() =>
                          setShowCarnet(
                            true
                          )
                        }
                        className="flex items-center gap-2 px-5 py-3 rounded-2xl border border-slate-200 bg-white/90 text-slate-700 hover:border-[#3484A5]/30 hover:bg-[#3484A5]/5 font-semibold shadow-sm transition"
                      >
                        <Printer
                          size={18}
                        />

                        Carnet
                      </motion.button>
                    )}

                    <motion.button
                      whileHover={{
                        scale: 1.03,
                      }}
                      whileTap={{
                        scale: 0.97,
                      }}
                      onClick={() =>
                        navigate(
                          `${basePath}/animals/${id}/edit`
                        )
                      }
                        className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] text-white font-bold shadow-xl shadow-[#3484A5]/20 transition"
                    >
                      <Edit2 size={18} />

                      Editar
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        setStatusForm({
                          status: animal.status,
                          death_date: animal.death_date || '',
                          death_reason: animal.death_reason || '',
                          password: '',
                        });
                        setShowStatusModal(true);
                      }}
                      className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold shadow-sm hover:bg-slate-50 transition"
                      disabled={isCitizen && animal.status === 'DECEASED'}
                      title={isCitizen && animal.status === 'DECEASED' ? 'No se puede modificar un animal fallecido' : ''}
                    >
                      <Info size={18} />
                      Cambiar Estado
                    </motion.button>

                    {isAdmin && (
                      <motion.button
                        whileHover={{
                          scale: 1.03,
                        }}
                        whileTap={{
                          scale: 0.97,
                        }}
                        disabled={
                          deleting
                        }
                        onClick={async () => {
                          if (
                            !confirm(
                              `¿Eliminar a "${animal.name}"?`
                            )
                          ) {
                            return;
                          }

                          setDeleting(
                            true
                          );

                          try {
                            await animalService.delete(
                              animal.id
                            );

                            refreshAnimals?.();

                            navigate(
                              `${basePath}/animals`
                            );
                          } catch {
                            alert(
                              'Error al eliminar.'
                            );

                            setDeleting(
                              false
                            );
                          }
                        }}
                        className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 font-bold transition disabled:opacity-50"
                      >
                        <Trash2
                          size={18}
                        />
                      </motion.button>
                    )}
                  </div>
                </div>

                {/* FOOTER */}

                <div className="mt-auto pt-8 flex items-center gap-2 text-sm text-slate-500 font-medium">
                  <Clock
                    size={16}
                  />

                  Registrado el {registeredAt}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* TABS */}

        <div className="flex flex-wrap gap-3">

          {(() => {
            const visibleTabs = [...tabs];

            if (
              isCitizen &&
              animal.status ===
                'ACTIVE'
            ) {
              visibleTabs.push({
                key: 'publications',
                label:
                  'Publicaciones',
                icon: Megaphone,
              });
            }

            return visibleTabs.map(
              (tab) => {
                const Icon =
                  tab.icon;

                const isActive =
                  activeTab ===
                  tab.key;

                return (
                  <motion.button
                    key={tab.key}
                    whileHover={{
                      y: -2,
                    }}
                    whileTap={{
                      scale: 0.97,
                    }}
                    onClick={() =>
                      setActiveTab(
                        tab.key
                      )
                    }
                    className={`flex items-center gap-2 px-5 py-3 rounded-2xl border text-sm font-bold transition-all ${
                      isActive
                        ? 'bg-[#3484A5] text-white border-[#3484A5] shadow-lg'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Icon
                      size={18}
                    />

                    {tab.label}
                  </motion.button>
                );
              }
            );
          })()}
        </div>

        {/* CONTENT */}

        <motion.div
          key={activeTab}
          initial={{
            opacity: 0,
            y: 10,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="rounded-[32px]"
        >
          {activeTab === 'info' && (
            <InfoTab
              animal={animal}
            />
          )}

          {activeTab ===
            'history' && (
            <HistoryTab
              animalId={animal.id}
            />
          )}

          {activeTab === 'medical' && (
            <MedicalTab animalId={animal.id} isOwner={isOwner} />
          )}

          {activeTab ===
            'pet_care' && (
            <PetCareTab
              animalId={animal.id}
            />
          )}

          {activeTab ===
            'photos' && (
            <PhotosTab
              animalId={animal.id}
              photos={
                animal.photos ||
                []
              }
              onUpdate={
                fetchAnimal
              }
            />
          )}

          {activeTab ===
            'publications' && (
            <div className="bg-white/80 backdrop-blur-xl border border-white/60 rounded-[32px] p-5 sm:p-6 shadow-xl shadow-slate-200/40">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">
                <div>
                  <div className="flex items-center gap-2 text-[#3484A5] font-black text-xs uppercase tracking-[0.2em]">
                    <Megaphone size={16} />
                    Comunidad
                  </div>

                  <h2 className="mt-2 text-xl font-black text-slate-800">
                    Publicaciones de {animal.name}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500 font-medium">
                    Crea avisos visibles para la comunidad desde el expediente.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <PublicationAction
                  icon={AlertTriangle}
                  title="Reportar pérdida"
                  text="Publica un aviso con fecha, lugar y contacto para ayudar a encontrarlo."
                  tone="amber"
                  onClick={() => setShowLostModal(true)}
                />

                <PublicationAction
                  icon={HeartHandshake}
                  title="Poner en adopcion"
                  text="Comparte informacion de contacto y cambia el estado del animal a adopcion."
                  tone="sky"
                  onClick={() => setShowAdoptionModal(true)}
                />
              </div>
            </div>
          )}
        </motion.div>

        {/* CARNET */}

        {showCarnet && (
          <AnimalCarnet
            animal={animal}
            onClose={() =>
              setShowCarnet(
                false
              )
            }
          />
        )}

        {/* LOST MODAL */}

        <Modal
          isOpen={showLostModal}
          onClose={() =>
            setShowLostModal(
              false
            )
          }
          title={`Reportar pérdida de ${animal.name}`}
          size="sm"
        >
          <form
            onSubmit={
              handleReportLost
            }
            className="space-y-5 py-2"
          >
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-700">
              Se publicará un aviso
              en la comunidad.
            </div>

            <input
              type="date"
              className="form-control"
              required
              value={
                lostForm.lost_at
              }
              onChange={(e) =>
                setLostForm({
                  ...lostForm,
                  lost_at:
                    e.target.value,
                })
              }
            />

            <input
              type="text"
              className="form-control"
              placeholder="Lugar donde se perdió"
              required
              value={
                lostForm.lost_location
              }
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
              placeholder="Número de contacto"
              required
              value={
                lostForm.contact
              }
              onChange={(e) =>
                setLostForm({
                  ...lostForm,
                  contact:
                    e.target.value,
                })
              }
            />

            <textarea
              className="form-control"
              rows={4}
              placeholder="Detalles adicionales"
              value={
                lostForm.content
              }
              onChange={(e) =>
                setLostForm({
                  ...lostForm,
                  content:
                    e.target.value,
                })
              }
            />

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() =>
                  setShowLostModal(
                    false
                  )
                }
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={
                  isSubmitting
                }
                className="btn btn--primary bg-amber-500 hover:bg-amber-600 border-none"
              >
                {isSubmitting
                  ? 'Publicando...'
                  : 'Publicar'}
              </button>
            </div>
          </form>
        </Modal>

        {/* ADOPTION MODAL */}

        <Modal
          isOpen={showAdoptionModal}
          onClose={() =>
            setShowAdoptionModal(false)
          }
          title={`Publicar adopcion de ${animal.name}`}
          size="sm"
        >
          <form
            onSubmit={
              handlePutAdoption
            }
            className="space-y-5 py-2"
          >
            <div className="flex gap-3 p-4 rounded-2xl bg-[#3484A5]/10 border border-[#3484A5]/15 text-sm text-slate-600">
              <HeartHandshake
                size={20}
                className="text-[#3484A5] shrink-0"
              />

              <p className="font-medium leading-relaxed">
                Se publicara un aviso y el estado del
                animal cambiara a adopcion.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Motivo de adopción *
                </label>
                <input
                  type="text"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[#3484A5]/40 focus:border-[#3484A5]"
                  required
                  placeholder="Ej. Falta de espacio, rescate temporal..."
                  value={adoptionForm.reason}
                  onChange={(e) => setAdoptionForm({ ...adoptionForm, reason: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Descripción del animal *
                </label>
                <textarea
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[#3484A5]/40 focus:border-[#3484A5]"
                  rows={3}
                  required
                  placeholder="Cuenta su personalidad, nivel de energia..."
                  value={adoptionForm.description}
                  onChange={(e) => setAdoptionForm({ ...adoptionForm, description: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Requisitos o condiciones *
                </label>
                <textarea
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[#3484A5]/40 focus:border-[#3484A5]"
                  rows={2}
                  required
                  placeholder="Ej. Casa con patio cerrado, familia sin otros perros..."
                  value={adoptionForm.requirements}
                  onChange={(e) => setAdoptionForm({ ...adoptionForm, requirements: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Datos de contacto *
                </label>
                <input
                  type="text"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[#3484A5]/40 focus:border-[#3484A5]"
                  placeholder="Telefono, WhatsApp o correo electronico"
                  required
                  value={adoptionForm.contact}
                  onChange={(e) => setAdoptionForm({ ...adoptionForm, contact: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-100 transition"
                onClick={() =>
                  setShowAdoptionModal(false)
                }
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={
                  isSubmitting
                }
                className="px-5 py-2.5 rounded-xl bg-[#3484A5] text-white font-semibold shadow-lg hover:bg-[#2a6a85] transition disabled:opacity-50"
              >
                {isSubmitting
                  ? 'Publicando...'
                  : 'Publicar adopcion'}
              </button>
            </div>
          </form>
        </Modal>

        {/* STATUS MODAL */}
        <Modal
          isOpen={showStatusModal}
          onClose={() => setShowStatusModal(false)}
          title={`Cambiar Estado de ${animal.name}`}
          size="sm"
        >
          <form onSubmit={handleUpdateStatus} className="space-y-5 py-2">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Estado del animal</label>
              <select
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[#3484A5]/40 focus:border-[#3484A5]"
                value={statusForm.status}
                onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
                required
              >
                <option value="ACTIVE">Activo / Encontrado</option>
                <option value="LOST">Perdido</option>
                <option value="FOR_ADOPTION">En Adopcion</option>
                <option value="DECEASED">Fallecido</option>
              </select>
            </div>

            {statusForm.status === 'DECEASED' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-red-50 border border-red-200">
                  <p className="text-sm font-bold text-red-800 mb-1 flex items-center gap-2">
                    <AlertTriangle size={16} /> ¡Accion Irreversible!
                  </p>
                  <p className="text-xs text-red-700/90 font-medium">
                    Al marcar a tu mascota como fallecida, el sistema bloqueara permanentemente el cambio de estado de este expediente. Ya no podras hacer nuevas publicaciones sobre esta mascota ni modificar su condicion.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Fecha de fallecimiento</label>
                  <input
                    type="date"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[#3484A5]/40 focus:border-[#3484A5]"
                    value={statusForm.death_date}
                    onChange={(e) => setStatusForm({ ...statusForm, death_date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Motivo o causa</label>
                  <textarea
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-[#3484A5]/40 focus:border-[#3484A5]"
                    rows={3}
                    placeholder="Detalles sobre el fallecimiento..."
                    value={statusForm.death_reason}
                    onChange={(e) => setStatusForm({ ...statusForm, death_reason: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Contraseña actual *</label>
                  <input
                    type="password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-red-400 focus:border-red-500"
                    placeholder="Ingresa tu contraseña por seguridad"
                    value={statusForm.password}
                    onChange={(e) => setStatusForm({ ...statusForm, password: e.target.value })}
                    required
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-100 transition"
                onClick={() => setShowStatusModal(false)}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl bg-[#3484A5] text-white font-semibold shadow-lg hover:bg-[#2a6a85] transition disabled:opacity-50"
              >
                {isSubmitting ? 'Guardando...' : 'Guardar Estado'}
              </button>
            </div>
          </form>
        </Modal>

      </div>
    </div>
  );
}

