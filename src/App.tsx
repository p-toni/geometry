import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CosmicHome } from './cosmic/CosmicHome';
import { LegacyReadRedirect } from './home/LegacyReadRedirect';

const rooms = () => import('./site/pages');
const AboutPage = lazy(() => rooms().then(({ AboutPage }) => ({ default: AboutPage })));
const EncountersPage = lazy(() => rooms().then(({ EncountersPage }) => ({ default: EncountersPage })));
const HelloPage = lazy(() => rooms().then(({ HelloPage }) => ({ default: HelloPage })));
const NowPage = lazy(() => rooms().then(({ NowPage }) => ({ default: NowPage })));
const PlayPage = lazy(() => rooms().then(({ PlayPage }) => ({ default: PlayPage })));
const ThesisPage = lazy(() => rooms().then(({ ThesisPage }) => ({ default: ThesisPage })));
const WorkPage = lazy(() => rooms().then(({ WorkPage }) => ({ default: WorkPage })));
const WritingPage = lazy(() => rooms().then(({ WritingPage }) => ({ default: WritingPage })));
const EssayReader = lazy(() => import('./essaySystem/EssayReader').then(({ EssayReader }) => ({ default: EssayReader })));
const EssaySystemPage = lazy(() => import('./essaySystem/EssaySystemPage').then(({ EssaySystemPage }) => ({ default: EssaySystemPage })));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        {/* A throw in any route used to render a blank page. It now renders a sentence. */}
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<CosmicHome />} />
            <Route path="/work" element={<WorkPage />} />
            <Route path="/work/:id" element={<WorkPage />} />
            <Route path="/essays" element={<WritingPage />} />
            <Route path="/play" element={<PlayPage />} />
            <Route path="/play/:id" element={<PlayPage />} />
            <Route path="/encounters" element={<EncountersPage />} />
            <Route path="/thesis" element={<ThesisPage />} />
            <Route path="/who" element={<AboutPage />} />
            <Route path="/now" element={<NowPage />} />
            <Route path="/hi" element={<HelloPage />} />
            <Route path="/writing/:id" element={<LegacyReadRedirect />} />
            <Route path="/read/:id/full" element={<LegacyReadRedirect />} />
            <Route path="/essay-system" element={<EssaySystemPage />} />
            <Route path="/read/:id" element={<EssayReader />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ErrorBoundary>
      </Suspense>
    </BrowserRouter>
  );
}
