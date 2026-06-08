import { X, Printer, Cpu } from 'lucide-react';
import type { Animal } from '../types';
import escudoBlanco from '../../../assets/ESCUDO BLANCO.png';

interface AnimalCarnetProps {
  animal: Animal;
  onClose: () => void;
}

export default function AnimalCarnet({ animal, onClose }: AnimalCarnetProps) {
  const handlePrint = () => {
    window.print();
  };

  const photoUrl = typeof animal.cover_photo === 'string'
    ? animal.cover_photo
    : animal.cover_photo?.url || (animal.photos && animal.photos.length > 0 ? animal.photos[0].url : null);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      {/* Botonera superior */}
      <div className="absolute top-24 right-8 flex gap-3 print:hidden">
        <button onClick={handlePrint} className="bg-white text-slate-800 hover:bg-slate-100 px-4 py-2 rounded-xl font-bold flex items-center gap-2 shadow-lg transition-transform hover:scale-105">
          <Printer size={18} /> Imprimir Carnet
        </button>
        <button onClick={onClose} className="bg-rose-500 text-white hover:bg-rose-600 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-transform hover:scale-105">
          <X size={20} />
        </button>
      </div>

      {/* Tarjeta de Identificación - Proporción CR80 (ID Card) */}
      <div 
        className="carnet-container bg-white rounded-xl shadow-2xl overflow-hidden relative border border-slate-300" 
        style={{ width: '450px', height: '284px', display: 'flex', flexDirection: 'column' }}
      >
        {/* Patrón de seguridad de fondo (Guilloche style) */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{
          backgroundImage: `repeating-linear-gradient(45deg, #3484A5 0, #3484A5 1px, transparent 0, transparent 50%), repeating-linear-gradient(-45deg, #3484A5 0, #3484A5 1px, transparent 0, transparent 50%)`,
          backgroundSize: '20px 20px'
        }}></div>
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
          <span className="text-[120px] font-black uppercase text-[#3484A5]">SIRACOM</span>
        </div>

        {/* Cabecera */}
        <div className="h-[60px] bg-gradient-to-r from-[#1b4e65] via-[#2A7593] to-[#3484A5] relative z-10 flex items-center px-4 justify-between border-b-4 border-amber-400">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm p-1">
              <img src={escudoBlanco} alt="Logo" className="w-full h-full object-contain" style={{ filter: 'brightness(0) saturate(100%) invert(38%) sepia(50%) saturate(635%) hue-rotate(154deg) brightness(91%) contrast(93%)' }} />
            </div>
            <div className="text-white">
              <h1 className="text-[9px] font-bold tracking-[0.1em] text-white/80 uppercase m-0 leading-tight">República del Perú</h1>
              <h2 className="text-[13px] font-black tracking-wide uppercase m-0 leading-tight">Municipalidad de San Jerónimo</h2>
            </div>
          </div>
          <div className="text-right">
            <h3 className="text-[11px] font-black text-amber-300 uppercase tracking-widest leading-tight">Carnet de</h3>
            <h3 className="text-[13px] font-black text-white uppercase tracking-widest leading-tight">Identidad</h3>
          </div>
        </div>

        {/* Cuerpo del Carnet */}
        <div className="flex-1 flex px-4 py-4 gap-4 relative z-10">
          
          {/* Foto (Retrato) */}
          <div className="w-[85px] h-[115px] bg-white rounded-lg border-2 border-slate-200 shadow-sm overflow-hidden shrink-0 relative">
            {photoUrl ? (
              <img src={photoUrl} alt={animal.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-300">
                <span className="text-4xl leading-none">🐾</span>
                <span className="text-[8px] font-bold mt-2">SIN FOTO</span>
              </div>
            )}
            {/* Holograma simulado sobre la foto */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-transparent mix-blend-overlay"></div>
          </div>

          {/* Datos Personales */}
          <div className="flex-1 flex flex-col justify-between pt-1">
            
            <div className="mb-2 border-b border-slate-200 pb-2 relative">
              <span className="absolute top-0 right-0 text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                {animal.species?.name || 'Mascota'}
              </span>
              <div className="text-[8px] font-black text-[#3484A5] uppercase tracking-widest leading-none mb-0.5">Nombre de la Mascota</div>
              <div className="text-[20px] font-black text-slate-800 leading-none uppercase tracking-tight">{animal.name}</div>
            </div>

            <div className="grid grid-cols-2 gap-x-2 gap-y-3">
              <div>
                <div className="text-[8px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Raza</div>
                <div className="text-[11px] font-bold text-slate-800 uppercase leading-none truncate">{animal.breed?.name || 'Mestizo'}</div>
              </div>
              <div>
                <div className="text-[8px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Sexo</div>
                <div className="text-[11px] font-bold text-slate-800 uppercase leading-none">{animal.gender === 'M' ? 'Macho' : 'Hembra'}</div>
              </div>
              <div>
                <div className="text-[8px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Color</div>
                <div className="text-[11px] font-bold text-slate-800 uppercase leading-none truncate">{animal.color}</div>
              </div>
              <div>
                <div className="text-[8px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">F. Registro</div>
                <div className="text-[11px] font-bold text-slate-800 uppercase leading-none">
                  {new Date(animal.created_at).toLocaleDateString('es-PE')}
                </div>
              </div>
            </div>

            <div className="mt-3 bg-slate-50 border border-slate-200 rounded-md p-1.5 pl-2">
              <div className="text-[8px] font-bold text-[#3484A5] uppercase tracking-wider mb-0.5">Propietario / DNI</div>
              <div className="text-[11px] font-bold text-slate-800 uppercase leading-none truncate">
                {animal.owner ? `${animal.owner.first_name} ${animal.owner.last_name}` : 'Sin Propietario'} 
                <span className="text-slate-500 font-medium ml-1">({animal.owner?.identity_document || '—'})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Zona Inferior: Código y Firmas */}
        <div className="h-[40px] px-4 pb-3 flex items-end justify-between relative z-10 shrink-0">
          <div className="text-[8px] text-slate-400 font-medium uppercase tracking-widest">
            SIRACOM <br/> Válido a nivel distrital
          </div>
          
          <div className="flex flex-col items-center">
            <div 
              className="text-slate-800 leading-none" 
              style={{ 
                fontFamily: "'Libre Barcode 39', cursive", 
                fontSize: '32px',
                transform: 'scaleY(0.8)'
              }}
            >
              *{animal.municipal_code}*
            </div>
            <div className="text-[9px] font-black tracking-[0.2em] text-slate-700 uppercase mt-[-4px]">
              ID: {animal.municipal_code}
            </div>
          </div>
        </div>

        {/* Estilos de Impresión Optimizados */}
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Libre+Barcode+39&display=swap');
          
          @media print {
            body * { visibility: hidden; }
            .carnet-container, .carnet-container * { visibility: visible; }
            
            /* Configuramos la hoja de impresión para impresoras de Fotochecks/PVC (CR80) */
            @page {
              margin: 0;
              size: 86mm 54mm;
            }
            
            .carnet-container {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              transform: scale(0.722) !important; /* Ajusta los 450px a los 86mm exactos (325px) */
              transform-origin: top left !important;
              box-shadow: none !important;
              border: none !important; /* Quitamos bordes para impresión a sangre (bordes exactos) */
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            /* Ocultamos fondos y otros modales para que no estorben la impresión */
            .fixed.inset-0 {
              background: transparent !important;
            }
          }
        `}</style>
      </div>
    </div>
  );
}
