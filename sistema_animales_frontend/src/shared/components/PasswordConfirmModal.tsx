import { useState } from 'react';
import Modal from './Modal';
import { ShieldAlert, KeyRound } from 'lucide-react';

interface PasswordConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (password: string) => void;
  title?: string;
  description?: string;
  isLoading?: boolean;
}

export default function PasswordConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirmar Acción',
  description = 'Esta es una acción destructiva. Por favor, ingresa tu contraseña para confirmar.',
  isLoading = false,
}: PasswordConfirmModalProps) {
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim()) {
      onConfirm(password);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setPassword('');
        onClose();
      }}
      title=""
      size="sm"
    >
      <form onSubmit={handleSubmit} className="px-2 pb-2 pt-6 flex flex-col items-center text-center">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
          <ShieldAlert className="text-red-500 w-8 h-8" />
        </div>
        
        <h3 className="text-lg font-bold text-slate-800 mb-2">{title}</h3>
        <p className="text-sm text-slate-500 mb-6">{description}</p>

        <div className="w-full text-left mb-6">
          <label className="flex items-center gap-2 text-xs font-bold text-slate-600 mb-2 ml-1">
            <KeyRound size={14} className="text-slate-400" />
            TU CONTRASEÑA
          </label>
          <input
            type="password"
            autoFocus
            required
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition-all focus:bg-white focus:border-red-400 focus:ring-4 focus:ring-red-400/15 outline-none placeholder:text-slate-300"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="w-full flex gap-3">
          <button
            type="button"
            onClick={() => {
              setPassword('');
              onClose();
            }}
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!password.trim() || isLoading}
            className="flex-1 px-4 py-3 rounded-xl bg-red-500 text-white text-sm font-bold hover:bg-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Verificando...' : 'Confirmar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
