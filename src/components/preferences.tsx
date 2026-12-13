import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Moon, Sun, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import translations from '@/data/translations.json';

export type Language = 'id' | 'en';

export function translate(text: string, language: Language) {
  return language === 'en' ? (translations as Record<string, string>)[text] ?? text : text;
}

const Preferences = createContext({
  language: 'id' as Language,
  tr: (text: string) => text,
  setLanguage: (_language: Language) => {},
  dark: false,
  toggleTheme: () => {},
});

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('id');
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const storedLang = localStorage.getItem('dc-language');
      setLanguageState(storedLang === 'en' ? 'en' : 'id');

      const storedTheme = localStorage.getItem('dc-theme');
      if (storedTheme) {
        setDark(storedTheme === 'dark');
      } else {
        setDark(window.matchMedia('(prefers-color-scheme: dark)').matches);
      }
    } catch {
      setDark(false);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = language;
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    try {
      localStorage.setItem('dc-language', language);
      localStorage.setItem('dc-theme', dark ? 'dark' : 'light');
    } catch {
      // storage exception ignored
    }
  }, [language, dark, ready]);

  const setLanguage = (value: Language) => setLanguageState(value);
  const toggleTheme = () => setDark((prev) => !prev);

  return (
    <Preferences.Provider
      value={{
        language,
        tr: (text) => translate(text, language),
        setLanguage,
        dark,
        toggleTheme,
      }}
    >
      {children}
    </Preferences.Provider>
  );
}

export function usePreferences() {
  return useContext(Preferences);
}

export function PreferenceControls() {
  const { language, setLanguage, dark, toggleTheme, tr } = usePreferences();

  return (
    <div className="preference-controls">
      <Globe size={13} className="preference-globe" aria-hidden="true" />
      <select
        aria-label={tr('Pilih bahasa')}
        value={language}
        onChange={(e) => setLanguage(e.target.value === 'en' ? 'en' : 'id')}
      >
        <option value="id">ID</option>
        <option value="en">EN</option>
      </select>

      <span className="preference-divider" aria-hidden="true" />

      <Button
        variant="ghost"
        size="icon"
        className="preference-theme"
        onClick={toggleTheme}
        aria-label={tr(dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap')}
        title={tr(dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap')}
      >
        {dark ? <Sun size={14} /> : <Moon size={14} />}
      </Button>
    </div>
  );
}
