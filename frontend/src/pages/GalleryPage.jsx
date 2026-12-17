import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Info, X, ZoomIn } from 'lucide-react';
import { api } from '../api/client';
import SeoHead from '../components/SeoHead';
import { FALLBACK_GALLERY_PHOTOS, FALLBACK_PROJECTS } from '../data/fallbackCatalog';

const GALLERY_FILTERS = [
  { id: 'all', type: 'all', key: '', label: 'All Projects' },
  { id: 'mirzapur', type: 'project', key: 'mirzapur-infrastructure-project', label: 'Mirzapur' },
  { id: 'ayodhya', type: 'project', key: 'ayodhya-pipeline-project', label: 'Ayodhya' },
  { id: 'sewer_pipeline', type: 'category', key: 'sewer_pipeline', label: 'Sewer Pipeline' },
  { id: 'water_pipeline', type: 'category', key: 'water_pipeline', label: 'Water Pipeline' },
  { id: 'manhole', type: 'category', key: 'manhole', label: 'Manhole Construction' },
  { id: 'workforce', type: 'category', key: 'workforce', label: 'Workforce' },
  { id: 'site_execution', type: 'category', key: 'site_execution', label: 'Site Execution' },
  { id: 'machinery', type: 'category', key: 'machinery', label: 'Machinery' },
];

