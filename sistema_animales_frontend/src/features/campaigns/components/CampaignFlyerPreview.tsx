import React, { useState, useRef, useEffect } from 'react';
import { Syringe, Scissors, Stethoscope, Pill, ShieldAlert, Activity, HeartPulse, Move, Maximize2, ArrowLeftRight } from 'lucide-react';

// Import assets
import bg1 from '../../../assets/campaigns/bg1.png';
import bg2 from '../../../assets/campaigns/bg2.png';
import bg3 from '../../../assets/campaigns/bg3.png';
import logoOficial from '../../../assets/campaigns/logo-oficial-blanco.png';
import logoMuni from '../../../assets/campaigns/logo-municipalidad.png';

const backgrounds: Record<string, string> = {
  'bg1': bg1,
  'bg2': bg2,
  'bg3': bg3,
};

export interface FlyerData {
  title: string;
  target_audience?: string;
  scheduled_at: string;
  end_time?: string;
  location: string;
  selectedBackground: string;
  description?: string;
  note_position?: 'left' | 'center' | 'right';
  services_position?: 'left' | 'center' | 'right';
  services?: string[];
  flyer_layout?: Record<string, { x: number; y: number; scale?: number; width?: number }>;
}

interface CampaignFlyerPreviewProps {
  data: FlyerData;
  scale?: number; // Optional scaling for smaller viewports
  onLayoutChange?: (layout: Record<string, { x: number; y: number; scale?: number; width?: number }>) => void;
  children?: React.ReactNode;
}

