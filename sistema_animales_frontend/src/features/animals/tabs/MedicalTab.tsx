import { useState, useEffect, useCallback, useMemo } from 'react';
import { Plus, Trash2, Syringe, Stethoscope, Clock, ShieldCheck, HeartPulse, Edit2 } from 'lucide-react';
import { vaccinationService, procedureService, catalogService } from '../services';
import type { Vaccination, HealthProcedure } from '../types';
import type { ProcedureType } from '../../../shared/types/common';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import EmptyState from '../../../shared/components/EmptyState';
import Modal from '../../../shared/components/Modal';
import { useAuth } from '../../../context/AuthContext';

type MedicalRecord = {
  id: string; // e.g. "v-1" or "p-2"
  type: 'VACCINE' | 'PROCEDURE' | 'GENERAL';
  title: string;
  date: string; // ISO string for sorting
  description: string;
  notes: string;
  registeredBy: string;
  campaignId?: number;
  campaignTitle?: string;
  originalId: number;
};

const formatSafeDate = (dateStr: string) => {
  if (!dateStr) return '';
  return new Date(dateStr.substring(0, 10) + 'T12:00:00').toLocaleDateString('es-PE');
};

export default function MedicalTab({ animalId }: { animalId: number }) {
  const [vaccines, setVaccines] = useState<Vaccination[]>([]);
  const [procedures, setProcedures] = useState<HealthProcedure[]>([]);
  const [procedureTypes, setProcedureTypes] = useState<ProcedureType[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [showVaccineForm, setShowVaccineForm] = useState(false);
  const [showProcedureForm, setShowProcedureForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [vaccineForm, setVaccineForm] = useState({ vaccine_name: '', applied_at: '', next_dose_at: '', notes: '' });
  const [procedureForm, setProcedureForm] = useState({ procedure_type_id: '', performed_at: '', description: '', notes: '' });

  const [editVaccineId, setEditVaccineId] = useState<number | null>(null);
  const [editProcedureId, setEditProcedureId] = useState<number | null>(null);

  const { hasRole } = useAuth();
  const canManage = hasRole('ADMIN') || hasRole('VETERINARIAN') || hasRole('COORDINATOR');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [vRes, pRes] = await Promise.all([
        vaccinationService.list(animalId),
        procedureService.list(animalId)
      ]);
      setVaccines(vRes.data);
      setProcedures(pRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [animalId]);

  useEffect(() => {
    fetchData();
    catalogService.procedureTypes().then(r => setProcedureTypes(r.data));
  }, [fetchData]);

  const handleVaccineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editVaccineId) {
        await vaccinationService.update(animalId, editVaccineId, vaccineForm);
      } else {
        await vaccinationService.create(animalId, vaccineForm);
      }
      setShowVaccineForm(false);
      setEditVaccineId(null);
      setVaccineForm({ vaccine_name: '', applied_at: '', next_dose_at: '', notes: '' });
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleProcedureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editProcedureId) {
        await procedureService.update(animalId, editProcedureId, procedureForm);
      } else {
        await procedureService.create(animalId, procedureForm);
      }
      setShowProcedureForm(false);
      setEditProcedureId(null);
      setProcedureForm({ procedure_type_id: '', performed_at: '', description: '', notes: '' });
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (record: MedicalRecord) => {
    if (record.type === 'VACCINE') {
      const v = vaccines.find(vac => vac.id === record.originalId);
      if (v) {
        setVaccineForm({
          vaccine_name: v.vaccine_name,
          applied_at: v.applied_at.substring(0, 10),
          next_dose_at: v.next_dose_at ? v.next_dose_at.substring(0, 10) : '',
          notes: v.notes || ''
        });
        setEditVaccineId(v.id);
        setShowVaccineForm(true);
      }
    } else if (record.type === 'PROCEDURE') {
      const p = procedures.find(proc => proc.id === record.originalId);
      if (p) {
        setProcedureForm({
          procedure_type_id: p.procedure_type_id?.toString() || '',
          performed_at: p.performed_at.substring(0, 10),
          description: p.description || '',
          notes: p.notes || ''
        });
        setEditProcedureId(p.id);
        setShowProcedureForm(true);
      }
    }
  };

  const handleDelete = async (record: MedicalRecord) => {
    if (!confirm(`¿Eliminar este registro (${record.title})?`)) return;
    try {
      if (record.type === 'VACCINE') {
        await vaccinationService.delete(animalId, record.originalId);
      } else {
        await procedureService.delete(animalId, record.originalId);
      }
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const medicalHistory: MedicalRecord[] = useMemo(() => {
    const validVaccines = vaccines.filter(v => v.vaccine_name !== 'Vacuna de Campaña');
    
    const vRecords: MedicalRecord[] = validVaccines.map(v => ({
      id: `v-${v.id}`,
      type: 'VACCINE',
      title: v.vaccine_name,
      date: v.applied_at,
      description: v.next_dose_at ? `Próxima dosis recomendada: ${formatSafeDate(v.next_dose_at)}` : 'Vacuna aplicada correctamente.',
      notes: v.notes || '',
      registeredBy: v.registered_by ? `${v.registered_by.first_name} ${v.registered_by.last_name}` : 'Sistema',
      campaignId: v.campaign_id,
      campaignTitle: v.campaign?.title,
      originalId: v.id,
    }));

    const pRecords: MedicalRecord[] = procedures.map(p => ({
      id: `p-${p.id}`,
      type: 'PROCEDURE',
      title: p.procedure_type?.name || 'Procedimiento Clínico',
      date: p.performed_at,
      description: p.description || 'Procedimiento clínico realizado sin descripción adicional.',
      notes: p.notes || '',
      registeredBy: p.registered_by ? `${p.registered_by.first_name} ${p.registered_by.last_name}` : 'Sistema',
      campaignId: (p as any).campaign_id,
      campaignTitle: p.campaign?.title,
      originalId: p.id,
    }));

    return [...vRecords, ...pRecords].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [vaccines, procedures]);

  if (loading) return <LoadingSpinner />;

  return (
    <>
      {canManage && (
        <div className="flex flex-wrap gap-3 mb-6 justify-end">
          <button 
            className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl font-bold hover:bg-emerald-100 transition shadow-sm" 
            onClick={() => { setEditVaccineId(null); setVaccineForm({ vaccine_name: '', applied_at: '', next_dose_at: '', notes: '' }); setShowVaccineForm(true); }}
          >
            <Plus size={16} /> Registrar Vacuna
          </button>
          <button 
            className="flex items-center gap-2 px-4 py-2 bg-sky-50 text-sky-700 border border-sky-200 rounded-xl font-bold hover:bg-sky-100 transition shadow-sm" 
            onClick={() => { setEditProcedureId(null); setProcedureForm({ procedure_type_id: '', performed_at: '', description: '', notes: '' }); setShowProcedureForm(true); }}
          >
            <Plus size={16} /> Registrar Procedimiento
          </button>
        </div>
      )}

      {medicalHistory.length === 0 ? (
        <EmptyState message="No hay atenciones médicas registradas." />
      ) : (
        <div className="space-y-4">
          {medicalHistory.map((record) => {
            const isVaccine = record.type === 'VACCINE';
            const isProcedure = record.type === 'PROCEDURE';
            const isGeneral = record.type === 'GENERAL';

            const borderColor = isVaccine ? 'bg-emerald-400' : isProcedure ? 'bg-sky-400' : 'bg-purple-400';
            const iconBubbleClass = isVaccine ? 'bg-emerald-100 text-emerald-600' : isProcedure ? 'bg-sky-100 text-sky-600' : 'bg-purple-100 text-purple-600';
            const Icon = isVaccine ? Syringe : isProcedure ? Stethoscope : HeartPulse;

            return (
              <div 
                key={record.id} 
                className="relative overflow-hidden bg-white rounded-2xl shadow-sm border border-slate-100 p-5 pl-16 transition hover:shadow-md"
              >
                {/* Decorative left border line */}
                <div className={`absolute top-0 bottom-0 left-0 w-2 ${borderColor}`} />
                
                {/* Icon bubble */}
                <div className={`absolute top-5 left-4 w-10 h-10 -ml-1 rounded-full flex items-center justify-center border-2 border-white shadow-sm ${iconBubbleClass}`}>
                  <Icon size={20} />
                </div>

                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-lg font-black text-slate-800">{record.title}</h3>
                      {record.campaignTitle && (
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-black uppercase tracking-wider">
                          Campaña: {record.campaignTitle}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">
                      <span className="flex items-center gap-1"><Clock size={12} /> Fecha: {formatSafeDate(record.date)}</span>
                      <span className="flex items-center gap-1"><ShieldCheck size={12} /> Aplicado por: {record.registeredBy}</span>
                      <span className="flex items-center gap-1"><Icon size={12} /> Tipo: {isVaccine ? 'Vacuna' : isProcedure ? 'Procedimiento' : 'General'}</span>
                    </div>

                    <p className="text-sm text-slate-600 mb-2 leading-relaxed">
                      {record.description}
                    </p>
                    {record.notes && (
                      <p className="text-sm italic text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <span className="font-semibold mr-1">Notas:</span> {record.notes}
                      </p>
                    )}
                  </div>

                  {canManage && (
                    <div className="flex flex-col sm:flex-row items-center gap-2 shrink-0">
                      <button 
                        className="w-10 h-10 flex items-center justify-center rounded-xl text-sky-500 hover:bg-sky-50 hover:text-sky-700 transition" 
                        onClick={() => handleEdit(record)} 
                        title="Editar Registro"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        className="w-10 h-10 flex items-center justify-center rounded-xl text-rose-400 hover:bg-rose-50 hover:text-rose-600 transition" 
                        onClick={() => handleDelete(record)} 
                        title="Eliminar Registro"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Vaccine Form Modal */}
      <Modal isOpen={showVaccineForm} onClose={() => { setShowVaccineForm(false); setEditVaccineId(null); setVaccineForm({ vaccine_name: '', applied_at: '', next_dose_at: '', notes: '' }); }} title={editVaccineId ? "Editar Vacuna" : "Registrar Vacuna"} size="md">
        <form onSubmit={handleVaccineSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Nombre de la Vacuna *</label>
            <input 
              className="w-full rounded-xl border-slate-200 focus:border-[#3484A5] focus:ring focus:ring-[#3484A5]/20" 
              value={vaccineForm.vaccine_name} 
              onChange={e => setVaccineForm(f => ({ ...f, vaccine_name: e.target.value.toUpperCase() }))} 
              required 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Fecha *</label>
              <input 
                className="w-full rounded-xl border-slate-200 focus:border-[#3484A5] focus:ring focus:ring-[#3484A5]/20" 
                type="date" 
                value={vaccineForm.applied_at} 
                onChange={e => setVaccineForm(f => ({ ...f, applied_at: e.target.value }))} 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Próxima Dosis</label>
              <input 
                className="w-full rounded-xl border-slate-200 focus:border-[#3484A5] focus:ring focus:ring-[#3484A5]/20" 
                type="date" 
                value={vaccineForm.next_dose_at} 
                onChange={e => setVaccineForm(f => ({ ...f, next_dose_at: e.target.value }))} 
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Notas</label>
            <textarea 
              className="w-full rounded-xl border-slate-200 focus:border-[#3484A5] focus:ring focus:ring-[#3484A5]/20" 
              rows={3} 
              value={vaccineForm.notes} 
              onChange={e => setVaccineForm(f => ({ ...f, notes: e.target.value }))} 
            />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition" onClick={() => setShowVaccineForm(false)}>Cancelar</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar Vacuna'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Procedure Form Modal */}
      <Modal isOpen={showProcedureForm} onClose={() => { setShowProcedureForm(false); setEditProcedureId(null); setProcedureForm({ procedure_type_id: '', performed_at: '', description: '', notes: '' }); }} title={editProcedureId ? "Editar Procedimiento" : "Registrar Procedimiento"} size="md">
        <form onSubmit={handleProcedureSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Tipo de Procedimiento *</label>
            <select 
              className="w-full rounded-xl border-slate-200 focus:border-[#3484A5] focus:ring focus:ring-[#3484A5]/20" 
              value={procedureForm.procedure_type_id} 
              onChange={e => setProcedureForm(f => ({ ...f, procedure_type_id: e.target.value }))} 
              required
            >
              <option value="">Seleccionar...</option>
              {procedureTypes.map(pt => <option key={pt.id} value={pt.id}>{pt.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Fecha *</label>
            <input 
              className="w-full rounded-xl border-slate-200 focus:border-[#3484A5] focus:ring focus:ring-[#3484A5]/20" 
              type="date" 
              value={procedureForm.performed_at} 
              onChange={e => setProcedureForm(f => ({ ...f, performed_at: e.target.value }))} 
              required 
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Descripción</label>
            <textarea 
              className="w-full rounded-xl border-slate-200 focus:border-[#3484A5] focus:ring focus:ring-[#3484A5]/20" 
              rows={3} 
              value={procedureForm.description} 
              onChange={e => setProcedureForm(f => ({ ...f, description: e.target.value }))} 
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Notas (opcional)</label>
            <textarea 
              className="w-full rounded-xl border-slate-200 focus:border-[#3484A5] focus:ring focus:ring-[#3484A5]/20" 
              rows={2} 
              value={procedureForm.notes} 
              onChange={e => setProcedureForm(f => ({ ...f, notes: e.target.value }))} 
            />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition" onClick={() => setShowProcedureForm(false)}>Cancelar</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold transition" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar Procedimiento'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
