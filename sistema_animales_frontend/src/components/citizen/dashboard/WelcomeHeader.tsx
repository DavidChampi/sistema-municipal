import type { FC } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface User {
  first_name?: string;
  name?: string;
  document_number?: string;
}

interface WelcomeHeaderProps {
  user: User | null;
}

const WelcomeHeader: FC<WelcomeHeaderProps> = ({ user }) => {
  const userName = user?.first_name || user?.name || 'Ciudadano';
  const initials = userName.slice(0, 2).toUpperCase();
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative mb-8 p-6 overflow-hidden rounded-3xl bg-[#FAF7F2] shadow-sm">
      <div className="absolute inset-0 z-0">
        <svg className="absolute -right-20 -top-20 h-64 w-64 text-[#7C9E87] opacity-10" fill="currentColor" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <path d="M45.7,-76.4C58.9,-69.3,69,-55.4,75.4,-40.4C81.8,-25.4,84.4,-9.4,81.6,5.3C78.9,20,70.9,33.5,60.6,44.7C50.2,55.9,37.6,64.8,23.3,71.5C8.9,78.2,-7,82.6,-21.8,79.5C-36.5,76.4,-50,65.8,-61.8,53.2C-73.6,40.6,-83.8,25.9,-86.6,9.9C-89.4,-6,-84.9,-23.3,-75.4,-36.5C-65.9,-49.7,-51.5,-58.9,-37.6,-65.4C-23.7,-71.9,-10.3,-75.7,2.8,-80C15.9,-84.2,32.5,-83.4,45.7,-76.4Z" transform="translate(100 100)" />
        </svg>
      </div>

      <div className="relative z-10 flex items-center gap-6">
        <motion.div 
          initial={{ scale: shouldReduceMotion ? 1 : 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-[#D4826A] bg-white text-xl font-bold text-[#3D3530]"
        >
          {initials}
        </motion.div>
        
        <div>
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="text-2xl md:text-3xl font-bold text-[#3D3530] mb-1 font-sans"
            style={{ fontFamily: "'Nunito', 'Plus Jakarta Sans', system-ui, sans-serif" }}
          >
            Hola, {userName} 👋
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-[#8B7D76]"
          >
            Cuidá a tus mascotas desde acá
          </motion.p>
          {user?.document_number && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="mt-2 inline-block text-xs text-[#8B7D76] opacity-70"
            >
              DNI: {user.document_number}
            </motion.span>
          )}
        </div>
      </div>
    </div>
  );
};

export default WelcomeHeader;
