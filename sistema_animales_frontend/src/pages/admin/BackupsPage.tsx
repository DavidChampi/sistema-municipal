import React, { useEffect, useState } from 'react';
import { DatabaseBackup, Download, Trash2, Plus, RefreshCw, AlertCircle, HardDrive } from 'lucide-react';
import { backupService, type BackupFile } from '../../features/backups/services';
import Swal from 'sweetalert2';

export default function BackupsPage() {
  const [backups, setBackups] = useState<BackupFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  const fetchBackups = async () => {
    setIsLoading(true);
    try {
      const res = await backupService.getAll();
      setBackups(res.data.data);
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'No se pudieron cargar los backups', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, []);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      await backupService.generate();
      Swal.fire('¡Éxito!', 'Copia de seguridad generada correctamente', 'success');
      fetchBackups();
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'No se pudo generar la copia de seguridad. Verifique los permisos del servidor.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async (filename: string) => {
    try {
      await backupService.download(filename);
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'No se pudo descargar el archivo', 'error');
    }
  };

  const handleDelete = async (filename: string) => {
    const result = await Swal.fire({
      title: '¿Eliminar Backup?',
      text: `Se eliminará permanentemente el archivo ${filename}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await backupService.delete(filename);
        Swal.fire('Eliminado', 'El archivo ha sido eliminado.', 'success');
        fetchBackups();
      } catch (err) {
        console.error(err);
        Swal.fire('Error', 'No se pudo eliminar el archivo', 'error');
      }
    }
  };

  const formatBytes = (bytes: number, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('es-PE', {
      year: 'numeric', month: 'short', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    }).format(d);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header Premium */}
      <div className="bg-gradient-to-br from-[#0F172A] to-[#1E293B] rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#3484A5]/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner">
              <DatabaseBackup size={40} className="text-blue-300" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-200">
                Copias de Seguridad
              </h1>
              <p className="text-blue-200/80 mt-1 max-w-lg">
                Genera respaldos completos de la base de datos para mantener la información del sistema a salvo.
              </p>
            </div>
          </div>
          
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-[#3484A5] hover:from-blue-400 hover:to-[#2b6e8a] transition-all font-bold shadow-lg shadow-blue-500/25 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {isGenerating ? (
              <><RefreshCw size={20} className="animate-spin" /> Generando...</>
            ) : (
              <><Plus size={20} className="group-hover:rotate-90 transition-transform" /> Nuevo Backup</>
            )}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100">
          <HardDrive className="text-slate-400" size={24} />
          <h2 className="text-xl font-bold text-slate-800">Archivos Guardados</h2>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <RefreshCw className="animate-spin text-[#3484A5]" size={40} />
          </div>
        ) : backups.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <AlertCircle size={48} className="text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-600 mb-2">No hay copias de seguridad</h3>
            <p>Genera tu primer backup utilizando el botón superior.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-sm border-y border-slate-200">
                  <th className="py-4 px-6 font-semibold">Nombre del Archivo</th>
                  <th className="py-4 px-6 font-semibold">Tamaño</th>
                  <th className="py-4 px-6 font-semibold">Fecha de Creación</th>
                  <th className="py-4 px-6 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {backups.map((backup) => (
                  <tr key={backup.name} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                          <DatabaseBackup size={20} />
                        </div>
                        <span className="font-medium text-slate-700">{backup.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-sm font-medium">
                        {formatBytes(backup.size)}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      {formatDate(backup.created_at)}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleDownload(backup.name)}
                          className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors flex items-center justify-center"
                          title="Descargar"
                        >
                          <Download size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(backup.name)}
                          className="w-10 h-10 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors flex items-center justify-center"
                          title="Eliminar"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
