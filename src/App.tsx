import React from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import {Layout} from './components/Layout';
import {LibraryProvider} from './context/LibraryContext';
import {getRouterBasename, RouterProvider} from './context/RouterContext';
import {AboutPage} from './pages/AboutPage';
import {AdminPage} from './pages/AdminPage';
import {BookDetailPage} from './pages/BookDetailPage';
import {CataloguePage} from './pages/CataloguePage';
import {CoulissesPage} from './pages/CoulissesPage';
import {GrimoirePage} from './pages/GrimoirePage';
import {HomePage} from './pages/HomePage';
import {NewArrivalsPage} from './pages/NewArrivalsPage';
import {PublishersPage} from './pages/PublishersPage';

function LegacyBookHtmlRedirect() {
  const location = useLocation();
  const id = new URLSearchParams(location.search).get('id');
  if (id) {
    return <Navigate to={`/livre/${encodeURIComponent(id)}`} replace />;
  }
  return <Navigate to="/catalogue" replace />;
}

function LegacyCatalogueHtmlRedirect() {
  const location = useLocation();
  return <Navigate to={`/catalogue${location.search}`} replace />;
}

export default function App() {
  const basename = getRouterBasename();

  return (
    <LibraryProvider>
      <BrowserRouter basename={basename}>
        <RouterProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/catalogue" element={<CataloguePage />} />
              <Route path="/livre/:id" element={<BookDetailPage />} />
              <Route path="/livre" element={<BookDetailPage />} />
              <Route path="/nouveautes" element={<NewArrivalsPage />} />
              <Route path="/grimoire" element={<GrimoirePage />} />
              <Route path="/editeurs" element={<PublishersPage />} />
              <Route path="/coulisses" element={<CoulissesPage />} />
              <Route path="/a-propos" element={<AboutPage />} />
              <Route path="/admin" element={<AdminPage />} />

              {/* Backwards-compatible redirects from former .html paths */}
              <Route path="/index.html" element={<Navigate to="/" replace />} />
              <Route path="/catalogue.html" element={<LegacyCatalogueHtmlRedirect />} />
              <Route path="/livre.html" element={<LegacyBookHtmlRedirect />} />
              <Route path="/nouveautes.html" element={<Navigate to="/nouveautes" replace />} />
              <Route path="/grimoire.html" element={<Navigate to="/grimoire" replace />} />
              <Route path="/editeurs.html" element={<Navigate to="/editeurs" replace />} />
              <Route path="/coulisses.html" element={<Navigate to="/coulisses" replace />} />
              <Route path="/a-propos.html" element={<Navigate to="/a-propos" replace />} />
              <Route path="/admin.html" element={<Navigate to="/admin" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </RouterProvider>
      </BrowserRouter>
    </LibraryProvider>
  );
}
