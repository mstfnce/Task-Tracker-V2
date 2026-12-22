import { useSQLiteContext } from 'expo-sqlite';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { getSettings, saveSetting } from '../db/settings';
import { getDeviceLanguage, translations, type Language, type TranslationKey } from '../i18n/translations';
import { ACCENTS, getColors, type Accent, type Colors } from '../theme/colors';

export const THEMES = ['system', 'light', 'dark'] as const;
export const LANGUAGES = ['system', 'tr', 'en'] as const;

type Settings = {
  theme: (typeof THEMES)[number];
  language: (typeof LANGUAGES)[number];
  accent: Accent;
};

type ContextValue = {
  settings: Settings;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  isDark: boolean;
  colors: Colors;
  language: Language;
  t: (key: TranslationKey) => string;
};

const SettingsContext = createContext<ContextValue | null>(null);

function pick<T extends string>(options: readonly T[], value: string | undefined, fallback: T): T {
  return options.find((option) => option === value) ?? fallback;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const systemScheme = useColorScheme();
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    getSettings(db)
      .catch((e): Record<string, string | undefined> => {
        console.error('Ayarlar okunamadı', e);
        return {};
      })
      .then((saved) =>
        setSettings({
          theme: pick(THEMES, saved.theme, 'system'),
          language: pick(LANGUAGES, saved.language, 'system'),
          accent: pick(ACCENTS, saved.accent, 'yellow'),
        })
      );
  }, [db]);

  const setSetting = useCallback<ContextValue['setSetting']>(
    (key, value) => {
      setSettings((prev) => prev && { ...prev, [key]: value });
      saveSetting(db, key, value).catch((e) => console.error('Ayar kaydedilemedi', e));
    },
    [db]
  );

  const value = useMemo<ContextValue | null>(() => {
    if (!settings) return null;
    const isDark = settings.theme === 'system' ? systemScheme === 'dark' : settings.theme === 'dark';
    const language = settings.language === 'system' ? getDeviceLanguage() : settings.language;
    return {
      settings,
      setSetting,
      isDark,
      colors: getColors(settings.accent, isDark),
      language,
      t: (key) => translations[language][key],
    };
  }, [settings, setSetting, systemScheme]);

  if (!value) return null;
  return <SettingsContext value={value}>{children}</SettingsContext>;
}

export function useSettings() {
  const value = use(SettingsContext);
  if (!value) throw new Error('useSettings, SettingsProvider içinde kullanılmalı');
  return value;
}

export function useThemedStyles<T>(createStyles: (colors: Colors) => T) {
  const { colors } = useSettings();
  return useMemo(() => createStyles(colors), [createStyles, colors]);
}
