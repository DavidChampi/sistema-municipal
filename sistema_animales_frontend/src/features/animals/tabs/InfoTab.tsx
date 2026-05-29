import type { Animal } from '../types';
import { 
  ClipboardList, User, Tag, 
  Ruler, Palette, Calendar, Scissors, Clock, 
  Activity, Hash, Info, UserCircle, Mail, Phone
} from 'lucide-react';

const sizeLabel: Record<string, string> = { SMALL: 'Pequeño', MEDIUM: 'Mediano', LARGE: 'Grande', GIANT: 'Gigante' };
const reproLabel: Record<string, string> = { INTACT: 'Intacto', SPAYED: 'Esterilizada', NEUTERED: 'Castrado', UNKNOWN: 'Desconocido' };
const genderLabel: Record<string, string> = { M: 'Macho', F: 'Hembra', UNKNOWN: 'Desconocido' };

export default function InfoTab({ animal }: { animal: Animal }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Columna Izquierda: Información General */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 shadow-sm p-5 md:p-7">
        <h3 className="text-[13px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-6">
          <ClipboardList size={16} /> Ficha Técnica
        </h3>

        <div className="flex flex-col gap-5 px-1">
          <div className="flex items-center gap-4">
            <div className="w-9 h-9 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
              <Hash size={16} />
            </div>
            <div className="flex-1">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Especie y Raza</div>
              <div className="text-[14px] font-semibold text-slate-700">{animal.species?.name || '—'} • {animal.breed?.name || 'Mestizo'}</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-9 h-9 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
              <User size={16} />
            </div>
            <div className="flex-1 grid grid-cols-2 gap-4">
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Sexo</div>
                <div className="text-[14px] font-semibold text-slate-700">{animal.gender ? genderLabel[animal.gender] : 'Desc.'}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Tamaño</div>
                <div className="text-[14px] font-semibold text-slate-700">{animal.size ? sizeLabel[animal.size] : 'No especificado'}</div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-9 h-9 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
              <Palette size={16} />
            </div>
            <div className="flex-1">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Color Predominante</div>
              <div className="text-[14px] font-semibold text-slate-700">{animal.color || 'No especificado'}</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-9 h-9 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
              <Calendar size={16} />
            </div>
            <div className="flex-1 grid grid-cols-2 gap-4">
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Nacimiento</div>
                <div className="text-[14px] font-semibold text-slate-700">{animal.birth_date || 'No registrada'}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Edad Aprox.</div>
                <div className="text-[14px] font-semibold text-slate-700">{animal.approximate_age || '—'}</div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-9 h-9 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
              <Scissors size={16} />
            </div>
            <div className="flex-1">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Estado Reproductivo</div>
              <div className="text-[14px] font-semibold text-slate-700">{animal.reproductive_status ? reproLabel[animal.reproductive_status] : 'No especificado'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Columna Derecha: Propietario y Detalles */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        
        {/* Propietario (Contact Card Style) */}
        <div className="relative bg-white rounded-2xl border border-slate-100 shadow-sm p-1 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-r from-[#D8F3DC]/40 to-[var(--moss-light)]/20 z-0"></div>
          
          <div className="relative z-10 p-5 md:p-6">
            <h3 className="text-[12px] font-black text-[var(--moss-dark)] uppercase tracking-widest flex items-center gap-2 mb-4">
              <UserCircle size={15} /> Propietario Registrado
            </h3>

            {animal.owner ? (
              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-white text-[var(--moss-dark)] rounded-full flex items-center justify-center text-2xl font-black shadow-md border-[3px] border-white shrink-0 ring-1 ring-slate-100">
                    {animal.owner.first_name[0]}{animal.owner.last_name[0]}
                  </div>
                  <div>
                    <div className="text-[17px] font-black text-slate-800 leading-tight mb-1.5">{animal.owner.first_name} {animal.owner.last_name}</div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white border border-slate-200 rounded-md text-[10px] font-bold text-slate-500 uppercase tracking-widest shadow-sm">
                      DNI: {animal.owner.identity_document || 'S/N'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-1.5 pt-4 border-t border-slate-100">
                  <a href={`mailto:${animal.owner.email}`} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors group">
                    <div className="w-9 h-9 rounded-full bg-[var(--moss-light)]/20 flex items-center justify-center text-[var(--moss-dark)] group-hover:bg-[var(--moss-dark)] group-hover:text-white transition-colors shadow-sm shrink-0">
                      <Mail size={16} />
                    </div>
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Correo Electrónico</span>
                      <span className="text-[13px] font-semibold text-slate-700 truncate">{animal.owner.email}</span>
                    </div>
                  </a>
                  
                  {/* Si el backend retorna phone en el objeto owner, lo mostramos (opcional, fallback visual) */}
                  {(animal.owner as any).phone && (
                    <a href={`tel:${(animal.owner as any).phone}`} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors group">
                      <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-slate-800 group-hover:text-white transition-colors shadow-sm shrink-0">
                        <Phone size={16} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Teléfono</span>
                        <span className="text-[13px] font-semibold text-slate-700">{(animal.owner as any).phone}</span>
                      </div>
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-slate-400 bg-white/50 p-4 rounded-xl border border-dashed border-slate-200 mt-2">
                <Info size={20} className="shrink-0" />
                <span className="text-[13px] font-semibold">Animal sin propietario asignado en el sistema.</span>
              </div>
            )}
          </div>
        </div>

        {/* Rasgos y Notas */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 md:p-7">
          <h3 className="text-[13px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-5">
            <Tag size={16} /> Notas y Rasgos
          </h3>

          <div className="space-y-5">
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Rasgos Distintivos</div>
              {animal.distinctive_features ? (
                <div className="flex flex-wrap gap-1.5">
                  {animal.distinctive_features.split(/[,]+/).map((feature, i) => {
                    const f = feature.trim();
                    if (!f) return null;
                    return (
                      <span key={i} className="bg-slate-50 border border-slate-200 text-slate-600 px-2.5 py-1 rounded-md text-[11px] font-bold">
                        {f}
                      </span>
                    );
                  })}
                </div>
              ) : (
                <div className="text-[13px] text-slate-400 font-medium">Ninguno registrado.</div>
              )}
            </div>

            {animal.notes && (
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Notas Clínicas</div>
                <div className="text-[13px] text-slate-600 font-medium leading-relaxed bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                  {animal.notes}
                </div>
              </div>
            )}
            
            {animal.death_reason && (
              <div className="bg-red-50 p-3 rounded-xl border border-red-100 mt-2">
                <div className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-1">Causa de Fallecimiento</div>
                <div className="text-[13px] font-bold text-red-800">{animal.death_reason}</div>
                {animal.death_date && <div className="text-[11px] font-semibold text-red-400 mt-1">{animal.death_date}</div>}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
