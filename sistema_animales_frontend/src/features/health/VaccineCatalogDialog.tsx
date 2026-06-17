import { useState, useEffect } from 'react';
import { Syringe, Plus, Check } from 'lucide-react';
import api from '../../api/axios';

type SpeciesItem = {
  id: number;
  name: string;
};

export type VaccineItem = {
  id?: number;
  name: string;
  description?: string;
  species?: {
    id: number;
    name: string;
  };
};

type ApiError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

export default function VaccineCatalogForm({ onSuccess, editItem, onCancel }: { onSuccess?: () => void; editItem?: VaccineItem | null; onCancel?: () => void; }) {
  const [speciesList, setSpeciesList] = useState<SpeciesItem[]>([]);
  const [form, setForm] = useState({ name: '', description: '', species_id: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (editItem) {
      setForm({
        name: editItem.name || '',
        description: editItem.description || '',
        species_id: editItem.species?.id?.toString() || ''
      });
    } else {
      setForm({ name: '', description: '', species_id: '' });
    }
  }, [editItem]);
  useEffect(() => {
    api.get<SpeciesItem[]>('/catalogs/species')
      .then(res => setSpeciesList(res.data))
      .catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim()) return;
    setSaving(true);
    setError('');
    setSuccess('');
    
    const payload = {
      ...form,
      name: form.name.toUpperCase(),
      description: form.description.toUpperCase(),
      species_id: form.species_id === '' ? null : form.species_id
    };

    try {
      if (editItem && editItem.id) {
        await api.put(`/catalogs/vaccines/${editItem.id}`, payload);
        setSuccess('VACUNA ACTUALIZADA CORRECTAMENTE');
      } else {
        await api.post('/catalogs/vaccines', payload);
        setForm({ name: '', description: '', species_id: '' });
        setSuccess('VACUNA REGISTRADA CORRECTAMENTE');
      }
      if (onSuccess) onSuccess();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.response?.data?.message || 'Error al guardar la vacuna.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
        <Syringe size={16} className="text-emerald-600" />
        <h4 className="font-black text-xs text-slate-800 uppercase tracking-wider">{editItem ? 'EDICIÓN DE VACUNA BASE' : 'REGISTRO DE VACUNA BASE'}</h4>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-6">
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">NOMBRE OFICIAL</label>
          <input 
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs uppercase font-bold focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all" 
            value={form.name} 
            onChange={e => setForm({ ...form, name: e.target.value })} 
            placeholder="EJ: ANTIRRÁBICA" 
            required 
          />
        </div>
        <div className="md:col-span-6">
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">ESPECIE DESTINO</label>
          <select 
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs uppercase font-bold text-slate-700 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all" 
            value={form.species_id} 
            onChange={e => setForm({ ...form, species_id: e.target.value })}
          >
            <option value="">UNIVERSAL (TODAS)</option>
            {speciesList.map(s => <option key={s.id} value={s.id}>{s.name.toUpperCase()}</option>)}
          </select>
        </div>
        <div className="md:col-span-12">
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">DESCRIPCIÓN</label>
          <textarea 
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs uppercase font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all resize-none" 
            rows={2}
            value={form.description} 
            onChange={e => setForm({ ...form, description: e.target.value })} 
            placeholder="EJ: DOSIS ANUAL..." 
            required 
          />
        </div>
        <div className="md:col-span-12 flex justify-end gap-3">
           {onCancel && (
             <button type="button" onClick={onCancel} className="text-slate-500 font-bold px-4 text-[10px] uppercase tracking-widest hover:bg-slate-100 rounded-lg">
               Cancelar
             </button>
           )}
           <button className="bg-[var(--moss-dark)] hover:bg-[#20362b] text-white font-bold h-[34px] px-6 rounded-lg flex items-center justify-center gap-1.5 shadow-sm text-[10px] uppercase tracking-widest disabled:opacity-50 transition-colors" type="submit" disabled={saving}>
             {editItem ? <><Check size={14} /> ACTUALIZAR</> : <><Plus size={14} /> REGISTRAR</>}
           </button>
        </div>
      </div>
      {error && <p className="text-rose-500 text-[10px] font-black uppercase tracking-widest mt-3">{error}</p>}
      {success && <p className="text-emerald-600 text-[10px] font-black uppercase tracking-widest mt-3">{success}</p>}
    </form>
  );
}
