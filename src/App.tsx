import { GlimmProvider } from 'glimm/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { lazy, Suspense } from 'react';
import { NextHome } from './home/next/NextHome';
import { LegacyReadRedirect } from './home/LegacyReadRedirect';
import { GLIMM_ENTER } from './home/glimmEnter';

const EssayReader = lazy(() => import('./essaySystem/EssayReader'));
const EssaySystemPage = lazy(() => import('./essaySystem/EssaySystemPage'));

export default function App() {
  return (
    <BrowserRouter>
      <GlimmProvider {...GLIMM_ENTER}>
        {/* A throw in any route used to render a blank page. It now renders a sentence. */}
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<NextHome />}>
              <Route path="purpose" />
              <Route path="thesis" />
              <Route path="research" />
              <Route path="map" />
              <Route path="index" />
              <Route path="thesis/revisions" />
              <Route path="research/:id" />
              <Route path="map/:id" />
              <Route path="encounters" />
              <Route path="encounters/:id" />
              <Route path="essays" />
              <Route path="work" />
              <Route path="work/:id" />
              <Route path="play" />
              <Route path="play/:id" />
              <Route path="now" />
              <Route path="hi" />
            </Route>
            <Route path="/purpose/room" element={<Navigate to="/purpose" replace />} />
            <Route path="/who" element={<Navigate to="/purpose" replace />} />
            <Route path="/writing/:id" element={<LegacyReadRedirect />} />
            <Route path="/read/:id/full" element={<LegacyReadRedirect />} />
            <Route path="/essay-system" element={<Suspense fallback={<main>Loading…</main>}><EssaySystemPage /></Suspense>} />
            <Route path="/read/:id" element={<Suspense fallback={<main>Loading…</main>}><EssayReader /></Suspense>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ErrorBoundary>
      </GlimmProvider>
    </BrowserRouter>
  );
}
