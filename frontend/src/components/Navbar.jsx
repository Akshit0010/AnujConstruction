import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown, FileDown, Mail, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useSite } from '../context/SiteContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  {
    to: '/services',
    label: 'Services',
    children: [
      { to: '/services', label: 'All Infrastructure Services' },
      { to: '/expertise', label: 'Technical Expertise & NIC Activities' },
      { to: '/services/sewer-pipeline-construction', label: 'Sewer Pipeline Execution' },
      { to: '/services/water-supply-pipeline-construction', label: 'Water Pipeline Construction' },
      { to: '/services/manhole-construction-and-installation', label: 'Manhole Construction' },
      { to: '/services/construction-material-supply', label: 'Construction Material Supply' },
    ],
  },
  { to: '/projects', label: 'Projects' },
  { to: '/about', label: 'About Us' },
  { to: '/capabilities', label: 'Capabilities' },
  { to: '/credentials', label: 'Credentials' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact Us' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const { settings } = useSite();
  const location = useLocation();
  const reduced = useReducedMotion();

  const isHome = location.pathname === '/';
  const transparentOverHero = isHome && !scrolled && !mobileOpen;
  const profileUrl = settings.company_profile_pdf_url || '/ANUJ_CONSTRUCTION_Company_Profile.pdf';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  return (
    <header
      className={`${
        isHome ? 'fixed' : 'sticky'
      } top-0 left-0 right-0 z-50 w-full transition-all duration-300 ${
        transparentOverHero
          ? 'bg-gradient-to-b from-[#0B1F3A]/90 via-[#0B1F3A]/60 to-transparent border-b border-white/10'
          : 'bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs'
      }`}
    >
      {!transparentOverHero && (
        <div className="hidden lg:block bg-[#0B1F3A] text-slate-200 text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between">
            <p className="font-medium tracking-wide text-slate-300">
              {settings.company_positioning} &bull; {settings.tagline}
            </p>
            <div className="flex items-center gap-6">
              {settings.phone_number && (
                <a
                  href={`tel:${settings.phone_number.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#F59E0B] transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>{settings.phone_number}</span>
                </a>
              )}
              <a
                href={`mailto:${settings.email || 'anujconstruction0@gmail.com'}`}
                className="inline-flex items-center gap-1.5 hover:text-[#F59E0B] transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>{settings.email || 'anujconstruction0@gmail.com'}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Primary Navigation"
        className="max-w-[1380px] mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-2"
      >
        <motion.div
          initial={reduced ? false : { opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="shrink-0"
        >
          <Link to="/" aria-label="Anuj Construction Home">
            <BrandLogo light={transparentOverHero} />
          </Link>
        </motion.div>

        {/* Desktop Links */}
        <div className="hidden xl:flex items-center gap-0.5">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : item.to === '/services'
                ? location.pathname.startsWith('/services') ||
                  location.pathname.startsWith('/expertise')
                : item.to === '/credentials'
                ? location.pathname.startsWith('/credentials') ||
                  location.pathname.startsWith('/certifications')
                : location.pathname.startsWith(item.to);
            const hasChildren = Array.isArray(item.children);

            return (
              <div
                key={item.to}
                className="relative"
                onMouseEnter={() => hasChildren && setOpenDropdown(item.to)}
                onMouseLeave={() => hasChildren && setOpenDropdown(null)}
              >
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={`relative inline-flex items-center gap-0.5 px-2.5 py-2 text-xs font-semibold whitespace-nowrap rounded-sm transition-colors ${
                    transparentOverHero
                      ? isActive
                        ? 'text-[#F59E0B]'
                        : 'text-white/90 hover:text-white'
                      : isActive
                      ? 'text-[#0B1F3A]'
                      : 'text-slate-700 hover:text-[#0B1F3A]'
                  }`}
                >
                  <span>{item.label}</span>
                  {hasChildren && (
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-200 ${
                        openDropdown === item.to ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute bottom-0.5 left-2.5 right-2.5 h-[2px] bg-[#F59E0B]"
                    />
                  )}
                </NavLink>

                <AnimatePresence>
                  {hasChildren && openDropdown === item.to && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.18 }}
                      className="absolute left-0 top-full pt-2 w-64 z-50"
                    >
                      <div className="bg-white border border-slate-200 rounded-sm shadow-xl py-1.5">
                        {item.children.map((sub) => (
                          <Link
                            key={sub.to}
                            to={sub.to}
                            className="block px-4 py-2.5 text-xs font-semibold text-[#0B1F3A] hover:bg-[#F4F6F8] hover:text-[#D97706] transition-colors"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Two Prominent Action Buttons */}
        <div className="hidden xl:flex items-center gap-2 shrink-0">
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2.5 rounded-sm border transition-colors whitespace-nowrap ${
              transparentOverHero
                ? 'border-white/35 text-white hover:bg-white/10'
                : 'border-[#0B1F3A]/30 text-[#0B1F3A] hover:border-[#0B1F3A] hover:bg-slate-50'
            }`}
          >
            <FileDown className="h-3.5 w-3.5 text-[#F59E0B]" />
            <span>Download Company Profile</span>
          </a>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/partner-with-us"
              className="group inline-flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] font-bold text-xs px-4 py-2.5 rounded-sm transition-colors shadow-xs whitespace-nowrap"
            >
              <span>Tender Invitation</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </div>

        {/* Tablet / Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className={`xl:hidden inline-flex flex-col items-center justify-center w-10 h-10 rounded-sm border transition-colors cursor-pointer ${
            transparentOverHero
              ? 'border-white/25 text-white hover:bg-white/10'
              : 'border-slate-200 text-[#0B1F3A] hover:bg-slate-100'
          }`}
        >
          <span
            className={`block h-0.5 w-5 bg-current transition-transform duration-200 ${
              mobileOpen ? 'translate-y-[6px] rotate-45' : ''
            }`}
          />
          <span
            className={`block h-0.5 w-5 bg-current my-[4px] transition-opacity duration-200 ${
              mobileOpen ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <span
            className={`block h-0.5 w-5 bg-current transition-transform duration-200 ${
              mobileOpen ? '-translate-y-[6px] -rotate-45' : ''
            }`}
          />
        </button>
      </nav>

      {/* Mobile / Tablet Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24 }}
            className="xl:hidden overflow-hidden bg-white border-t border-slate-200 shadow-lg"
          >
            <div className="px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto">
              {NAV_LINKS.map((item) => {
                const active =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-3 py-2.5 text-sm font-semibold rounded-sm ${
                      active
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
                <Link
                  to="/materials"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A]"
                >
                  Construction Material Supply
                </Link>
                <Link
                  to="/careers"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A]"
                >
                  Careers
                </Link>
                <a
                  href={profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 border border-[#0B1F3A] text-[#0B1F3A] font-bold text-xs px-4 py-3 rounded-sm"
                >
                  <FileDown className="h-4 w-4 text-[#F59E0B]" />
                  <span>Download Company Profile</span>
                </a>
                <Link
                  to="/partner-with-us"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 bg-[#F59E0B] text-[#0B1F3A] font-bold text-xs px-4 py-3 rounded-sm"
                >
                  <span>Tender Invitation</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
