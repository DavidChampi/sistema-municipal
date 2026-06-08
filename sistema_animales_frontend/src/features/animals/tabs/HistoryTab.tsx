import { useState, useEffect } from 'react';
import { animalService } from '../services';
import type { AnimalHistory } from '../types';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import EmptyState from '../../../shared/components/EmptyState';
import { Clock, Info, User, Activity, FileText, Heart, Syringe, Stethoscope, CalendarHeart } from 'lucide-react';

const typeConfig: Record<string, { label: string, color: string, bg: string, icon: any }> = {
  DATA: { label: 'Datos', color: 'text-indigo-600', bg: 'bg-indigo-50', icon: FileText },
  STATUS: { label: 'Estado', color: 'text-amber-600', bg: 'bg-amber-50', icon: Activity },
  VACCINE: { label: 'Vacuna', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: Syringe },
  PROCEDURE: { label: 'Procedimiento', color: 'text-blue-600', bg: 'bg-blue-50', icon: Stethoscope },
  ADOPTION: { label: 'Adopción', color: 'text-pink-600', bg: 'bg-pink-50', icon: Heart },
  MEDICAL_PROCEDURE: { label: 'Proc. Médico', color: 'text-cyan-600', bg: 'bg-cyan-50', icon: Stethoscope },
};

export default function HistoryTab({ animalId }: { animalId: number }) {
  const [history, setHistory] = useState<AnimalHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    animalService.history(animalId)
      .then(r => {
        const dataAny = r.data as any;
        const allHistory = Array.isArray(dataAny) ? dataAny : dataAny.data || [];
        setHistory(allHistory);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [animalId]);

  if (loading) return <LoadingSpinner />;
  if (!history.length) return <EmptyState message="No hay registros en el historial." />;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-4 md:p-5 shadow-sm">
      <div className="relative border-l-2 border-slate-100 ml-3 space-y-2 pb-2">
        {history.map(h => {
          let config = typeConfig[h.change_type] || { label: h.change_type, color: 'text-slate-600', bg: 'bg-slate-50', icon: Info };
          
          if (h.change_type === 'DATA' && h.description.startsWith('Asistió a la campaña:')) {
            config = { label: 'Campaña', color: 'text-violet-600', bg: 'bg-violet-50', icon: CalendarHeart };
          }
          
          const Icon = config.icon;
          
          return (
            <div key={h.id} className="relative pl-6 py-1">
              <div className={`absolute -left-[13px] top-2 h-6 w-6 rounded-full border-2 border-white ${config.bg} ${config.color} flex items-center justify-center shadow-sm z-10`}>
                <Icon size={12} strokeWidth={3} />
              </div>
              
              <div className="group flex flex-col md:flex-row md:items-center justify-between gap-1.5 md:gap-3 bg-transparent hover:bg-slate-50 rounded-xl px-3 py-2 -ml-3 transition-colors border border-transparent hover:border-slate-100">
                <div className="flex flex-col md:flex-row md:items-center gap-1.5 md:gap-3 flex-1 min-w-0">
                  <span className={`px-2 py-0.5 rounded flex-shrink-0 text-[10px] font-bold uppercase tracking-wide w-fit ${config.bg} ${config.color}`}>
                    {config.label}
                  </span>
                  <p className="text-sm text-slate-700 font-medium leading-snug truncate whitespace-normal md:whitespace-nowrap">
                    {h.description}
                  </p>
                </div>
                
                <div className="flex items-center gap-3 text-[11px] font-bold text-slate-400 whitespace-nowrap shrink-0 pt-1 md:pt-0">
                  {h.registered_by && (
                    <span className="flex items-center gap-1" title={`${h.registered_by.first_name} ${h.registered_by.last_name}`}>
                      <User size={11} className="text-slate-300" />
                      <span className="truncate max-w-[80px] md:max-w-[120px] text-slate-500">{h.registered_by.first_name}</span>
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Clock size={11} className="text-slate-300" />
                    {new Date(h.created_at).toLocaleString('es-PE', {
                      dateStyle: 'short',
                      timeStyle: 'short'
                    })}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
