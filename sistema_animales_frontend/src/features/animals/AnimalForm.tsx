import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';
import { motion } from 'framer-motion';
import {
  useNavigate,
  useParams,
  useOutletContext,
  useLocation,
} from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Upload,
  X,
  Camera,
  Fingerprint,
  Activity,
  AlignLeft,
  Info,
  UserCheck,
  PawPrint,
  Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { animalService, catalogService } from './services';
import type { Animal, AnimalFormData } from './types';
import type {
  Species,
  Breed,
} from '../../shared/types/common';

import LoadingSpinner from '../../shared/components/LoadingSpinner';
import UserSearchSelect from '../../shared/components/UserSearchSelect';
import Modal from '../../shared/components/Modal';
import ImageCropperModal from '../../shared/components/ImageCropperModal';
import AlertDialog from '../../shared/components/AlertDialog';
import { useBasePath } from '../../shared/hooks/useBasePath';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const emptyForm: AnimalFormData = {
  user_id: '',
  species_id: '',
  breed_id: '',
  name: '',
  gender: '',
  birth_date: '',
  approximate_age: '',
  color: '',
  size: '',
  reproductive_status: '',
  distinctive_features: '',
  notes: '',
};

type AnimalResponse = Animal | { data: Animal };

type ApiError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

const fieldClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-[#3484A5] focus:ring-2 focus:ring-[#3484A5]/30 disabled:bg-slate-50 disabled:text-slate-400';

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#3484A5]/10 text-[#3484A5] border border-[#3484A5]/10">
        <Icon size={18} />
      </div>

      <div>
        <h3 className="text-sm font-black text-slate-800 tracking-tight">
          {title}
        </h3>

        <p className="mt-0.5 text-xs font-medium text-slate-500">
          {subtitle}
        </p>
      </div>
    </div>
  );
}

function FieldLabel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
      {children}
    </label>
  );
}

