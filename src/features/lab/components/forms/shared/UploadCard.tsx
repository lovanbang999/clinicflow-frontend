import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { UploadSimpleIcon, MagnifyingGlassIcon, EyeIcon, TrashIcon } from '@phosphor-icons/react';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { isLabImage, splitLabFileUrls } from '@/features/lab/api/lab-files';
import { LabFileButton, LabFileImage, LabFileLightbox } from '@/features/lab/components/results/LabFile';

interface UploadCardProps {
  onFileSelect: (file: File) => void;
  onFileDelete?: (url: string) => void;
  isUploading: boolean;
  fileUrl?: string;
  label: string;
  hint: string;
  accentColor?: string;
  disabled?: boolean;
}

export function UploadCard({
  onFileSelect,
  onFileDelete,
  isUploading,
  fileUrl = '',
  label,
  hint,
  accentColor = "teal",
  disabled = false
}: UploadCardProps) {
  const tTerm = useTranslations('ui.terms');
  const tIcon = useTranslations('ui.iconButtons');
  const t = useTranslations('technicianWorklist');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
  };

  const getAccentStyles = () => {
    switch (accentColor) {
      case 'rose': return 'group-hover/upload:border-destructive group-hover/upload:bg-destructive-soft text-destructive bg-destructive-soft border-destructive/25';
      case 'sky': return 'group-hover/upload:border-primary group-hover/upload:bg-soft text-primary bg-soft border-primary/25';
      case 'blue': return 'group-hover/upload:border-primary group-hover/upload:bg-soft text-primary bg-soft border-primary/25';
      default: return 'group-hover/upload:border-primary group-hover/upload:bg-soft text-primary bg-soft border-primary/25';
    }
  };

  const accentStyles = getAccentStyles();
  const urls = splitLabFileUrls(fileUrl);

  return (
    <div className="space-y-4">
      <label className="text-xs font-medium text-muted-foreground pl-1">{label}</label>
      <div className="relative group/upload">
        <input
          type="file"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
          onChange={handleFileChange}
          disabled={disabled || isUploading}
        />
        <div className={cn(
          "border-2 border-dashed border-border bg-surface rounded-2xl p-10 transition-all duration-300 flex flex-col items-center text-center gap-3",
          !disabled && accentStyles.split(' ').slice(0, 2).join(' ')
        )}>
          <div className={cn(
            "w-14 h-14 rounded-2xl bg-card shadow-sm flex items-center justify-center text-muted-foreground group-hover/upload:scale-110 transition-all",
            !disabled && accentStyles.split(' ')[2]
          )}>
            {isUploading ? <Spinner className="w-6 h-6" /> : <UploadSimpleIcon size={28} />}
          </div>
          <div>
            <p className="text-sm font-bold text-muted-ink">{t('forms.shared.uploadCardTitle')}</p>
            <p className="text-xs font-medium text-muted-foreground mt-1">{hint}</p>
          </div>
        </div>
      </div>

      {urls.length > 0 && (
        <div className="space-y-2.5">
          {urls.map((url, index) => {
            const isImage = isLabImage(url);
            return (
              <div
                key={url + '-' + index}
                className={cn(
                  "flex items-center gap-3 p-3 border rounded-2xl animate-in fade-in slide-in-from-top-2 group/item",
                  accentStyles.split(' ').slice(3).join(' ')
                )}
              >
                {/* Thumbnail / Icon */}
                <div className="relative w-12 h-12 rounded-xl bg-card flex items-center justify-center shrink-0 overflow-hidden border border-border shadow-sm group/preview">
                  {isImage ? (
                    <>
                      <LabFileImage
                        url={url}
                        alt={tTerm('preview')}
                        className="object-cover transition-transform duration-300 group-hover/preview:scale-110"
                      />
                      <div 
                        className="absolute inset-0 bg-black/40 opacity-0 group-hover/preview:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                        onClick={() => setLightboxUrl(url)}
                      >
                        <EyeIcon size={18} className="text-primary-foreground" />
                      </div>
                    </>
                  ) : (
                    <MagnifyingGlassIcon size={20} className="text-muted-foreground" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-muted-foreground mb-0.5">
                    {t('forms.shared.uploadCardAttached')}{urls.length > 1 ? ` #${index + 1}` : ''}
                  </p>
                  <p className="text-xs font-bold truncate">
                    {isImage ? t('forms.shared.uploadCardImage') : t('forms.shared.uploadCardDoc')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {isImage ? (
                    <button 
                      type="button"
                      onClick={() => setLightboxUrl(url)}
                      className="px-3 py-1.5 bg-card hover:bg-card text-xs font-medium rounded-lg shadow-sm border border-border transition-all active:scale-95 text-muted-ink hover:text-foreground"
                    >
                      {t('forms.shared.uploadCardViewImg')}
                    </button>
                  ) : (
                    <LabFileButton
                      url={url}
                      className="px-3 py-1.5 bg-card hover:bg-card text-xs font-medium rounded-lg shadow-sm border border-border transition-all active:scale-95 text-muted-ink hover:text-foreground"
                    >
                      {t('forms.shared.uploadCardViewFile')}
                    </LabFileButton>
                  )}

                  {!disabled && onFileDelete && (
                    <button
                      aria-label={tIcon('delete')}
                      type="button"
                      onClick={() => onFileDelete(url)}
                      className="p-2 bg-destructive-soft hover:bg-destructive-soft text-destructive rounded-lg shadow-xs border border-destructive/25 transition-all active:scale-95 flex items-center justify-center"
                    >
                      <TrashIcon size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {lightboxUrl && <LabFileLightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />}
    </div>
  );
}
