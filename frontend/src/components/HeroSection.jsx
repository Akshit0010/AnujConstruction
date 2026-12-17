import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileDown,
  FileSpreadsheet,
  Handshake,
} from 'lucide-react';
import { api } from '../api/client';
import { useSite } from '../context/SiteContext';
import { CountUpNumber, WordReveal } from './motion/MotionPrimitives';
import { useSmoothScroll } from './motion/SmoothScrollProvider';

gsap.registerPlugin(ScrollTrigger);

const EASE_OUT = [0.22, 1, 0.36, 1];

const FALLBACK_HERO_SLIDES = [
  {
    id: 'site-hero-1',
    title: 'Underground Pipeline Alignment & Pit Execution',
    caption: 'Deep trench shoring and underground pipeline jointing execution.',
    image_url: '/site-photos/IMG_20231125_110509.webp',
    responsive_image_url: '/site-photos/IMG_20231125_110509-480w.webp',
  },
  {
    id: 'site-hero-2',
    title: 'Excavator-Assisted Trenching & Material Handling',
    caption: 'Controlled excavation and trench support in constrained corridors.',
    image_url: '/site-photos/IMG20230608100457.webp',
    responsive_image_url: '/site-photos/IMG20230608100457-480w.webp',
  },
  {
    id: 'site-hero-3',
    title: 'HDPE & Sewerage Pipeline Butt-Fusion Jointing',
    caption: 'On-site hydraulic fusion welding inside braced steel shoring.',
    image_url: '/site-photos/IMG_20261015_165311694.webp',
    responsive_image_url: '/site-photos/IMG_20261015_165311694-480w.webp',
  },
  {
    id: 'site-hero-4',
    title: 'Deep Shaft Lowering & Pipe Connectivity',
    caption: 'Precision pipe lowering into deep shaft with steel shuttering.',
    image_url: '/site-photos/IMG20230611113330.webp',
    responsive_image_url: '/site-photos/IMG20230611113330-480w.webp',
  },
  {
    id: 'site-hero-5',
    title: 'Pipeline Rigging & Trench Installation Crew',
    caption: 'Skilled pipeline crew aligning underground carrier pipes.',
    image_url: '/site-photos/IMG_20250205_154337.webp',
    responsive_image_url: '/site-photos/IMG_20250205_154337-480w.webp',
  },
];

