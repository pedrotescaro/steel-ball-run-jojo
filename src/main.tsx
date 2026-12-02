import { Component, StrictMode, lazy, type ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { MapPinOff } from 'lucide-react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { EmptyState } from './components/ui';
import { AppStateProvider } from './context/AppState';
import { AudioProvider } from './context/AudioContext';
import { I18nProvider, translate, type Lang } from './i18n';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/plus-jakarta-sans/wght-italic.css';
import './index.css';
import './styles/music-player.css';
import './styles/favorites.css';
import './styles/timeline.css';
import './styles/responsive.css';

const Home = lazy(() => import('./pages/Home'));
const Characters = lazy(() => import('./pages/Characters'));
const CharacterDetail = lazy(() => import('./pages/CharacterDetail'));
const Favorites = lazy(() => import('./pages/CharacterDetail').then((m) => ({ default: m.Favorites })));
const Stands = lazy(() => import('./pages/Stands'));
const StandDetail = lazy(() => import('./pages/Stands').then((m) => ({ default: m.StandDetail })));
const RaceMap = lazy(() => import('./pages/Race'));
const Timeline = lazy(() => import('./pages/Timeline'));
const Spin = lazy(() => import('./pages/Spin'));
const Compare = lazy(() => import('./pages/Tools').then((m) => ({ default: m.Compare })));
const Credits = lazy(() => import('./pages/Credits'));
const Quiz = lazy(() => import('./pages/Quiz'));
const NotFound = lazy(() => import('./pages/NotFound'));

class ArchiveErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      let lang: Lang = 'pt';
      try { lang = JSON.parse(localStorage.getItem('sbr:lang') ?? '"pt"'); } catch { /* keep Portuguese */ }
      const t = (text: string) => translate(lang, text);
      return <main className="archive-wrap py-28" role="alert">
        <EmptyState icon={<MapPinOff size={32} />} title={t('O arquivo não pôde carregar')} text={t('Recarregue a página para retomar a navegação.')}
          action={<button className="archive-button" onClick={() => window.location.reload()}>{t('Recarregar página')}</button>} />
      </main>;
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ArchiveErrorBoundary>
      <MotionConfig reducedMotion="user">
        <I18nProvider>
        <AppStateProvider>
          <AudioProvider>
            <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
              <Routes>
                <Route element={<Layout />}>
                  <Route index element={<Home />} />
                  <Route path="characters" element={<Characters />} />
                  <Route path="characters/:id" element={<CharacterDetail />} />
                  <Route path="favorites" element={<Favorites />} />
                  <Route path="stands" element={<Stands />} />
                  <Route path="stands/:id" element={<StandDetail />} />
                  <Route path="race-map" element={<RaceMap />} />
                  <Route path="timeline" element={<Timeline />} />
                  <Route path="spin" element={<Spin />} />
                  <Route path="compare" element={<Compare />} />
                  <Route path="credits" element={<Credits />} />
                  <Route path="quiz" element={<Quiz />} />
                  <Route path="quiz/:quiz" element={<Quiz />} />
                  <Route path="quiz/:quiz/:result" element={<Quiz />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </AudioProvider>
        </AppStateProvider>
        </I18nProvider>
      </MotionConfig>
    </ArchiveErrorBoundary>
  </StrictMode>,
);
