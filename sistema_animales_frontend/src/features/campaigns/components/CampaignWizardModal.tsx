import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Megaphone,
  MapPin,
  Activity,
  Info,
  Calendar,
  Clock,
  Type,
  ClipboardList,
  Users,
  Dog,
  Syringe,
  FileText,
  AlertTriangle,
  Plus,
  ArrowRight,
  ArrowLeft,
  Save,
  CheckCircle2,
  Image as ImageIcon,
  X
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import html2canvas from 'html2canvas';

import Modal from '../../../shared/components/Modal';
import { catalogService } from '../../catalogs/services';
import type { Species } from '../../catalogs/types';
import type { CampaignFormData } from '../types';
import api from '../../../api/axios';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import CampaignFlyerPreview from './CampaignFlyerPreview';

interface CampaignWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  editId: number | null;
  initialData: CampaignFormData;
  onSubmit: (data: CampaignFormData) => Promise<void>;
  types: any[];
  speciesList: Species[];
  procedureTypes: any[];
  vaccineCatalogs: any[];
  onTypesUpdated: () => void;
}

const steps = [
  { id: 1, title: 'Información', icon: Megaphone },
  { id: 2, title: 'Logística', icon: MapPin },
  { id: 3, title: 'Clínica', icon: Activity },
  { id: 4, title: 'Detalles', icon: Info },
];

function FieldLabel({ children, icon: Icon }: { children: React.ReactNode; icon?: LucideIcon }) {
  return (
    <label className="mb-1.5 flex items-center gap-2 text-[11px] font-black tracking-wider text-slate-500 uppercase">
      {Icon && <Icon size={14} className="text-[#3484A5]" />}
      {children}
    </label>
  );
}

