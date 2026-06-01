import { useNavigate } from 'react-router-dom';
import Modal from '../../shared/components/Modal';
import { LogIn, UserPlus, Shield } from 'lucide-react';

interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
}

export default function AuthPromptModal({ isOpen, onClose, message }: AuthPromptModalProps) {
  const navigate = useNavigate();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Acceso Restringido"
      size="sm"
    >
      <div className="flex flex-col gap-6 text-center py-4">
        <div className="bg-[#EAF5FA] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2 text-[#3484A5]">
          <Shield size={32} />
        </div>
        
        <p className="text-[#0B1E2A] text-lg font-medium leading-relaxed px-2">
          {message || 'Para participar o realizar esta acción, necesitas ser un ciudadano registrado en el sistema de la Municipalidad.'}
        </p>

        <div className="flex flex-col gap-3 mt-4">
          <button
            onClick={() => navigate('/login')}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#2CA792] to-[#248F7D] hover:from-[#25907D] hover:to-[#1E7666] text-white py-3.5 px-4 rounded-xl font-bold transition-all shadow-[0_4px_12px_rgba(44,167,146,0.3)] hover:shadow-[0_6px_16px_rgba(44,167,146,0.4)] hover:-translate-y-0.5"
          >
            <LogIn size={20} />
            Iniciar Sesión
          </button>
          
          <button
            onClick={() => navigate('/register')}
            className="w-full flex items-center justify-center gap-2 bg-[#F2F9FC] border border-[#3484A5]/20 hover:bg-[#EAF5FA] text-[#0B1E2A] py-3.5 px-4 rounded-xl font-bold transition-all hover:-translate-y-0.5"
          >
            <UserPlus size={20} />
            Crear nueva cuenta
          </button>
        </div>
      </div>
    </Modal>
  );
}
