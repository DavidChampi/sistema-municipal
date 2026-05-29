import type { FC } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { useCountUp } from './useCountUp';
import { useNavigate } from 'react-router-dom';

export interface Stat {
  label: string;
  value: number;
  icon: LucideIcon;
  color: string;
  route: string;
}

interface StatsRowProps {
  stats: Stat[];
}

const StatCard: FC<{ stat: Stat; index: number }> = ({ stat, index }) => {
  const navigate = useNavigate();
  const animatedValue = useCountUp(stat.value);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      whileHover={{ y: -4, boxShadow: "0 20px 40px rgba(0,0,0,0.08)" }}
      onClick={() => navigate(stat.route)}
      className="cursor-pointer rounded-3xl bg-white p-5 shadow-sm border border-[#FAF7F2] transition-colors hover:border-transparent flex items-center gap-4"
    >
      <div 
        className="flex h-14 w-14 items-center justify-center rounded-2xl"
        style={{ backgroundColor: `${stat.color}20`, color: stat.color }}
      >
        <stat.icon size={28} strokeWidth={2} />
      </div>
      <div>
        <motion.div className="text-2xl font-bold text-[#3D3530]">
          {animatedValue}
        </motion.div>
        <div className="text-sm text-[#8B7D76] font-medium">{stat.label}</div>
      </div>
    </motion.div>
  );
};

const StatsRow: FC<StatsRowProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 mb-8">
      {stats.map((stat, idx) => (
        <StatCard key={stat.label} stat={stat} index={idx} />
      ))}
    </div>
  );
};

export default StatsRow;
