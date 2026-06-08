import { useState, useEffect } from 'react';
import { animalService, vaccinationService } from '../services';
import type { AnimalHistory, Vaccination } from '../types';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import EmptyState from '../../../shared/components/EmptyState';
import { Scissors, Calendar, ShieldCheck } from 'lucide-react';

type PetCareRecord = {
  id: string;
  title: string;
  date: string;
  registeredBy?: string;
  description: string;
  source: 'history' | 'legacy_vaccine';
};

export default function PetCareTab({ animalId }: { animalId: number }) {
  const [records, setRecords] = useState<PetCareRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      animalService.history(animalId),
      vaccinationService.list(animalId)
    ])
      .then(([historyRes, vaccinesRes]) => {
        const dataAny = historyRes.data as any;
        const allHistory = Array.isArray(dataAny) ? dataAny : dataAny.data || [];
        const allVaccines = Array.isArray(vaccinesRes.data) ? vaccinesRes.data : [];

        // Filtramos SOLO las asistencias a campañas generales del historial nuevo
        const careHistory: PetCareRecord[] = allHistory
          .filter((h: any) => h.change_type === 'DATA' && h.description.startsWith('Asistió a la campaña:'))
          .map((h: any) => ({
            id: `h-${h.id}`,
            title: h.description.replace('Asistió a la campaña:', '').replace('.', '').trim(),
            date: h.created_at,
            registeredBy: h.registered_by ? `${h.registered_by.first_name} ${h.registered_by.last_name}` : undefined,
            description: 'Participación en campaña sin procedimientos médicos o vacunas específicas registradas. Ideal para cortes de pelo, limpieza, empadronamiento, etc.',
            source: 'history'
          }));

        // Recuperamos los registros antiguos que se guardaron erróneamente como vacunas genéricas
        const legacyCare: PetCareRecord[] = allVaccines
          .filter(v => v.vaccine_name === 'Vacuna de Campaña')
          .map(v => ({
            id: `v-${v.id}`,
            title: v.campaign?.title || 'Campaña General (Legado)',
            date: v.applied_at,
            registeredBy: v.registered_by ? `${v.registered_by.first_name} ${v.registered_by.last_name}` : undefined,
            description: 'Participación en campaña registrada (Registro migrado de versión anterior).',
            source: 'legacy_vaccine'
          }));

        const combined = [...careHistory, ...legacyCare].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );

        setRecords(combined);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [animalId]);

  if (loading) return <LoadingSpinner />;
  
  if (!records.length) {
    return <EmptyState message="No hay asistencias a campañas generales registradas." />;
  }

  return (
    <div className="space-y-4">
      {records.map(r => (
          <div 
            key={r.id} 
            className="relative overflow-hidden bg-white rounded-2xl shadow-sm border border-slate-100 p-5 pl-16 transition hover:shadow-md"
          >
            {/* Decorative left border line */}
            <div className="absolute top-0 bottom-0 left-0 w-2 bg-pink-400" />
            
            {/* Icon bubble */}
            <div className="absolute top-5 left-4 w-10 h-10 -ml-1 rounded-full flex items-center justify-center border-2 border-white shadow-sm bg-pink-100 text-pink-600">
              <Scissors size={20} />
            </div>

            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="text-lg font-black text-slate-800">{r.title}</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-black uppercase tracking-wider">
                    Asistencia General
                  </span>
                </div>
                
                <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">
                  <span className="flex items-center gap-1"><Calendar size={12} /> Fecha: {new Date(r.date).toLocaleDateString('es-PE')}</span>
                  {r.registeredBy && (
                    <span className="flex items-center gap-1"><ShieldCheck size={12} /> Registrado por: {r.registeredBy}</span>
                  )}
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {r.description}
                </p>
              </div>
            </div>
          </div>
        ))}
    </div>
  );
}
