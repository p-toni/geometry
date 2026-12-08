import { GlimmProvider } from 'glimm/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CosmicHome } from './cosmic/CosmicHome';
import { EssayReader } from './essaySystem/EssayReader';
import { EssaySystemPage } from './essaySystem/EssaySystemPage';
import { LegacyReadRedirect } from './home/LegacyReadRedirect';
import { GLIMM_ENTER } from './home/glimmEnter';
import {
  AboutPage,
  EncountersPage,
  HelloPage,
  NowPage,
  PlayPage,
  ThesisPage,
  WorkPage,
  WritingPage,
} from './site/pages';

export default function App() {
  return (
    <BrowserRouter>
      <GlimmProvider {...GLIMM_ENTER}>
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
      </GlimmProvider>
    </BrowserRouter>
  );
}
