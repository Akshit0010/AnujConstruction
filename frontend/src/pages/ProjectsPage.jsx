import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Ruler,
  X,
  ZoomIn,
} from 'lucide-react';
import { api } from '../api/client';
import SeoHead from '../components/SeoHead';
import { ClipRevealImage, SectionHeading } from '../components/motion/MotionPrimitives';
import { ACTUAL_PROJECT_PHOTOS, FALLBACK_PROJECTS } from '../data/fallbackCatalog';

const FILTERS = [
  { key: '', label: 'All Projects' },
  { key: 'completed', label: 'Completed Projects' },
  { key: 'ongoing', label: 'Ongoing Projects' },
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [galleryPhotos, setGalleryPhotos] = useState(ACTUAL_PROJECT_PHOTOS);
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const reduced = useReducedMotion();

  useEffect(() => {
    api
      .getGallery()
      .then((d) => {
        if (Array.isArray(d) && d.length > 0) setGalleryPhotos(d);
      })
      .catch(() => setGalleryPhotos(ACTUAL_PROJECT_PHOTOS));
  }, []);

  useEffect(() => {
    if (lightboxIdx < 0) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(-1);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i + 1) % galleryPhotos.length);
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) => (i - 1 + galleryPhotos.length) % galleryPhotos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, galleryPhotos.length]);

  useEffect(() => {
    setLoading(true);
    api
      .getProjects(filter)
      .then((d) => setProjects(Array.isArray(d) ? d : FALLBACK_PROJECTS))
      .catch(() => {
        setProjects(
          filter
            ? FALLBACK_PROJECTS.filter((p) => p.status === filter)
            : FALLBACK_PROJECTS
        );
      })
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <>
      <SeoHead
        title="Our Projects"
        description="Explore completed and ongoing infrastructure and pipeline projects executed by Anuj Construction in Mirzapur and Ayodhya, Uttar Pradesh."
        path="/projects"
      />

      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
            Project Portfolio
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-extrabold">
            Our Infrastructure Projects
          </h1>
          <p className="mt-4 max-w-3xl text-slate-300 text-base sm:text-lg leading-relaxed">
            Verified execution record spanning Mirzapur and active 600 mm / 800 mm pipeline
            infrastructure works in Ayodhya, Uttar Pradesh.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-[#F4F6F8] min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Animated Filter Tabs */}
          <div className="flex flex-wrap items-center gap-3 mb-10">
            {FILTERS.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`relative px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm border transition-colors cursor-pointer ${
                    active
                      ? 'text-white border-[#0B1F3A]'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-[#0B1F3A]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="projects-filter-bg"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 bg-[#0B1F3A] rounded-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-96 bg-white border border-slate-200 rounded-sm animate-pulse"
                />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-sm p-10 text-center text-slate-600">
              No projects match the selected status filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <AnimatePresence>
                {projects.map((proj, idx) => {
                  const isCompleted = proj.status === 'completed';
                  return (
                    <motion.div
                      key={proj.id}
                      initial={reduced ? false : { opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? undefined : { opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.35, delay: idx * 0.05 }}
                    >
                      <article className="group bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-sm overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col h-full hover:-translate-y-1">
                        {proj.cover_image_url ? (
                          <div className="relative aspect-[4/3] max-h-[340px] bg-[#07162B] overflow-hidden">
                            <ClipRevealImage
                              src={proj.cover_image_url}
                              alt={proj.title}
                              immediate
                              className="h-full w-full"
                              imgClassName="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <span
                              className={`absolute top-4 left-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider shadow-xs z-10 ${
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
                          <div className="bg-gradient-to-br from-[#0B1F3A] via-[#0F2A4D] to-[#07162B] px-7 py-6 border-b border-slate-200 flex items-center justify-between gap-4">
                            <span
                              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider ${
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
                              Photos Assigned via Admin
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

                          <h2 className="mt-2.5 font-heading text-2xl font-bold text-[#0B1F3A]">
                            {proj.title}
                          </h2>
                          <p className="mt-3 text-sm text-slate-600 leading-relaxed flex-1">
                            {proj.description}
                          </p>

                          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-xs">
                            {proj.start_date_text && (
                              <div className="flex items-center gap-2 text-slate-700">
                                <Calendar className="h-4 w-4 text-[#F59E0B] shrink-0" />
                                <div>
                                  <span className="text-slate-400 block">Start Date</span>
                                  <span className="font-semibold">{proj.start_date_text}</span>
                                </div>
                              </div>
                            )}

                            {proj.pipeline_diameters && (
                              <div className="flex items-center gap-2 text-slate-700">
                                <Ruler className="h-4 w-4 text-[#F59E0B] shrink-0" />
                                <div>
                                  <span className="text-slate-400 block">Pipeline Diameters</span>
                                  <span className="font-semibold">{proj.pipeline_diameters}</span>
                                </div>
                              </div>
                            )}

                            {proj.completion_date_text && (
                              <div className="flex items-center gap-2 text-slate-700">
                                <Calendar className="h-4 w-4 text-[#F59E0B] shrink-0" />
                                <div>
                                  <span className="text-slate-400 block">Completion Date</span>
                                  <span className="font-semibold">{proj.completion_date_text}</span>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="mt-6">
                            <Link
                              to={`/projects/${proj.slug}`}
                              className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-sm transition-colors"
                            >
                              <span>View Case Study</span>
                              <ArrowRight className="h-4 w-4 text-[#F59E0B] transition-transform duration-200 group-hover:translate-x-1" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {/* Authentic Site Execution Photo Gallery (Real Project Photos Only) */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Authentic Field Record"
              title="Actual Project Site Photography"
              subtitle="Unedited site execution photographs showing sewer pipeline works, waterline works, excavation, and manhole construction."
            />
            <Link
              to="/gallery"
              className="group inline-flex items-center gap-2 text-sm font-bold text-[#0B1F3A] hover:text-[#D97706] shrink-0"
            >
              <span>Filter Full Photo Gallery</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {galleryPhotos.map((photo, idx) => (
              <motion.button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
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
                  alt={`Actual Project Photo — ${photo.title}`}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute top-2.5 left-2.5 bg-emerald-600/95 text-white text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                  Actual Project Photo
                </span>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/95 via-transparent to-transparent flex flex-col justify-end p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#F59E0B]">
                      {photo.work_tag || photo.category_display}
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

      <AnimatePresence>
        {lightboxIdx >= 0 && galleryPhotos[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setLightboxIdx(-1)}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(-1)}
              aria-label="Close lightbox"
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
                    setLightboxIdx(
                      (prev) => (prev - 1 + galleryPhotos.length) % galleryPhotos.length
                    );
                  }}
                  aria-label="Previous project photograph"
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
                  aria-label="Next project photograph"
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
                alt={`Actual Project Photo — ${galleryPhotos[lightboxIdx].title}`}
                className="max-h-[78vh] w-auto object-contain rounded-sm shadow-2xl"
              />
              <div className="mt-4 text-center text-white">
                <span className="inline-block bg-emerald-600 text-white text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-sm mb-2">
                  Actual Project Photo
                </span>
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
