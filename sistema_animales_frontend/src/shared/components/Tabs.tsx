import { useState } from 'react';

export interface TabItem {
  label: React.ReactNode;
  content: React.ReactNode;
}

interface TabsProps {
  tabs: TabItem[];
  defaultIndex?: number;
  className?: string;
}

export function Tabs({ tabs, defaultIndex = 0, className = '' }: TabsProps) {
  const [active, setActive] = useState(defaultIndex);
  
  return (
    <div className={className}>
      {/* Contenedor de Botones de Pestaña */}
      <div className="flex flex-wrap gap-2 mb-8 bg-slate-100/80 p-2 rounded-2xl border border-slate-200 shadow-inner w-full lg:w-max">
        {tabs.map((tab, i) => {
          const isActive = active === i;
          return (
            <button
              key={i}
              className={`flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300
                ${isActive 
                  ? 'bg-[#D8F3DC]/40 text-[var(--moss-dark)] shadow-sm border border-[#B7E4C7]/50 transform scale-100' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white scale-95 hover:scale-100 hover:shadow-sm'}
              `}
              onClick={() => setActive(i)}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      
      {/* Contenido de la Pestaña Activa con Animación de Entrada */}
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 ease-out">
        {tabs[active]?.content}
      </div>
    </div>
  );
}
