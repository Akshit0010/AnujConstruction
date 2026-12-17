import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Calendar, Camera, MapPin, Ruler } from 'lucide-react';
import { api } from '../api/client';
import SeoHead from '../components/SeoHead';
import { FALLBACK_PROJECTS } from '../data/fallbackCatalog';
import { ClipRevealImage } from '../components/motion/MotionPrimitives';

const FILTERS = [
  { key: '', label: 'All Projects' },
  { key: 'completed', label: 'Completed Projects' },
  { key: 'ongoing', label: 'Ongoing Projects' },
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const reduced = useReducedMotion();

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
    </>
  );
}
