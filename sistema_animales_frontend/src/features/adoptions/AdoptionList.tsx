import { useState, useEffect, useCallback } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';

import {
  HeartHandshake,
  PawPrint,
  Eye,
  Plus,
  Calendar,
  FileText,
  Phone,
  Search,
  Info,
  Sparkles,
  Upload,
  ArrowLeft,
  CheckCircle2,
  User,
  Camera,
} from 'lucide-react';

import { adoptionService } from './services';
import type {
  Adoption,
  AdoptionFilters,
  AdoptionFormData,
} from './types';
import { animalService } from '../animals/services';
import type { Animal } from '../animals/types';
import type { PaginatedResponse } from '../../shared/types/api';

import LoadingSpinner from '../../shared/components/LoadingSpinner';
import EmptyState from '../../shared/components/EmptyState';
import Modal from '../../shared/components/Modal';
import Pagination from '../../shared/components/Pagination';
import PageHeaderCard from '../../shared/components/PageHeaderCard';
import ImageCropperModal from '../../shared/components/ImageCropperModal';

import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { getThumbnailUrl } from '../../shared/utils/thumbnail';
import StatusBadge from '../../shared/components/StatusBadge';

type AdoptionPost = {
  id: number;
  animal_id?: number;
  title?: string;
  content?: string;
  created_at?: string;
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



type CatalogItem = {
  id: number;
  name: string;
};

type BreedItem = CatalogItem & {
  species_id: number;
};

type WizardStep = 'ASK' | 'REGISTER' | 'ADOPT_INFO';
type RegistrationType = 'EXISTING' | 'NEW';

const emptyAnimalData = {
  name: '',
  species_id: '',
  gender: '',
  breed_id: '',
  approximate_age: '',
  color: '',
  size: '',
};

const emptyForm: AdoptionFormData = {
  animal_id: '',
  reason: '',
  description: '',
  requirements: '',
  contact: '',
  photo_url: '',
};

function extractContactFromText(text?: string) {
  if (!text) return '';

  const match = text.match(
    /(?:numero|número)\s+de\s+contacto\s*:\s*([^\n]+)/i
  );

  return match?.[1]?.trim() || '';
}

function extractAnyContactFromText(text?: string) {
  return (
    extractContactFromText(text) ||
    text?.match(/contacto\s*:\s*([^\n]+)/i)?.[1]?.trim() ||
    ''
  );
}

function normalizeText(value?: string) {
  return (value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function getPaginatedData<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];

  const data = (payload as { data?: unknown })?.data;
  return Array.isArray(data) ? (data as T[]) : [];
}

function isDuplicateAnimalError(err: any) {
  const message = [
    err?.response?.data?.message,
    err?.response?.data?.errors?.animal_id?.[0],
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return (
    message.includes('animal id') &&
    message.includes('already') &&
    message.includes('taken')
  );
}

function isPostForAnimal(
  post: AdoptionPost,
  animal: Animal
) {
  const text = normalizeText(
    `${post.title || ''} ${post.content || ''}`
  );
  const name = normalizeText(animal.name);

  return (
    post.animal_id === animal.id ||
    (text.includes('adop') && text.includes(name))
  );
}

function getAnimalPhoto(
  animal?: Partial<Animal> & {
    cover_photo?: { url?: string };
    photos?: unknown;
  }
) {
  if (!animal) return '';

  const photos = Array.isArray(animal.photos)
    ? animal.photos
    : [];
  const coverPhoto = photos.find(
    (photo: any) => photo?.is_cover
  ) as { url?: string } | undefined;
  const firstPhoto = photos[0] as
    | { url?: string }
    | undefined;

  return (
    animal.cover_photo?.url ||
    coverPhoto?.url ||
    firstPhoto?.url ||
    ''
  );
}

function normalizePhotos(value: unknown) {
  if (Array.isArray(value)) return value;

  if (
    value &&
    typeof value === 'object' &&
    Array.isArray((value as any).data)
  ) {
    return (value as any).data;
  }

  if (typeof value === 'string' && value.trim()) {
    return [
      {
        url: value,
        is_cover: true,
      },
    ];
  }

  return [];
}

function toDisplayText(value: unknown) {
  if (value === null || value === undefined) return '';
  if (
    typeof value === 'string' ||
    typeof value === 'number'
  ) {
    return String(value);
  }
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return String(
      record.name ||
      record.label ||
      record.value ||
      ''
    );
  }

  return '';
}

function normalizeAdoptionRow(row: Adoption) {
  const rawAnimal = (row as any).animal;
  const animal =
    rawAnimal && typeof rawAnimal === 'object'
      ? {
        ...rawAnimal,
        name: toDisplayText(rawAnimal.name),
        municipal_code: toDisplayText(
          rawAnimal.municipal_code
        ),
        photos: normalizePhotos(rawAnimal.photos),
        species:
          rawAnimal.species &&
            typeof rawAnimal.species === 'object'
            ? {
              ...rawAnimal.species,
              name: toDisplayText(
                rawAnimal.species.name
              ),
            }
            : rawAnimal.species
              ? {
                name: toDisplayText(
                  rawAnimal.species
                ),
              }
              : undefined,
        breed:
          rawAnimal.breed &&
            typeof rawAnimal.breed === 'object'
            ? {
              ...rawAnimal.breed,
              name: toDisplayText(
                rawAnimal.breed.name
              ),
            }
            : rawAnimal.breed
              ? {
                name: toDisplayText(rawAnimal.breed),
              }
              : undefined,
      }
      : undefined;

  return {
    ...row,
    status: row.status || 'AVAILABLE',
    contact: toDisplayText(row.contact),
    created_at:
      row.created_at || new Date().toISOString(),
    animal,
  } as Adoption;
}

function adoptionFromAnimal(
  animal: Animal,
  relatedPost?: AdoptionPost
): Adoption {
  return {
    id: -animal.id,
    animal_id: animal.id,
    status: 'AVAILABLE',
    reason:
      relatedPost?.title ||
      'Mascota publicada para adopción',
    description:
      relatedPost?.content ||
      animal.notes ||
      'Esta mascota fue marcada como disponible para adopción.',
    contact:
      extractAnyContactFromText(relatedPost?.content) ||
      animal.owner?.phone ||
      animal.owner?.email ||
      '',
    created_at:
      relatedPost?.created_at ||
      animal.updated_at ||
      animal.created_at,
    animal: {
      id: animal.id,
      name: animal.name,
      municipal_code: animal.municipal_code,
      species: animal.species,
      breed: animal.breed,
      photos: animal.photos,
    },
  };
}



function FieldLabel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-bold text-slate-700 mb-2">
      {children}
    </label>
  );
}

