import React, { createContext, useContext, useState } from 'react';

type Lang = 'en' | 'am';

const translations: Record<Lang, Record<string, string>> = {
  en: {
    slogan: 'Connect. Learn. Share. Grow.',
    home: 'Home',
    network: 'My Network',
    communities: 'Communities',
    messages: 'Messages',
    resources: 'Resources',
    courses: 'Courses',
    opportunities: 'Opportunities',
    projects: 'Projects',
    bookmarks: 'Bookmarks',
    settings: 'Settings',
    admin: 'Admin',
    suggestedSeniors: 'Suggested Senior Students',
    trendingTopics: 'Trending Topics',
    upcomingOpportunities: 'Upcoming Opportunities',
    createPost: 'Share an idea, question, or experience...',
    publish: 'Publish',
    connect: 'Connect',
  },
  am: {
    slogan: 'ተገናኝ። ተማር። አካፍል። እደግ።',
    home: 'መነሻ',
    network: 'የኔ አውታረ መረብ',
    communities: 'ማህበረሰቦች',
    messages: 'መልዕክቶች',
    resources: 'መርጃዎች',
    courses: 'ኮርሶች',
    opportunities: 'ዕድሎች',
    projects: 'ፕሮጀክቶች',
    bookmarks: 'የተቀመጡ',
    settings: 'ቅንብሮች',
    admin: 'አስተዳዳሪ',
    suggestedSeniors: 'የሚመከሩ ከፍተኛ ተማሪዎች',
    trendingTopics: 'ወቅታዊ ርዕሶች',
    upcomingOpportunities: 'ቀጣይ ዕድሎች',
    createPost: 'ሀሳብ፣ ጥያቄ ወይም ልምድ ያጋሩ...',
    publish: 'አትም',
    connect: 'ተገናኝ',
  },
};

interface I18nContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('sc_lang') as Lang) || 'en');

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem('sc_lang', l);
  };

  const t = (key: string) => translations[lang][key] || key;

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
