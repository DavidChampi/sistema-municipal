import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Info, XCircle, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface AlertDialogProps {
  isOpen: boolean;
  title?: string;
  message: string;
  onConfirm: () => void;
  confirmLabel?: string;
  variant?: 'danger' | 'warning' | 'info' | 'ai';
}

export default function AlertDialog({
  isOpen,
  title,
  message,
  onConfirm,
  confirmLabel = 'Entendido',
  variant = 'danger'
}: AlertDialogProps) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={onConfirm}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm overflow-hidden bg-white rounded-3xl shadow-2xl shadow-slate-900/20 border border-white/60"
      >
        <div className="p-6">
          <div className="flex flex-col items-center text-center gap-4">
            <div className={`flex shrink-0 items-center justify-center w-16 h-16 rounded-full shadow-inner ${
              variant === 'danger' ? 'bg-rose-50 text-rose-500 border border-rose-100' :
              variant === 'warning' ? 'bg-orange-50 text-orange-500 border border-orange-100' :
              variant === 'ai' ? 'bg-[#F0C84F]/10 text-[#F0C84F] border border-[#F0C84F]/20' :
              'bg-[#3484A5]/10 text-[#3484A5] border border-[#3484A5]/20'
            }`}>
              {variant === 'warning' ? <AlertCircle size={32} /> :
               variant === 'danger' ? <XCircle size={32} /> : 
               variant === 'ai' ? <Sparkles size={32} /> :
               <Info size={32} />}
            </div>
            <div>
              <h3 className="text-[17px] font-black text-slate-800 tracking-tight">
                {title || (
                  variant === 'danger' ? 'Ocurrió un Error' : 
                  variant === 'warning' ? 'Advertencia' : 
                  variant === 'ai' ? 'Aviso del Sistema IA' :
                  'Información'
                )}
              </h3>
              <p className="mt-2.5 text-[14px] text-slate-600 font-medium leading-relaxed">
                {message}
              </p>
            </div>
          </div>
        </div>
        
        <div className="p-4 bg-slate-50/80 border-t border-slate-100/60 flex justify-center">
          <button
            onClick={onConfirm}
            className={`w-full py-3 px-4 text-[14px] font-bold text-white rounded-xl shadow-sm transition-all hover:shadow-md active:scale-[0.98] ${
              variant === 'danger' ? 'bg-rose-500 hover:bg-rose-600' :
              variant === 'warning' ? 'bg-[#2CA792] hover:bg-[#2CA792]/90' :
              variant === 'ai' ? 'bg-[#F0C84F] hover:bg-[#F0C84F]/90 text-slate-800' :
              'bg-[#3484A5] hover:bg-[#2C7290]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