function DraggableWidget({ 
  id,
  children, 
  initialX, 
  initialY, 
  initialScale = 1, 
  initialWidth,
  onWidthChange,
  previewScale = 1,
  zIndex = 20,
  onPositionChange
}: { 
  id: string,
  children: React.ReactNode, 
  initialX: number, 
  initialY: number, 
  initialScale?: number, 
  initialWidth?: number,
  onWidthChange?: (width: number) => void,
  previewScale?: number,
  zIndex?: number,
  onPositionChange?: (id: string, layout: { x: number; y: number; scale: number; width?: number }) => void
}) {
  const [pos, setPos] = useState({ x: initialX, y: initialY });
  const [scale, setScale] = useState(initialScale);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragStart = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsDragging(true);
    const startX = e.clientX;
    const startY = e.clientY;
    const startPosX = pos.x;
    const startPosY = pos.y;

    const onPointerMove = (moveEv: PointerEvent) => {
      const dx = (moveEv.clientX - startX) / previewScale;
      const dy = (moveEv.clientY - startY) / previewScale;
      
      // Snap to Grid (20px)
      const SNAP = 20;
      let newX = startPosX + dx;
      let newY = startPosY + dy;
      newX = Math.round(newX / SNAP) * SNAP;
      newY = Math.round(newY / SNAP) * SNAP;
      
      setPos({ x: newX, y: newY });
    };

    const onPointerUp = () => {
      setIsDragging(false);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (onPositionChange) {
        setPos((currentPos) => {
          onPositionChange(id, { x: currentPos.x, y: currentPos.y, scale, width: initialWidth });
          return currentPos;
        });
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  const handleResizeStart = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsDragging(true);
    const startX = e.clientX;
    const startScale = scale;

    const onPointerMove = (moveEv: PointerEvent) => {
      const dx = (moveEv.clientX - startX) / previewScale;
      // Snap scale to nearest 0.05
      let newScale = Math.max(0.3, startScale + (dx * 0.002));
      newScale = Math.round(newScale * 20) / 20;
      setScale(newScale);
    };

    const onPointerUp = () => {
      setIsDragging(false);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (onPositionChange) {
        setScale((currentScale) => {
          onPositionChange(id, { x: pos.x, y: pos.y, scale: currentScale, width: initialWidth });
          return currentScale;
        });
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  const handleWidthResizeStart = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!initialWidth || !onWidthChange) return;
    
    setIsDragging(true);
    const startX = e.clientX;
    const startWidth = initialWidth;

    const onPointerMove = (moveEv: PointerEvent) => {
      const dx = (moveEv.clientX - startX) / previewScale;
      // Adjust dx based on current scale so mouse tracking is 1:1
      let newWidth = startWidth + (dx / scale);
      // Min width 200, Max width 1000
      newWidth = Math.max(200, Math.min(newWidth, 1000));
      onWidthChange(newWidth);
    };

    const onPointerUp = () => {
      setIsDragging(false);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      // Let the parent component handle the width state and trigger the change
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  return (
    <div 
       onMouseEnter={() => setIsHovered(true)}
       onMouseLeave={() => setIsHovered(false)}
       style={{
          position: 'absolute',
          left: pos.x,
          top: pos.y,
          transform: `scale(${scale})`,
          zIndex
       }}
       className={`group ${isDragging ? 'opacity-90' : ''}`}
    >
       {/* Visual Alignment Guide Lines */}
       {isDragging && (
          <>
            <div className="absolute pointer-events-none z-[-1] border-t-[3px] border-dashed border-[#FF007F] opacity-60" 
                 style={{ width: '3000px', left: '-1500px', top: '50%' }}></div>
            <div className="absolute pointer-events-none z-[-1] border-l-[3px] border-dashed border-[#FF007F] opacity-60" 
                 style={{ height: '3000px', top: '-1500px', left: '50%' }}></div>
          </>
       )}
       
       {children}
       
       {isHovered && (
          <>
            <div 
              className="absolute -top-8 -left-8 bg-[rgba(255,255,255,0.9)] backdrop-blur-sm rounded-full p-3 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] cursor-move text-[#3484A5] border-2 border-[#3484A5] hover:scale-110 transition-transform flyer-hide-on-capture"
              onPointerDown={handleDragStart}
              title="Arrastrar"
            >
               <Move size={24} />
            </div>
            <div 
              className="absolute -bottom-8 -right-8 bg-[rgba(255,255,255,0.9)] backdrop-blur-sm rounded-full p-3 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] cursor-ew-resize text-[#3484A5] border-2 border-[#3484A5] hover:scale-110 transition-transform flyer-hide-on-capture"
              onPointerDown={handleResizeStart}
              title="Ajustar tamaño"
            >
               <Maximize2 size={24} />
            </div>
            {initialWidth && onWidthChange && (
               <div 
                 className="absolute top-1/2 -right-8 -translate-y-1/2 bg-[rgba(255,255,255,0.9)] backdrop-blur-sm rounded-full p-2 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] cursor-col-resize text-[#3484A5] border-2 border-[#3484A5] hover:scale-110 transition-transform flyer-hide-on-capture"
                 onPointerDown={handleWidthResizeStart}
                 title="Ajustar ancho (estirar)"
               >
                  <ArrowLeftRight size={20} />
               </div>
            )}
          </>
       )}
    </div>
  );
}

export default function CampaignFlyerPreview({ data, scale = 1, onLayoutChange, children }: CampaignFlyerPreviewProps) {
  const [noteWidth, setNoteWidth] = useState(data.flyer_layout?.['note']?.width || 450);

  const handlePositionChange = (id: string, layoutObj: { x: number; y: number; scale: number; width?: number }) => {
    if (onLayoutChange) {
      const currentLayout = data.flyer_layout || {};
      onLayoutChange({
        ...currentLayout,
        [id]: layoutObj
      });
    }
  };

  let bgImage = bg1;
  if (data.selectedBackground === 'bg2') bgImage = bg2;
  else if (data.selectedBackground === 'bg3') bgImage = bg3;
  else if (data.selectedBackground && data.selectedBackground.startsWith('data:image')) bgImage = data.selectedBackground;
  
  // Format Date and Time
  let dateObj = new Date();
  if (data.scheduled_at) {
    dateObj = new Date(data.scheduled_at);
  }
  
  const monthNames = ["ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO", "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"];
  const dayNames = ["DOMINGO", "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO"];
  
  const isValidDate = !isNaN(dateObj.getTime());
  const dayName = isValidDate ? dayNames[dateObj.getDay()] : "DÍA";
  const dayNumber = isValidDate ? dateObj.getDate().toString().padStart(2, '0') : "00";
  const monthName = isValidDate ? monthNames[dateObj.getMonth()] : "MES";
  
  let timeStr = "00:00";
  if (isValidDate) {
    timeStr = dateObj.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true }).toLowerCase();
  } else if (data.scheduled_at && data.scheduled_at.includes('T')) {
    const rawTime = data.scheduled_at.split('T')[1];
    if (rawTime) timeStr = rawTime.slice(0, 5);
  }

  if (data.end_time) {
    let endStr = data.end_time.slice(0, 5);
    try {
      const [h, m] = data.end_time.split(':');
      let hour = parseInt(h, 10);
      const ampm = hour >= 12 ? 'p. m.' : 'a. m.';
      hour = hour % 12 || 12;
      endStr = `${hour.toString().padStart(2, '0')}:${m} ${ampm}`;
    } catch(e) {}
    timeStr = `${timeStr} - ${endStr}`;
  }

  // Lógica para separar el título en texto pequeño, mediano y grande
  let titleSmall = "";
  let titleMedium = "";
  let titleBig = "";
  
  if (data.title) {
    const words = data.title.trim().split(' ');
    if (words.length > 1) {
      const deIndex = words.findIndex(w => w.toUpperCase() === 'DE');
      
      if (deIndex !== -1 && deIndex < words.length - 1) {
         // Hay un "DE" y no es la última palabra
         titleSmall = words.slice(0, deIndex + 1).join(' ');
         
         const wordsAfterDe = words.slice(deIndex + 1);
         if (wordsAfterDe.length === 1) {
            titleBig = wordsAfterDe[0];
         } else if (wordsAfterDe.length >= 2) {
            titleMedium = wordsAfterDe[0];
            titleBig = wordsAfterDe.slice(1).join(' ');
         }
      } else {
         // Si no hay "DE", dividimos proporcionalmente
         if (words.length >= 3) {
            titleSmall = words.slice(0, -2).join(' ');
            titleMedium = words[words.length - 2];
            titleBig = words[words.length - 1];
         } else {
            titleSmall = words[0];
            titleBig = words[1];
         }
      }
    } else {
      titleBig = data.title;
    }
  } else {
    titleSmall = "XI CAMPAÑA DE";
    titleMedium = "ATENCIÓN";
    titleBig = "VETERINARIA";
  }

  // Dimensiones base de alta resolución (1080x1350) 4:5 aspect ratio
  const BASE_WIDTH = 1080;
  const BASE_HEIGHT = 1350;

  // Helper para iconos de servicios
  const getServiceIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('uña') || n.includes('estética') || n.includes('corte')) return Scissors;
    if (n.includes('desparasitaci')) return Pill;
    if (n.includes('vacun') || n.includes('antirr') || n.includes('inyec')) return Syringe;
    if (n.includes('vitamina')) return Activity;
    if (n.includes('consult')) return Stethoscope;
    if (n.includes('esteril') || n.includes('cirug')) return HeartPulse;
    return ShieldAlert;
  };

  const globalStyle = data.flyer_layout?.globalStyle || 'formal';
  const baseFontClass = 
    globalStyle === 'elegant' ? 'font-nunito-black' :
    globalStyle === 'fun' ? 'font-outfit' : 
    globalStyle === 'modern' ? 'font-fredoka' :
    'font-montserrat';

  return (
    <div className="w-full flex justify-center items-center overflow-hidden rounded-2xl shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1)] border border-[#e2e8f0]">
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Paytone+One&family=Yellowtail&family=Satisfy&display=swap');
          .font-paytone { font-family: 'Paytone One', sans-serif; }
          .font-fredoka { font-family: 'Fredoka', sans-serif; }
          .font-fredoka-one { font-family: 'Fredoka One', cursive; }
          .font-nunito-black { font-family: 'Nunito', sans-serif; font-weight: 900; }
          .font-dancing-script { font-family: 'Dancing Script', cursive; font-weight: 700; }
          .font-pacifico { font-family: 'Pacifico', cursive; }
          .font-titan-one { font-family: 'Titan One', cursive; }
          .font-great-vibes { font-family: 'Great Vibes', cursive; }
          .font-caveat { font-family: 'Caveat', cursive; }
          .font-outfit { font-family: 'Outfit', sans-serif; }
          .font-yellowtail { font-family: 'Yellowtail', cursive; }
          .font-satisfy { font-family: 'Satisfy', cursive; }
        `}
      </style>
      {/* 
        This wrapper applies a CSS transform scale to fit the 1080x1350 element into the available width.
        The user sees a responsive preview, but html2canvas can capture the full 1080x1350 resolution 
        if we target the inner div.
      */}
      <div 
        className="origin-top-left" 
        style={{ 
          width: BASE_WIDTH * scale, 
          height: BASE_HEIGHT * scale 
        }}
      >
        <div 
          id="flyer-capture-zone"
          className={`relative bg-[#0f172a] ${baseFontClass} flex flex-col justify-between overflow-hidden`}
          style={{
            width: BASE_WIDTH,
            height: BASE_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            backgroundImage: `url(${bgImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Overlay for better text readability */}
          <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, transparent 50%, rgba(0,0,0,0.6) 100%)' }}></div>

          {/* Logos Header */}
          <div className={`relative z-10 flex flex-col items-center justify-center pt-12 px-12 w-full ${baseFontClass}`}>
            <span className="text-[rgba(255,255,255,0.9)] text-xl tracking-widest font-medium mb-6" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>#JuntosPorElDesarrollo</span>
            <div className="flex items-center justify-center gap-12">
              <img src={logoMuni} alt="Muni" className="h-24 object-contain brightness-0 invert opacity-100" />
              <img src={logoOficial} alt="Logo" className="h-24 object-contain opacity-100" />
            </div>
          </div>

          {/* Content Area */}
          <div className="relative z-10 px-12 pt-4 flex flex-col items-center text-center w-full">
            <div className="w-[85%] mx-auto mb-6">
              {(() => {
                // Helpers para formato
                const toTitleCase = (str: string) => {
                  if (!str) return '';
                  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
                };
                
                const topText = titleMedium ? titleSmall.replace(/\s+DE$/i, '') : titleSmall;
                const bottomText = titleMedium ? `DE ${titleMedium}` : '';

                const splitBigText = (text: string) => {
                  if (text.length <= 16 || !text.includes(' ')) return [text];
                  const words = text.split(' ');
                  const mid = Math.ceil(words.length / 2);
                  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
                };
                
                const titleBigLines = splitBigText(titleBig);

                if (globalStyle === 'elegant') {
                  // Style 2: Elegant (Image 3)
                  return (
                    <div className="w-full flex flex-col items-center justify-center relative py-4 gap-1">
                      <div className="text-[rgba(255,255,255,0.8)] font-nunito-black uppercase text-[20px] tracking-[2px]" style={{ textShadow: '0 4px 10px rgba(0,0,0,0.4)' }}>
                        {topText}
                      </div>
                      <div className="text-white font-dancing-script text-[85px] leading-[0.9] text-center pb-4" style={{ textShadow: '0 4px 10px rgba(0,0,0,0.4)' }}>
                        {titleBigLines.map((line, i) => (
                           <div key={i} style={{ transform: line.length > 13 ? 'scaleX(0.85)' : 'none' }}>
                             {toTitleCase(line)}
                           </div>
                        ))}
                      </div>
                      <div className="text-[rgba(255,255,255,0.8)] font-nunito-black uppercase text-[18px] tracking-[2px]" style={{ textShadow: '0 4px 10px rgba(0,0,0,0.4)' }}>
                        {bottomText}
                      </div>
                    </div>
                  );
                } else if (globalStyle === 'fun') {
                  // Style 3: Fun / Impact (Image 1)
                  return (
                    <div className="w-full flex flex-col items-center justify-center relative py-4 -space-y-2">
                      <div className="text-[rgba(255,255,255,0.9)] font-pacifico text-[36px] -rotate-2" style={{ textShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>
                        {toTitleCase(titleSmall)}
                      </div>
                      <div className="text-[#095779] font-titan-one uppercase text-[75px] leading-[0.9] text-center" style={{ transform: titleMedium.length > 10 ? 'scaleX(0.85)' : 'none', textShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>
                        {titleMedium}
                      </div>
                      <div className="text-white font-titan-one uppercase text-[85px] leading-[0.9] text-center pb-2" style={{ textShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>
                        {titleBigLines.map((line, i) => (
                           <div key={i} style={{ transform: line.length > 10 ? 'scaleX(0.85)' : 'none' }}>
                             {line}
                           </div>
                        ))}
                      </div>
                    </div>
                  );
                } else if (globalStyle === 'modern') {
                  // Style 1: Familiar / Modern (Image 2)
                  return (
                    <div className="w-full flex flex-col items-center justify-center relative py-4 -space-y-1">
                      <div className="text-[#F0C84F] font-nunito-black uppercase text-[20px] tracking-[2px]" style={{ textShadow: '0 4px 10px rgba(0,0,0,0.4)' }}>
                        {topText}
                      </div>
                      <div className="text-white font-yellowtail text-[85px] leading-[0.9] text-center" style={{ transform: titleMedium.length > 10 ? 'scaleX(0.85)' : 'none', textShadow: '0 4px 10px rgba(0,0,0,0.4)' }}>
                        {toTitleCase(titleMedium)}
                      </div>
                      <div className="text-white font-yellowtail text-[95px] leading-[0.9] text-center pb-2" style={{ textShadow: '0 4px 10px rgba(0,0,0,0.4)' }}>
                        {titleBigLines.map((line, i) => (
                           <div key={i} style={{ transform: line.length > 10 ? 'scaleX(0.85)' : 'none' }}>
                             {toTitleCase(line)}
                           </div>
                        ))}
                      </div>
                    </div>
                  );
                }
                
                // Formal (Default)
                return (
                  <div className="w-full flex flex-col items-center justify-center relative py-4 gap-1">
                    <div className="uppercase tracking-[1px] flex items-baseline justify-center gap-2" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.15)' }}>
                      {titleSmall && (
                        <span className="text-[#107099] font-montserrat font-medium text-[24px]">{titleSmall}</span>
                      )}
                      {titleMedium && (
                        <span className="text-[#095779] font-montserrat font-bold text-[36px]">{titleMedium}</span>
                      )}
                    </div>
                    <div className="text-[#095779] font-paytone uppercase text-[100px] leading-[0.9] text-center" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.15)' }}>
                      {titleBigLines.map((line, i) => (
                         <div key={i} style={{ transform: line.length > 10 ? 'scaleX(0.85)' : 'none' }}>
                           {line}
                         </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
            
            <div className={`flex items-center justify-center border-[1.5px] border-[rgba(255,255,255,0.4)] backdrop-blur-sm text-white px-8 py-3 text-lg leading-none tracking-[0.25em] uppercase z-20 shadow-[0_2px_4px_rgba(0,0,0,0.2)] ${
              (data.flyer_layout?.globalStyle === 'elegant') ? `bg-[rgba(26,74,138,0.3)] ${baseFontClass} border-[rgba(255,255,255,0.5)] text-white rounded-none` :
              (data.flyer_layout?.globalStyle === 'fun') ? `bg-[rgba(52,132,165,0.9)] ${baseFontClass} border-[rgba(255,255,255,1)] rounded-full` :
              (data.flyer_layout?.globalStyle === 'modern') ? `bg-[rgba(52,132,165,0.9)] ${baseFontClass} border-transparent rounded-xl` :
              `bg-[rgba(255,255,255,0.05)] ${baseFontClass} rounded-md`
            }`}>
              {(() => {
                const aud = data.target_audience || "PERROS Y GATOS";
                if (aud.includes("CANINO")) return "SOLO PARA CANINOS";
                if (aud.includes("FELINO")) return "SOLO PARA FELINOS";
                if (aud.includes("TODAS LAS ESPECIES")) return "PARA TODAS LAS ESPECIES";
                return `PARA ${aud}`;
              })()}
            </div>

            {/* Individual Services */}
            {data.services && data.services.map((serviceName, idx) => {
               const Icon = getServiceIcon(serviceName);
               const startX = data.flyer_layout?.[`service_${idx}`]?.x ?? (120 + (idx % 2) * 450);
               const startY = data.flyer_layout?.[`service_${idx}`]?.y ?? (480 + Math.floor(idx / 2) * 120);
               const initialScale = data.flyer_layout?.[`service_${idx}`]?.scale ?? 1;
               
               return (
                 <DraggableWidget 
                    key={`service_${idx}`} 
                    id={`service_${idx}`} 
                    initialX={startX} 
                    initialY={startY} 
                    initialScale={initialScale}
                    previewScale={scale} 
                    zIndex={20 + idx}
                    onPositionChange={handlePositionChange}
                 >
                    <div className="flex items-center gap-5 text-left w-fit pr-8">
                       <div className="w-20 h-20 shrink-0 rounded-full border-[3px] border-white flex items-center justify-center bg-[rgba(255,255,255,0.1)] backdrop-blur-md shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1)]">
                         <Icon size={40} className="text-white" strokeWidth={2} />
                       </div>
                       <div className="flex flex-col flex-1 justify-center pl-2">
                          <span className={`text-white text-2xl uppercase leading-tight ${baseFontClass}`} style={{ textShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>{serviceName}</span>
                       </div>
                    </div>
                 </DraggableWidget>
               );
            })}
          </div>

          {/* Sticky Note Description */}
          {data.description && (() => {
             const startX = data.flyer_layout?.['note']?.x ?? 215;
             const startY = data.flyer_layout?.['note']?.y ?? 780;
             const initialScale = data.flyer_layout?.['note']?.scale ?? 1;

             return (
               <DraggableWidget 
                  id="note"
                  initialX={startX} initialY={startY} initialScale={initialScale}
                  previewScale={scale} zIndex={21}
                  initialWidth={noteWidth}
                  onWidthChange={(w) => {
                    setNoteWidth(w);
                    handlePositionChange('note', { x: startX, y: startY, scale: initialScale, width: w });
                  }}
                  onPositionChange={handlePositionChange}
               >
                <div style={{ width: noteWidth }} className="bg-[#E0F2F4] rounded-tl-[3rem] rounded-br-[3rem] rounded-tr-md rounded-bl-md p-8 px-10 shadow-[0_15px_30px_rgba(0,0,0,0.3)] relative border border-[rgba(255,255,255,0.5)] transform -rotate-1">
                  {/* Pin */}
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2">
                    <div className="w-10 h-10 rounded-full bg-[#0CA8C6] shadow-[inset_-3px_-3px_8px_rgba(0,0,0,0.2),_0_10px_15px_rgba(0,0,0,0.4)] border border-[#0A8CA5] relative">
                       <div className="w-2.5 h-2.5 rounded-full bg-[rgba(255,255,255,0.6)] absolute top-2 left-2"></div>
                    </div>
                  </div>
                  
                  <p className={`text-[#0A4D68] text-2xl ${baseFontClass} text-center leading-relaxed`}>
                    {data.description}
                  </p>
                </div>
               </DraggableWidget>
             );
          })()}

          {/* Spacer to push title up */}
          <div className="flex-1"></div>

          {/* Footer Info Asymmetrical */}
          <div className="relative z-10 bg-[rgba(0,0,0,0.5)] backdrop-blur-md border-t border-[rgba(255,255,255,0.2)] pt-10 pb-12 px-12 flex justify-between items-center w-[90%] mx-auto mb-10 rounded-3xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)]">
            {/* IZQUIERDA: FECHA */}
            <div className="flex flex-col items-center justify-center border-r-2 border-[rgba(255,255,255,0.3)] pr-12">
              <span className="text-[rgba(255,255,255,0.8)] text-xl font-bold tracking-[0.3em] uppercase mb-1">{dayName}</span>
              <span className="text-white text-[7.5rem] font-black tracking-tighter leading-none py-2" style={{ textShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>
                {dayNumber}
              </span>
              <span className="text-white text-3xl font-bold tracking-[0.25em] uppercase mt-2">{monthName}</span>
            </div>
            
            {/* DERECHA: LUGAR Y HORARIO */}
            <div className="flex flex-col text-left flex-1 pl-16 gap-8 justify-center">
              {/* LUGAR */}
              <div>
                <span className="flex items-center gap-3 text-[#FFD700] text-lg font-black tracking-[0.15em] mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                  LUGAR:
                </span>
                <span className="text-white text-3xl font-bold uppercase block leading-tight">
                  {data.location || "POR DEFINIR"}
                </span>
              </div>
              
              {/* HORARIO */}
              <div>
                 <span className="flex items-center gap-3 text-[#FFD700] text-lg font-black tracking-[0.15em] mb-2">
                   <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                   HORARIO:
                 </span>
                 <span className="text-white text-4xl font-bold uppercase block leading-none" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                   {timeStr}
                 </span>
              </div>
            </div>
          </div>
          {/* Render children (like QR sticker) over the flyer */}
          {children}
        </div>
      </div>
    </div>
  );
}
