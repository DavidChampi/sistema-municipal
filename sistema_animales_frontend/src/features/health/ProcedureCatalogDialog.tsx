import { useState, useEffect } from 'react';
import { Activity, Plus, Check } from 'lucide-react';
import api from '../../api/axios';

type ApiError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

export type ProcedureItem = {
  id?: number;
  name: string;
  description?: string;
  requires_detail?: boolean;
};

export default function ProcedureCatalogForm({ onSuccess, editItem, onCancel }: { onSuccess?: () => void; editItem?: ProcedureItem | null; onCancel?: () => void; }) {
  const [form, setForm] = useState({ name: '', description: '', requires_detail: false });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (editItem) {
      setForm({
        name: editItem.name || '',
        description: editItem.description || '',
        requires_detail: !!editItem.requires_detail
      });
    } else {
      setForm({ name: '', description: '', requires_detail: false });
    }
  }, [editItem]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim()) return;
    setSaving(true);
    setError('');
    setSuccess('');
    
    try {
      const payload = {
        ...form,
        name: form.name.toUpperCase(),
        description: form.description.toUpperCase(),
      };

      if (editItem && editItem.id) {
        await api.put(`/catalogs/procedure-types/${editItem.id}`, payload);
        setSuccess('PROCEDIMIENTO ACTUALIZADO CORRECTAMENTE');
      } else {
        await api.post('/catalogs/procedure-types', payload);
        setForm({ name: '', description: '', requires_detail: false });
        setSuccess('PROCEDIMIENTO REGISTRADO CORRECTAMENTE');
      }
      if (onSuccess) onSuccess();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.response?.data?.message || 'Error al guardar el procedimiento.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
        <Activity size={16} className="text-blue-600" />
        <h4 className="font-black text-xs text-slate-800 uppercase tracking-wider">{editItem ? 'EDICIÓN DE TIPO DE PROCEDIMIENTO' : 'REGISTRO DE TIPO DE PROCEDIMIENTO'}</h4>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-12">
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">NOMBRE OFICIAL</label>
          <input 
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs uppercase font-bold focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" 
            value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} 
            placeholder="EJ: DESPARASITACIÓN, CIRUGÍA" required 
          />
        </div>
        
        <div className="md:col-span-12">
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">DESCRIPCIÓN</label>
          <textarea 
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs uppercase font-medium focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-none" 
            rows={2}
            value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} 
            placeholder="DETALLES DEL PROCEDIMIENTO..." required
          />
        </div>

        <div className="md:col-span-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 pt-3">
          <label className="flex items-center gap-2 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input
                type="checkbox"
                checked={form.requires_detail}
                onChange={e => setForm({ ...form, requires_detail: e.target.checked })}
                className="peer w-4 h-4 appearance-none rounded border border-slate-300 checked:bg-blue-600 checked:border-blue-600 focus:ring-2 focus:ring-blue-600/20 cursor-pointer transition-all"
              />
              <Check size={10} className="absolute text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" />
            </div>
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">EXIGIR DETALLE OBLIGATORIO</span>
          </label>

          <div className="w-full sm:w-auto flex justify-end gap-3">
             {onCancel && (
               <button type="button" onClick={onCancel} className="text-slate-500 font-bold px-4 text-[10px] uppercase tracking-widest hover:bg-slate-100 rounded-lg">
                 Cancelar
               </button>
             )}
             <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-[34px] px-6 rounded-lg flex items-center justify-center gap-1.5 shadow-sm text-[10px] uppercase tracking-widest disabled:opacity-50 transition-colors" type="submit" disabled={saving}>
                {editItem ? <><Check size={14} /> ACTUALIZAR</> : <><Plus size={14} /> REGISTRAR</>}
             </button>
          </div>
        </div>
      </div>
      {error && <p className="text-rose-500 text-[10px] font-black uppercase tracking-widest mt-3">{error}</p>}
      {success && <p className="text-emerald-600 text-[10px] font-black uppercase tracking-widest mt-3">{success}</p>}
    </form>
  );
}
