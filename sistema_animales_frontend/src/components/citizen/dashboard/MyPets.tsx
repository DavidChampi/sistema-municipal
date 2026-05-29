import type { FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Dog } from 'lucide-react';
import PetCard from './PetCard';
import type { Pet } from './PetCard';

interface MyPetsProps {
  pets: Pet[];
  onAdd: () => void;
}

const MyPets: FC<MyPetsProps> = ({ pets, onAdd }) => {
  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#3D3530]">Mis Mascotas</h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onAdd}
          className="group flex items-center gap-2 rounded-full bg-[#E8A857] px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#d69645]"
        >
          <motion.div
            whileHover={{ rotate: 45 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Plus size={16} strokeWidth={3} />
          </motion.div>
          Agregar
        </motion.button>
      </div>

      <AnimatePresence>
        {pets.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-center rounded-3xl bg-white border border-dashed border-[#A8CBE0] py-12 text-center"
          >
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF7F2] text-[#A8CBE0]">
              <Dog size={32} />
            </div>
            <h3 className="mb-2 text-lg font-bold text-[#3D3530]">Aún no tenés mascotas</h3>
            <p className="text-[#8B7D76] max-w-sm">
              Registrá a tu primera mascota para gestionar sus turnos, vacunas y más.
            </p>
          </motion.div>
        ) : (
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 md:grid md:grid-cols-2 lg:grid-cols-3 -mx-4 px-4 md:mx-0 md:px-0 hide-scrollbar">
            {pets.map((pet, index) => (
              <motion.div
                key={pet.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="min-w-[85%] snap-center md:min-w-0 flex-shrink-0"
              >
                <PetCard pet={pet} />
              </motion.div>
            ))}
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: pets.length * 0.05 }}
              className="min-w-[85%] snap-center md:min-w-0 flex-shrink-0 flex items-center justify-center rounded-3xl border-2 border-dashed border-[#A8CBE0] bg-white/50 p-6 cursor-pointer hover:bg-white hover:border-[#7C9E87] transition-colors min-h-[100px]"
              onClick={onAdd}
            >
              <div className="flex flex-col items-center gap-2 text-[#8B7D76]">
                <Plus size={24} />
                <span className="text-sm font-bold">Agregar otra</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyPets;
