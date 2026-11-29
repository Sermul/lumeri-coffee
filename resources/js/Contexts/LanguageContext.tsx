import {
    createContext,
    type PropsWithChildren,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';

export type Locale = 'en' | 'id';

interface LanguageContextValue {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    toggleLocale: () => void;
    t: (en: string, id: string) => string;
}

const STORAGE_KEY = 'lumeri_locale';

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: PropsWithChildren) {
    const [locale, setLocaleState] = useState<Locale>(() => {
        if (typeof window === 'undefined') {
            return 'en';
        }
        const saved = window.localStorage.getItem(STORAGE_KEY);
        return saved === 'id' || saved === 'en' ? saved : 'en';
    });

    const setLocale = useCallback((next: Locale) => {
        setLocaleState(next);
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(STORAGE_KEY, next);
            document.documentElement.lang = next;
        }
    }, []);

    const toggleLocale = useCallback(() => {
        setLocale(locale === 'en' ? 'id' : 'en');
    }, [locale, setLocale]);

    useEffect(() => {
        if (typeof document !== 'undefined') {
            document.documentElement.lang = locale;
        }
    }, [locale]);

    const t = useCallback(
        (en: string, id: string) => (locale === 'id' ? id : en),
        [locale],
    );

    const value = useMemo(
        () => ({ locale, setLocale, toggleLocale, t }),
        [locale, setLocale, toggleLocale, t],
    );

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage(): LanguageContextValue {
    const ctx = useContext(LanguageContext);
    if (!ctx) {
        return {
            locale: 'en',
            setLocale: () => {},
            toggleLocale: () => {},
            t: (en) => en,
        };
    }
    return ctx;
}
