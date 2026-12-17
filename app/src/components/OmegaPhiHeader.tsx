import React from 'react';
import { Cloud, CheckCircle2 } from 'lucide-react';
import { AppSettings } from '../types/accounting';
import { BrandLogo } from './BrandLogo';

interface OmegaPhiHeaderProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onOpenSettings: () => void;
}

export const OmegaPhiHeader: React.FC<OmegaPhiHeaderProps> = ({
  settings,
  onUpdateSettings,
  onOpenSettings,
}) => {
  return (
    <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#e7e7e7]">
      {/* 1. The MetaBank 4-Color Stripe */}
      <div className="top-brand-stripe" />

      {/* 2. Top Bar */}
      <header className="px-3.5 py-2.5 sm:px-5 sm:py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          {/* Brand with 4-Color Circular Logo */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <BrandLogo size={36} />
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-bold text-sm sm:text-base text-[#161616] tracking-tight">
                  امگافی
                </span>
                <span className="text-[10px] sm:text-[11px] font-en font-medium text-[#1155cc] bg-[#eef3fd] px-1.5 sm:px-2 py-0.5 rounded-full">
                  OmegaPhi · ΩΦ
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-[#757575] font-light truncate max-w-[140px] sm:max-w-xs">
                {settings.companyName}
              </p>
            </div>
          </div>

          {/* MetaBank Workspace Switcher matching Screenshot 1: کسب‌وکار | شخصی */}
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[#f3f3f3] p-1 rounded-xl border border-[#e7e7e7]">
              <button
                onClick={() => onUpdateSettings({ mode: 'corporate' })}
                className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-light transition-all ${
                  settings.mode === 'corporate'
                    ? 'bg-white text-[#111111] font-normal shadow-xs'
                    : 'text-[#777777] hover:text-[#111111]'
                }`}
              >
                کسب‌وکار
              </button>
              <button
                onClick={() => onUpdateSettings({ mode: 'personal' })}
                className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-light transition-all ${
                  settings.mode === 'personal'
                    ? 'bg-white text-[#111111] font-normal shadow-xs'
                    : 'text-[#777777] hover:text-[#111111]'
                }`}
              >
                شخصی
              </button>
            </div>

            {/* Backup settings */}
            <button
              onClick={onOpenSettings}
              className="p-1.5 rounded-xl bg-[#eef3fd] text-[#1155cc] hover:bg-[#dbe7fb] transition-colors"
              title="پشتیبان‌گیری و ذخیره محلی"
            >
              <Cloud className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>
    </div>
  );
};
