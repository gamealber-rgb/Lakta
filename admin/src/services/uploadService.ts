import api from './api';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');

export const uploadService = {
  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<{ url: string; filename: string }>(
      '/api/admin/upload',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );

    const path = response.data.url;
    if (path.startsWith('http')) return path;
    return `${API_BASE}${path}`;
  },
};
