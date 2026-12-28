'use client';

import { useState } from 'react';
import { Copy, Check, Key, Mail, User, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

interface TempPasswordDisplayModalProps {
  isOpen: boolean;
  onClose: () => void;
  tempPasswordData: {
    password?: string;
    fullName?: string;
    email?: string;
  } | null;
}

export function TempPasswordDisplayModal({
  isOpen,
  onClose,
  tempPasswordData
}: TempPasswordDisplayModalProps) {
  const t = useTranslations('receptionistPatients.tempPassword');
  const [copied, setCopied] = useState(false);

  if (!isOpen || !tempPasswordData) return null;

  const { password = '', fullName = '', email = '' } = tempPasswordData;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      toast.success(t('copied'));
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      void err;
      toast.error(t('copyFailed'));
    }
  };

  const handleCopyAll = async () => {
    try {
      const textToCopy = `${t('fullName')}: ${fullName}\n${t('email')}: ${email}\n${t('password')}: ${password}`;
      await navigator.clipboard.writeText(textToCopy);
      toast.success(t('copiedAll'));
    } catch (err) {
      void err;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-2xl p-6 relative animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
        
        {/* Decorative top bar */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-[#1392ec] rounded-t-2xl" />

        {/* Header */}
        <div className="flex items-center gap-3 mb-5 mt-2">
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[17px] font-extrabold text-slate-900 leading-tight">
              {t('title')}
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {t('subtitle')}
            </p>
          </div>
        </div>

        {/* Info Card */}
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3.5 mb-5">
          <div className="flex items-center gap-2.5">
            <User className="w-4 h-4 text-slate-400 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t('fullName')}</p>
              <p className="text-[13px] font-semibold text-slate-800 truncate">{fullName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-slate-400 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t('email')}</p>
              <p className="text-[13px] font-semibold text-slate-800 truncate">{email}</p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200/60">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t('password')}</p>
                <p className="text-lg font-mono font-bold text-indigo-600 select-all tracking-wider">
                  {password}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className={`h-9 px-3 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all border cursor-pointer ${
                  copied 
                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200' 
                    : 'bg-white text-slate-700 hover:text-slate-900 border-slate-200 hover:border-slate-300 shadow-sm active:scale-95'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    {t('copiedShort')}
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    {t('copy')}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Security Warning Alert */}
        <div className="bg-amber-50/70 border border-amber-200/60 rounded-xl p-3.5 flex gap-3 mb-6">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-[11.5px] font-medium text-amber-800 leading-relaxed">
            {t('warning')}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={handleCopyAll}
            className="flex-1 h-11 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[13px] font-bold transition-colors cursor-pointer active:scale-[0.99]"
          >
            {t('copyAll')}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[13px] font-extrabold shadow-lg shadow-blue-500/20 transition-all cursor-pointer active:scale-[0.99]"
          >
            {t('done')}
          </button>
        </div>

      </div>
    </div>
  );
}
