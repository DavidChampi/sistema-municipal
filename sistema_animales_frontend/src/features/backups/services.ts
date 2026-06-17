import api from '../../api/axios';

export interface BackupFile {
  name: string;
  size: number;
  created_at: string;
}

export const backupService = {
  getAll: () => api.get<{ data: BackupFile[] }>('/backups'),
  generate: () => api.post<{ message: string; file: string }>('/backups'),
  download: async (filename: string) => {
    const res = await api.get(`/backups/${filename}/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
  },
  delete: (filename: string) => api.delete(`/backups/${filename}`)
};
