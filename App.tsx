import { useEffect, useRef } from 'react';
import { Footer, WhatsAppFab } from './components/Footer';
import { Header } from './components/Header';
import { getProject } from './data/projects';
import { serviceIndex } from './data/services';
import type { Dict, Lang } from './i18n/dict';
import { About, NotFound, ProcessPage } from './pages/About';
import { Contact } from './pages/Contact';
import { Home } from './pages/Home';
import { ServiceDetail, Services } from './pages/Services';
import { CaseStudy, Work } from './pages/Work';
import { RouterProvider, useRoute } from './router';

function Page() {
  const { segments } = useRoute();
  const [section, slug, extra] = segments;
  if (extra) return <NotFound />;
  if (!section) return <Home />;
  if (section === 'about' && !slug) return <About />;
  if (section === 'services') return slug ? <ServiceDetail slug={slug} /> : <Services />;
  if (section === 'work') return slug ? <CaseStudy slug={slug} /> : <Work />;
  if (section === 'process' && !slug) return <ProcessPage />;
  if (section === 'contact' && !slug) return <Contact />;
  return <NotFound />;
}

/** Per-page, per-language title and description for search engines and browser tabs. */
function metaFor(segments: string[], lang: Lang, t: Dict): { title: string; desc: string } {
  const [section, slug] = segments;
  if (!section) return t.meta.home;
  if (section === 'services' && slug) {
    const item = t.services.items[serviceIndex(slug)];
    if (item) return { title: `${item.title} | BEST DESIGN`, desc: item.summary };
  }
  if (section === 'work' && slug) {
    const project = getProject(slug);
    if (project) {
      return {
        title: `${project.name} — ${project.descriptor[lang]} | BEST DESIGN`,
        desc: project.brief?.[lang] ?? `${project.name}: ${project.descriptor[lang]}. BEST DESIGN.`,
      };
    }
  }
  if (!slug && (section === 'about' || section === 'services' || section === 'work' || section === 'process' || section === 'contact')) {
    return t.meta[section];
  }
  return t.meta.notFound;
}

function setMeta(selector: string, content: string) {
  document.querySelector(selector)?.setAttribute('content', content);
}

function Shell() {
  const { lang, dir, t, path, segments } = useRoute();
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    const meta = metaFor(segments, lang, t);
    document.title = meta.title;
    setMeta('meta[name="description"]', meta.desc || t.meta.home.desc);
    setMeta('meta[property="og:title"]', meta.title);
    setMeta('meta[property="og:description"]', meta.desc || t.meta.home.desc);
    setMeta('meta[property="og:locale"]', lang === 'ar' ? 'ar_DZ' : lang === 'fr' ? 'fr_FR' : 'en_US');
  }, [lang, dir, t, segments]);

  // A new page starts at the top and moves keyboard focus to the content.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    mainRef.current?.focus({ preventScroll: true });
  }, [path]);

  return (
    <>
      <Header />
      <main id="main" ref={mainRef} tabIndex={-1}>
        <div key={path} className="page-in">
          <Page />
        </div>
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <Shell />
    </RouterProvider>
  );
}