export default function AnimalForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const basePath = useBasePath();
  const { user } = useAuth();
  const location = useLocation();

  const isCitizen = basePath === '/app';
  const isEdit = Boolean(id);
  const isInstitutional = location.state?.institutional === true;

  const [form, setForm] =
    useState<AnimalFormData>(emptyForm);
  const [species, setSpecies] =
    useState<Species[]>([]);
  const [breeds, setBreeds] =
    useState<Breed[]>([]);
  const [loading, setLoading] =
    useState(false);
  const [saving, setSaving] =
    useState(false);
  const [isAnalyzingIA, setIsAnalyzingIA] = useState(false);
  const [error, setError] = useState('');

  // Inline Breed Creation
  const [showBreedModal, setShowBreedModal] = useState(false);
  const [newBreedName, setNewBreedName] = useState('');
  const [creatingBreed, setCreatingBreed] = useState(false);

  const {
    refreshAnimals,
  } = useOutletContext<{
    refreshAnimals?: () => void;
  }>() || {};

  const [imageFile, setImageFile] =
    useState<File | null>(null);
  const [imagePreview, setImagePreview] =
    useState<string | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [tempImageSrc, setTempImageSrc] = useState<string | null>(null);
  const fileInputRef =
    useRef<HTMLInputElement>(null);
  const speciesLoadedFromEdit = useRef(false);

  useEffect(() => {
    catalogService
      .species()
      .then((r) => {
        const activeSpecies = r.data.filter((s: Species) => s.active !== false);
        setSpecies(activeSpecies);
      })
      .catch(() =>
        setError('Error cargando catalogo de especies')
      );

    if (isEdit && id) {
      // The edit screen needs to enter loading state before requesting the record.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(true);

      animalService
        .get(Number(id))
        .then((r) => {
          const data = r.data as AnimalResponse;
          const animal =
            'data' in data ? data.data : data;

          setForm({
            user_id: animal.user_id,
            species_id: animal.species_id,
            breed_id: animal.breed_id || '',
            name: animal.name,
            gender: animal.gender,
            birth_date: animal.birth_date || '',
            approximate_age:
              animal.approximate_age || '',
            color: animal.color || '',
            size: animal.size || '',
            reproductive_status:
              animal.reproductive_status || '',
            distinctive_features:
              animal.distinctive_features || '',
            notes: animal.notes || '',
          });

          if (animal.cover_photo?.url) {
            setImagePreview(animal.cover_photo.url);
          } else if (animal.photos && animal.photos.length > 0) {
            const cover = animal.photos.find((p: any) => p.is_cover) || animal.photos[0];
            if (cover) setImagePreview(cover.url);
          }
        })
        .catch(() =>
          setError('Error cargando datos del animal')
        )
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  useEffect(() => {
    if (!isEdit && location.state?.prefilledOwnerId) {
      // Route state is consumed once to prefill the owner when coming from another module.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm((f) => ({
        ...f,
        user_id: location.state.prefilledOwnerId,
      }));

      navigate(location.pathname, {
        replace: true,
        state: {},
      });
    }
  }, [
    isEdit,
    location.state,
    location.pathname,
    navigate,
  ]);

  useEffect(() => {
    if (form.species_id) {
      catalogService
        .breeds(Number(form.species_id))
        .then((r) => {
          const activeBreeds = r.data.filter((b: Breed) => b.active !== false);
          setBreeds(activeBreeds);
        })
        .catch(() => setBreeds([]));
    } else {
      setBreeds([]);
    }
  }, [form.species_id]);

  const handleCreateBreed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBreedName.trim() || !form.species_id) return;
    setCreatingBreed(true);
    try {
      const res = await catalogService.createBreed({
        name: newBreedName.toUpperCase(),
        species_id: Number(form.species_id)
      });
      const createdBreed = res.data;
      
      // Update local breeds list and select the new one
      setBreeds(prev => [...prev, createdBreed]);
      setForm(f => ({ ...f, breed_id: createdBreed.id }));
      
      // Reset modal
      setShowBreedModal(false);
      setNewBreedName('');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al crear la raza.');
    } finally {
      setCreatingBreed(false);
    }
  };

  const handleImageSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];

      if (!file) return;

      if (!file.type.startsWith('image/')) {
        setError('Solo se permiten archivos de imagen');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError('La imagen no debe superar 5MB');
        return;
      }

      setError('');

      const reader = new FileReader();
      reader.onload = (event) => {
        setTempImageSrc(event.target?.result as string);
        setShowCropper(true);
      };
      reader.readAsDataURL(file);

      if (e.target) {
        e.target.value = '';
      }
    },
    []
  );

  const handleCropComplete = useCallback((croppedFile: File) => {
    setImageFile(croppedFile);
    setImagePreview(URL.createObjectURL(croppedFile));
    setShowCropper(false);
    setTempImageSrc(null);
  }, []);

  const removeImage = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      | HTMLInputElement
      | HTMLSelectElement
      | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    const upperFields = [
      'name',
      'color',
      'distinctive_features',
      'notes',
      'approximate_age',
    ];
    const finalValue = upperFields.includes(name)
      ? value.toUpperCase()
      : value;

    setForm((f) => {
      const updatedForm = {
        ...f,
        [name]: finalValue,
        ...(name === 'species_id'
          ? { breed_id: '' }
          : {}),
      };

      if (name === 'birth_date' && value) {
        const birthDate = new Date(value);
        const now = new Date();
        let years = now.getFullYear() - birthDate.getFullYear();
        let months = now.getMonth() - birthDate.getMonth();
        
        if (months < 0) {
          years--;
          months += 12;
        }
        
        if (years === 0 && months === 0) {
          updatedForm.approximate_age = 'MENOS DE 1 MES';
        } else {
          let ageStr = '';
          if (years > 0) ageStr += `${years} AÑO${years > 1 ? 'S' : ''}`;
          if (months > 0) ageStr += `${years > 0 ? ' Y ' : ''}${months} MES${months > 1 ? 'ES' : ''}`;
          updatedForm.approximate_age = ageStr;
        }
      }

      return updatedForm;
    });
  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    setError('');
    setSaving(true);

    try {
      const payload = { ...form };

      if (!payload.breed_id) {
        delete payload.breed_id;
      }

      if ((isCitizen || isInstitutional) && user && !isEdit) {
        payload.user_id = user.id;
      }

      // 1. Upload photo first to prevent orphaned records if upload fails
      let imageUrl = null;
      if (imageFile) {
        const uploadData = new FormData();
        uploadData.append('file', imageFile);
        uploadData.append('context', 'animal_photo');

        const selectedSpecies = species.find(s => s.id.toString() === form.species_id?.toString());
        const sNameLower = selectedSpecies?.name?.toLowerCase() || '';
        if (sNameLower.includes('canino') || sNameLower.includes('perro')) {
          uploadData.append('expected_species', 'dog');
        } else if (sNameLower.includes('felino') || sNameLower.includes('gato')) {
          uploadData.append('expected_species', 'cat');
        }

        setIsAnalyzingIA(true);
        const uploadRes = await api.post(
          '/upload',
          uploadData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }
        );
        setIsAnalyzingIA(false);
        imageUrl = uploadRes.data.url;
      }

      // 2. Save or update the animal data
      let animalId: number;

      if (isEdit && id) {
        await animalService.update(
          Number(id),
          payload
        );
        animalId = Number(id);
      } else {
        const res =
          await animalService.create(payload);
        const data = res.data as AnimalResponse;
        const responseData =
          'data' in data ? data.data : data;
        animalId = responseData.id;
      }

      // 3. Attach photo to the animal
      if (imageUrl) {
        await api.post(
          `/animals/${animalId}/photos`,
          {
            urls: [imageUrl],
            cover_index: 0,
          }
        );
      }

      refreshAnimals?.();
      navigate(`${basePath}/animals`);
    } catch (err) {
      setIsAnalyzingIA(false);
      const apiError = err as ApiError;
      setError(
        apiError.response?.data?.message ||
          'Error al guardar'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="relative min-h-screen bg-transparent p-4 sm:p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#3484A5]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-sky-200/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto">
        <motion.button
          whileHover={{ x: -3 }}
          whileTap={{ scale: 0.97 }}
          type="button"
          className="mb-5 flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/60 text-slate-700 hover:bg-white shadow-lg shadow-slate-200/40 font-semibold"
          onClick={() =>
            navigate(`${basePath}/animals`)
          }
        >
          <ArrowLeft size={18} />
          Volver
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] p-5 sm:p-6 shadow-2xl shadow-[#3484A5]/20 mb-5"
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl -translate-x-1/2 translate-y-1/2" />
          </div>

          <div className="relative flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 border border-white/20 text-white shadow-lg shrink-0">
              {isEdit ? (
                <PawPrint size={24} />
              ) : (
                <Sparkles size={24} />
              )}
            </div>

            <div className="flex-1">
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-white/70">
                Registro municipal
              </p>

              <h1 className="mt-1 text-xl sm:text-2xl font-black text-white tracking-tight">
                {isEdit
                  ? 'Editar Expediente Clínico'
                  : 'Registrar Nueva Mascota'}
              </h1>

              <p className="text-white/80 text-xs sm:text-sm mt-0.5 font-medium">
                {isEdit
                  ? 'Actualización de datos oficiales del animal.'
                  : 'Complete el expediente para el registro municipal.'}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white/80 backdrop-blur-xl rounded-[32px] shadow-xl shadow-slate-200/40 border border-white/60 p-5 md:p-8"
        >
          {tempImageSrc && (
            <ImageCropperModal
              isOpen={showCropper}
              onClose={() => {
                setShowCropper(false);
                setTempImageSrc(null);
              }}
              imageSrc={tempImageSrc}
              onCropComplete={handleCropComplete}
              aspect={4 / 3}
            />
          )}

          <AlertDialog
            isOpen={!!error}
            message={error}
            variant={error.includes('Validación de IA') ? 'ai' : 'danger'}
            onConfirm={() => setError('')}
          />

          <form
            onSubmit={handleSubmit}
            className="space-y-8"
          >
            {!isEdit && !isCitizen && !isInstitutional && (
              <section className="rounded-3xl border border-slate-200 bg-slate-50/70 p-5">
                <SectionHeader
                  icon={UserCheck}
                  title="Responsable Legal"
                  subtitle="Seleccione el ciudadano propietario del registro."
                />

                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel>
                      Buscar Propietario *
                    </FieldLabel>
                    <UserSearchSelect
                      value={form.user_id}
                      onChange={(userId) =>
                        setForm((f) => ({
                          ...f,
                          user_id: userId,
                        }))
                      }
                      required
                    />
                  </div>
                </div>
              </section>
            )}

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <SectionHeader
                icon={Camera}
                title="Fotografia Identificativa"
                subtitle="Agregue una imagen clara para reconocer al animal."
              />

              <div className="mt-5">
                <div
                  className={`group relative overflow-hidden rounded-3xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center ${
                    imagePreview
                      ? 'border-transparent bg-transparent'
                      : 'min-h-[220px] border-slate-200 bg-slate-50 hover:border-[#3484A5]/40 hover:bg-[#3484A5]/5 p-8'
                  }`}
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                  onDragOver={(e) =>
                    e.preventDefault()
                  }
                  onDrop={(e) => {
                    e.preventDefault();

                    const file =
                      e.dataTransfer.files[0];

                    if (file) {
                      const fakeEvent = {
                        target: { files: [file] },
                      } as unknown as React.ChangeEvent<HTMLInputElement>;

                      handleImageSelect(fakeEvent);
                    }
                  }}
                >
                  {imagePreview ? (
                    <div className="w-full relative">
                      <img
                        src={imagePreview}
                        alt="Vista previa"
                        className="w-full aspect-[4/3] sm:aspect-[16/9] object-cover rounded-3xl border border-slate-100 shadow-lg"
                      />

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeImage();
                        }}
                        className="absolute top-4 right-4 bg-rose-500 hover:bg-rose-600 text-white border-none rounded-2xl w-11 h-11 flex items-center justify-center cursor-pointer shadow-lg transition-transform hover:scale-105"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 mb-4 text-[#3484A5] group-hover:scale-105 transition-all duration-300">
                        <Upload size={28} />
                      </div>

                      <p className="text-slate-700 font-bold text-base mb-1">
                        Haz clic o arrastra la foto aqui
                      </p>

                      <p className="text-slate-500 font-medium text-xs text-center">
                        JPG, PNG o WebP. Maximo 5MB.
                      </p>
                    </>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <SectionHeader
                icon={Fingerprint}
                title="Identificacion Principal"
                subtitle="Datos basicos que identifican al animal dentro del sistema."
              />

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <FieldLabel>Nombre *</FieldLabel>
                  <input
                    className={fieldClass}
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    maxLength={100}
                    placeholder="Ej: Firulais"
                  />
                </div>

                <div>
                  <FieldLabel>Sexo *</FieldLabel>
                  <select
                    className={fieldClass}
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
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
                  </select>
                </div>

                <div>
                  <FieldLabel>Especie *</FieldLabel>
                  <select
                    className={fieldClass}
                    name="species_id"
                    value={form.species_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">
                      Seleccionar...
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

                <div>
                  <div className="flex justify-between items-end mb-2">
                    <label className="block text-sm font-semibold text-slate-700">Raza</label>
                    {form.species_id && !isCitizen && (
                      <button 
                        type="button" 
                        onClick={() => setShowBreedModal(true)}
                        className="text-xs text-[var(--moss-dark)] font-bold hover:underline flex items-center gap-1"
                      >
                        ¿No encuentras tu raza? Créala aquí
                      </button>
                    )}
                  </div>
                  <select
                    className={fieldClass}
                    name="breed_id"
                    value={form.breed_id || ''}
                    onChange={handleChange}
                    disabled={!form.species_id}
                  >
                    <option value="">
                      Sin especificar
                    </option>
                    {breeds.map((b) => (
                      <option
                        key={b.id}
                        value={b.id}
                      >
                        {b.name}
                      </option>
                    ))}
                  </select>
                  
                  {form.species_id && (
                    <div className="mt-2 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          const mestizo = breeds.find(b => b.name.toLowerCase().includes('mestiz'));
                          if (mestizo) {
                            setForm(f => ({ ...f, breed_id: mestizo.id }));
                          } else {
                            window.alert('No se encontró la raza "Mestizo" en esta especie. Un administrador debe crearla primero.');
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 text-amber-700 border border-amber-200 hover:from-amber-100 hover:to-orange-100 transition shadow-sm hover:shadow-md"
                      >
                        <span className="text-sm">🐾</span> 
                        ¿Es mestizo? Seleccionar rápido
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <SectionHeader
                icon={Activity}
                title="Caracteristicas Fisicas y Clinicas"
                subtitle="Informacion descriptiva para control y seguimiento."
              />

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <FieldLabel>
                    Fecha de Nacimiento
                  </FieldLabel>
                  <input
                    className={fieldClass}
                    type="date"
                    name="birth_date"
                    max={new Date().toISOString().split('T')[0]}
                    value={form.birth_date || ''}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <FieldLabel>
                    Edad Aproximada
                  </FieldLabel>
                  <input
                    className={fieldClass}
                    name="approximate_age"
                    value={
                      form.approximate_age || ''
                    }
                    onChange={handleChange}
                    placeholder="Ej: 2 anos y 3 meses"
                  />
                </div>

                <div>
                  <FieldLabel>
                    Color predominante
                  </FieldLabel>
                  <input
                    className={fieldClass}
                    name="color"
                    value={form.color || ''}
                    onChange={handleChange}
                    placeholder="Ej: Blanco con manchas negras"
                  />
                </div>

                <div>
                  <FieldLabel>Tamano</FieldLabel>
                  <select
                    className={fieldClass}
                    name="size"
                    value={form.size || ''}
                    onChange={handleChange}
                  >
                    <option value="">
                      Seleccionar...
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

                <div className="md:col-span-2">
                  <FieldLabel>
                    Estado Reproductivo
                  </FieldLabel>
                  <select
                    className={fieldClass}
                    name="reproductive_status"
                    value={
                      form.reproductive_status || ''
                    }
                    onChange={handleChange}
                  >
                    <option value="">
                      Seleccionar...
                    </option>
                    <option value="INTACT">
                      Intacto
                    </option>
                    <option value="SPAYED">
                      Esterilizada
                    </option>
                    <option value="NEUTERED">
                      Castrado
                    </option>
                    <option value="UNKNOWN">
                      Desconocido
                    </option>
                  </select>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <SectionHeader
                icon={AlignLeft}
                title="Detalles Adicionales"
                subtitle="Observaciones utiles para identificar o atender al animal."
              />

              <div className="mt-5 grid grid-cols-1 gap-5">
                <div>
                  <FieldLabel>
                    Caracteristicas Distintivas
                  </FieldLabel>
                  <textarea
                    className={fieldClass}
                    name="distinctive_features"
                    rows={3}
                    value={
                      form.distinctive_features ||
                      ''
                    }
                    onChange={handleChange}
                    placeholder="Separar por comas. Ej: Ojo derecho azul, cicatriz en lomo"
                  />
                </div>

                <div>
                  <FieldLabel>
                    Notas Clinicas
                  </FieldLabel>
                  <textarea
                    className={fieldClass}
                    name="notes"
                    rows={3}
                    value={form.notes || ''}
                    onChange={handleChange}
                    placeholder="Informacion adicional relevante..."
                  />
                </div>
              </div>
            </section>

            <div className="sticky bottom-0 bg-white/90 backdrop-blur-xl pt-4 pb-1 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3 border-t border-slate-200">
              <button
                type="button"
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-medium hover:bg-slate-100 transition"
                onClick={() =>
                  navigate(`${basePath}/animals`)
                }
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] text-white font-semibold shadow-lg shadow-[#3484A5]/20 hover:opacity-95 transition disabled:opacity-50"
                disabled={saving}
              >
                {isAnalyzingIA ? <Sparkles size={18} className="animate-pulse" /> : <Save size={18} />}
                {isAnalyzingIA 
                  ? 'Analizando imagen con IA...'
                  : saving
                    ? 'Procesando...'
                    : isEdit
                      ? 'Guardar Cambios'
                      : 'Completar Registro'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>

      {showBreedModal && (() => {
        const selectedSpecies = species.find(s => s.id.toString() === form.species_id?.toString());
        const speciesName = selectedSpecies?.name || 'la especie';
        const sNameLower = selectedSpecies?.name.toLowerCase() || '';
        let placeholder = 'Ej: Golden Retriever';
        if (sNameLower.includes('gato') || sNameLower.includes('felino')) placeholder = 'Ej: Persa, Siamés';
        else if (sNameLower.includes('perro') || sNameLower.includes('canino')) placeholder = 'Ej: Golden Retriever, Bulldog';
        else if (selectedSpecies) placeholder = `Ej: Raza de ${selectedSpecies.name}`;

        return (
          <Modal 
            isOpen={showBreedModal} 
            onClose={() => {
              setShowBreedModal(false);
              setNewBreedName('');
            }} 
            title={`Crear Nueva Raza: ${speciesName}`}
          >
          <div className="p-1">
            <p className="text-sm text-slate-500 mb-4">
              Ingresa el nombre de la nueva raza para la especie seleccionada.
            </p>
            <form onSubmit={handleCreateBreed} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre de la Raza</label>
                <input 
                  autoFocus
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--moss-dark)]"
                  value={newBreedName}
                  onChange={e => setNewBreedName(e.target.value)}
                  placeholder={placeholder}
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <button 
                  type="button" 
                  onClick={() => {
                    setShowBreedModal(false);
                    setNewBreedName('');
                  }} 
                  className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={creatingBreed || !newBreedName.trim()}
                  className="px-6 py-2 bg-[var(--moss-dark)] text-white rounded-xl hover:bg-[var(--moss-light)] transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {creatingBreed ? 'Guardando...' : 'Guardar Raza'}
                </button>
              </div>
            </form>
          </div>
        </Modal>
        );
      })()}
    </div>
  );
}

