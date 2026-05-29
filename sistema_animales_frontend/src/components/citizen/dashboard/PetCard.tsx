import type { FC } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';

export interface Pet {
  id: string;
  name: string;
  species: 'dog' | 'cat' | 'other';
  photo?: string;
  vaccinationStatus: 'ok' | 'warning' | 'expired';
  nextVaccineDate?: Date;
}

interface PetCardProps {
  pet: Pet;
}

const statusConfig = {
  ok: { label: 'Al día', icon: ShieldCheck, color: '#7C9E87', bg: '#EDF2EE' },
  warning: { label: 'Por vencer', icon: ShieldAlert, color: '#E8A857', bg: '#FDF6ED' },
  expired: { label: 'Vencido', icon: ShieldX, color: '#D4826A', bg: '#F9EBE7' },
};

const PetCard: FC<PetCardProps> = ({ pet }) => {
  const config = statusConfig[pet.vaccinationStatus];
  const isExpired = pet.vaccinationStatus === 'expired';

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: "0 20px 40px rgba(0,0,0,0.08)" }}
      className="group relative cursor-pointer overflow-hidden rounded-3xl bg-white p-4 shadow-sm border border-[#FAF7F2] transition-colors hover:border-transparent flex items-center gap-4"
    >
      <div className="relative h-16 w-16 overflow-hidden rounded-2xl bg-[#FAF7F2] flex-shrink-0 border-2 border-white shadow-sm">
        {pet.photo ? (
          <img src={pet.photo} alt={pet.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#D4826A]">
            <span className="text-xl font-bold">{pet.name.charAt(0).toUpperCase()}</span>
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="truncate text-lg font-bold text-[#3D3530]">{pet.name}</h3>
        <p className="text-sm text-[#8B7D76] capitalize">{pet.species === 'dog' ? 'Perro' : pet.species === 'cat' ? 'Gato' : 'Otro'}</p>
      </div>

      <motion.div
        animate={isExpired ? { scale: [1, 1.05, 1] } : {}}
        transition={isExpired ? { repeat: Infinity, duration: 2 } : {}}
        className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
        style={{ backgroundColor: config.bg, color: config.color }}
      >
        <config.icon size={14} />
        <span className="hidden sm:inline">{config.label}</span>
      </motion.div>
    </motion.div>
  );
};

export default PetCard;
