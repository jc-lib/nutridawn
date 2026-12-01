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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-settings-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-emerald-100 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-emerald-700 to-teal-700 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/15">
              <Key className="w-5 h-5 text-amber-200"/>
            </div>
            <div>
              <h2 id="api-settings-title" className="text-base font-bold leading-tight">
                {isBn ? 'AI ইঞ্জিন ও API সেটিংস' : 'AI Engine & API Key Settings'}
              </h2>
              <p className="text-xs text-emerald-100">
                {isBn
                  ? 'ফ্রি বিল্ট-ইন প্রক্সি অথবা নিজের API কী বেছে নিন'
                  : 'Use the free built-in proxy or your own API key'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition"
            aria-label="Close"
          >
            <X className="w-5 h-5"/>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-5 space-y-3.5">
          {/* Option 1: Free Built-in Proxy */}
          <label
            className={`block rounded-xl border-2 p-3.5 cursor-pointer transition ${
              settings.mode === 'proxy'
                ? 'border-emerald-600 bg-emerald-50/70'
                : 'border-slate-200 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="apiMode"
                value="proxy"
                checked={settings.mode === 'proxy'}
                onChange={() => handleModeChange('proxy')}
                className="mt-1 accent-emerald-600"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-emerald-600"/>
                    {isBn
                      ? '১. ফ্রি বিল্ট-ইন প্রক্সি (ডিফল্ট — কোনো কী লাগবে না)'
                      : '1. Free Built-In Proxy (Default — No Key Needed)'}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {isBn ? 'প্রস্তাবিত' : 'Recommended'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {isBn
                    ? 'NutriDawn ক্সার্ভারের মাধ্যমে সরাসরি বিনামূল্যে রেসিপি তৈরি করে।'
                    : 'Generates recipes immediately via NutriDawn’s gateway with zero setup.'}
                </p>
              </div>
            </div>
          </label>

          {/* Option 2: Own Groq API Key */}
          <label
            className={`block rounded-xl border-2 p-3.5 cursor-pointer transition ${
              settings.mode === 'groq_byok'
                ? 'border-emerald-600 bg-emerald-50/70'
                : 'border-slate-200 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="apiMode"
                value="groq_byok"
                checked={settings.mode === 'groq_byok'}
                onChange={() => handleModeChange('groq_byok')}
                className="mt-1 accent-emerald-600"
              />
              <div className="flex-1">
                <span className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-amber-600"/>
                  {isBn
                    ? '২. নিজের Groq API Key ব্যবহার করুন (BYOK)'
                    : '2. Own Groq API Key (Direct BYOK)'}
                </span>
                <p className="text-xs text-slate-600 mt-1">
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
                    className="mt-2.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-800 focus:border-emerald-600 focus:outline-none"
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
                ? 'border-emerald-600 bg-emerald-50/70'
                : 'border-slate-200 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="apiMode"
                value="gemini_byok"
                checked={settings.mode === 'gemini_byok'}
                onChange={() => handleModeChange('gemini_byok')}
                className="mt-1 accent-emerald-600"
              />
              <div className="flex-1">
                <span className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600"/>
                  {isBn
                    ? '৩. নিজের Google Gemini API Key ব্যবহার করুন (AI Studio)'
                    : '3. Own Google Gemini API Key (AI Studio Engine)'}
                </span>
                <p className="text-xs text-slate-600 mt-1">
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
                    className="mt-2.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-800 focus:border-emerald-600 focus:outline-none"
                    required
                  />
                )}
              </div>
            </div>
          </label>

          {/* Privacy Footnote */}
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600 border border-slate-200/80">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0"/>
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
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              {isBn ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 shadow-sm transition"
            >
              {savedToast ? (
                <>
                  <CheckCircle2 className="w-4 h-4"/>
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
