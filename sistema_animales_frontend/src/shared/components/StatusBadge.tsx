import { STATUS_LABELS } from '../types/common';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const label = STATUS_LABELS[status] || status;
  
  // Determinamos el color del punto según el estado
  let dotColor = 'bg-slate-400';
  if (['ACTIVE', 'COMPLETED', 'PUBLISHED', 'VERIFIED', 'RESOLVED', 'OPEN'].includes(status)) dotColor = 'bg-emerald-500';
  else if (['LOST', 'PENDING', 'IN_PROGRESS'].includes(status)) dotColor = 'bg-amber-500';
  else if (['FOR_ADOPTION', 'ADOPTED'].includes(status)) dotColor = 'bg-blue-500';
  else if (['DECEASED', 'SUSPENDED', 'CANCELLED', 'CLOSED'].includes(status)) dotColor = 'bg-slate-600';
  else if (['REJECTED'].includes(status)) dotColor = 'bg-red-500';

  const isSmall = size === 'sm';

  return (
    <div className="flex items-center gap-1.5 w-fit">
      <div className={`${isSmall ? 'w-1.5 h-1.5' : 'w-2 h-2'} rounded-full ${dotColor} shadow-sm`} />
      <span className={`font-bold text-slate-700 tracking-widest uppercase ${isSmall ? 'text-[10px]' : 'text-[11px]'}`}>
        {label}
      </span>
    </div>
  );
}
