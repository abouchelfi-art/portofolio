import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type ReactNode,
} from 'react';
import { dict, isLang, type Dict, type Lang } from './i18n/dict';

/**
 * Tiny router with one URL per language and page:
 *   #/ar/            #/fr/services/logo-design            #/en/work/faunex
 * Hash URLs are used because the site ships as a single static index.html, so every
 * page keeps working on any host without server rewrite rules. The real folders
 * /ar/, /fr/ and /en/ (see public/) are crawlable entry points that forward here.
 */
export interface Route {
  lang: Lang;
  segments: string[];
  /** Path without the language, e.g. '/', '/work', '/work/faunex'. */
  path: string;
  query: URLSearchParams;
}

interface RouteValue extends Route {
  dir: 'rtl' | 'ltr';
  t: Dict;
}

const STORAGE_KEY = 'bd-lang';
const RouteContext = createContext<RouteValue | null>(null);

function preferredLang(): Lang {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isLang(saved)) return saved;
  } catch {
    // Storage unavailable: use the default language.
  }
  return 'ar';
}

function parseHash(hash: string): Route | null {
  const [rawPath, rawQuery = ''] = hash.replace(/^#/, '').split('?');
  const parts = rawPath.split('/').filter(Boolean).map(decodeURIComponent);
  const lang = parts[0];
  if (!isLang(lang)) return null;
  const segments = parts.slice(1);
  return { lang, segments, path: `/${segments.join('/')}`, query: new URLSearchParams(rawQuery) };
}

/** Builds the URL of a page in a given language. `to` is like '/', '/work', '/contact?service=logo-design'. */
export function href(lang: Lang, to: string): string {
  return `#/${lang}${to.startsWith('/') ? to : `/${to}`}`;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(
    () =>
      parseHash(window.location.hash) ?? {
        lang: preferredLang(),
        segments: [],
        path: '/',
        query: new URLSearchParams(),
      },
  );

  useEffect(() => {
    const sync = () => {
      const next = parseHash(window.location.hash);
      if (next) setRoute(next);
      else window.location.replace(href(preferredLang(), '/'));
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, route.lang);
    } catch {
      // Ignore: the choice simply won't persist.
    }
  }, [route.lang]);

  const value = useMemo<RouteValue>(
    () => ({ ...route, dir: route.lang === 'ar' ? 'rtl' : 'ltr', t: dict[route.lang] }),
    [route],
  );

  return <RouteContext.Provider value={value}>{children}</RouteContext.Provider>;
}

export function useRoute(): RouteValue {
  const ctx = useContext(RouteContext);
  if (!ctx) throw new Error('useRoute must be used inside <RouterProvider>');
  return ctx;
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  lang?: Lang;
}

/** Internal link that keeps the current language. */
export function A({ to, lang, ...rest }: LinkProps) {
  const route = useRoute();
  return <a href={href(lang ?? route.lang, to)} {...rest} />;
}
