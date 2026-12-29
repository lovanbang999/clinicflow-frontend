'use client';

import React, { useState } from 'react';
import { ArrowDownIcon, ArrowUpIcon, FileTextIcon } from '@phosphor-icons/react';
import { isLabImage, splitLabFileUrls } from '@/features/lab/api/lab-files';
import { LabFileButton, LabFileImage, LabFileLightbox } from './LabFile';
import { useTranslations } from 'next-intl';
import { evaluateValue } from '@/features/lab/utils/evaluate-value';
import { useRecordedTexts } from '@/features/lab/hooks/useRecordedTexts';

function formatKey(key: string, translate: ReturnType<typeof useTranslations<'emr.visit'>>) {
  const places = ['resultsTab.fields', 'specialist.forms.CARDIOLOGY', 'specialist.forms.shared'];
  for (const place of places) {
    const known = `${place}.${key}` as Parameters<typeof translate>[0];
    if (translate.has(known)) return translate(known);
  }
  // Somebody else's field: `fooBar` becomes "Foo bar"
  const words = key.replace(/([A-Z])/g, ' $1').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Shown on their own next to the result, from the columns and not from this text. */
const HIDDEN_KEYS = new Set(['abnormalNote', 'isAbnormal']);

interface LabResultContentProps {
  text: string;
  /** `resultFileUrl` of the result: one or more files, images or documents. */
  fileUrls?: string | null;
  noDetailDesc?: string;
  className?: string;
}

export function LabResultContent({ text, fileUrls, noDetailDesc, className = '' }: LabResultContentProps) {
  const t = useTranslations('emr.visit');
  const { show } = useRecordedTexts();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const files = splitLabFileUrls(fileUrls);
  const imageUrls = files.filter(isLabImage);
  const documentUrls = files.filter((url) => !isLabImage(url));

  const defaultNoDetail = noDetailDesc || t('services.results.empty');

  const renderImages = () => {
    if (imageUrls.length === 0) return null;
    return (
      <div className="mt-6 border-t border-border pt-4">
        <div className="text-xs font-medium text-muted-foreground mb-3 flex items-center gap-2">
          <div className="w-1 h-3 bg-primary rounded-full" />
          <span>{t('services.results.viewImage')}</span>
          <span className="bg-soft text-primary px-2 py-0.5 rounded-full text-xs font-bold border border-primary/25">
            {imageUrls.length}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {imageUrls.map((url, idx) => (
            <div 
              key={idx} 
              className="group relative aspect-square bg-surface rounded-xl overflow-hidden border border-border hover:border-primary hover:shadow-md transition-all cursor-zoom-in"
              onClick={() => setSelectedImage(url)}
            >
              <LabFileImage
                url={url}
                alt={t('resultsTab.imageAlt', { number: idx + 1 })}
                className="object-cover transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-all flex items-end justify-center pb-3">
                <button 
                  className="bg-card text-primary text-xs font-bold px-4 py-1.5 rounded-full shadow-lg backdrop-blur-sm transform translate-y-2 transition-all duration-300"
                >
                  {t('resultsTab.viewAttachment')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderDocuments = () => {
    if (documentUrls.length === 0) return null;
    return (
      <div className="mt-4 flex flex-wrap gap-2">
        {documentUrls.map((url, idx) => (
          <LabFileButton
            key={url}
            url={url}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary"
          >
            <FileTextIcon size={14} />
            {t('resultsTab.viewAttachment')}
            {documentUrls.length > 1 ? ` ${idx + 1}` : ''}
          </LabFileButton>
        ))}
      </div>
    );
  };

  if (!text && files.length === 0) return <p className={`text-xs text-muted-foreground italic py-4 ${className}`}>{defaultNoDetail}</p>;

  let parsedData: Record<string, unknown> | null = null;
  try {
    if (text) {
      const data = JSON.parse(text);
      if (typeof data === 'object' && data !== null) {
        parsedData = data;
      }
    }
  } catch {
    // Not JSON
  }

  const content = parsedData ? (
    <div className={`mt-4 space-y-6 ${className}`}>
      {Object.entries(parsedData).map(([key, value]) => {
        if (value === '' || HIDDEN_KEYS.has(key) || value === null || value === undefined) return null;

        if (Array.isArray(value)) {
          return (
            <div key={key} className="bg-surface/40 p-4 rounded-xl border border-border shadow-sm">
              <div className="text-xs font-medium text-primary mb-3 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary" />
                {formatKey(key, t)}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {value.map((item, idx) => {
                  const evaluation = evaluateValue(item.value, item.reference);
                  const outOfRange = evaluation === 'low' || evaluation === 'high';
                  return (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border flex flex-col ${outOfRange ? 'bg-destructive-soft border-destructive/25' : 'bg-card border-border'}`}
                  >
                    <span className="text-xs text-muted-ink font-medium mb-1">{show(item.name ?? item.label)}</span>
                    <div className="flex flex-wrap items-baseline gap-1.5 mt-0.5">
                      <span className={`text-[15px] font-bold ${outOfRange ? 'text-destructive' : 'text-foreground'}`}>{show(item.value ?? item.finding)}</span>
                      <span className="text-xs text-muted-foreground">{item.unit}</span>
                      {outOfRange && (
                        <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-destructive">
                          {evaluation === 'high' ? <ArrowUpIcon size={13} /> : <ArrowDownIcon size={13} />}
                          {t(evaluation === 'high' ? 'resultsTab.high' : 'resultsTab.low')}
                        </span>
                      )}
                    </div>
                    {(item.description || item.measurements) && (
                      <span className="mt-1 text-xs text-muted-foreground">{item.description || item.measurements}</span>
                    )}
                    {item.reference && (
                      <span className="text-xs text-muted-foreground mt-2 border-t border-border pt-1">
                        {t('resultsTab.reference')}: {item.reference}
                      </span>
                    )}
                  </div>
                  );
                })}
              </div>
            </div>
          );
        }

        const isLongText = String(value).length > 50 || key === 'conclusion' || key === 'description';
        const isHighlight = key === 'conclusion';

        return (
          <div
            key={key}
            className={`p-4 rounded-xl border flex flex-col gap-1.5 transition-all ${
              isHighlight 
                ? 'bg-soft border-primary/25 shadow-sm' 
                : 'bg-card border-border'
            } ${isLongText ? 'w-full' : ''}`}
          >
            <span className={`text-xs font-bold uppercase tracking-widest ${isHighlight ? 'text-primary' : 'text-muted-foreground'}`}>
              {formatKey(key, t)}
            </span>
            <span className={`text-xs font-medium leading-relaxed whitespace-pre-wrap ${isHighlight ? 'text-foreground font-semibold' : 'text-muted-ink'}`}>
              {show(value)}
            </span>
          </div>
        );
      })}
    </div>
  ) : !text ? null : (
    <div className={`p-4 bg-card border border-border rounded-xl text-sm leading-relaxed whitespace-pre-wrap text-muted-ink shadow-sm ${className}`}>
      {text}
    </div>
  );

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
      {content}
      {renderDocuments()}
      {renderImages()}
      {selectedImage && <LabFileLightbox url={selectedImage} onClose={() => setSelectedImage(null)} />}
    </div>
  );
}