export default function HeroSection() {
  const { settings } = useSite();
  const { scrollTo } = useSmoothScroll();
  const reduced = useReducedMotion();
  const heroRef = useRef(null);
  const bgParallaxRef = useRef(null);
  const [slides, setSlides] = useState(FALLBACK_HERO_SLIDES);
  const [slideIdx, setSlideIdx] = useState(0);

  const profileUrl = settings.company_profile_pdf_url || '/api/company-profile.pdf';

  useEffect(() => {
    let active = true;
    api
      .getGallery({ heroSlider: true })
      .then((data) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        const valid = data.filter((item) => item.image_url);
        if (valid.length > 0) {
          setSlides(valid);
          setSlideIdx(0);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || reduced) return undefined;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, [slides.length, reduced]);

  useEffect(() => {
    if (reduced) return undefined;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(min-width: 768px)', () => {
        if (!bgParallaxRef.current || !heroRef.current) return;
        gsap.to(bgParallaxRef.current, {
          yPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }, heroRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [reduced]);

  const currentSlide = slides[slideIdx] || FALLBACK_HERO_SLIDES[0];

  const handlePrev = () => {
    setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setSlideIdx((prev) => (prev + 1) % slides.length);
  };

  const handleScrollDown = () => {
    const target = document.getElementById('company-intro');
    if (target) scrollTo(target, { offset: -70 });
  };

  return (
    <section
      ref={heroRef}
      className="relative min-h-[92vh] flex flex-col justify-between bg-[#0B1F3A] text-white overflow-hidden pt-20"
    >
      {/* Parallax Ambient Backdrop derived strictly from the active authentic site photograph */}
      <div
        ref={bgParallaxRef}
        className="absolute inset-0 -top-8 -bottom-16 will-change-transform pointer-events-none"
        aria-hidden="true"
      >
        <AnimatePresence mode="sync">
          <motion.img
            key={`bg-${currentSlide.image_url}`}
            src={currentSlide.image_url}
            alt=""
            loading={slideIdx === 0 ? 'eager' : 'lazy'}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 0.24 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full object-cover blur-md scale-110 animate-hero-zoom"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A] via-[#0B1F3A]/92 to-[#0B1F3A]/75" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07162B] via-transparent to-[#0B1F3A]/55" />
      </div>

      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy & 4 B2B CTAs */}
          <div className="lg:col-span-7">
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="inline-flex items-center gap-2 border border-[#F59E0B]/40 bg-[#F59E0B]/10 backdrop-blur-xs px-3.5 py-1.5 rounded-sm mb-6"
            >
              <span className="h-2 w-2 rounded-full bg-[#F59E0B] animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#F59E0B]">
                {settings.company_positioning} &bull; Uttar Pradesh, India
              </span>
            </motion.div>

            <WordReveal
              text={settings.hero_headline}
              as="h1"
              delay={0.08}
              stagger={0.055}
              className="font-heading text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight leading-[1.08] text-white"
            />

            <motion.p
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.42, ease: EASE_OUT }}
              className="mt-6 text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl"
            >
              {settings.hero_description}
            </motion.p>

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.55, ease: EASE_OUT }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/projects"
                  className="group inline-flex items-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] font-bold text-sm px-5 py-3.5 rounded-sm transition-colors shadow-md"
                >
                  <span>Explore Our Projects</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/partner-with-us?intent=tender"
                  className="inline-flex items-center gap-2 border border-white/50 hover:border-white hover:bg-white/10 text-white font-semibold text-sm px-5 py-3.5 rounded-sm transition-colors"
                >
                  <FileSpreadsheet className="h-4 w-4 text-[#F59E0B]" />
                  <span>Invite Us for a Tender</span>
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/partner-with-us"
                  className="inline-flex items-center gap-2 border border-white/35 bg-white/5 hover:bg-white/15 text-white font-semibold text-sm px-5 py-3.5 rounded-sm transition-colors"
                >
                  <Handshake className="h-4 w-4 text-[#F59E0B]" />
                  <span>Partner With Us</span>
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <a
                  href={profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#F59E0B]/40 bg-[#0B1F3A]/65 hover:bg-[#0B1F3A] text-slate-100 font-semibold text-sm px-5 py-3.5 rounded-sm transition-colors"
                >
                  <FileDown className="h-4 w-4 text-[#F59E0B]" />
                  <span>Download Company Profile</span>
                </a>
              </motion.div>
            </motion.div>
          </div>

          {/* Right Portrait-Safe Authentic Construction Photo Slider (3:4 natural aspect) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[360px] sm:max-w-[390px] aspect-[3/4] rounded-sm overflow-hidden border border-white/20 bg-[#07162B] shadow-2xl">
              <AnimatePresence mode="sync">
                <motion.img
                  key={currentSlide.image_url}
                  src={currentSlide.image_url}
                  srcSet={
                    currentSlide.responsive_image_url &&
                    currentSlide.responsive_image_url !== currentSlide.image_url
                      ? `${currentSlide.responsive_image_url} 480w, ${currentSlide.image_url} 768w`
                      : undefined
                  }
                  sizes="(max-width: 640px) 92vw, 390px"
                  alt={currentSlide.title || 'Anuj Construction authentic site photograph'}
                  loading={slideIdx === 0 ? 'eager' : 'lazy'}
                  fetchPriority={slideIdx === 0 ? 'high' : 'auto'}
                  initial={reduced ? false : { opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: 'easeInOut' }}
                  className="absolute inset-0 w-full h-full object-cover animate-hero-zoom"
                />
              </AnimatePresence>

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07162B]/95 via-[#07162B]/65 to-transparent p-4 pt-12">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F59E0B]">
                    Authentic Site Execution &bull; {String(slideIdx + 1).padStart(2, '0')} /{' '}
                    {String(slides.length).padStart(2, '0')}
                  </span>
                </div>
                <p className="text-sm font-semibold text-white leading-snug">
                  {currentSlide.title}
                </p>
                {currentSlide.caption && (
                  <p className="mt-1 text-xs text-slate-300 line-clamp-2">
                    {currentSlide.caption}
                  </p>
                )}
              </div>

              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous site photograph"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-[#0B1F3A]/80 hover:bg-[#F59E0B] text-white hover:text-[#0B1F3A] border border-white/25 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next site photograph"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-[#0B1F3A]/80 hover:bg-[#F59E0B] text-white hover:text-[#0B1F3A] border border-white/25 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {slides.length > 1 && (
              <div className="mt-3 flex items-center gap-2" role="tablist" aria-label="Hero photograph slides">
                {slides.map((s, idx) => (
                  <button
                    key={s.id || idx}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`View site photograph ${idx + 1}: ${s.title}`}
                    aria-selected={idx === slideIdx}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx ? 'w-7 bg-[#F59E0B]' : 'w-2 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="relative z-10 flex justify-center pb-5">
        <button
          type="button"
          onClick={handleScrollDown}
          aria-label="Scroll down to company overview"
          className="group inline-flex flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-300 hover:text-[#F59E0B] transition-colors cursor-pointer"
        >
          <span>Scroll</span>
          <motion.span
            animate={reduced ? undefined : { y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          >
            <ChevronDown className="h-4 w-4 text-[#F59E0B]" />
          </motion.span>
        </button>
      </div>

      <div className="relative z-10 border-t border-white/15 bg-[#07162B]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="border-l-2 border-[#F59E0B] pl-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Proprietorship Firm
              </p>
              <p className="mt-1 font-heading text-lg sm:text-xl font-extrabold text-white">
                Established{' '}
                {Number(settings.established_year) ? (
                  <CountUpNumber value={Number(settings.established_year)} />
                ) : (
                  settings.established_year || '2023'
                )}
              </p>
            </div>

            <div className="border-l-2 border-[#F59E0B] pl-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Track Record
              </p>
              <p className="mt-1 font-heading text-lg sm:text-xl font-extrabold text-white">
                {settings.completed_projects_label === '1 Completed Project' ? (
                  <>
                    <CountUpNumber value={1} padZero /> Completed Project
                  </>
                ) : (
                  settings.completed_projects_label
                )}
              </p>
            </div>

            <div className="border-l-2 border-[#F59E0B] pl-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Active Execution
              </p>
              <p className="mt-1 font-heading text-lg sm:text-xl font-extrabold text-white">
                {settings.ongoing_projects_label === '1 Ongoing Project' ? (
                  <>
                    <CountUpNumber value={1} padZero /> Ongoing Project
                  </>
                ) : (
                  settings.ongoing_projects_label
                )}
              </p>
            </div>

            <div className="border-l-2 border-[#F59E0B] pl-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Pipeline Capability
              </p>
              <p className="mt-1 font-heading text-lg sm:text-xl font-extrabold text-white">
                {settings.pipeline_capability_label === '600 mm and 800 mm Pipeline Execution' ? (
                  <>
                    <CountUpNumber value={600} /> mm &amp; <CountUpNumber value={800} /> mm Pipelines
                  </>
                ) : (
                  settings.pipeline_capability_label
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
