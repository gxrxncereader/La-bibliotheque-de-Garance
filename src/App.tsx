import React from 'react';
import {Layout} from './components/Layout';
import {LibraryProvider} from './context/LibraryContext';
import {RouterProvider, useRouter} from './context/RouterContext';
import {AboutPage} from './pages/AboutPage';
import {AdminPage} from './pages/AdminPage';
import {BookDetailPage} from './pages/BookDetailPage';
import {CataloguePage} from './pages/CataloguePage';
import {CoulissesPage} from './pages/CoulissesPage';
import {GrimoirePage} from './pages/GrimoirePage';
import {HomePage} from './pages/HomePage';
import {NewArrivalsPage} from './pages/NewArrivalsPage';
import {PublishersPage} from './pages/PublishersPage';

function PageView() {
  const {route} = useRouter();

  switch (route.page) {
    case 'catalogue':
      return <CataloguePage />;
    case 'livre':
      return <BookDetailPage />;
    case 'nouveautes':
      return <NewArrivalsPage />;
    case 'grimoire':
      return <GrimoirePage />;
    case 'editeurs':
      return <PublishersPage />;
    case 'coulisses':
      return <CoulissesPage />;
    case 'a-propos':
      return <AboutPage />;
    case 'admin':
      return <AdminPage />;
    case 'accueil':
    default:
      return <HomePage />;
  }
}

export default function App() {
  return (
    <LibraryProvider>
      <RouterProvider>
        <Layout>
          <PageView />
        </Layout>
      </RouterProvider>
    </LibraryProvider>
  );
}
