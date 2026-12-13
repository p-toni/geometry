import { GlimmProvider } from 'glimm/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EssayReader } from './essaySystem/EssayReader';
import { EssaySystemPage } from './essaySystem/EssaySystemPage';
import { Library } from './house/Library';
import { LegacyReadRedirect } from './home/LegacyReadRedirect';
import { GLIMM_ENTER } from './home/glimmEnter';

export default function App() {
  return (
    <BrowserRouter>
      <GlimmProvider {...GLIMM_ENTER}>
        {/* A throw in any route used to render a blank page. It now renders a sentence. */}
        <ErrorBoundary>
          <Routes>
            <Route path="/writing/:id" element={<LegacyReadRedirect />} />
            <Route path="/read/:id/full" element={<LegacyReadRedirect />} />
            <Route path="/essay-system" element={<EssaySystemPage />} />
            <Route path="/read/:id" element={<EssayReader />} />
            <Route path="*" element={<Library />} />
          </Routes>
        </ErrorBoundary>
      </GlimmProvider>
    </BrowserRouter>
  );
}
