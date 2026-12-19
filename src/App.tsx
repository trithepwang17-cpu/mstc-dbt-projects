import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { PublicLayout } from './components/PublicLayout';
import { AdminLayout } from './components/AdminLayout';
import { AuthGateModal } from './components/AuthGateModal';
import { ToastContainer } from './components/ToastContainer';

import { HomePage } from './pages/HomePage';
import { ProjectsCatalogPage } from './pages/ProjectsCatalogPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { MyProfilePage } from './pages/MyProfilePage';
import { AuthorProfilePage } from './pages/AuthorProfilePage';
import { AboutPage } from './pages/AboutPage';
import { StaffLoginPage } from './pages/StaffLoginPage';

import { DocumentScannerPage } from './pages/admin/DocumentScannerPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ManageProjectsPage } from './pages/admin/ManageProjectsPage';
import { ProjectFormPage } from './pages/admin/ProjectFormPage';
import { ReviewProjectsPage } from './pages/admin/ReviewProjectsPage';
import { TaxonomyPage } from './pages/admin/TaxonomyPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public & Student Layout (7 pages) */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects" element={<ProjectsCatalogPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/profile" element={<MyProfilePage />} />
            <Route path="/authors/:id" element={<AuthorProfilePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/staff/login" element={<StaffLoginPage />} />
          </Route>

          {/* Staff / Admin Layout (5 pages) */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="scanner" element={<DocumentScannerPage />} />
            <Route path="projects" element={<ManageProjectsPage />} />
            <Route path="projects/new" element={<ProjectFormPage />} />
            <Route path="projects/:id/edit" element={<ProjectFormPage />} />
            <Route path="review" element={<ReviewProjectsPage />} />
            <Route path="taxonomy" element={<TaxonomyPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <AuthGateModal />
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
    </ThemeProvider>
  );
};

export default App;
