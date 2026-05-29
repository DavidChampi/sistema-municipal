import type { FC } from 'react';
import { motion } from 'framer-motion';
import { Dog, Calendar, AlertTriangle, FileText, Stethoscope, HeartHandshake, Flag, MapPin, Newspaper, Bell, PieChart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const actions = [
  { title: 'Salud Animal', icon: Stethoscope, route: '/app/health', color: '#7C9E87', bgHover: '#edf2ee' },
  { title: 'Adopciones', icon: HeartHandshake, route: '/app/adoptions', color: '#A8CBE0', bgHover: '#f0f6fa' },
  { title: 'Campañas', icon: Flag, route: '/app/campaigns', color: '#D4826A', bgHover: '#fdf3f0' },
  { title: 'Callejeros', icon: MapPin, route: '/app/stray', color: '#E8A857', bgHover: '#fdf6ed' },
  { title: 'Publicaciones', icon: Newspaper, route: '/app/posts', color: '#7C9E87', bgHover: '#edf2ee' },
  { title: 'Notificaciones', icon: Bell, route: '/app/notifications', color: '#A8CBE0', bgHover: '#f0f6fa' },
  { title: 'Reportes', icon: PieChart, route: '/app/reports', color: '#D4826A', bgHover: '#fdf3f0' },
  { title: 'Registrar Mascota', icon: Dog, route: '/app/animals/new', color: '#E8A857', bgHover: '#fdf6ed' },
];

const QuickActions: FC = () => {
  const navigate = useNavigate();

  return (
    <div className="mb-8">
      <h2 className="mb-4 text-xl font-bold text-[#3D3530]">Módulos y Servicios</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {actions.map((action, index) => (
          <motion.div
            key={action.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -4, backgroundColor: action.bgHover, boxShadow: "0 20px 40px rgba(0,0,0,0.08)" }}
            onClick={() => navigate(action.route)}
            className="group flex cursor-pointer flex-col items-center justify-center rounded-3xl bg-white p-6 text-center shadow-sm border border-[#FAF7F2] transition-colors"
          >
            <div 
              className="mb-4 flex h-16 w-16 items-center justify-center rounded-full transition-transform group-hover:scale-110"
              style={{ backgroundColor: `${action.color}20`, color: action.color }}
            >
              <action.icon size={32} strokeWidth={2} />
            </div>
            <h3 className="text-sm font-bold text-[#3D3530]">{action.title}</h3>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
