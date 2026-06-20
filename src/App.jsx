import React from 'react';
import { SITE } from '@/lib/siteConfig';
import { ASSETS } from '@/lib/assets';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { AuthProvider } from '@/contexts/AuthContext';
import { Toaster } from '@/components/ui/toaster';
import HomePage from '@/pages/HomePage';
import AdminPanel from '@/pages/AdminPanel';
import MembersPage from '@/pages/MembersPage';
import ServersPage from '@/pages/ServersPage';
import AuthCallback from '@/pages/AuthCallback';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import RulesPage from '@/pages/RulesPage';
import PrivacyPolicyPage from '@/pages/PrivacyPolicyPage';
import AboutMePage from '@/pages/AboutMePage';
import JoinPage from '@/pages/JoinPage';

function App() {
  return (
    <AuthProvider>
      <Helmet>
        <title>{SITE.title}</title>
        <meta name="description" content={SITE.description} />
      </Helmet>
      <Router>
        <div className="min-h-screen bg-black flex flex-col">
          <Navigation />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/members" element={<MembersPage />} />
              <Route path="/servers" element={<ServersPage />} />
              <Route path="/auth/callback" element={<AuthCallback />} />
              <Route path="/regulamin" element={<RulesPage />} />
              <Route path="/polityka-prywatnosci" element={<PrivacyPolicyPage />} />
              <Route path="/login" element={<JoinPage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminPanel />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/o-mnie"
                element={
                  <ProtectedRoute>
                    <AboutMePage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <Toaster />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;