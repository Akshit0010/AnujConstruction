import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronDown, FileText, Mail } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { CountUpNumber, WordReveal } from './motion/MotionPrimitives';
import { useSmoothScroll } from './motion/SmoothScrollProvider';

gsap.registerPlugin(ScrollTrigger);

const EASE_OUT = [0.22, 1, 0.36, 1];

export default function HeroSection() {
  const { settings } = useSite();
  const { scrollTo } = useSmoothScroll();
  const reduced = useReducedMotion();
  const heroRef = useRef(null);
  const bgParallaxRef = useRef(null);

  const heroImageUrl = settings.hero_banner_url || '/images/hero-infrastructure.webp';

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

  const handleScrollDown = () => {
    const target = document.getElementById('company-intro');
    if (target) scrollTo(target, { offset: -70 });
  };

  return (
    <section
      ref={heroRef}
      className="relative min-h-[92vh] flex flex-col justify-between bg-[#0B1F3A] text-white overflow-hidden pt-20"
    >
      {/* Full-Width Realistic Infrastructure Background Visual with Dark Overlay */}
      <div
        ref={bgParallaxRef}
        className="absolute inset-0 -top-8 -bottom-16 will-change-transform pointer-events-none"
        aria-hidden="true"
      >
        <img
          src={heroImageUrl}
          alt="Illustrative large-diameter underground pipeline trenching and civil infrastructure execution environment"
          loading="eager"
          fetchPriority="high"
          className="w-full h-full object-cover object-center opacity-55 animate-hero-zoom"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A]/95 via-[#0B1F3A]/82 to-[#0B1F3A]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07162B] via-transparent to-[#0B1F3A]/55" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 flex-1 flex flex-col justify-center">
        <div className="max-w-3xl">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="inline-flex items-center gap-2 border border-[#F59E0B]/45 bg-[#F59E0B]/12 backdrop-blur-xs px-3.5 py-1.5 rounded-sm mb-6"
          >
            <span className="h-2 w-2 rounded-full bg-[#F59E0B] animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#F59E0B]">
              {settings.company_positioning || 'Infrastructure Execution & Subcontracting Partner'} &bull; Uttar Pradesh, India
            </span>
          </motion.div>

          <WordReveal
            text={settings.hero_headline}
            as="h1"
            delay={0.08}
            stagger={0.055}
            className="font-heading text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.08] text-white"
          />

          <motion.p
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.42, ease: EASE_OUT }}
            className="mt-6 text-base sm:text-xl text-slate-200 leading-relaxed max-w-2xl"
          >
            {settings.hero_description}
          </motion.p>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.55, ease: EASE_OUT }}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/projects"
                className="group inline-flex items-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] font-bold text-sm px-6 py-3.5 rounded-sm transition-colors shadow-md"
              >
                <span>View Projects</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/partner-with-us?intent=tender"
                className="inline-flex items-center gap-2 border border-white/60 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm px-6 py-3.5 rounded-sm transition-colors"
              >
                <FileText className="h-4 w-4 text-[#F59E0B]" />
                <span>Invite Us for a Tender</span>
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 border border-[#F59E0B]/45 bg-[#0B1F3A]/70 hover:bg-[#0B1F3A] text-slate-100 font-semibold text-sm px-5 py-3.5 rounded-sm transition-colors"
              >
                <Mail className="h-4 w-4 text-[#F59E0B]" />
                <span>Contact Us</span>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Scroll cue & subtle illustrative attribution */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-end justify-between pb-4">
        <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider text-slate-400/80">
          Illustrative infrastructure visual
        </span>
        <button
          type="button"
          onClick={handleScrollDown}
          aria-label="Scroll down to company overview"
          className="mx-auto sm:mx-0 group inline-flex flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-300 hover:text-[#F59E0B] transition-colors cursor-pointer"
        >
          <span>Scroll</span>
          <motion.span
            animate={reduced ? undefined : { y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          >
            <ChevronDown className="h-4 w-4 text-[#F59E0B]" />
          </motion.span>
        </button>
        <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider text-slate-400/80">
          Real site photos in Projects below
        </span>
      </div>

      {/* Bottom Verified Statistics Strip */}
      <div className="relative z-10 border-t border-white/15 bg-[#07162B]/92 backdrop-blur-md">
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