function FormInput({
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-[#B7D6E3]/70 bg-white/90 px-4 py-3 text-sm font-medium text-slate-700 shadow-sm shadow-[#3484A5]/5 outline-none transition placeholder:text-slate-400 focus:border-[#3484A5]/55 focus:bg-white focus:ring-4 focus:ring-[#3484A5]/10 ${className}`}
    />
  );
}

function FormSelect({
  className = '',
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full rounded-xl border border-[#B7D6E3]/70 bg-white/90 px-4 py-3 text-sm font-medium text-slate-700 shadow-sm shadow-[#3484A5]/5 outline-none transition focus:border-[#3484A5]/55 focus:bg-white focus:ring-4 focus:ring-[#3484A5]/10 disabled:bg-slate-100/80 disabled:text-slate-400 ${className}`}
    />
  );
}

function FormTextarea({
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border border-[#B7D6E3]/70 bg-white/90 px-4 py-3 text-sm font-medium text-slate-700 shadow-sm shadow-[#3484A5]/5 outline-none transition placeholder:text-slate-400 focus:border-[#3484A5]/55 focus:bg-white focus:ring-4 focus:ring-[#3484A5]/10 ${className}`}
    />
  );
}

export default function AdoptionList() {
  const { hasRole, user } = useAuth();

  const canManage =
    hasRole('ADMIN') ||
    hasRole('COORDINATOR') ||
    hasRole('VETERINARIAN');

  const [adoptions, setAdoptions] =
    useState<Adoption[]>([]);

  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });

  const [loading, setLoading] =
    useState(true);

  const [filters, setFilters] =
    useState<AdoptionFilters>({
      page: 1,
    });

  const [showForm, setShowForm] =
    useState(false);

  const [showDetail, setShowDetail] =
    useState<Adoption | null>(null);

  const [saving, setSaving] =
    useState(false);

  const [message, setMessage] = useState({
    text: '',
    type: '',
  });

  const [species, setSpecies] =
    useState<CatalogItem[]>([]);

  const [filterBreeds, setFilterBreeds] =
    useState<BreedItem[]>([]);

  const [animalBreeds, setAnimalBreeds] =
    useState<BreedItem[]>([]);

  const [availableAnimals, setAvailableAnimals] =
    useState<Animal[]>([]);

  const [wizardStep, setWizardStep] =
    useState<WizardStep>('ADOPT_INFO');

  const [registrationType, setRegistrationType] =
    useState<RegistrationType>('EXISTING');

  const [newAnimalData, setNewAnimalData] =
    useState(emptyAnimalData);

  const [form, setForm] =
    useState<AdoptionFormData>(emptyForm);

  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [isCropping, setIsCropping] = useState(false);

  const resetModal = () => {
    setShowForm(false);
    setWizardStep('ADOPT_INFO');
    setRegistrationType('EXISTING');
    setForm(emptyForm);
    setNewAnimalData(emptyAnimalData);
  };

  const findAdoptionByAnimalId = async (
    animalId: number | string
  ) => {
    const statuses = [
      undefined,
      'AVAILABLE',
      'IN_PROCESS',
      'WITHDRAWN',
      'ADOPTED',
    ];

    const results = await Promise.allSettled(
      statuses.map((status) =>
        adoptionService.list({
          status,
          per_page: 100,
        })
      )
    );

    const rows = results.flatMap((result) => {
      if (result.status !== 'fulfilled') return [];

      return getPaginatedData<Adoption>(
        result.value.data
      ).map(normalizeAdoptionRow);
    });

    return rows.find(
      (row) =>
        row.animal_id?.toString() ===
        animalId.toString()
    );
  };

  const restoreWithdrawnAdoption = async (
    animalId: number | string,
    data: AdoptionFormData
  ) => {
    const existing =
      await findAdoptionByAnimalId(animalId);

    if (!existing || existing.status !== 'WITHDRAWN') {
      throw new Error(
        'Esta mascota ya tiene una publicación de adopción activa o finalizada.'
      );
    }

    await adoptionService.update(existing.id, {
      ...data,
      animal_id: animalId,
    });

    await adoptionService.updateStatus(
      existing.id,
      'AVAILABLE'
    );

    await animalService.updateStatus(
      Number(animalId),
      'FOR_ADOPTION'
    );
  };

  const fetchList = useCallback(async () => {
    setLoading(true);

    try {
      const [
        adoptionsResult,
        animalsResult,
        postsResult,
      ] =
        await Promise.allSettled([
          adoptionService.list(filters),
          animalService.list({
            status: 'FOR_ADOPTION',
            species_id: filters.species_id,
            page: 1,
            per_page: 100,
          } as any),
          api.get('/posts', {
            params: {
              per_page: 100,
            },
          }),
        ]);

      let adoptionRows: Adoption[] = [];
      let meta = {
        current_page: 1,
        last_page: 1,
        total: 0,
      };

      if (adoptionsResult.status === 'fulfilled') {
        const data =
          adoptionsResult.value
            .data as PaginatedResponse<Adoption>;

        let meta: any = data.meta || data;
        adoptionRows = Array.isArray(data.data)
          ? data.data.map(normalizeAdoptionRow)
          : [];
      }

      let animalsForAdoption: Animal[] = [];

      if (animalsResult.status === 'fulfilled') {
        const animalPayload = animalsResult.value.data;
        const rawAnimals = Array.isArray(
          animalPayload as any
        )
          ? (animalPayload as any)
          : (animalPayload as any).data || [];

        animalsForAdoption = rawAnimals.filter(
          (animal: Animal) =>
            !filters.breed_id ||
            animal.breed_id?.toString() ===
            filters.breed_id?.toString()
        );
      }

      const registeredAnimalIds = new Set(
        adoptionRows.map((row) => row.animal_id)
      );

      let adoptionPostsSource: AdoptionPost[] = [];

      if (postsResult?.status === 'fulfilled') {
        const postsPayload = postsResult.value.data;
        const rawPosts = Array.isArray(postsPayload)
          ? postsPayload
          : postsPayload?.data || [];

        adoptionPostsSource = rawPosts.filter(
          (post: AdoptionPost) =>
            post.animal_id &&
            `${post.title || ''} ${post.content || ''}`
              .toLowerCase()
              .includes('adop')
        );
      }

      const adoptionPosts = animalsForAdoption
        .filter(
          (animal) =>
            !registeredAnimalIds.has(animal.id)
        )
        .map((animal) =>
          adoptionFromAnimal(
            animal,
            adoptionPostsSource.find(
              (post) => isPostForAnimal(post, animal)
            )
          )
        );

      const rows = [
        ...adoptionRows,
        ...adoptionPosts,
      ];

      const filteredRows =
        filters.status && filters.status !== 'AVAILABLE'
          ? rows.filter(
            (row) => row.status === filters.status
          )
          : rows;

      setAdoptions(filteredRows);

      setPagination({
        current_page: meta.current_page || 1,
        last_page: meta.last_page || 1,
        total:
          (meta.total || adoptionRows.length) +
          adoptionPosts.length,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  useEffect(() => {
    api
      .get('/catalogs/species')
      .then((res) => setSpecies(res.data))
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!filters.species_id) {
      setFilterBreeds([]);
      return;
    }

    api
      .get(
        `/catalogs/species/${filters.species_id}/breeds`
      )
      .then((res) => setFilterBreeds(res.data))
      .catch(console.error);
  }, [filters.species_id]);

  useEffect(() => {
    if (!newAnimalData.species_id) {
      setAnimalBreeds([]);
      return;
    }

    api
      .get(
        `/catalogs/species/${newAnimalData.species_id}/breeds`
      )
      .then((res) => setAnimalBreeds(res.data))
      .catch(console.error);
  }, [newAnimalData.species_id]);

  useEffect(() => {
    if (!showForm) return;

    animalService
      .list({
        status: 'ACTIVE',
        per_page: 100,
        ...(!hasRole('ADMIN') && user?.id ? { user_id: user.id } : {}),
      })
      .then((res) => {
        const payload = res.data as any;
        const allActiveAnimals = Array.isArray(payload)
            ? payload
            : payload.data || [];
            
        let filteredAnimals = allActiveAnimals;
        
        if (!hasRole('ADMIN')) {
          filteredAnimals = allActiveAnimals.filter(
            (animal: Animal) => String(animal.user_id) === String(user?.id)
          );
        }
        
        setAvailableAnimals(filteredAnimals);
      })
      .catch(() => setAvailableAnimals([]));
  }, [showForm, hasRole, user?.id]);

  const handleImageSelect = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage({
        text: 'Solo se permiten imágenes',
        type: 'error',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setCropImageSrc(event.target?.result as string);
      setIsCropping(true);
    };
    reader.readAsDataURL(file);
    if (e.target) e.target.value = '';
  };

  const handleCropComplete = async (croppedFile: File) => {
    setIsCropping(false);
    setCropImageSrc(null);
    setSaving(true);
    const formData = new FormData();
    formData.append('file', croppedFile);

    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((current) => ({
        ...current,
        photo_url: res.data.url,
      }));
    } catch {
      setMessage({
        text: 'Error al subir la imagen',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCropCancel = () => {
    setIsCropping(false);
    setCropImageSrc(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (wizardStep === 'REGISTER') {
      setWizardStep('ADOPT_INFO');
      return;
    }

    setSaving(true);
    setMessage({
      text: '',
      type: '',
    });

    if (!form.contact?.trim()) {
      setMessage({
        text: 'La información de contacto es obligatoria.',
        type: 'error',
      });
      setSaving(false);
      return;
    }

    try {
      let finalAnimalId = form.animal_id;

      if (registrationType === 'NEW') {
        const animalPayload = {
          name: newAnimalData.name,
          species_id: newAnimalData.species_id,
          gender: newAnimalData.gender,
          breed_id:
            newAnimalData.breed_id || undefined,
          approximate_age:
            newAnimalData.approximate_age ||
            undefined,
          color:
            newAnimalData.color || undefined,
          size: newAnimalData.size || undefined,
          user_id: user?.id || 1,
        };

        const animalRes = await api.post(
          '/animals',
          animalPayload
        );

        const animalData =
          animalRes.data.data || animalRes.data;

        finalAnimalId = animalData.id;
      }

      const adoptionPayload = {
        ...form,
        animal_id: finalAnimalId,
      };

      try {
        await adoptionService.create(adoptionPayload);
      } catch (err: any) {
        if (!isDuplicateAnimalError(err)) {
          throw err;
        }

        await restoreWithdrawnAdoption(
          finalAnimalId,
          adoptionPayload
        );
      }

      setShowForm(false);
      setWizardStep('ADOPT_INFO');
      setRegistrationType('EXISTING');
      setForm(emptyForm);
      setNewAnimalData(emptyAnimalData);
      fetchList();

      setMessage({
        text: '',
        type: '',
      });

      /*
      setMessage({
        text: 'La publicación de adopción se realizó correctamente.',
        type: 'success',
      });

      */
    } catch (err: any) {
      console.error(
        'Submit Error:',
        err.response?.data || err
      );

      let errorMsg =
        'Ocurrió un error. Revisa que todos los campos estén completos.';

      if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      }

      if (err.response?.data?.errors) {
        const firstError = Object.values(
          err.response.data.errors
        )[0] as string[];

        if (firstError?.length > 0) {
          errorMsg = firstError[0];
        }
      }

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
    status: string,
    extra?: Record<string, any>
  ) => {
    try {
      if (id < 0) {
        const current = adoptions.find(
          (row) => row.id === id
        );

        if (status === 'WITHDRAWN') {
          await animalService.updateStatus(
            Math.abs(id),
            'ACTIVE'
          );

          setShowDetail(null);
          fetchList();
          return;
        }

        const createdRes =
          await adoptionService.create({
            animal_id: Math.abs(id),
            reason: current?.reason,
            description: current?.description,
            contact: current?.contact,
          });

        const createdAdoption =
          ((createdRes.data as any).data ||
            createdRes.data) as Adoption;

        if (status !== 'AVAILABLE') {
          await adoptionService.updateStatus(
            createdAdoption.id,
            status,
            extra
          );
        }

        fetchList();

        const res = await adoptionService.get(
          createdAdoption.id
        );
        setShowDetail(res.data);
        return;
      }

      await adoptionService.updateStatus(
        id,
        status,
        extra
      );

      fetchList();

      if (showDetail?.id === id) {
        const res = await adoptionService.get(id);
        setShowDetail(res.data);
      }
    } catch (err: any) {
      setMessage({
        text:
          err.response?.data?.message ||
          'Error al actualizar el estado',
        type: 'error',
      });
    }
  };

  const openDetail = async (id: number) => {
    if (id < 0) {
      const current = adoptions.find(
        (row) => row.id === id
      );

      if (current) {
        setShowDetail(current);
      }

      return;
    }

    try {
      const res = await adoptionService.get(id);
      setShowDetail(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-white p-4 sm:p-6">
      {/* Las figuras difuminadas de fondo se han eliminado para un fondo blanco sólido */}

      <div className="relative z-10 max-w-7xl mx-auto">
        <PageHeaderCard
          title="Módulo de Adopciones"
          subtitle={`Gestión de publicaciones - ${pagination.total} registros`}
          icon={HeartHandshake}
          actionButton={
            canManage ? (
              <motion.button
                whileHover={{
                  scale: 1.03,
                }}
                whileTap={{
                  scale: 0.98,
                }}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/15 border border-white/20 text-white font-semibold shadow-xl shadow-[#3484A5]/20 hover:bg-white/20 transition"
                onClick={() => {
                  resetModal();
                  setShowForm(true);
                }}
              >
                <Plus size={18} />
                Publicar Adopción
              </motion.button>
            ) : undefined
          }
        />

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
            className={`mb-5 rounded-2xl px-5 py-4 shadow-lg ${message.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                : 'bg-red-50 border border-red-200 text-red-700'
              }`}
          >
            {message.text}
          </motion.div>
        )}

        <motion.div
          initial={{
            opacity: 0,
            y: 10,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="relative overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white/95 via-[#F8FCFD]/90 to-[#EAF5FA]/85 p-4 shadow-2xl shadow-[#3484A5]/10  ring-1 ring-[#B7D6E3]/30"
        >
          <div className="absolute -right-16 -top-20 h-44 w-44 rounded-full bg-[#3484A5]/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-[#2CA792] via-[#5CA6C5] to-[#F0C84F]" />
          <div className="relative flex flex-col lg:flex-row gap-4 lg:items-center">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#3484A5]"
              />
              <select
                className="h-12 w-full pl-11 pr-8 rounded-2xl border border-[#B7D6E3]/70 bg-white/85 text-sm font-semibold text-slate-700 shadow-sm shadow-[#3484A5]/5 outline-none transition focus:border-[#3484A5]/45 focus:bg-white focus:ring-4 focus:ring-[#3484A5]/10"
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
                <option value="AVAILABLE">
                  Disponibles
                </option>
                <option value="IN_PROCESS">
                  En Proceso
                </option>
                <option value="ADOPTED">
                  Adoptados
                </option>
                <option value="WITHDRAWN">
                  Retirados
                </option>
              </select>
            </div>

            <select
              className="h-12 flex-1 min-w-[180px] px-4 rounded-2xl border border-[#B7D6E3]/70 bg-white/85 text-sm font-semibold text-slate-700 shadow-sm shadow-[#3484A5]/5 outline-none transition focus:border-[#3484A5]/45 focus:bg-white focus:ring-4 focus:ring-[#3484A5]/10"
              value={filters.species_id || ''}
              onChange={(e) =>
                setFilters((current) => ({
                  ...current,
                  species_id:
                    e.target.value || undefined,
                  breed_id: undefined,
                  page: 1,
                }))
              }
            >
              <option value="">
                Todas las especies
              </option>
              {species.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </option>
              ))}
            </select>

            <select
              className="h-12 flex-1 min-w-[180px] px-4 rounded-2xl border border-[#B7D6E3]/70 bg-white/85 text-sm font-semibold text-slate-700 shadow-sm shadow-[#3484A5]/5 outline-none transition focus:border-[#3484A5]/45 focus:bg-white focus:ring-4 focus:ring-[#3484A5]/10 disabled:bg-slate-100/70 disabled:text-slate-400"
              value={filters.breed_id || ''}
              disabled={!filters.species_id}
              onChange={(e) =>
                setFilters((current) => ({
                  ...current,
                  breed_id:
                    e.target.value || undefined,
                  page: 1,
                }))
              }
            >
              <option value="">
                Todas las razas
              </option>
              {filterBreeds.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </motion.div>

        <div className="mt-6">
          {loading ? (
            <LoadingSpinner />
          ) : adoptions.length === 0 ? (
            <div className="relative overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white/95 via-[#F8FCFD]/90 to-[#EAF5FA]/85 p-8 shadow-2xl shadow-[#3484A5]/10  ring-1 ring-[#B7D6E3]/30">
              <div className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-[#2CA792]/12 blur-3xl" />
              <div className="absolute -bottom-12 left-10 h-32 w-32 rounded-full bg-[#F0C84F]/10 blur-3xl" />
              <div className="relative">
                <EmptyState message="No hay adopciones que coincidan con los filtros." />
              </div>
            </div>
          ) : (
            <>
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-col gap-4"
              >
                {adoptions.map((row) => (
                  <motion.div
                    key={row.id}
                    variants={itemVariants}
                    className="relative group overflow-hidden rounded-2xl border border-white/80 bg-gradient-to-r from-white via-[#F8FCFD]/90 to-[#EAF5FA]/30 p-4 shadow-md shadow-[#3484A5]/5  ring-1 ring-[#B7D6E3]/30 transition-all hover:shadow-lg hover:shadow-[#3484A5]/10 flex flex-col sm:flex-row items-center gap-4 sm:gap-6"
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#2CA792] via-[#5CA6C5] to-[#F0C84F] opacity-70 group-hover:opacity-100 transition-opacity" />
                    
                    {/* Foto y Datos Principales */}
                    <div className="flex items-center gap-4 min-w-[240px] pl-2 w-full sm:w-auto">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#2CA792]/10 via-[#5CA6C5]/10 to-[#F0C84F]/10 border border-[#B7D6E3]/60 flex items-center justify-center overflow-hidden shrink-0 shadow-sm shadow-[#3484A5]/5">
                        {getAnimalPhoto(row.animal as any) ? (
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-white">
                            <img
                              src={getThumbnailUrl(getAnimalPhoto(row.animal as any))}
                              alt={row.animal?.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <PawPrint size={24} className="text-[#3484A5]/60" />
                        )}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <p className="font-black text-slate-800 uppercase text-sm mb-0.5 leading-tight truncate">
                          {row.animal?.name || `Animal #${row.animal_id}`}
                        </p>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#3484A5] truncate">
                          {row.animal?.species?.name || 'Sin registrar'}
                        </p>
                        <p className="text-[10px] font-semibold text-slate-400 mt-0.5 truncate">
                          ID: {row.animal?.municipal_code || row.animal_id}
                        </p>
                      </div>
                    </div>

                    {/* Estado */}
                    <div className="flex-1 flex justify-start w-full sm:w-auto sm:justify-center min-w-[140px]">
                      <StatusBadge status={row.status} />
                    </div>

                    {/* Contacto y Fecha */}
                    <div className="flex-1 flex flex-col gap-1.5 text-sm text-slate-600 w-full sm:w-auto min-w-[160px]">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-[#3484A5]/10 flex items-center justify-center shrink-0">
                          <Phone size={12} className="text-[#3484A5]" />
                        </div>
                        <span className="font-bold text-slate-700 truncate text-[13px]">
                          {row.contact || 'No especificado'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                          <Calendar size={12} className="text-slate-500" />
                        </div>
                        <span className="font-semibold text-slate-500 truncate text-[13px]">
                          {new Date(row.created_at).toLocaleDateString('es-PE')}
                        </span>
                      </div>
                    </div>

                    {/* Acción */}
                    <div className="shrink-0 w-full sm:w-auto mt-2 sm:mt-0">
                      <button
                        onClick={() => openDetail(row.id)}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-br from-white to-[#EAF5FA]/50 text-[#3484A5] font-bold text-sm border border-[#B7D6E3]/50 hover:bg-[#3484A5] hover:text-white hover:border-[#3484A5] transition-all group/btn shadow-sm"
                      >
                        <Eye size={16} className="transition-transform group-hover/btn:scale-110" />
                        Ver Detalles
                      </button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              <div className="mt-5">
                <Pagination
                  currentPage={
                    pagination.current_page
                  }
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
        </div>

        <Modal
          isOpen={!!showDetail}
          onClose={() => setShowDetail(null)}
          title="Detalle de Adopción"
          size="md"
        >
          {showDetail && (
            <div className="flex flex-col gap-6 p-2">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] text-white flex items-center justify-center shadow-xl overflow-hidden">
                  {getAnimalPhoto(showDetail.animal as any) ? (
                    <img
                      src={getThumbnailUrl(getAnimalPhoto(showDetail.animal as any))}
                      alt={showDetail.animal?.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <PawPrint size={34} />
                  )}
                </div>

                <div className="mt-4">
                  <h3 className="text-xl font-bold text-slate-800">
                    {showDetail.animal?.name ||
                      `Animal #${showDetail.animal_id}`}
                  </h3>

                  <div className="flex items-center justify-center gap-2 mt-2 flex-wrap">
                    <span className="px-3 py-1 rounded-xl text-[11px] font-bold uppercase bg-[#3484A5]/10 text-[#3484A5]">
                      {showDetail.animal
                        ?.municipal_code ||
                        `ID ${showDetail.animal_id}`}
                    </span>

                    <StatusBadge
                      status={showDetail.status}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-start gap-4 p-4 rounded-2xl border border-[#B7D6E3]/50 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/75 shadow-sm shadow-[#3484A5]/5">
                  <PawPrint
                    className="text-[#3484A5]"
                    size={20}
                  />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                      Especie / Raza
                    </p>
                    <p className="text-sm font-semibold text-slate-700">
                      {showDetail.animal?.species
                        ?.name || 'Sin registrar'}
                      {showDetail.animal?.breed?.name
                        ? ` ? ${showDetail.animal.breed.name}`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-2xl border border-[#B7D6E3]/50 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/75 shadow-sm shadow-[#3484A5]/5">
                  <Calendar
                    className="text-[#3484A5]"
                    size={20}
                  />
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                        Publicado
                      </p>
                      <p className="text-sm font-semibold text-slate-700">
                        {new Date(
                          showDetail.created_at
                        ).toLocaleDateString('es-PE')}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                        Adopción
                      </p>
                      <p className="text-sm font-semibold text-slate-700">
                        {showDetail.adopted_at || 'Pendiente'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-2xl border border-[#B7D6E3]/50 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/75 shadow-sm shadow-[#3484A5]/5">
                  <Phone
                    className="text-[#3484A5]"
                    size={20}
                  />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                      Contacto
                    </p>
                    <p className="text-sm font-semibold text-slate-700">
                      {showDetail.contact ||
                        'No especificado'}
                    </p>
                  </div>
                </div>
              </div>

              {canManage && showDetail.adopter && (
                <div className="flex items-start gap-4 p-4 rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 via-white to-emerald-100/30 shadow-sm shadow-emerald-200/30">
                  <User
                    className="text-emerald-600 mt-1"
                    size={20}
                  />
                  <div className="w-full">
                    <p className="text-xs uppercase tracking-wider text-emerald-600 font-bold mb-1">
                      Adoptante Asignado
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2.5">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-0.5">
                          Nombres Completos
                        </p>
                        <p className="text-[13.5px] font-semibold text-slate-700">
                          {showDetail.adopter.first_name} {showDetail.adopter.last_name}
                        </p>
                      </div>
                      {showDetail.adopter.identity_document && (
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-0.5">
                            DNI / Documento
                          </p>
                          <p className="text-[13.5px] font-semibold text-slate-700">
                            {showDetail.adopter.identity_document}
                          </p>
                        </div>
                      )}
                      {showDetail.adopter.phone && (
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-0.5">
                            Teléfono
                          </p>
                          <p className="text-[13.5px] font-semibold text-slate-700">
                            {showDetail.adopter.phone}
                          </p>
                        </div>
                      )}
                      {showDetail.adopter.email && (
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-0.5">
                            Correo Electrónico
                          </p>
                          <p className="text-[13.5px] font-semibold text-slate-700 truncate" title={showDetail.adopter.email}>
                            {showDetail.adopter.email}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {(showDetail.reason ||
                showDetail.description ||
                showDetail.requirements) && (
                  <div className="space-y-4">
                    {showDetail.reason && (
                      <div className="p-4 rounded-2xl border border-[#B7D6E3]/50 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/70 shadow-sm shadow-[#3484A5]/5">
                        <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-slate-400 font-semibold mb-2">
                          <FileText size={14} />
                          Razón de adopción
                        </p>
                        <p className="text-sm font-medium text-slate-600 leading-relaxed">
                          {showDetail.reason}
                        </p>
                      </div>
                    )}

                    {showDetail.description && (
                      <div className="p-4 rounded-2xl border border-[#B7D6E3]/50 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/70 shadow-sm shadow-[#3484A5]/5">
                        <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-slate-400 font-semibold mb-2">
                          <FileText size={14} />
                          Descripción general
                        </p>
                        <p className="text-sm font-medium text-slate-600 leading-relaxed">
                          {showDetail.description}
                        </p>
                      </div>
                    )}

                    {showDetail.requirements && (
                      <div className="p-4 rounded-2xl border border-amber-200/70 bg-gradient-to-br from-amber-50 via-white to-[#F0C84F]/12 shadow-sm shadow-amber-200/30">
                        <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-amber-500 font-semibold mb-2">
                          <Info size={14} />
                          Requisitos
                        </p>
                        <p className="text-sm font-medium text-amber-800 leading-relaxed">
                          {showDetail.requirements}
                        </p>
                      </div>
                    )}
                  </div>
                )}

              {(canManage || (showDetail.animal as any)?.user_id === user?.id) && (
                <div className="sticky bottom-0 bg-white/95 pt-4 pb-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 border-t border-[#B7D6E3]/50 backdrop-blur">
                  {showDetail.status === 'AVAILABLE' && (
                    <button
                      className="px-5 py-2.5 rounded-xl bg-amber-500 text-white font-semibold shadow-lg hover:bg-amber-600 transition"
                      onClick={() =>
                        handleStatusChange(
                          showDetail.id,
                          'IN_PROCESS'
                        )
                      }
                    >
                      Iniciar proceso
                    </button>
                  )}

                  {showDetail.status === 'IN_PROCESS' && (
                    <button
                      className="px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-semibold shadow-lg hover:bg-emerald-600 transition"
                      onClick={() => {
                        const adoptedBy = prompt(
                          'Ingresa el ID del usuario adoptante:'
                        );

                        if (adoptedBy) {
                          handleStatusChange(
                            showDetail.id,
                            'ADOPTED',
                            {
                              adopted_by:
                                Number(adoptedBy),
                              adopted_at:
                                new Date()
                                  .toISOString()
                                  .split('T')[0],
                            }
                          );
                        }
                      }}
                    >
                      Completar adopción
                    </button>
                  )}

                  {[
                    'AVAILABLE',
                    'IN_PROCESS',
                  ].includes(showDetail.status) && (
                      <button
                        className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-rose-500 hover:text-white hover:border-rose-500 transition"
                        onClick={() =>
                          handleStatusChange(
                            showDetail.id,
                            'WITHDRAWN'
                          )
                        }
                      >
                        Retirar
                      </button>
                    )}
                </div>
              )}
            </div>
          )}
        </Modal>

        <Modal
          isOpen={showForm}
          onClose={resetModal}
          title={
            wizardStep === 'REGISTER'
              ? 'Paso 1: Registrar Animal'
              : 'Publicar para Adopción'
          }
          size="lg"
        >
          <form
            onSubmit={handleSubmit}
            className="space-y-5 p-1"
          >
            {wizardStep === 'ASK' && (
              <div className="relative overflow-hidden rounded-3xl border border-[#B7D6E3]/50 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/80 px-5 py-8 flex flex-col items-center text-center shadow-xl shadow-[#3484A5]/10">
                <div className="absolute -top-16 right-8 h-40 w-40 rounded-full bg-[#2CA792]/12 blur-3xl" />
                <div className="absolute -bottom-16 left-8 h-40 w-40 rounded-full bg-[#F0C84F]/10 blur-3xl" />
                <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] text-white flex items-center justify-center shadow-xl shadow-[#3484A5]/25 mb-5 ring-1 ring-white/40">
                  <PawPrint size={36} />
                </div>

                <h3 className="relative text-xl font-bold text-slate-800 mb-2">
                  ?La mascota ya está registrada?
                </h3>

                <p className="relative text-sm text-slate-500 font-medium mb-8 max-w-md leading-relaxed">
                  Para publicar una adopción, el animal
                  debe tener un expediente. Si acabas de
                  rescatarlo, regístralo primero.
                </p>

                <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                  <button
                    type="button"
                    className="group rounded-2xl border border-[#2CA792]/30 bg-gradient-to-br from-[#2CA792]/12 via-white to-[#5CA6C5]/12 p-5 text-left shadow-sm shadow-[#3484A5]/5 transition  hover:shadow-md hover:shadow-[#3484A5]/12"
                    onClick={() => {
                      setRegistrationType('EXISTING');
                      setWizardStep('ADOPT_INFO');
                    }}
                  >
                    <CheckCircle2 className="text-[#3484A5] mb-3" />
                    <p className="font-bold text-slate-800">
                      Sí, buscar mascota
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Usar un registro existente.
                    </p>
                  </button>

                  <button
                    type="button"
                    className="group rounded-2xl border border-amber-200/70 bg-gradient-to-br from-white via-amber-50/50 to-[#F0C84F]/12 p-5 text-left shadow-sm shadow-amber-200/20 transition  hover:shadow-md hover:shadow-amber-200/35"
                    onClick={() => {
                      setRegistrationType('NEW');
                      setWizardStep('REGISTER');
                    }}
                  >
                    <Sparkles className="text-amber-500 mb-3" />
                    <p className="font-bold text-slate-800">
                      No, registrar nueva
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Crear expediente antes de publicar.
                    </p>
                  </button>
                </div>
              </div>
            )}

            {wizardStep === 'REGISTER' && (
              <motion.div
                initial={{
                  opacity: 0,
                  x: 20,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                className="space-y-5"
              >
                <div className="bg-gradient-to-r from-[#3484A5]/12 via-[#EAF5FA] to-[#2CA792]/10 border border-[#B7D6E3]/60 rounded-2xl p-4 flex gap-3 shadow-sm shadow-[#3484A5]/5">
                  <Info
                    size={20}
                    className="text-[#3484A5] shrink-0"
                  />
                  <p className="text-sm text-slate-600 font-medium leading-relaxed">
                    Estás a punto de crear el expediente
                    oficial de este animal. Completa los
                    datos básicos; luego podrás actualizar
                    salud o vacunas desde el panel principal.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <FieldLabel>
                      Nombre o "Sin Nombre" *
                    </FieldLabel>
                    <FormInput
                      value={newAnimalData.name}
                      onChange={(e) =>
                        setNewAnimalData(
                          (current) => ({
                            ...current,
                            name: e.target.value,
                          })
                        )
                      }
                      required
                      placeholder="Ej: Negrito"
                    />
                  </div>

                  <div>
                    <FieldLabel>Especie *</FieldLabel>
                    <FormSelect
                      value={newAnimalData.species_id}
                      onChange={(e) =>
                        setNewAnimalData(
                          (current) => ({
                            ...current,
                            species_id:
                              e.target.value,
                            breed_id: '',
                          })
                        )
                      }
                      required
                    >
                      <option value="">
                        Seleccionar...
                      </option>
                      {species.map((item) => (
                        <option
                          key={item.id}
                          value={item.id}
                        >
                          {item.name}
                        </option>
                      ))}
                    </FormSelect>
                  </div>

                  <div>
                    <FieldLabel>
                      Raza (opcional)
                    </FieldLabel>
                    <FormSelect
                      value={newAnimalData.breed_id}
                      disabled={
                        !newAnimalData.species_id
                      }
                      onChange={(e) =>
                        setNewAnimalData(
                          (current) => ({
                            ...current,
                            breed_id: e.target.value,
                          })
                        )
                      }
                    >
                      <option value="">
                        Sin especificar...
                      </option>
                      {animalBreeds.map((item) => (
                        <option
                          key={item.id}
                          value={item.id}
                        >
                          {item.name}
                        </option>
                      ))}
                    </FormSelect>
                  </div>

                  <div>
                    <FieldLabel>Sexo *</FieldLabel>
                    <FormSelect
                      value={newAnimalData.gender}
                      onChange={(e) =>
                        setNewAnimalData(
                          (current) => ({
                            ...current,
                            gender: e.target.value,
                          })
                        )
                      }
                      required
                    >
                      <option value="">
                        Seleccionar...
                      </option>
                      <option value="M">Macho</option>
                      <option value="F">Hembra</option>
                      <option value="UNKNOWN">
                        Desconocido
                      </option>
                    </FormSelect>
                  </div>

                  <div>
                    <FieldLabel>
                      Edad aproximada
                    </FieldLabel>
                    <FormInput
                      value={
                        newAnimalData.approximate_age
                      }
                      onChange={(e) =>
                        setNewAnimalData(
                          (current) => ({
                            ...current,
                            approximate_age:
                              e.target.value,
                          })
                        )
                      }
                      placeholder="Ej: 2 meses, 1 año..."
                    />
                  </div>

                  <div>
                    <FieldLabel>Color</FieldLabel>
                    <FormInput
                      value={newAnimalData.color}
                      onChange={(e) =>
                        setNewAnimalData(
                          (current) => ({
                            ...current,
                            color: e.target.value,
                          })
                        )
                      }
                      placeholder="Ej: Blanco con manchas"
                    />
                  </div>

                  <div>
                    <FieldLabel>Tamaño</FieldLabel>
                    <FormSelect
                      value={newAnimalData.size}
                      onChange={(e) =>
                        setNewAnimalData(
                          (current) => ({
                            ...current,
                            size: e.target.value,
                          })
                        )
                      }
                    >
                      <option value="">
                        Sin especificar...
                      </option>
                      <option value="SMALL">
                        Pequeño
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
                    </FormSelect>
                  </div>
                </div>

                <div className="sticky bottom-0 bg-white/95 pt-4 pb-1 flex items-center justify-end gap-3 border-t border-[#B7D6E3]/50 backdrop-blur">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-100 transition"
                    onClick={() => setWizardStep('ASK')}
                  >
                    <ArrowLeft size={16} />
                    Atrás
                  </button>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] text-white font-semibold shadow-lg shadow-[#3484A5]/20 hover:shadow-md hover:shadow-[#3484A5]/30 transition"
                  >
                    Siguiente paso
                  </button>
                </div>
              </motion.div>
            )}

            {wizardStep === 'ADOPT_INFO' && (
              <motion.div
                initial={{
                  opacity: 0,
                  x: 20,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                className="space-y-5"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {registrationType ===
                    'EXISTING' && (
                      <div className="md:col-span-2">
                        <FieldLabel>
                          Mascota a adoptar *
                        </FieldLabel>
                        <FormSelect
                          value={form.animal_id}
                          onChange={(e) => {
                            const selectedAnimal =
                              availableAnimals.find(
                                (animal) =>
                                  animal.id.toString() ===
                                  e.target.value
                              );

                            setForm((current) => ({
                              ...current,
                              animal_id: e.target.value,
                              photo_url:
                                getAnimalPhoto(selectedAnimal),
                            }));
                          }}
                          required
                        >
                          <option value="">
                            Seleccionar mascota...
                          </option>
                          {availableAnimals.map((animal) => (
                            <option
                              key={animal.id}
                              value={animal.id}
                            >
                              {animal.name} -{' '}
                              {animal.species?.name ||
                                'Sin especie'}
                              {animal.owner
                                ? ` / ${animal.owner.first_name} ${animal.owner.last_name}`
                                : ''}
                            </option>
                          ))}
                        </FormSelect>

                        {availableAnimals.length === 0 && (
                          <p className="mt-2 text-xs font-semibold text-amber-600">
                            No hay mascotas activas disponibles
                            para publicar en adopción.
                          </p>
                        )}
                      </div>
                    )}

                  <div className="md:col-span-2">
                    <FieldLabel>
                      Foto de la publicación
                    </FieldLabel>
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center rounded-2xl border border-[#B7D6E3]/60 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/70 p-4 shadow-sm shadow-[#3484A5]/5">
                      <div className="flex gap-2">
                        <label className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] text-white font-semibold cursor-pointer shadow-lg shadow-[#3484A5]/20 hover:shadow-md hover:shadow-[#3484A5]/30 transition">
                          <Upload size={18} />
                          Seleccionar
                          <input
                            type="file"
                            className="hidden"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageSelect}
                          />
                        </label>
                        <label className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white border border-[#3484A5]/30 text-[#3484A5] font-semibold cursor-pointer shadow-sm hover:bg-[#3484A5]/5 transition">
                          <Camera size={18} />
                          Cámara
                          <input
                            type="file"
                            className="hidden"
                            accept="image/jpeg,image/png,image/webp"
                            capture="environment"
                            onChange={handleImageSelect}
                          />
                        </label>
                      </div>

                      <p className="flex-1 text-sm text-slate-500">
                        Opcional. Usa una imagen clara del
                        animal para la publicación.
                      </p>

                      {form.photo_url && (
                        <img
                          src={form.photo_url}
                          alt="Vista previa"
                          className="w-14 h-14 object-cover rounded-xl border border-slate-200 shadow-sm shrink-0"
                        />
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <FieldLabel>
                      Razón de adopción
                    </FieldLabel>
                    <FormInput
                      value={form.reason || ''}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          reason: e.target.value,
                        }))
                      }
                      placeholder="Motivo por el que se busca hogar..."
                    />
                  </div>

                  <div className="md:col-span-2">
                    <FieldLabel>Descripción</FieldLabel>
                    <FormTextarea
                      rows={3}
                      value={form.description || ''}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          description:
                            e.target.value,
                        }))
                      }
                      placeholder="Comportamiento, personalidad, historial..."
                    />
                  </div>

                  <div>
                    <FieldLabel>
                      Requisitos de adopción
                    </FieldLabel>
                    <FormTextarea
                      rows={3}
                      value={form.requirements || ''}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          requirements:
                            e.target.value,
                        }))
                      }
                      placeholder="Espacio, experiencia, etc..."
                    />
                  </div>

                  <div>
                    <FieldLabel>
                      Información de contacto
                    </FieldLabel>
                    <FormInput
                      value={form.contact || ''}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          contact: e.target.value,
                        }))
                      }
                      placeholder="Teléfono o correo"
                      required
                    />
                  </div>
                </div>

                <div className="sticky bottom-0 bg-white/95 pt-4 pb-1 flex items-center justify-end gap-3 border-t border-[#B7D6E3]/50 backdrop-blur">
                  {registrationType === 'NEW' ? (
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-100 transition"
                      onClick={() =>
                        setWizardStep('REGISTER')
                      }
                    >
                      <ArrowLeft size={16} />
                      Atrás
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-100 transition"
                      onClick={resetModal}
                    >
                      Cancelar
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={
                      saving ||
                      (registrationType ===
                        'EXISTING' &&
                        !form.animal_id)
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] text-white font-semibold shadow-lg shadow-[#3484A5]/20 hover:shadow-md hover:shadow-[#3484A5]/30 transition disabled:opacity-50"
                  >
                    {saving ? (
                      'Publicando...'
                    ) : (
                      <>
                        <Plus size={16} />
                        Finalizar y publicar
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </form>
        </Modal>
        {isCropping && cropImageSrc && (
          <ImageCropperModal
            isOpen={isCropping}
            onClose={handleCropCancel}
            imageSrc={cropImageSrc}
            onCropComplete={handleCropComplete}
            aspect={4 / 3}
          />
        )}
      </div>
    </div>
  );
}

