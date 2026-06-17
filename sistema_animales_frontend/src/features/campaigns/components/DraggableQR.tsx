import { useState, useRef, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { X } from 'lucide-react';

// Ajusta la ruta a src/assets (DraggableQR.tsx está en src/features/campaigns/components)
import logoEscudo from '../../../assets/ESCUDO BLANCO.png';
import logoColor from '../../../assets/ESCUDO COLOR.png';

interface DraggableQRProps {
  uuid: string;
  onRemove: () => void;
  initialPosition?: { x: number; y: number };
  onPositionChange: (pos: { x: number; y: number }) => void;
}

export default function DraggableQR({ uuid, onRemove, initialPosition = { x: 860, y: 1150 }, onPositionChange }: DraggableQRProps) {
  const [pos, setPos] = useState({ x: initialPosition.x, y: initialPosition.y });
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // The public inscription URL
  const qrUrl = `${window.location.origin}/campana/${uuid}/inscripcion`;

  const handleDragStart = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsDragging(true);
    const startX = e.clientX;
    const startY = e.clientY;
    const startPosX = pos.x;
    const startPosY = pos.y;

    const previewScale = 0.34;

    const onPointerMove = (moveEv: PointerEvent) => {
      const dx = (moveEv.clientX - startX) / previewScale;
      const dy = (moveEv.clientY - startY) / previewScale;
      
      const newX = startPosX + dx;
      const newY = startPosY + dy;
      setPos({ x: newX, y: newY });
    };

    const onPointerUp = () => {
      setIsDragging(false);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      setPos((currentPos) => {
        onPositionChange(currentPos);
        return currentPos;
      });
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handleDragStart}
      className={`absolute z-50 group shadow-2xl rounded-xl bg-white p-2 border-4 border-white transition-transform ${isDragging ? 'cursor-grabbing scale-105' : 'cursor-grab'}`}
      style={{
         left: `${pos.x}px`,
         top: `${pos.y}px`,
         touchAction: 'none'
      }}
    >
      <div className="relative pointer-events-none bg-white p-2 rounded-xl">
        <QRCodeCanvas 
          value={qrUrl}
          size={120}
          level="H" // High error correction to allow covering the center
          includeMargin={false}
          bgColor="#FFFFFF"
          fgColor="#0f172a" // Un azul muy oscuro/casi negro para que se vea premium
        />
        {/* Escudo Superpuesto con estilo premium (Círculo blanco con sombrita) */}
        <div className="absolute inset-0 m-auto w-10 h-10 bg-white rounded-full shadow-sm flex items-center justify-center p-1">
           <img src={logoColor} alt="Logo" className="w-full h-full object-contain" />
        </div>
      </div>
      
      <button 
        type="button"
        onPointerDown={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="absolute -top-3 -right-3 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto"
      >
        <X size={14} strokeWidth={3} />
      </button>
    </div>
  );
}
