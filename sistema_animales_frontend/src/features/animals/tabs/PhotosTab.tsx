import { useState, useRef, useCallback } from 'react';
import { Plus, Trash2, Star, Upload, X, ImageIcon, Camera } from 'lucide-react';
import { photoService } from '../services';
import type { AnimalPhoto } from '../types';
import Modal from '../../../shared/components/Modal';
import ImageCropperModal from '../../../shared/components/ImageCropperModal';
import EmptyState from '../../../shared/components/EmptyState';
import api from '../../../api/axios';

interface PhotosTabProps {
  animalId: number;
  photos: AnimalPhoto[];
  onUpdate: () => void;
  speciesName?: string;
}

export default function PhotosTab({ animalId, photos, onUpdate, speciesName }: PhotosTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Solo se permiten archivos de imagen');
      return;
    }
    setError('');

    const reader = new FileReader();
    reader.onload = (e) => {
      setCropImageSrc(e.target?.result as string);
      setIsCropping(true);
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const handleCropComplete = (croppedFile: File) => {
    setSelectedFile(croppedFile);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(croppedFile);
    setIsCropping(false);
    setCropImageSrc(null);
  };

  const handleCropCancel = () => {
    setIsCropping(false);
    setCropImageSrc(null);
  };

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  const clearSelection = useCallback(() => {
    setSelectedFile(null);
    setPreview(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Selecciona una imagen');
      return;
    }

    setSaving(true);
    setError('');
    try {
      // 1. Primero subir la imagen al servidor
      const uploadData = new FormData();
      uploadData.append('file', selectedFile);
      uploadData.append('context', 'animal_photo');
      
      const sNameLower = (speciesName || '').toLowerCase();
      if (sNameLower.includes('canino') || sNameLower.includes('perro')) {
        uploadData.append('expected_species', 'dog');
      } else if (sNameLower.includes('felino') || sNameLower.includes('gato')) {
        uploadData.append('expected_species', 'cat');
      }

      const uploadRes = await api.post('/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const imageUrl = uploadRes.data.url;

      // 2. Asociar la URL de la imagen al animal
      const payload = {
        urls: [imageUrl],
        cover_index: photos.length === 0 ? 0 : null
      };

      await api.post(`/animals/${animalId}/photos`, payload);

      setShowForm(false);
      clearSelection();
      onUpdate();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al subir la imagen');
    } finally {
      setSaving(false);
    }
  };

  const handleSetCover = async (photoId: number) => {
    await photoService.setCover(animalId, photoId);
    onUpdate();
  };

  const handleDelete = async (photoId: number) => {
    if (!confirm('¿Eliminar esta foto?')) return;
    await photoService.delete(animalId, photoId);
    onUpdate();
  };

  const closeModal = () => {
    setShowForm(false);
    clearSelection();
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        {photos.length >= 5 ? (
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', background: 'var(--surface-hover)', padding: '6px 12px', borderRadius: 'var(--radius-sm)' }}>
            Límite de 5 fotos alcanzado
          </span>
        ) : (
          <button className="btn btn--primary btn--sm" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Agregar Foto
          </button>
        )}
      </div>

      {photos.length === 0 ? <EmptyState message="No hay fotos del animal." icon={<ImageIcon size={48} strokeWidth={1.5} />} /> : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-2">
          {photos.map(photo => (
            <div key={photo.id} className="relative group rounded-2xl overflow-hidden shadow-sm border border-slate-200 aspect-square bg-slate-50 cursor-pointer">
              <img 
                src={photo.url} 
                alt="Foto animal" 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              
              {/* Etiqueta de Portada */}
              {photo.is_cover && (
                <div className="absolute top-2 left-2 bg-[var(--moss-dark)] text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-sm z-10">
                  PORTADA
                </div>
              )}
              
              {/* Overlay oscuro al pasar el mouse */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 z-10">
                <div className="flex items-center justify-end gap-2 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                  {!photo.is_cover && (
                    <button 
                      className="bg-white/20 hover:bg-white text-white hover:text-amber-500 p-2 rounded-xl backdrop-blur-sm transition-all"
                      onClick={(e) => { e.stopPropagation(); handleSetCover(photo.id); }} 
                      title="Establecer como portada"
                    >
                      <Star size={16} />
                    </button>
                  )}
                  <button 
                    className="bg-white/20 hover:bg-red-500 text-white p-2 rounded-xl backdrop-blur-sm transition-all"
                    onClick={(e) => { e.stopPropagation(); handleDelete(photo.id); }} 
                    title="Eliminar foto"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showForm} onClose={closeModal} title="Agregar Foto" size="sm">
        <form onSubmit={handleUpload}>
          {error && <div className="alert alert-error" style={{ marginBottom: 12 }}>{error}</div>}

          <div className="form-group">
            <label>Imagen del Animal *</label>
            <div
              style={{
                border: `2px dashed ${preview ? 'var(--primary)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-md)',
                padding: preview ? '0' : '32px 20px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                background: preview ? 'transparent' : 'var(--surface-hover)',
                position: 'relative',
                overflow: 'hidden',
              }}
              onClick={() => !preview && fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--primary)'; }}
              onDragLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.style.borderColor = 'var(--border)';
                const file = e.dataTransfer.files[0];
                if (file) handleFileSelect(file);
              }}
            >
              {preview ? (
                <div style={{ position: 'relative' }}>
                  <img src={preview} alt="Preview" style={{
                    width: '100%', maxHeight: 200, objectFit: 'cover',
                    borderRadius: 'var(--radius-md)',
                  }} />
                  <button type="button" onClick={(e) => { e.stopPropagation(); clearSelection(); }}
                    style={{
                      position: 'absolute', top: 8, right: 8,
                      background: 'rgba(239,68,68,0.9)', color: '#fff',
                      border: 'none', borderRadius: '50%', width: 28, height: 28,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer',
                    }}>
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      style={{
                        width: '64px', height: '64px', backgroundColor: 'white', borderRadius: '16px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        border: '1px solid var(--border)', color: 'var(--primary)',
                        cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                      }}
                      title="Subir desde galería"
                    >
                      <Upload size={28} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        cameraInputRef.current?.click();
                      }}
                      style={{
                        width: '64px', height: '64px', backgroundColor: 'white', borderRadius: '16px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        border: '1px solid var(--border)', color: 'var(--primary)',
                        cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                      }}
                      title="Tomar foto con cámara"
                    >
                      <Camera size={28} />
                    </button>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600, marginBottom: 4 }}>
                    Haz clic en una opción
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    JPG, PNG o WebP. Máximo 5MB
                  </p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleInputChange}
                style={{ display: 'none' }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                onChange={handleInputChange}
                style={{ display: 'none' }}
              />
            </div>
          </div>

          {selectedFile && (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 12 }}>
              📎 {selectedFile.name} ({(selectedFile.size / 1024).toFixed(0)} KB)
            </p>
          )}

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', paddingTop: 8 }}>
            <button type="button" className="btn btn--secondary" onClick={closeModal}>Cancelar</button>
            <button type="submit" className="btn btn--primary" disabled={saving || !selectedFile}>
              {saving ? 'Subiendo...' : 'Agregar'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Cropper Modal */}
      {isCropping && cropImageSrc && (
        <ImageCropperModal
          isOpen={isCropping}
          onClose={handleCropCancel}
          imageSrc={cropImageSrc}
          onCropComplete={handleCropComplete}
          aspect={1} // Cuadrado perfecto para estandarizar las fotos
        />
      )}
    </>
  );
}