export default function GalleryPage() {
  const [photos, setPhotos] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activeFilterId, setActiveFilterId] = useState('all');
  const [projectFilter, setProjectFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const reduced = useReducedMotion();

  const handleSelectFilter = (tab) => {
    setActiveFilterId(tab.id);
    if (tab.type === 'all') {
      setProjectFilter('');
      setCategoryFilter('');
    } else if (tab.type === 'project') {
      setProjectFilter(tab.key);
      setCategoryFilter('');
    } else {
      setCategoryFilter(tab.key);
      setProjectFilter('');
    }
  };

  useEffect(() => {
    api
      .getProjects()
      .then((d) => setProjects(Array.isArray(d) ? d : FALLBACK_PROJECTS))
      .catch(() => setProjects(FALLBACK_PROJECTS));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .getGallery({ project: projectFilter, category: categoryFilter })
      .then((d) => setPhotos(Array.isArray(d) ? d : FALLBACK_GALLERY_PHOTOS))
      .catch(() => {
        const filtered = categoryFilter
          ? FALLBACK_GALLERY_PHOTOS.filter((p) => p.category === categoryFilter)
          : projectFilter
          ? []
          : FALLBACK_GALLERY_PHOTOS;
        setPhotos(filtered);
      })
      .finally(() => setLoading(false));
  }, [projectFilter, categoryFilter]);

  useEffect(() => {
    if (lightboxIdx < 0) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(-1);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i + 1) % photos.length);
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, photos.length]);

  const activePhoto = lightboxIdx >= 0 ? photos[lightboxIdx] : null;

  return (
    <>
      <SeoHead
        title="Real Projects. Proven Execution. | Site Photo Gallery"
        description="Authentic infrastructure execution photography covering sewer pipelines, water supply mains, manhole construction, workforce, and machinery by Anuj Construction."
        path="/gallery"
      />

      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
            Authentic Site Documentation
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-extrabold">
            Real Projects. Proven Execution.
          </h1>
          <p className="mt-4 max-w-3xl text-slate-300 text-base sm:text-lg leading-relaxed">
            Safety-approved, authentic site execution photographs documenting deep shored
            trenching, underground utility jointing, manhole connectivity, workforce
            deployment, and construction equipment.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-[#F4F6F8] min-h-[65vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* 9 Unified Filters + Dynamic Project Selector */}
          <div className="bg-white border border-slate-200 rounded-sm p-4 sm:p-5 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {GALLERY_FILTERS.map((tab) => {
                const active = activeFilterId === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectFilter(tab)}
                    className={`relative px-3.5 py-2 text-xs font-bold uppercase tracking-wider rounded-sm border transition-colors cursor-pointer ${
                      active
                        ? 'text-white border-[#0B1F3A]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#0B1F3A]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="gallery-cat-bg"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-0 bg-[#0B1F3A] rounded-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <label
                htmlFor="project-filter"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap"
              >
                Project:
              </label>
              <select
                id="project-filter"
                value={projectFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setProjectFilter(val);
                  setCategoryFilter('');
                  if (!val) setActiveFilterId('all');
                  else if (val === 'mirzapur-infrastructure-project') setActiveFilterId('mirzapur');
                  else if (val === 'ayodhya-pipeline-project') setActiveFilterId('ayodhya');
                  else setActiveFilterId('');
                }}
                className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none"
              >
                <option value="">All Projects</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {photos.some((p) => p.is_placeholder) && (
            <div className="mb-8 flex items-start gap-3 bg-amber-50 border border-amber-200 text-amber-950 p-4 rounded-sm text-xs sm:text-sm">
              <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <p>
                Images marked <strong>Illustrative Placeholder</strong> are representative
                development visuals and are not presented as actual photographs of Anuj
                Construction sites. Administrators can upload verified site photographs from{' '}
                <strong>/admin/</strong>.
              </p>
            </div>
          )}

          {loading ? (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-72 bg-white border border-slate-200 rounded-sm animate-pulse"
                />
              ))}
            </div>
          ) : photos.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-sm p-12 text-center text-slate-600">
              No photographs found for the selected project or category filter.
            </div>
          ) : (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
              {photos.map((item, idx) => (
                <motion.figure
                  key={item.id}
                  initial={reduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.45, delay: idx * 0.04 }}
                  onClick={() => setLightboxIdx(idx)}
                  className="break-inside-avoid bg-white border border-slate-200 rounded-sm overflow-hidden shadow-xs hover:shadow-lg transition-shadow cursor-pointer group"
                >
                  <div className="relative overflow-hidden bg-[#07162B]">
                    <img
                      src={item.image_url}
                      srcSet={
                        item.responsive_image_url && item.responsive_image_url !== item.image_url
                          ? `${item.responsive_image_url} 480w, ${item.image_url} 768w`
                          : undefined
                      }
                      sizes="(max-width: 640px) 94vw, (max-width: 1024px) 46vw, 31vw"
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-[#0B1F3A]/0 group-hover:bg-[#0B1F3A]/35 transition-colors flex items-center justify-center">
                      <ZoomIn className="h-7 w-7 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                    </div>
                    {item.is_placeholder ? (
                      <span className="absolute top-3 left-3 bg-amber-100/95 text-amber-950 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm border border-amber-300">
                        Illustrative Placeholder
                      </span>
                    ) : (
                      <span className="absolute top-3 left-3 bg-emerald-600/95 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm shadow-xs">
                        Actual Project Photo
                      </span>
                    )}
                  </div>
                  <figcaption className="p-4">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-[#F59E0B]">
                      <span>{item.category_display}</span>
                      {item.project_title && (
                        <span className="text-slate-500 truncate">{item.project_title}</span>
                      )}
                    </div>
                    <p className="mt-1 font-heading text-sm font-bold text-[#0B1F3A]">
                      {item.title}
                    </p>
                    {item.caption && (
                      <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                        {item.caption}
                      </p>
                    )}
                  </figcaption>
                </motion.figure>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Smooth Animated Fullscreen Lightbox */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setLightboxIdx(-1)}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(-1)}
              aria-label="Close image preview"
              className="absolute top-5 right-5 text-white/80 hover:text-white p-2 bg-white/10 rounded-full cursor-pointer"
            >
              <X className="h-6 w-6" />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) => (i - 1 + photos.length) % photos.length);
                  }}
                  className="absolute left-4 text-white/80 hover:text-white p-2.5 bg-white/10 rounded-full cursor-pointer"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) => (i + 1) % photos.length);
                  }}
                  className="absolute right-4 text-white/80 hover:text-white p-2.5 bg-white/10 rounded-full cursor-pointer"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <motion.div
              key={activePhoto.id}
              initial={reduced ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="max-w-5xl w-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={activePhoto.image_url}
                alt={activePhoto.title}
                className="max-h-[78vh] w-auto object-contain rounded-sm"
              />
              <div className="mt-4 text-center text-white max-w-2xl">
                <p className="font-heading text-base font-bold">{activePhoto.title}</p>
                {activePhoto.caption && (
                  <p className="mt-1 text-xs text-slate-300">{activePhoto.caption}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
