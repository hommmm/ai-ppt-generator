'use client';

import { useLanguage, type Language } from '@/lib/language-context';
import { translations } from '@/lib/i18n';
import { Globe } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

export function LanguageSelector() {
  const { language, setLanguage } = useLanguage();
  const t = translations[language];
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom,
        left: rect.right - 120, // 120px is the min-width of dropdown
      });
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    setIsOpen(false);
  };

  return (
    <>
      <button
        ref={buttonRef}
        onMouseEnter={() => setIsOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 text-sm bg-cyan-500/10 border border-cyan-500/30 text-[#CFFAFE] rounded hover:bg-cyan-500/20 cursor-pointer transition-colors relative z-[9999]"
      >
        <Globe className="h-4 w-4" />
        <span>{language === 'en' ? 'EN' : language === 'zh' ? '中文' : '日本語'}</span>
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            onMouseLeave={() => setIsOpen(false)}
            style={{
              position: 'fixed',
              top: `${position.top}px`,
              left: `${position.left}px`,
              zIndex: 99999,
            }}
            className="mt-0"
          >
            <div className="bg-[#0a1628] border border-cyan-500/30 rounded-lg shadow-xl shadow-cyan-500/20 overflow-hidden min-w-[120px]">
              <button
                onClick={() => handleLanguageChange('en')}
                className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                  language === 'en'
                    ? 'bg-cyan-500/20 text-[#CFFAFE]'
                    : 'text-[#CFFAFE]/70 hover:bg-cyan-500/10 hover:text-[#CFFAFE]'
                }`}
              >
                {t.english}
              </button>
              <button
                onClick={() => handleLanguageChange('zh')}
                className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                  language === 'zh'
                    ? 'bg-cyan-500/20 text-[#CFFAFE]'
                    : 'text-[#CFFAFE]/70 hover:bg-cyan-500/10 hover:text-[#CFFAFE]'
                }`}
              >
                {t.chinese}
              </button>
              <button
                onClick={() => handleLanguageChange('ja')}
                className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                  language === 'ja'
                    ? 'bg-cyan-500/20 text-[#CFFAFE]'
                    : 'text-[#CFFAFE]/70 hover:bg-cyan-500/10 hover:text-[#CFFAFE]'
                }`}
              >
                {t.japanese}
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
