import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface PageHeaderCardProps {
  title: string;
  subtitle: string;
  icon: LucideIcon | string;
  actionButton?: ReactNode;
}

export default function PageHeaderCard({ title, subtitle, icon: Icon, actionButton }: PageHeaderCardProps) {
  return (
    <div className="bg-gradient-to-r from-[#3484A5] via-[#2C7290] to-[#21586E] rounded-2xl border border-[var(--moss-light)]/20 shadow-lg shadow-[var(--moss-dark)]/15 px-6 py-5 mb-6 flex items-center gap-4 relative overflow-hidden">
      {/* Línea decorativa dorada */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 h-10 w-1 bg-[#B68D40] rounded-r-full" />
      
      <div className="w-12 h-12 bg-[var(--moss-dark)] rounded-xl flex items-center justify-center shadow-md ml-1">
        {typeof Icon === 'string' ? (
          <span className="text-2xl">{Icon}</span>
        ) : (
          <Icon className="text-[#D8F3DC]" size={24} />
        )}
      </div>
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight leading-none mb-1">{title}</h1>
        <p className="text-sm text-[#B7E4C7]">{subtitle}</p>
      </div>
      {actionButton && (
        <div className="ml-auto">
          {actionButton}
        </div>
      )}
    </div>
  );
}

