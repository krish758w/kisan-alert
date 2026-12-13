import React from 'react'
import { Languages } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

export default function LanguageToggle({ compact = false }) {
  const { lang, setLang } = useLanguage()

  return (
    <div
      role="group"
      aria-label="Select language"
      className="inline-flex items-center rounded-xl glass p-0.5 border border-white/70"
    >
      {!compact && <Languages className="w-3.5 h-3.5 text-brand-700 ml-2 mr-1 hidden sm:block" />}
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
          lang === 'en'
            ? 'bg-brand-600 text-white shadow-sm'
            : 'text-slate-600 hover:text-brand-700'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('hi')}
        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
          lang === 'hi'
            ? 'bg-brand-600 text-white shadow-sm'
            : 'text-slate-600 hover:text-brand-700'
        }`}
      >
        हिं
      </button>
    </div>
  )
}
