import { adminTokenStorage } from '@/utils/tokenStorage';

/** Trigger browser download of CSV from API export endpoint */
export async function downloadCsvFromApi(exportUrl: string, filename: string, token?: string) {
  const base = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';
  const url = `${base}${exportUrl}`;

  const headers: Record<string, string> = {};
  const accessToken = token || adminTokenStorage.getAccessToken();
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error('فشل التصدير');

  const blob = await res.blob();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

/** Export in-memory rows to CSV (client-side fallback) */
export function downloadCsvRows(headers: string[], rows: (string | number)[][], filename: string) {
  const escape = (v: string | number) => {
    const s = String(v);
    return s.includes(',') || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))];
  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
