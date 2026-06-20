import React, { useState, useRef } from 'react';
import { RefreshCw } from 'lucide-react';

type PullToRefreshProps = {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
};

const THRESHOLD = 80;
const MAX_PULL = 130;

export default function PullToRefresh({ onRefresh, children }: PullToRefreshProps) {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const startY = useRef(0);
  const currentY = useRef(0);
  const isDragging = useRef(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    const scrollContainer = e.currentTarget.closest('.overflow-y-auto');
    const scrollTop = scrollContainer ? scrollContainer.scrollTop : window.scrollY;

    // Solo habilitar si estamos en la cima y no estamos actualizando ya
    if (scrollTop <= 0 && !isRefreshing) {
      startY.current = e.touches[0].clientY;
      isDragging.current = true;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current || isRefreshing) return;

    currentY.current = e.touches[0].clientY;
    const distance = currentY.current - startY.current;

    // Solo permitir jalar hacia abajo
    if (distance > 0) {
      // Intentamos prevenir el scroll por defecto del navegador al jalar
      if (e.cancelable) e.preventDefault();
      
      // Añadimos fricción
      const finalDistance = Math.min(distance * 0.45, MAX_PULL);
      setPullDistance(finalDistance);
    }
  };

  const handleTouchEnd = async () => {
    if (!isDragging.current || isRefreshing) return;
    isDragging.current = false;

    if (pullDistance > THRESHOLD) {
      setIsRefreshing(true);
      setPullDistance(60); // Lo dejamos suspendido un momento
      
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
        setPullDistance(0);
      }
    } else {
      setPullDistance(0);
    }
  };

  return (
    <div 
      className="relative w-full min-h-full"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div 
        className="absolute left-0 right-0 flex justify-center z-[100] pointer-events-none transition-all duration-300 ease-out"
        style={{
          top: 0,
          transform: `translateY(${pullDistance > 0 || isRefreshing ? pullDistance - 30 : -60}px)`,
          opacity: pullDistance > 10 || isRefreshing ? 1 : 0
        }}
      >
        <div className={`bg-white rounded-full p-2.5 shadow-md shadow-black/10 border border-slate-200 flex items-center justify-center
          ${isRefreshing ? 'animate-spin text-[#3484A5]' : 'text-slate-400'}
        `}>
          <RefreshCw 
            size={24} 
            strokeWidth={2.5}
            style={{ 
              transform: isRefreshing ? 'none' : `rotate(${pullDistance * 3}deg)` 
            }} 
          />
        </div>
      </div>
      
      <div 
        className="w-full transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `translateY(${pullDistance > 0 ? pullDistance : 0}px)`
        }}
      >
        {children}
      </div>
    </div>
  );
}
