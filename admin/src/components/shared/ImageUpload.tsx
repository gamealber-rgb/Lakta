import { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { uploadService } from '@/services/uploadService';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  error?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  value,
  onChange,
  label = 'الصورة',
  error,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setLocalError(null);
    setUploading(true);
    try {
      const url = await uploadService.uploadImage(file);
      onChange(url);
    } catch {
      setLocalError('فشل رفع الصورة');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full">
      {label && <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>}
      <div
        className={cn(
          'flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 p-4',
          error && 'border-red-400'
        )}
      >
        {value ? (
          <div className="relative w-full">
            <img src={value} alt="" className="mx-auto max-h-40 rounded-lg object-contain" />
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute left-2 top-2 rounded-full bg-white p-1 shadow"
            >
              <X className="h-4 w-4 text-slate-600" />
            </button>
          </div>
        ) : (
          <Upload className="mb-2 h-8 w-8 text-slate-400" />
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          isLoading={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {value ? 'تغيير الصورة' : 'رفع صورة'}
        </Button>
        <p className="mt-2 text-xs text-slate-500">JPG, PNG, WebP — حتى 5MB</p>
      </div>
      {(error || localError) && (
        <p className="mt-1 text-sm text-red-600">{error || localError}</p>
      )}
    </div>
  );
};
