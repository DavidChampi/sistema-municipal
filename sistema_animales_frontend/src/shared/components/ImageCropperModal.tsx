import { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import Modal from './Modal';
import { getCroppedImg } from '../utils/cropImage';
import { ZoomIn, ZoomOut } from 'lucide-react';

interface ImageCropperModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string;
  onCropComplete: (croppedFile: File) => void;
  aspect?: number; // default to 1 for square
  title?: string;
}

export default function ImageCropperModal({ 
  isOpen, 
  onClose, 
  imageSrc, 
  onCropComplete, 
  aspect = 1,
  title = "Recortar Imagen"
}: ImageCropperModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const onCropCompleteHandler = useCallback((croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleSave = async () => {
    if (!croppedAreaPixels || !imageSrc) return;
    
    setIsProcessing(true);
    try {
      const croppedFile = await getCroppedImg(imageSrc, croppedAreaPixels, 'cropped-image.jpg');
      if (croppedFile) {
        onCropComplete(croppedFile);
      }
    } catch (e) {
      console.error(e);
      alert('Error al recortar la imagen');
    } finally {
      setIsProcessing(false);
      onClose(); // Cerrar modal después de procesar
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="md">
      <div className="flex flex-col gap-4 p-2">
        <p className="text-sm text-slate-500 mb-2">
          Arrastra y usa la rueda del ratón (o desliza el control) para encuadrar perfectamente la foto.
        </p>

        {/* Cropper Container */}
        <div className="relative w-full h-64 sm:h-80 bg-slate-900 rounded-xl overflow-hidden border border-slate-200">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={setCrop}
            onCropComplete={onCropCompleteHandler}
            onZoomChange={setZoom}
            objectFit="contain"
          />
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
          <button type="button" onClick={() => setZoom(z => Math.max(1, z - 0.2))} className="p-1 text-slate-500 hover:text-slate-800 transition-colors"><ZoomOut size={20}/></button>
          <input
            type="range"
            value={zoom}
            min={1}
            max={3}
            step={0.1}
            aria-labelledby="Zoom"
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[var(--moss-dark)]"
          />
          <button type="button" onClick={() => setZoom(z => Math.min(3, z + 0.2))} className="p-1 text-slate-500 hover:text-slate-800 transition-colors"><ZoomIn size={20}/></button>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 mt-4">
          <button 
            type="button" 
            className="px-4 py-2 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 font-medium transition-colors"
            onClick={onClose}
            disabled={isProcessing}
          >
            Cancelar
          </button>
          <button 
            type="button" 
            className="px-5 py-2 text-white bg-[var(--moss-dark)] rounded-lg hover:opacity-90 font-bold transition-all shadow-sm flex items-center justify-center gap-2"
            onClick={handleSave}
            disabled={isProcessing}
          >
            {isProcessing ? 'Recortando...' : 'Aplicar y Guardar'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