export default function CampaignWizardModal({
  isOpen,
  onClose,
  editId,
  initialData,
  onSubmit,
  types,
  speciesList,
  procedureTypes,
  vaccineCatalogs,
  onTypesUpdated
}: CampaignWizardModalProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState<CampaignFormData>(initialData);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Flyer Image State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedBackground, setSelectedBackground] = useState<string>('bg1');
  const [isUploading, setIsUploading] = useState(false);

  // Type creation state
  const [isCreatingType, setIsCreatingType] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [isSavingType, setIsSavingType] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(initialData);
      setCurrentStep(1);
      setError('');
      setSelectedBackground('bg1');
      setIsCreatingType(false);
    }
  }, [isOpen, initialData]);

  const handleCreateType = async () => {
    if (!newTypeName.trim()) return;
    setIsSavingType(true);
    try {
      const res = await catalogService.createCampaignType({ name: newTypeName.trim().toUpperCase() });
      await onTypesUpdated();
      setForm(current => ({ ...current, campaign_type_id: String(res.data.id) }));
      setIsCreatingType(false);
      setNewTypeName('');
    } catch (error) {
      console.error(error);
      alert('Error al crear el tipo.');
    } finally {
      setIsSavingType(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          setSelectedBackground(reader.result.toString());
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const validateStep = (step: number) => {
    if (step === 1) {
      if (!form.title) return 'El título es obligatorio.';
      if (!form.campaign_type_id) return 'El tipo de campaña es obligatorio.';
      if (!form.scheduled_at) return 'La fecha y hora son obligatorias.';
    }
    return null;
  };

  const handleNext = () => {
    const stepError = validateStep(currentStep);
    if (stepError) {
      setError(stepError);
      return;
    }
    setError('');
    setCurrentStep(s => Math.min(s + 1, steps.length));
  };

  const handleBack = () => {
    setCurrentStep(s => Math.max(s - 1, 1));
    setError('');
  };

  const handleFinalSubmit = async () => {
    const stepError = validateStep(currentStep);
    if (stepError) {
      setError(stepError);
      return;
    }
    
    setSaving(true);
    setError('');
    
    try {
      let finalBannerUrl = form.banner_url;

      setIsUploading(true);
      const flyerElements = document.querySelectorAll('#flyer-capture-zone');
      const flyerElement = Array.from(flyerElements).find(el => (el as HTMLElement).offsetParent !== null) || flyerElements[0];
      if (flyerElement) {
        flyerElement.setAttribute('data-capture-target', 'true');
        try {
          // Capturar el flyer a tamaño real y alta definición
          const canvas = await html2canvas(flyerElement as HTMLElement, { 
            scale: 2, // 2x resolution for Ultra HD (2160x2700)
            useCORS: true,
            backgroundColor: null,
            onclone: (clonedDoc) => {
              const el = clonedDoc.querySelector('[data-capture-target="true"]') as HTMLElement;
              if (el) {
                // Remover el escalado de previsualización (0.25x) para capturar en resolución nativa
                el.style.transform = 'none';
              }
            },
            ignoreElements: (element) => {
              if (element && element.classList && typeof element.classList.contains === 'function') {
                return element.classList.contains('flyer-hide-on-capture');
              }
              return false;
            }
          });
          const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9));
          if (blob) {
            const file = new File([blob], 'campaign-flyer.jpg', { type: 'image/jpeg' });
            const uploadData = new FormData();
            uploadData.append('file', file);
            uploadData.append('context', 'campaign_flyer');
            
            const uploadRes = await api.post('/upload', uploadData, {
              headers: { 'Content-Type': 'multipart/form-data' }
            });
            finalBannerUrl = uploadRes.data.url;
          } else {
            alert("No se pudo generar el flyer: La imagen resultante está vacía.");
          }
        } catch (captureErr: any) {
          console.error("Error capturando flyer:", captureErr);
          alert("Error técnico al capturar flyer: " + (captureErr.message || String(captureErr)));
        } finally {
          flyerElement.removeAttribute('data-capture-target');
        }
      } else {
        alert("Error: No se encontró la zona de captura del flyer visible en la pantalla.");
      }
      setIsUploading(false);

      await onSubmit({ ...form, banner_url: finalBannerUrl });
    } catch (err: any) {
      setIsUploading(false);
      setError(err.response?.data?.message || 'Error al guardar la campaña');
    } finally {
      setSaving(false);
    }
  };

  const fieldClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm outline-none focus:border-[#3484A5] focus:ring-2 focus:ring-[#3484A5]/20 transition-all";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editId ? 'Editar Campaña' : 'Nueva Campaña'}
      size="2xl"
      preventOverlayClose={true}
    >
      <div className="flex flex-col lg:flex-row gap-8 py-2 relative">
        {(saving || isUploading) && (
          <div className="absolute inset-[-22px] z-50 bg-white/70 backdrop-blur-[2px] flex flex-col items-center justify-center">
            <LoadingSpinner message={isUploading ? 'Generando Flyer Ultra HD...' : 'Guardando campaña...'} />
          </div>
        )}
        <div className="flex-1 w-full max-w-full overflow-hidden">
        {/* Stepper Progress */}
        <div className="mb-8 relative">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 -translate-y-1/2 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-gradient-to-r from-[#2CA792] to-[#3484A5]"
              initial={{ width: '0%' }}
              animate={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <div className="relative flex justify-between">
            {steps.map((step) => {
              const isCompleted = step.id < currentStep;
              const isActive = step.id === currentStep;
              return (
                <div key={step.id} className="flex flex-col items-center gap-2">
                  <motion.div 
                    className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm border-2 transition-colors duration-300 z-10 ${
                      isActive ? 'border-[#3484A5] bg-[#3484A5] text-white' : 
                      isCompleted ? 'border-[#2CA792] bg-[#2CA792] text-white' : 
                      'border-slate-200 bg-white text-slate-400'
                    }`}
                    animate={{ scale: isActive ? 1.1 : 1 }}
                  >
                    {isCompleted ? <CheckCircle2 size={20} /> : <step.icon size={18} />}
                  </motion.div>
                  <span className={`text-[10px] font-black uppercase tracking-wider ${isActive ? 'text-[#3484A5]' : isCompleted ? 'text-[#2CA792]' : 'text-slate-400'}`}>
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-sm font-bold flex items-center gap-2">
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        <div className="relative overflow-hidden min-h-[420px]">
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                {/* Flyer Background Selection */}
                <div className="mb-5">
                  <FieldLabel icon={ImageIcon}>Diseño del Flyer</FieldLabel>
                  <div className="grid grid-cols-4 gap-3 mt-2">
                    {['bg1', 'bg2', 'bg3'].map(bg => (
                      <button
                        key={bg}
                        type="button"
                        onClick={() => setSelectedBackground(bg)}
                        className={`relative aspect-[4/5] rounded-xl overflow-hidden border-2 transition-all ${
                          selectedBackground === bg 
                            ? 'border-[#3484A5] ring-2 ring-[#3484A5]/30 shadow-md scale-[1.02]' 
                            : 'border-slate-200 hover:border-[#3484A5]/50'
                        }`}
                      >
                        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(/src/assets/campaigns/${bg}.png)` }} />
                        {selectedBackground === bg && (
                          <div className="absolute inset-0 bg-[#3484A5]/30 flex items-center justify-center">
                            <div className="bg-white rounded-full p-1.5 shadow-md text-[#3484A5]">
                              <CheckCircle2 size={18} strokeWidth={3} />
                            </div>
                          </div>
                        )}
                      </button>
                    ))}

                    {/* Custom Background Upload Button */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={`relative aspect-[4/5] rounded-xl overflow-hidden border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all ${
                        selectedBackground.startsWith('data:image')
                          ? 'border-[#3484A5] ring-2 ring-[#3484A5]/30 shadow-md scale-[1.02] bg-[#3484A5]/5' 
                          : 'border-slate-300 hover:border-[#3484A5]/50 bg-slate-50'
                      }`}
                    >
                       {selectedBackground.startsWith('data:image') ? (
                          <>
                             <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${selectedBackground})` }} />
                             <div className="absolute inset-0 bg-[#3484A5]/30 flex items-center justify-center">
                               <div className="bg-white rounded-full p-1.5 shadow-md text-[#3484A5]">
                                 <CheckCircle2 size={18} strokeWidth={3} />
                               </div>
                             </div>
                          </>
                       ) : (
                          <>
                            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 transition-colors group-hover:bg-[#3484A5]/20 group-hover:text-[#3484A5]">
                              <Plus size={16} />
                            </div>
                            <span className="text-[10px] font-bold text-slate-500 uppercase px-2 text-center">Subir Fondo</span>
                          </>
                       )}
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handleImageSelect} 
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2 font-medium">El flyer se generará automáticamente con la información ingresada.</p>
                </div>

                <div>
                  <FieldLabel icon={Type}>Título de campaña *</FieldLabel>
                  <input
                    className={fieldClass}
                    value={form.title}
                    onChange={(e) => setForm(f => ({ ...f, title: e.target.value.toUpperCase() }))}
                    placeholder="Ej: GRAN CAMPAÑA DE VACUNACIÓN"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel icon={ClipboardList}>Tipo *</FieldLabel>
                    {isCreatingType ? (
                      <div className="flex flex-col gap-2">
                        <input
                          className={fieldClass}
                          value={newTypeName}
                          onChange={e => setNewTypeName(e.target.value.toUpperCase())}
                          placeholder="NUEVO (Ej: CENSO)"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="flex-1 py-1.5 rounded-lg border text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                            onClick={() => { setIsCreatingType(false); setNewTypeName(''); }}
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            className="flex-1 py-1.5 rounded-lg bg-[#3484A5] text-white text-[11px] font-bold"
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
                          onChange={(e) => setForm(f => ({ ...f, campaign_type_id: e.target.value }))}
                        >
                          <option value="">Seleccionar...</option>
                          {types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                        <button
                          type="button"
                          onClick={() => setIsCreatingType(true)}
                          className="mt-2 w-full flex items-center justify-center gap-1.5 bg-[#3484A5]/10 text-[#3484A5] py-2 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-[#3484A5]/20 transition"
                        >
                          <Plus size={14} /> Crear Nuevo Tipo
                        </button>
                      </>
                    )}
                  </div>

                  <div className="flex flex-col gap-4">
                    <div>
                      <FieldLabel icon={Calendar}>Fecha *</FieldLabel>
                      <input
                        className={fieldClass}
                        type="date"
                        value={form.scheduled_at ? form.scheduled_at.split('T')[0] : ''}
                        onChange={(e) => {
                          const date = e.target.value;
                          const time = form.scheduled_at ? (form.scheduled_at.split('T')[1]?.slice(0, 5) || '00:00') : '00:00';
                          setForm(f => ({ ...f, scheduled_at: `${date}T${time}` }));
                        }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <FieldLabel icon={Clock}>Hora Inicio *</FieldLabel>
                        <input
                          className={fieldClass}
                          type="time"
                          value={form.scheduled_at ? (form.scheduled_at.split('T')[1]?.slice(0, 5) || '') : ''}
                          onChange={(e) => {
                            const time = e.target.value;
                            const date = form.scheduled_at ? form.scheduled_at.split('T')[0] : new Date().toISOString().split('T')[0];
                            setForm(f => ({ ...f, scheduled_at: `${date}T${time}` }));
                          }}
                        />
                      </div>
                      <div>
                        <FieldLabel icon={Clock}>Hora Fin (Opc.)</FieldLabel>
                        <input
                          className={fieldClass}
                          type="time"
                          value={form.end_time ? form.end_time.slice(0,5) : ''}
                          onChange={(e) => {
                            setForm(f => ({ ...f, end_time: e.target.value || undefined }));
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div>
                  <FieldLabel icon={Dog}>Público Objetivo</FieldLabel>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                    {[
                      { id: 'PERROS Y GATOS', label: 'Ambas Especies', icon: Dog, color: 'sky' },
                      { id: 'CANINO', label: 'Solo Perros', icon: Dog, color: 'amber' },
                      { id: 'FELINO', label: 'Solo Gatos', icon: Dog, color: 'emerald' },
                      { id: 'TODAS LAS ESPECIES', label: 'Todas', icon: Users, color: 'purple' },
                    ].map(option => {
                      const isSelected = form.target_audience?.includes(option.id) || (!form.target_audience && option.id === 'PERROS Y GATOS');
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setForm(f => ({ ...f, target_audience: option.id === 'PERROS Y GATOS' ? 'PERROS Y GATOS' : `SOLO ${option.id}` }))}
                          className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
                            isSelected 
                              ? 'border-[#3484A5] bg-[#3484A5]/10 shadow-md scale-[1.02]' 
                              : 'border-slate-100 bg-white hover:border-[#3484A5]/30 hover:bg-slate-50'
                          }`}
                        >
                          <option.icon size={28} className={`mb-2 ${isSelected ? 'text-[#3484A5]' : 'text-slate-400'}`} />
                          <span className={`text-[11px] font-black uppercase text-center ${isSelected ? 'text-[#3484A5]' : 'text-slate-500'}`}>
                            {option.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <FieldLabel icon={MapPin}>Ubicación / Lugar</FieldLabel>
                    {form.location && form.location.trim().length > 3 && (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(form.location.trim() + ", San Jeronimo, Cusco")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] font-bold text-[#3484A5] hover:text-[#256B88] hover:underline flex items-center gap-1 bg-[#3484A5]/10 px-2 py-1 rounded-full mb-2 transition"
                      >
                        <MapPin size={12} />
                        Verificar en Maps
                      </a>
                    )}
                  </div>
                  <input
                    className={fieldClass}
                    value={form.location || ''}
                    onChange={(e) => setForm(f => ({ ...f, location: e.target.value.toUpperCase() }))}
                    placeholder="Ej: Plaza de Armas de San Juan"
                  />
                </div>

                <div>
                  <FieldLabel icon={Users}>Cupos Disponibles</FieldLabel>
                  <input
                    className={fieldClass}
                    type="number"
                    min="1"
                    value={form.capacity || ''}
                    onKeyDown={(e) => {
                      if (['e', 'E', '+', '-', '.', ','].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9]/g, '');
                      setForm(f => ({ ...f, capacity: val ? parseInt(val, 10).toString() : '' }));
                    }}
                    placeholder="Dejar vacío si es ilimitado"
                  />
                </div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="bg-sky-50/50 p-5 rounded-2xl border border-sky-100">
                  <div className="flex items-center justify-between mb-4">
                     <p className="text-sm text-sky-800 font-medium text-center flex-1">
                       Selecciona qué servicio clínico principal se brindará en esta campaña.
                     </p>
                     <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200">
                       <button type="button" onClick={() => setForm(f => ({ ...f, services_position: 'left' }))} className={`px-2 py-1 text-[10px] font-bold rounded transition-colors ${form.services_position === 'left' ? 'bg-[#3484A5] text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Izq</button>
                       <button type="button" onClick={() => setForm(f => ({ ...f, services_position: 'center' }))} className={`px-2 py-1 text-[10px] font-bold rounded transition-colors ${(form.services_position || 'center') === 'center' ? 'bg-[#3484A5] text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Centro</button>
                       <button type="button" onClick={() => setForm(f => ({ ...f, services_position: 'right' }))} className={`px-2 py-1 text-[10px] font-bold rounded transition-colors ${form.services_position === 'right' ? 'bg-[#3484A5] text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Der</button>
                     </div>
                  </div>
                  
                  <div className="space-y-5">
                    <div>
                      <FieldLabel icon={Activity}>Procedimiento Médico</FieldLabel>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {procedureTypes.map(p => {
                          const isSelected = form.procedure_type_ids?.includes(p.id);
                          return (
                            <label
                              key={p.id}
                              className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                                isSelected 
                                  ? 'border-[#3484A5] bg-[#3484A5]/10' 
                                  : 'border-slate-200 bg-white hover:border-[#3484A5]/40'
                              }`}
                            >
                              <div className="mt-0.5">
                                <input
                                  type="checkbox"
                                  className="w-4 h-4 text-[#3484A5] rounded border-slate-300 focus:ring-[#3484A5]"
                                  checked={isSelected || false}
                                  onChange={(e) => {
                                    const checked = e.target.checked;
                                    setForm(f => {
                                      const current = f.procedure_type_ids || [];
                                      return {
                                        ...f,
                                        procedure_type_ids: checked 
                                          ? [...current, p.id]
                                          : current.filter(id => id !== p.id)
                                      };
                                    });
                                  }}
                                />
                              </div>
                              <span className="text-[11px] font-bold text-slate-700 leading-tight">
                                {p.name}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center" aria-hidden="true">
                        <div className="w-full border-t border-slate-200"></div>
                      </div>
                      <div className="relative flex justify-center">
                        <span className="bg-sky-50/50 px-3 text-xs font-black uppercase text-slate-400">O también puedes agregar</span>
                      </div>
                    </div>

                    <div>
                      <FieldLabel icon={Syringe}>Vacuna a Aplicar</FieldLabel>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {vaccineCatalogs.map(v => {
                          const isSelected = form.vaccine_catalog_ids?.includes(v.id);
                          return (
                            <label
                              key={v.id}
                              className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                                isSelected 
                                  ? 'border-[#3484A5] bg-[#3484A5]/10' 
                                  : 'border-slate-200 bg-white hover:border-[#3484A5]/40'
                              }`}
                            >
                              <div className="mt-0.5">
                                <input
                                  type="checkbox"
                                  className="w-4 h-4 text-[#3484A5] rounded border-slate-300 focus:ring-[#3484A5]"
                                  checked={isSelected || false}
                                  onChange={(e) => {
                                    const checked = e.target.checked;
                                    setForm(f => {
                                      const current = f.vaccine_catalog_ids || [];
                                      return {
                                        ...f,
                                        vaccine_catalog_ids: checked 
                                          ? [...current, v.id]
                                          : current.filter(id => id !== v.id)
                                      };
                                    });
                                  }}
                                />
                              </div>
                              <span className="text-[11px] font-bold text-slate-700 leading-tight">
                                {v.name}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <FieldLabel icon={FileText}>Descripción Extensa</FieldLabel>
                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                       <button type="button" onClick={() => setForm(f => ({ ...f, note_position: 'left' }))} className={`px-2 py-1 text-[10px] font-bold rounded transition-colors ${form.note_position === 'left' ? 'bg-white shadow-sm text-[#3484A5]' : 'text-slate-500 hover:text-slate-700'}`}>Izquierda</button>
                       <button type="button" onClick={() => setForm(f => ({ ...f, note_position: 'center' }))} className={`px-2 py-1 text-[10px] font-bold rounded transition-colors ${(form.note_position || 'center') === 'center' ? 'bg-white shadow-sm text-[#3484A5]' : 'text-slate-500 hover:text-slate-700'}`}>Centro</button>
                       <button type="button" onClick={() => setForm(f => ({ ...f, note_position: 'right' }))} className={`px-2 py-1 text-[10px] font-bold rounded transition-colors ${form.note_position === 'right' ? 'bg-white shadow-sm text-[#3484A5]' : 'text-slate-500 hover:text-slate-700'}`}>Derecha</button>
                    </div>
                  </div>
                  <textarea
                    className={`${fieldClass} resize-none`}
                    rows={5}
                    value={form.description || ''}
                    onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Detalles sobre las actividades, beneficios o patrocinadores..."
                  />
                </div>

                <div>
                  <FieldLabel icon={AlertTriangle}>Requisitos para Asistir</FieldLabel>
                  <textarea
                    className={`${fieldClass} resize-none`}
                    rows={4}
                    value={form.requirements || ''}
                    onChange={(e) => setForm(f => ({ ...f, requirements: e.target.value }))}
                    placeholder="Ej: Ayuno de 12 horas, traer carnet anterior..."
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between mt-8 pt-4 border-t border-slate-100">
          <button
            type="button"
            className="px-5 py-2.5 rounded-xl text-slate-500 font-bold hover:bg-slate-50 transition flex items-center gap-2"
            onClick={currentStep === 1 ? onClose : handleBack}
            disabled={saving || isUploading}
          >
            {currentStep === 1 ? 'Cancelar' : <><ArrowLeft size={16} /> Atrás</>}
          </button>

          {currentStep < steps.length ? (
            <button
              type="button"
              className="px-6 py-2.5 rounded-xl bg-slate-800 text-white font-bold hover:bg-slate-700 transition shadow-lg flex items-center gap-2"
              onClick={handleNext}
            >
              Siguiente <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#3484A5] to-[#2CA792] text-white font-bold hover:shadow-xl hover:scale-[1.02] transition-all shadow-[#3484A5]/20 flex items-center gap-2 disabled:opacity-70"
              onClick={handleFinalSubmit}
              disabled={saving || isUploading}
            >
              {saving || isUploading ? (
                <><Save size={18} className="animate-pulse" /> Procesando...</>
              ) : (
                <><Save size={18} /> {editId ? 'Actualizar Campaña' : 'Publicar Campaña'}</>
              )}
            </button>
          )}
        </div>
        </div>

        {/* Live Flyer Preview (Hidden on mobile, visible on desktop) */}
        <div className="hidden lg:flex flex-col items-center justify-start w-[280px] xl:w-[320px] shrink-0 sticky top-0">
           <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
             <ImageIcon size={16} className="text-[#3484A5]" /> 
             Vista Previa del Flyer
           </h3>
           <div className="w-full bg-slate-100 p-3 rounded-3xl border border-slate-200 shadow-inner flex justify-center overflow-hidden">
             <CampaignFlyerPreview 
               data={{
                 title: form.title,
                 target_audience: form.target_audience,
                 scheduled_at: form.scheduled_at,
                 end_time: form.end_time,
                 location: form.location || '',
                 selectedBackground: selectedBackground,
                 description: form.description,
                 note_position: form.note_position || 'center',
                 services_position: form.services_position || 'center',
                 flyer_layout: form.flyer_layout,
                 services: [
                   ...(form.procedure_type_ids || []).map(id => procedureTypes.find(p => p.id === id)?.name).filter(Boolean)
                 ] as string[]
               }}
               onLayoutChange={(layout) => setForm(f => ({ ...f, flyer_layout: layout }))}
               scale={0.25} // Shrinks the 1080px canvas down to ~270px visually
             />
           </div>
        </div>
      </div>
    </Modal>
  );
}
