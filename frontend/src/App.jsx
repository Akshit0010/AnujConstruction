import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SiteProvider } from './context/SiteContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingContactBar from './components/FloatingContactBar';
import { SmoothScrollProvider, useSmoothScroll } from './components/motion/SmoothScrollProvider';
import ScrollProgressBar from './components/motion/ScrollProgressBar';
import BackToTopButton from './components/motion/BackToTopButton';
import { PageTransition } from './components/motion/MotionPrimitives';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import MaterialsPage from './pages/MaterialsPage';
import GalleryPage from './pages/GalleryPage';
import CertificationsPage from './pages/CertificationsPage';
import CareersPage from './pages/CareersPage';
import ContactPage from './pages/ContactPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import NotFoundPage from './pages/NotFoundPage';
import AdminPage from './pages/admin/AdminPage';
import ExecutionCapabilitiesPage from './pages/ExecutionCapabilitiesPage';
import QhsePage from './pages/QhsePage';
import CredentialsPage from './pages/CredentialsPage';
import PartnerWithUsPage from './pages/PartnerWithUsPage';

function BrandIntroOverlay() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.sessionStorage.getItem('anuj_intro_seen');
  });

  useEffect(() => {
    if (!visible) return undefined;
    window.sessionStorage.setItem('anuj_intro_seen', '1');
    const timer = window.setTimeout(() => setVisible(false), reduced ? 80 : 520);
    return () => window.clearTimeout(timer);
  }, [visible, reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] bg-[#0B1F3A] flex flex-col items-center justify-center px-6 pointer-events-none"
        >
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="text-center flex flex-col items-center"
          >
            <img
              src="/images/anuj-logo-light.png"
              alt="ANUJ CONSTRUCTION"
              className="h-20 w-auto object-contain"
            />
            <motion.div
              initial={reduced ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 h-[2px] w-40 mx-auto bg-[#F59E0B] origin-left"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ScrollManager() {
  const { pathname, hash } = useLocation();
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => {
        const target = document.getElementById(hash.slice(1));
        if (target) {
          scrollTo(target, { offset: -80 });
        }
      }, 80);
      return () => window.clearTimeout(timer);
    }
    scrollTo(0, { immediate: true });
    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 180);
    return () => window.clearTimeout(refreshId);
  }, [pathname, hash, scrollTo]);

  return null;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <PageTransition key={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/expertise" element={<ServicesPage />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="/capabilities" element={<ExecutionCapabilitiesPage />} />
          <Route path="/qhse" element={<QhsePage />} />
          <Route path="/credentials" element={<CredentialsPage />} />
          <Route path="/partner-with-us" element={<PartnerWithUsPage />} />
          <Route path="/materials" element={<MaterialsPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/certifications" element={<CredentialsPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/*" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </PageTransition>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteProvider>
        <BrowserRouter>
          <SmoothScrollProvider>
            <BrandIntroOverlay />
            <ScrollProgressBar />
            <ScrollManager />
            <div className="min-h-screen flex flex-col bg-white text-[#111827]">
              <Navbar />
              <main className="flex-1">
                <AnimatedRoutes />
              </main>
              <Footer />
              <FloatingContactBar />
              <BackToTopButton />
            </div>
          </SmoothScrollProvider>
        </BrowserRouter>
      </SiteProvider>
    </MotionConfig>
  );
}
