import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function FacebookStyleLoginModal({ isOpen, onClose }: Props) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-lg shadow-[0_4px_24px_rgba(0,0,0,0.15)] w-full max-w-[420px] relative overflow-hidden animate-in zoom-in-95 duration-200">
        <button 
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] text-[#606770] transition-colors"
        >
          <X size={20} />
        </button>
        
        <div className="pt-10 pb-8 px-8">
          <div className="w-16 h-16 bg-[#2CA792]/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#2CA792]"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
          <h2 className="text-[28px] font-black text-center text-[#0B1E2A] mb-4 leading-tight">
            Acceso <br/>Restringido
          </h2>
          
          <p className="text-center text-slate-600 text-[15px] mb-8 leading-relaxed px-2 font-medium">
            Únete a la comunidad de <span className="font-bold text-[#2CA792]">Bienestar Animal San Jerónimo</span> para interactuar con las publicaciones y ayudar a más animalitos.
          </p>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate('/login')}
              className="w-full bg-gradient-to-r from-[#2CA792] to-[#3484A5] hover:opacity-90 text-white font-bold text-[18px] py-3.5 rounded-xl shadow-md transition-all hover:-translate-y-0.5"
            >
              Iniciar sesión
            </button>

            <div className="flex items-center gap-4 my-2">
              <div className="h-[1px] bg-slate-200 flex-1"></div>
              <span className="text-[13px] text-slate-400 font-bold">O</span>
              <div className="h-[1px] bg-slate-200 flex-1"></div>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-slate-100 hover:bg-slate-200 text-[#0B1E2A] font-bold text-[17px] py-3.5 px-6 rounded-xl transition-all w-full border border-slate-200 hover:-translate-y-0.5"
              >
                Crear cuenta nueva
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
