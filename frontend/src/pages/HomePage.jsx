import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarCheck2,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileCheck2,
  FileDown,
  FileSpreadsheet,
  Handshake,
  HardHat,
  Layers,
  Mail,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Truck,
  Wrench,
  X,
  ZoomIn,
} from 'lucide-react';
import { api } from '../api/client';
import { useSite } from '../context/SiteContext';
import {
  FALLBACK_GALLERY_PHOTOS,
  FALLBACK_PROJECTS,
  FALLBACK_SERVICES,
} from '../data/fallbackCatalog';
import SeoHead from '../components/SeoHead';
import HeroSection from '../components/HeroSection';
import AnimatedTimeline from '../components/AnimatedTimeline';
import EnquiryForm from '../components/EnquiryForm';
import RegisteredActivitiesSection from '../components/RegisteredActivitiesSection';
import {
  ClipRevealImage,
  SectionHeading,
  SlideReveal,
} from '../components/motion/MotionPrimitives';

const WHY_CHOOSE_ITEMS = [
  {
    icon: Wrench,
    title: 'Large-Diameter Pipeline Capability',
    desc: 'Hands-on execution experience in 600 mm and 800 mm sewer and water supply pipeline networks under active site conditions.',
  },
  {
    icon: Truck,
    title: 'Integrated Material Logistics',
    desc: 'In-house supply of GSB, 10/20/40 mm crushed aggregates, river sands, and stone dust ensures uninterrupted site progress.',
  },
  {
    icon: HardHat,
    title: 'Disciplined Site Safety & Supervision',
    desc: 'Structured trenching, barricading, PPE compliance, and accountable field supervision across urban and semi-urban corridors.',
  },
  {
    icon: Compass,
    title: 'Reliable Subcontracting Partner',
    desc: 'Transparent reporting, milestone discipline, and seamless alignment with principal EPC contractors and infrastructure agencies.',
  },
];

const MATERIAL_HIGHLIGHTS = [
  'Granular Sub Base (GSB)',
  '10 mm Aggregate',
  '20 mm Aggregate',
  '40 mm Aggregate',
  'Wet Mix & WBM Materials',
  'Coarse Sand',
  'Fine Sand',
  'Ganga Sand',
  'White Stone Dust',
  'Black Stone Dust',
];

const SERVICE_ICONS = [Wrench, Layers, Truck, Building2, Compass, HardHat];

