// Deploy trigger 2025-03-07
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from '@/pages/LandingPage';

// Product Pages
import FeaturesPage from '@/pages/FeaturesPage';
import ArchitecturePage from '@/pages/ArchitecturePage';
import SecurityPage from '@/pages/SecurityPage';
import ChangelogPage from '@/pages/ChangelogPage';
import UseCasesPage from '@/pages/UseCasesPage';
import ResourcesPage from '@/pages/ResourcesPage';

// Company Pages
import AboutPage from '@/pages/AboutPage';
import BlogPage from '@/pages/BlogPage';
import CareersPage from '@/pages/CareersPage';
import PressPage from '@/pages/PressPage';
import ContactPage from '@/pages/ContactPage';

// Resources Pages
import DocumentationPage from '@/pages/DocumentationPage';
import ApiReferencePage from '@/pages/ApiReferencePage';
import CommunityPage from '@/pages/CommunityPage';
import SupportPage from '@/pages/SupportPage';
import StatusPage from '@/pages/StatusPage';

// Legal Pages
import PrivacyPage from '@/pages/PrivacyPage';
import TermsPage from '@/pages/TermsPage';
import CookiesPage from '@/pages/CookiesPage';
import DpaPage from '@/pages/DpaPage';

import { APP_ENTRY_URL, APP_LOGIN_URL, APP_SIGNUP_URL, APP_ORIGIN } from '@/lib/app-urls';

const ExternalAppRedirect = () => {
  useEffect(() => {
    window.location.replace(APP_ENTRY_URL);
  }, []);

  return (
    <div className="min-h-screen bg-iw-bg flex items-center justify-center text-iw-text-secondary">
      Redirecting to IntegrateWise App...
    </div>
  );
};

/** Redirect /login and /signup to app — auth happens in the app */
const AuthRedirect = ({ mode }: { mode: 'login' | 'signup' }) => {
  useEffect(() => {
    window.location.replace(mode === 'signup' ? APP_SIGNUP_URL : APP_LOGIN_URL);
  }, [mode]);

  return (
    <div className="min-h-screen bg-iw-bg flex items-center justify-center text-iw-text-secondary">
      Redirecting to {mode === 'signup' ? 'sign up' : 'sign in'}...
    </div>
  );
};

/** Redirect /pricing to app — pricing page lives on app */
const PricingRedirect = () => {
  useEffect(() => {
    window.location.replace(`${APP_ORIGIN}/pricing`);
  }, []);

  return (
    <div className="min-h-screen bg-iw-bg flex items-center justify-center text-iw-text-secondary">
      Redirecting to pricing...
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthRedirect mode="login" />} />
          <Route path="/signin" element={<AuthRedirect mode="login" />} />
          <Route path="/signup" element={<AuthRedirect mode="signup" />} />
          <Route path="/pricing" element={<PricingRedirect />} />

          {/* Product Routes */}
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/architecture" element={<ArchitecturePage />} />
          <Route path="/product" element={<ArchitecturePage />} />
          <Route path="/use-cases" element={<UseCasesPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/changelog" element={<ChangelogPage />} />
          <Route path="/resources" element={<ResourcesPage />} />

          {/* Company Routes */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/press" element={<PressPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Resources Routes */}
          <Route path="/documentation" element={<DocumentationPage />} />
          <Route path="/api-reference" element={<ApiReferencePage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/status" element={<StatusPage />} />

          {/* Legal Routes */}
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/cookies" element={<CookiesPage />} />
          <Route path="/dpa" element={<DpaPage />} />

          {/* App Entry */}
          <Route path="/app" element={<ExternalAppRedirect />} />
          <Route path="/app/*" element={<ExternalAppRedirect />} />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
  );
}

export default App;
