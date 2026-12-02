import React, { useState, useEffect } from 'react';
import { Key, X, CheckCircle2, ShieldCheck, Sparkles, Server } from 'lucide-react';
import type { ApiProviderMode, ApiSettings, Language } from '../types/nutridawn';
import { getApiSettings, saveApiSettings } from '../services/recipeService';

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onSettingsSaved: (settings: ApiSettings) => void;
}

export const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({
  isOpen,
  onClose,
  lang,
  onSettingsSaved,
}) => {
  const [settings, setSettings] = useState<ApiSettings>(() => getApiSettings());
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSettings(getApiSettings());
      setSavedToast(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isBn = lang === 'bn';

  const handleModeChange = (mode: ApiProviderMode) => {
    setSettings((prev) => ({ ...prev, mode }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveApiSettings(settings);
    onSettingsSaved(settings);
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2d0b10]/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-settings-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#fff8f7] shadow-2xl border border-[#e2bfb8] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 nd-sunrise-header text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/15 border border-[#ffdad4]/40">
              <Key className="w-5 h-5 text-[#FDE047]" />
            </div>
            <div>
              <h2 id="api-settings-title" className="text-base font-bold leading-tight">
                {isBn ? 'AI ইঞ্জিন ও API সেটিংস' : 'AI Engine & API Key Settings'}
              </h2>
              <p className="text-xs text-[#FEF08A]">
                {isBn
                  ? 'ফ্রি বিল্ট-ইন প্রক্সি অথবা নিজের API কী বেছে নিন'
                  : 'Use the free built-in proxy or your own API key'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/85 hover:text-white hover:bg-white/15 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-5 space-y-3.5">
          {/* Option 1: Free Built-in Proxy */}
          <label
            className={`block rounded-xl border-2 p-3.5 cursor-pointer transition ${
              settings.mode === 'proxy'
                ? 'border-[#FACC15] bg-[#FEF9C3]/80'
                : 'border-[#e2bfb8] bg-white hover:border-[#FACC15]'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="apiMode"
                value="proxy"
                checked={settings.mode === 'proxy'}
                onChange={() => handleModeChange('proxy')}
                className="mt-1 accent-[#CA8A04]"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#2d0b10] text-sm flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-[#ae2818]" />
                    {isBn
                      ? '১. ফ্রি বিল্ট-ইন প্রক্সি (ডিফল্ট — কোনো কী লাগবে না)'
                      : '1. Free Built-In Proxy (Default — No Key Needed)'}
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FEF08A] border border-[#FACC15] text-[#713F12] shrink-0">
                    {isBn ? 'প্রস্তাবিত' : 'Recommended'}
                  </span>
                </div>
                <p className="text-xs text-[#4f3733] mt-1">
                  {isBn
                    ? 'NutriDawn সার্ভারের মাধ্যমে সরাসরি বিনামূল্যে রেসিপি তৈরি করে।'
                    : 'Generates recipes immediately via NutriDawn’s gateway with zero setup.'}
                </p>
              </div>
            </div>
          </label>

          {/* Option 2: Own Groq API Key */}
          <label
            className={`block rounded-xl border-2 p-3.5 cursor-pointer transition ${
              settings.mode === 'groq_byok'
                ? 'border-[#FACC15] bg-[#FEF9C3]/80'
                : 'border-[#e2bfb8] bg-white hover:border-[#FACC15]'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="apiMode"
                value="groq_byok"
                checked={settings.mode === 'groq_byok'}
                onChange={() => handleModeChange('groq_byok')}
                className="mt-1 accent-[#CA8A04]"
              />
              <div className="flex-1">
                <span className="font-semibold text-[#2d0b10] text-sm flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-[#CA8A04]" />
                  {isBn
                    ? '২. নিজের Groq API Key ব্যবহার করুন (BYOK)'
                    : '2. Own Groq API Key (Direct BYOK)'}
                </span>
                <p className="text-xs text-[#4f3733] mt-1">
                  {isBn
                    ? 'আপনার ব্যক্তিগত Groq কী শুধুমাত্র আপনার ব্রাউজারেই সুরক্ষিত থাকবে।'
                    : 'Connects directly from your browser to Groq using your personal gsk_... key.'}
                </p>
                {settings.mode === 'groq_byok' && (
                  <input
                    type="password"
                    value={settings.groqKey}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, groqKey: e.target.value }))
                    }
                    placeholder="gsk_..."
                    className="mt-2.5 w-full rounded-lg border border-[#FACC15] bg-[#FEF9C3]/40 px-3 py-2 text-xs font-mono text-[#2d0b10] placeholder:text-[#8e706b] focus:bg-white focus:border-[#ae2818] focus:outline-none"
                    required
                  />
                )}
              </div>
            </div>
          </label>

          {/* Option 3: Own Google Gemini API Key */}
          <label
            className={`block rounded-xl border-2 p-3.5 cursor-pointer transition ${
              settings.mode === 'gemini_byok'
                ? 'border-[#FACC15] bg-[#FEF9C3]/80'
                : 'border-[#e2bfb8] bg-white hover:border-[#FACC15]'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="apiMode"
                value="gemini_byok"
                checked={settings.mode === 'gemini_byok'}
                onChange={() => handleModeChange('gemini_byok')}
                className="mt-1 accent-[#CA8A04]"
              />
              <div className="flex-1">
                <span className="font-semibold text-[#2d0b10] text-sm flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#ae2818]" />
                  {isBn
                    ? '৩. নিজের Google Gemini API Key ব্যবহার করুন (AI Studio)'
                    : '3. Own Google Gemini API Key (AI Studio Engine)'}
                </span>
                <p className="text-xs text-[#4f3733] mt-1">
                  {isBn
                    ? 'Google AI Studio-র মতো সরাসরি Gemini 2.5 Flash ব্যবহার করে।'
                    : 'Uses Google Gemini 2.5 Flash directly with your AIza... key for AI Studio culinary style.'}
                </p>
                {settings.mode === 'gemini_byok' && (
                  <input
                    type="password"
                    value={settings.geminiKey}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, geminiKey: e.target.value }))
                    }
                    placeholder="AIza..."
                    className="mt-2.5 w-full rounded-lg border border-[#FACC15] bg-[#FEF9C3]/40 px-3 py-2 text-xs font-mono text-[#2d0b10] placeholder:text-[#8e706b] focus:bg-white focus:border-[#ae2818] focus:outline-none"
                    required
                  />
                )}
              </div>
            </div>
          </label>

          {/* Privacy Footnote */}
          <div className="flex items-center gap-2 rounded-lg bg-[#fff0f0] px-3 py-2 text-[11px] text-[#4f3733] border border-[#e2bfb8]">
            <ShieldCheck className="w-4 h-4 text-[#ae2818] shrink-0" />
            <span>
              {isBn
                ? 'আপনার API কী কখনোই কোনো সার্ভারে পাঠানো বা সংরক্ষণ করা হয় না—এটি কেবল আপনার ডিভাইসেই থাকে।'
                : 'Personal keys stay strictly in your browser’s local storage and are never uploaded to any database.'}
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#4f3733] hover:bg-[#ffe9e9] transition cursor-pointer"
            >
              {isBn ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold nd-btn-sunrise cursor-pointer"
            >
              {savedToast ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  {isBn ? 'সংরক্ষিত!' : 'Saved!'}
                </>
              ) : (
                <>{isBn ? 'সেটিংস সেভ করুন' : 'Save API Settings'}</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