export default function HomePage() {
  const { settings } = useSite();
  const [services, setServices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const reduced = useReducedMotion();

  const profileUrl = settings.company_profile_pdf_url || '/api/company-profile.pdf';

  useEffect(() => {
    api
      .getServices()
      .then((d) => setServices(Array.isArray(d) ? d : FALLBACK_SERVICES))
      .catch(() => setServices(FALLBACK_SERVICES));
    api
      .getProjects()
      .then((d) => setProjects(Array.isArray(d) ? d : FALLBACK_PROJECTS))
      .catch(() => setProjects(FALLBACK_PROJECTS));
    api
      .getGallery()
      .then((d) => setGalleryPhotos(Array.isArray(d) ? d : FALLBACK_GALLERY_PHOTOS))
      .catch(() => setGalleryPhotos(FALLBACK_GALLERY_PHOTOS));
  }, []);

  return (
    <>
      <SeoHead
        title="Infrastructure Contractor, Pipeline & Manhole Construction"
        description="Anuj Construction specializes in sewer pipeline construction, water supply pipeline installation, manhole construction, civil infrastructure development, and construction material supply in Uttar Pradesh, India."
        path="/"
      />

      {/* Cinematic Parallax Hero & Count-Up Statistics */}
      <HeroSection />

      {/* Compact Corporate Trust & Statutory Registration Strip */}
      <section
        aria-label="Corporate Registrations Overview"
        className="bg-[#F4F6F8] border-b border-slate-200 py-5"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                icon: FileCheck2,
                title: 'GST Registered',
                subtitle:
                  settings.show_gst_publicly && settings.gstin
                    ? `GSTIN: ${settings.gstin}`
                    : 'Regular Proprietorship Registration',
              },
              {
                icon: BadgeCheck,
                title: 'Udyam Registered',
                subtitle:
                  settings.show_udyam_publicly && settings.udyam_number
                    ? settings.udyam_number
                    : 'Ministry of MSME Registered',
              },
              {
                icon: Building2,
                title: settings.udyam_classification || 'Micro Enterprise',
                subtitle: `${settings.constitution_of_business || 'Proprietorship'} • FY ${
                  settings.udyam_classification_year || '2026-27'
                }`,
              },
              {
                icon: CalendarCheck2,
                title: `Established Since ${settings.established_year || '2023'}`,
                subtitle: settings.established_date_text || '22 May 2023',
              },
            ].map((badge, idx) => {
              const BadgeIcon = badge.icon;
              return (
                <motion.div
                  key={badge.title}
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-sm px-4 py-3 flex items-center gap-3 shadow-2xs transition-colors"
                >
                  <div className="h-9 w-9 rounded-sm bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center shrink-0">
                    <BadgeIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-heading text-xs sm:text-sm font-bold text-[#0B1F3A] truncate">
                      {badge.title}
                    </p>
                    <p className="text-[11px] text-slate-600 font-medium truncate">
                      {badge.subtitle}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="truncate">
              Registered Proprietorship Legal Entity: <strong className="text-[#0B1F3A]">{settings.legal_name || 'ANUJ'}</strong> &bull; {settings.registered_office_summary || 'Baraut, Baghpat, Uttar Pradesh – 250611'}
            </span>
            <Link
              to="/credentials"
              className="group inline-flex items-center gap-1 font-bold text-[#0B1F3A] hover:text-[#D97706] shrink-0"
            >
              <span>Verify Corporate Credentials</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Company Introduction */}
      <section id="company-intro" className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <SlideReveal direction="left" className="lg:col-span-6 space-y-5">
              <SectionHeading
                eyebrow="Infrastructure Execution & Subcontracting Partner"
                title="Dependable Field Execution for EPC & Infrastructure Works"
              />
              <p className="text-slate-600 leading-relaxed">
                {settings.hero_description}
              </p>
              <p className="text-slate-600 leading-relaxed">
                Established in 2023 as an Indian Proprietorship firm, Anuj Construction
                worked with EMS Limited in 2023 and began its field contracting journey in
                May 2023 in Mirzapur, Uttar Pradesh (completed on 4 Feb 2024). We continue
                executing 600 mm and 800 mm diameter pipeline works in Ayodhya, Uttar
                Pradesh, alongside manhole construction and construction material supply.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    to="/capabilities"
                    className="group inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white font-semibold text-sm px-5 py-3 rounded-sm transition-colors"
                  >
                    <span>Execution Capabilities</span>
                    <ArrowRight className="h-4 w-4 text-[#F59E0B] transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    to="/credentials"
                    className="inline-flex items-center gap-2 border border-slate-300 hover:border-[#0B1F3A] text-[#0B1F3A] font-semibold text-sm px-5 py-3 rounded-sm transition-colors"
                  >
                    <span>Vendor Credentials</span>
                  </Link>
                </motion.div>
              </div>
            </SlideReveal>

            <SlideReveal direction="right" className="lg:col-span-6">
              <div className="bg-[#0B1F3A] rounded-sm overflow-hidden border border-slate-200 shadow-sm p-3 sm:p-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative aspect-[3/4] rounded-sm overflow-hidden group bg-[#07162B]">
                    <ClipRevealImage
                      src="/site-photos/IMG20230611113330.webp"
                      alt="Deep shaft pipeline lowering inside steel sheet shoring"
                      className="w-full h-full"
                      imgClassName="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="relative aspect-[3/4] rounded-sm overflow-hidden group bg-[#07162B]">
                    <ClipRevealImage
                      src="/site-photos/IMG_20250205_154337.webp"
                      alt="Underground pipe rigging and installation team inside trench"
                      className="w-full h-full"
                      imgClassName="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                </div>
                <div className="text-white pt-4 px-2 pb-1 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#F59E0B] font-bold">
                      {settings.tagline}
                    </p>
                    <p className="text-sm text-slate-200 mt-0.5">
                      Mirzapur (Completed) &bull; Ayodhya (Ongoing)
                    </p>
                  </div>
                  <Building2 className="h-6 w-6 text-[#F59E0B] shrink-0" />
                </div>
              </div>
            </SlideReveal>
          </div>
        </div>
      </section>

      {/* Key Services */}
      <section className="py-16 lg:py-24 bg-[#F4F6F8] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <SectionHeading
              eyebrow="Technical Expertise"
              title="Core Infrastructure Execution Services"
            />
            <Link
              to="/services"
              className="group inline-flex items-center gap-2 text-sm font-bold text-[#0B1F3A] hover:text-[#D97706]"
            >
              <span>View All Services</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Top 3 Prominent Core Services: Sewer Pipeline, Water Pipeline, Manhole Construction */}
          {(() => {
            const spotlightSlugs = [
              'sewer-pipeline-construction',
              'water-supply-pipeline-construction',
              'manhole-construction-and-installation',
            ];
            const spotlightServices = spotlightSlugs
              .map((s) => services.find((item) => item.slug === s))
              .filter(Boolean);
            const otherServices = services.filter(
              (item) => !spotlightSlugs.includes(item.slug)
            );

            return (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                  {spotlightServices.map((svc, idx) => {
                    const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
                    return (
                      <motion.div
                        key={svc.id}
                        initial={reduced ? false : { opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.05 }}
                        transition={{
                          duration: 0.5,
                          delay: idx * 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <article className="group relative bg-white border-2 border-[#0B1F3A]/15 hover:border-[#F59E0B] rounded-sm overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full hover:-translate-y-1.5">
                          <span className="absolute top-0 left-0 right-0 h-[3px] bg-[#F59E0B] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 z-20" />

                          <div className="relative aspect-[4/5] overflow-hidden bg-[#07162B]">
                            <img
                              src={svc.image_url}
                              alt={svc.title}
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/75 via-[#0B1F3A]/15 to-transparent opacity-65 group-hover:opacity-85 transition-opacity duration-300" />
                            <span className="absolute top-3 left-3 bg-[#F59E0B] text-[#0B1F3A] text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-sm">
                              Core Specialization
                            </span>
                            <div className="absolute bottom-3 left-4 h-10 w-10 rounded-sm bg-[#0B1F3A]/90 border border-[#F59E0B]/60 text-[#F59E0B] flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                              <Icon className="h-5 w-5" />
                            </div>
                          </div>

                          <div className="p-6 flex-1 flex flex-col">
                            <h3 className="font-heading text-xl font-bold text-[#0B1F3A] group-hover:text-[#153159] transition-colors">
                              {svc.title}
                            </h3>
                            <p className="mt-2.5 text-sm text-slate-600 leading-relaxed flex-1">
                              {svc.short_description}
                            </p>
                            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                              <Link
                                to={`/services/${svc.slug}`}
                                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1F3A] hover:text-[#D97706]"
                              >
                                <span>Scope &amp; Details</span>
                                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                              </Link>
                              <Link
                                to={`/contact?service=${encodeURIComponent(svc.title)}#quote-form`}
                                className="text-xs font-semibold text-[#D97706] hover:underline"
                              >
                                Request Quote
                              </Link>
                            </div>
                          </div>
                        </article>
                      </motion.div>
                    );
                  })}
                </div>

                {otherServices.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                    {otherServices.map((svc, idx) => {
                      const Icon = SERVICE_ICONS[(idx + 3) % SERVICE_ICONS.length];
                      return (
                        <motion.div
                          key={svc.id}
                          initial={reduced ? false : { opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.05 }}
                          transition={{
                            duration: 0.45,
                            delay: idx * 0.06,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <article className="group relative bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-sm overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col h-full hover:-translate-y-1">
                            <span className="absolute top-0 left-0 right-0 h-[3px] bg-[#F59E0B] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 z-20" />
                            <div className="relative aspect-[4/5] overflow-hidden bg-[#07162B]">
                              <img
                                src={svc.image_url}
                                alt={svc.title}
                                loading="lazy"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/65 via-transparent to-transparent" />
                              <div className="absolute bottom-2.5 left-3.5 h-8 w-8 rounded-sm bg-[#0B1F3A]/90 border border-[#F59E0B]/50 text-[#F59E0B] flex items-center justify-center">
                                <Icon className="h-4 w-4" />
                              </div>
                            </div>
                            <div className="p-5 flex-1 flex flex-col">
                              <h3 className="font-heading text-base font-bold text-[#0B1F3A]">
                                {svc.title}
                              </h3>
                              <p className="mt-2 text-xs text-slate-600 leading-relaxed flex-1">
                                {svc.short_description}
                              </p>
                              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                                <Link
                                  to={`/services/${svc.slug}`}
                                  className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#0B1F3A] hover:text-[#D97706]"
                                >
                                  <span>Details</span>
                                  <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-1" />
                                </Link>
                                <Link
                                  to={`/contact?service=${encodeURIComponent(svc.title)}#quote-form`}
                                  className="text-[11px] font-semibold text-[#D97706] hover:underline"
                                >
                                  Quote
                                </Link>
                              </div>
                            </div>
                          </article>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </section>

      {/* Registered Business Activities (6 Official NIC Codes) & Technical Capabilities */}
      <RegisteredActivitiesSection />

      {/* Featured Projects */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <SectionHeading
              eyebrow="Project Portfolio"
              title="Featured Infrastructure Projects"
            />
            <Link
              to="/projects"
              className="group inline-flex items-center gap-2 text-sm font-bold text-[#0B1F3A] hover:text-[#D97706]"
            >
              <span>Explore All Projects</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {projects.map((proj, idx) => {
              const isCompleted = proj.status === 'completed';
              return (
                <SlideReveal
                  key={proj.id}
                  direction={idx % 2 === 0 ? 'left' : 'right'}
                >
                  <article className="group border border-slate-200 hover:border-[#0B1F3A]/40 rounded-sm overflow-hidden bg-white shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col h-full hover:-translate-y-1">
                    {proj.cover_image_url ? (
                      <div className="relative aspect-[4/3] max-h-[340px] w-full bg-[#07162B] overflow-hidden">
                        <ClipRevealImage
                          src={proj.cover_image_url}
                          alt={proj.title}
                          className="h-full w-full"
                          imgClassName="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <span
                          className={`absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-wider shadow-xs z-10 ${
                            isCompleted
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#F59E0B] text-[#0B1F3A]'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isCompleted ? 'bg-white' : 'bg-[#0B1F3A] animate-pulse'
                            }`}
                          />
                          {proj.status_display}
                        </span>
                      </div>
                    ) : (
                      <div className="relative bg-gradient-to-br from-[#0B1F3A] via-[#0F2A4D] to-[#07162B] px-7 py-6 border-b border-slate-200 flex items-center justify-between gap-4">
                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-wider ${
                            isCompleted
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#F59E0B] text-[#0B1F3A]'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isCompleted ? 'bg-white' : 'bg-[#0B1F3A] animate-pulse'
                            }`}
                          />
                          {proj.status_display}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                          <Camera className="h-3.5 w-3.5 text-[#F59E0B]" />
                          Site Photos Assigned via Admin
                        </span>
                      </div>
                    )}

                    <div className="p-7 flex-1 flex flex-col">
                      <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#F59E0B]" />
                          {proj.location}
                        </span>
                        <span>&bull;</span>
                        <span>{proj.category}</span>
                      </div>

                      <h3 className="mt-2.5 font-heading text-2xl font-bold text-[#0B1F3A]">
                        {proj.title}
                      </h3>
                      <p className="mt-3 text-sm text-slate-600 leading-relaxed flex-1">
                        {proj.description}
                      </p>

                      <div className="mt-5 grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-xs">
                        {proj.start_date_text && (
                          <div>
                            <span className="text-slate-400 uppercase block">Commenced</span>
                            <span className="font-semibold text-[#0B1F3A]">
                              {proj.start_date_text}
                            </span>
                          </div>
                        )}
                        {proj.pipeline_diameters && (
                          <div>
                            <span className="text-slate-400 uppercase block">
                              Pipeline Diameters
                            </span>
                            <span className="font-semibold text-[#0B1F3A]">
                              {proj.pipeline_diameters}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-6">
                        <Link
                          to={`/projects/${proj.slug}`}
                          className="group/btn inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-sm transition-colors"
                        >
                          <span>View Project Specifications</span>
                          <ArrowRight className="h-4 w-4 text-[#F59E0B] transition-transform duration-200 group-hover/btn:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </SlideReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Authentic Site Execution Photo Gallery Preview */}
      {galleryPhotos.length > 0 && (
        <section className="py-16 lg:py-24 bg-[#F4F6F8] border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <SectionHeading
                eyebrow="Authentic Site Documentation"
                title="Real Projects. Proven Execution."
              />
              <Link
                to="/gallery"
                className="group inline-flex items-center gap-2 text-sm font-bold text-[#0B1F3A] hover:text-[#D97706]"
              >
                <span>Open Full Site Gallery</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
              {galleryPhotos.slice(0, 5).map((photo, idx) => (
                <motion.button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  initial={reduced ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="group relative aspect-[3/4] rounded-sm overflow-hidden bg-[#07162B] border border-slate-200 shadow-xs hover:shadow-lg text-left cursor-pointer"
                >
                  <img
                    src={photo.image_url}
                    srcSet={
                      photo.responsive_image_url && photo.responsive_image_url !== photo.image_url
                        ? `${photo.responsive_image_url} 480w, ${photo.image_url} 768w`
                        : undefined
                    }
                    sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 240px"
                    alt={photo.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/90 via-transparent to-transparent flex flex-col justify-end p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#F59E0B]">
                        {photo.category_display}
                      </span>
                      <ZoomIn className="h-3.5 w-3.5 text-white/80 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <p className="text-xs font-semibold text-white line-clamp-2 mt-0.5">
                      {photo.title}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Scroll-Triggered Animated Company Journey Timeline */}
      <section className="py-16 lg:py-24 bg-[#0B1F3A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Company Journey"
            title="Execution Track Record Since 2023"
            light
            className="max-w-2xl mb-14"
          />
          <AnimatedTimeline />
        </div>
      </section>

      {/* Why Choose Us & Construction Material Supply */}
      <section className="py-16 lg:py-24 bg-[#F4F6F8] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          <div>
            <SectionHeading
              eyebrow="Operational Strengths"
              title="Why Partner With Anuj Construction"
              className="max-w-2xl mb-12"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {WHY_CHOOSE_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={reduced ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: idx * 0.08 }}
                    whileHover={{ y: -4 }}
                    className="group bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-sm p-6 shadow-xs hover:shadow-md transition-all duration-300"
                  >
                    <div className="h-11 w-11 rounded-sm bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading text-base font-bold text-[#0B1F3A]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Construction Material Supply Showcase */}
          <div className="bg-white border border-slate-200 rounded-sm overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12 items-center">
            <SlideReveal direction="left" className="lg:col-span-5 bg-[#07162B] p-4 flex justify-center">
              <div className="w-full max-w-[340px] aspect-[3/4] rounded-sm overflow-hidden">
                <ClipRevealImage
                  src="/site-photos/IMG20230608100457.webp"
                  alt="Excavator and material handling at active utility trench corridor"
                  className="w-full h-full"
                  imgClassName="w-full h-full object-cover"
                />
              </div>
            </SlideReveal>
            <SlideReveal direction="right" className="lg:col-span-7 p-8 lg:p-10">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#F59E0B]">
                <Layers className="h-4 w-4" />
                <span>Construction Material Supply Division</span>
              </div>
              <h2 className="mt-2 font-heading text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
                Bulk Aggregates, Sand, GSB &amp; Stone Dust Supply
              </h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Reliable site delivery of graded construction materials for road sub-bases,
                pipeline bedding, concrete batching, and civil infrastructure works.
              </p>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {MATERIAL_HIGHLIGHTS.map((mat) => (
                  <div key={mat} className="flex items-center gap-2 text-sm text-[#111827]">
                    <PackageCheck className="h-4 w-4 text-[#F59E0B] shrink-0" />
                    <span className="font-medium">{mat}</span>
                  </div>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap gap-4">
                <Link
                  to="/materials"
                  className="group inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-sm transition-colors"
                >
                  <span>Explore All Materials</span>
                  <ArrowRight className="h-4 w-4 text-[#F59E0B] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/contact?service=Construction%20Material%20Supply#quote-form"
                  className="inline-flex items-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-sm transition-colors"
                >
                  <span>Request Material Quotation</span>
                </Link>
              </div>
            </SlideReveal>
          </div>
        </div>
      </section>

      {/* Quality and Safety Commitment */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SlideReveal className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center bg-[#0B1F3A] text-white rounded-sm p-8 sm:p-12">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#F59E0B]">
                <ShieldCheck className="h-4 w-4" />
                <span>Quality &amp; Workplace Safety</span>
              </div>
              <h2 className="mt-3 font-heading text-2xl sm:text-3xl font-extrabold">
                Zero-Compromise Approach to Field Safety &amp; Workmanship
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                Every trench, chamber, and material haulage operation is executed with clear
                traffic barricading, mandatory PPE compliance for site personnel, and
                line-and-level inspection checks.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Trench shoring & safety barricading',
                'Invert level & alignment checks',
                'Mandatory PPE & site supervision',
                'Graded aggregate & sand quality control',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5 bg-white/5 border border-white/10 hover:border-[#F59E0B]/40 transition-colors p-4 rounded-sm"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
                  <span className="text-sm font-medium text-slate-100">{item}</span>
                </div>
              ))}
            </div>
          </SlideReveal>
        </div>
      </section>

      {/* Business Partnership & Quote Enquiry */}
      <section className="py-16 lg:py-22 bg-[#F4F6F8] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <SlideReveal direction="left" className="lg:col-span-5 space-y-5">
              <SectionHeading
                eyebrow="EPC & Subcontracting Partnerships"
                title="Let's Build Infrastructure Together."
              />
              <p className="text-slate-600 leading-relaxed">
                Partner with Anuj Construction for your upcoming sewerage, water supply, manhole
                construction and underground infrastructure projects.
              </p>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link
                  to="/partner-with-us?intent=tender"
                  className="inline-flex items-center gap-1.5 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold px-3.5 py-2.5 rounded-sm transition-colors"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Invite Us for a Tender</span>
                </Link>
                <Link
                  to="/partner-with-us?intent=boq"
                  className="inline-flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] text-xs font-bold px-3.5 py-2.5 rounded-sm transition-colors"
                >
                  <span>Submit Your BOQ</span>
                </Link>
                <Link
                  to="/credentials#request"
                  className="inline-flex items-center gap-1.5 border border-slate-300 bg-white hover:border-[#0B1F3A] text-[#0B1F3A] text-xs font-semibold px-3.5 py-2.5 rounded-sm transition-colors"
                >
                  <span>Request Vendor Credentials</span>
                </Link>
                <Link
                  to="/partner-with-us"
                  className="inline-flex items-center gap-1.5 border border-slate-300 bg-white hover:border-[#0B1F3A] text-[#0B1F3A] text-xs font-semibold px-3.5 py-2.5 rounded-sm transition-colors"
                >
                  <Handshake className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Discuss Subcontracting Opportunities</span>
                </Link>
                <a
                  href={profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-slate-300 bg-white hover:border-[#0B1F3A] text-[#0B1F3A] text-xs font-semibold px-3.5 py-2.5 rounded-sm transition-colors"
                >
                  <FileDown className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Download Company Profile</span>
                </a>
              </div>

              <div className="bg-white border border-slate-200 rounded-sm p-6 space-y-3 text-sm">
                <p className="font-heading font-bold text-[#0B1F3A]">
                  Direct Opportunities We Support
                </p>
                <ul className="space-y-2 text-slate-600">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                    Sewer, Water Pipeline &amp; Manhole Subcontracting
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                    600 mm &amp; 800 mm Utility Main Laying
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                    Bulk GSB, Aggregates, Sand &amp; Stone Dust Supply
                  </li>
                </ul>
                <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs font-semibold text-[#0B1F3A]">
                  <Mail className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Official Procurement Email:</span>
                  <a
                    href={`mailto:${settings.email || 'anujconstruction0@gmail.com'}`}
                    className="text-[#D97706] hover:underline"
                  >
                    {settings.email || 'anujconstruction0@gmail.com'}
                  </a>
                </div>
              </div>
            </SlideReveal>

            <SlideReveal
              direction="right"
              className="lg:col-span-7 bg-white border border-slate-200 rounded-sm p-6 sm:p-8 shadow-xs"
            >
              <h3 className="font-heading text-xl font-bold text-[#0B1F3A] mb-5">
                Request a Project or Material Quotation
              </h3>
              <EnquiryForm compact />
            </SlideReveal>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setLightboxIdx(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close gallery preview"
              className="absolute top-5 right-5 text-white hover:text-[#F59E0B] p-2 cursor-pointer"
            >
              <X className="h-7 w-7" />
            </button>
            {galleryPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((prev) => (prev - 1 + galleryPhotos.length) % galleryPhotos.length);
                  }}
                  aria-label="Previous site photograph"
                  className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/15 hover:bg-[#F59E0B] text-white hover:text-[#0B1F3A] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((prev) => (prev + 1) % galleryPhotos.length);
                  }}
                  aria-label="Next site photograph"
                  className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/15 hover:bg-[#F59E0B] text-white hover:text-[#0B1F3A] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
            <motion.div
              key={galleryPhotos[lightboxIdx].id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="max-w-3xl w-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={galleryPhotos[lightboxIdx].image_url}
                alt={galleryPhotos[lightboxIdx].title}
                className="max-h-[78vh] w-auto object-contain rounded-sm shadow-2xl"
              />
              <div className="mt-4 text-center text-white">
                <p className="font-heading text-lg font-bold">
                  {galleryPhotos[lightboxIdx].title}
                </p>
                {galleryPhotos[lightboxIdx].caption && (
                  <p className="text-sm text-slate-300 mt-1">
                    {galleryPhotos[lightboxIdx].caption}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
