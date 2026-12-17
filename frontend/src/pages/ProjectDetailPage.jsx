import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, FileDown, Image as ImageIcon, MapPin } from 'lucide-react';
import { api } from '../api/client';
import SeoHead from '../components/SeoHead';
import { ClipRevealImage, SlideReveal } from '../components/motion/MotionPrimitives';
import { FALLBACK_PROJECTS } from '../data/fallbackCatalog';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const normalizedSlug = (slug || '').replace(/\/+$/, '').toLowerCase();
    const SLUG_ALIASES = {
      'mirzapur-project': 'mirzapur-infrastructure-project',
      mirzapur: 'mirzapur-infrastructure-project',
      'ayodhya-project': 'ayodhya-pipeline-project',
      ayodhya: 'ayodhya-pipeline-project',
    };
    const canonicalSlug = SLUG_ALIASES[normalizedSlug] || normalizedSlug;

    const findFallback = () =>
      FALLBACK_PROJECTS.find(
        (p) => p.slug === normalizedSlug || p.slug === canonicalSlug
      );

    setLoading(true);
    setNotFound(false);
    Promise.all([
      api.getProject(canonicalSlug).catch(() => null),
      api.getProjects().catch(() => null),
    ])
      .then(([proj, all]) => {
        const validProj =
          proj && typeof proj === 'object' && proj.slug ? proj : findFallback();
        const allList =
          Array.isArray(all) && all.length > 0 ? all : FALLBACK_PROJECTS;

        if (validProj) {
          setProject(validProj);
          setRelated(allList.filter((item) => item.slug !== validProj.slug));
        } else {
          setNotFound(true);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20">
        <div className="h-80 bg-slate-100 rounded-sm animate-pulse" />
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-heading text-3xl font-bold text-[#0B1F3A]">Project Not Found</h1>
        <p className="mt-3 text-slate-600">The requested project record could not be located.</p>
        <Link
          to="/projects"
          className="mt-6 inline-flex items-center gap-2 bg-[#0B1F3A] text-white text-sm font-bold px-5 py-3 rounded-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Projects</span>
        </Link>
      </div>
    );
  }

  const isCompleted = project.status === 'completed';

  const specs = [
    { label: 'Location', value: project.location },
    { label: 'Category', value: project.category },
    { label: 'Project Status', value: project.status_display },
    ...(project.client_name
      ? [{ label: 'Client / Principal Contractor', value: project.client_name }]
      : []),
    ...(project.contract_type ? [{ label: 'Contract Type', value: project.contract_type }] : []),
    ...(project.work_order_reference
      ? [{ label: 'Work Order Reference', value: project.work_order_reference }]
      : []),
    ...(project.start_date_text ? [{ label: 'Start Date', value: project.start_date_text }] : []),
    ...(project.completion_date_text
      ? [{ label: 'Completion Date', value: project.completion_date_text }]
      : []),
    ...(project.pipeline_diameters
      ? [{ label: 'Pipeline Diameters', value: project.pipeline_diameters }]
      : []),
    ...(project.project_length
      ? [{ label: 'Total Pipeline Length', value: project.project_length }]
      : []),
    ...(project.executed_pipeline_length
      ? [{ label: 'Executed Pipeline Length', value: project.executed_pipeline_length }]
      : []),
    ...(project.number_of_manholes
      ? [{ label: 'Number of Manholes', value: project.number_of_manholes }]
      : []),
    ...(project.manpower_deployed
      ? [{ label: 'Manpower Deployed', value: project.manpower_deployed }]
      : []),
    ...(project.machinery_deployed
      ? [{ label: 'Machinery Deployed', value: project.machinery_deployed }]
      : []),
  ];

  return (
    <>
      <SeoHead
        title={project.title}
        description={project.description}
        path={`/projects/${project.slug}`}
      />

      <section className="bg-[#0B1F3A] text-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-[#F59E0B] mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Projects</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-wider ${
                isCompleted
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#F59E0B] text-[#0B1F3A]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isCompleted ? 'bg-white' : 'bg-[#0B1F3A]'
                }`}
              />
              {project.status_display}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm text-slate-300">
              <MapPin className="h-4 w-4 text-[#F59E0B]" />
              {project.location}
            </span>
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold">{project.title}</h1>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main content */}
          <SlideReveal direction="left" className="lg:col-span-7 space-y-10">
            {project.cover_image_url ? (
              <div className="rounded-sm overflow-hidden border border-slate-200 bg-[#07162B] flex justify-center">
                <ClipRevealImage
                  src={project.cover_image_url}
                  alt={project.title}
                  immediate
                  className="w-full max-w-[440px] aspect-[3/4]"
                  imgClassName="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="rounded-sm border border-[#0B1F3A]/15 bg-[#F4F6F8] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-sm bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center shrink-0">
                    <ImageIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-heading text-sm font-bold text-[#0B1F3A]">
                      {project.category} &bull; {project.location}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Explore verified site execution photographs in our Mirzapur &amp; Ayodhya photo gallery.
                    </p>
                  </div>
                </div>
                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1F3A] hover:text-[#D97706] shrink-0"
                >
                  <span>View Gallery</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}

            <div>
              <h2 className="font-heading text-2xl font-bold text-[#0B1F3A]">
                Project Overview
              </h2>
              <p className="mt-3 text-slate-700 leading-relaxed whitespace-pre-line">
                {project.description}
              </p>
              {project.project_scope && (
                <div className="mt-5 bg-[#F4F6F8] border-l-4 border-[#0B1F3A] p-4 rounded-sm">
                  <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#0B1F3A]">
                    Project Scope
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {project.project_scope}
                  </p>
                </div>
              )}
              {project.manhole_works_summary && (
                <div className="mt-5 bg-[#F4F6F8] border-l-4 border-[#F59E0B] p-4 rounded-sm">
                  <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#0B1F3A]">
                    Manhole Construction Activities
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {project.manhole_works_summary}
                  </p>
                </div>
              )}
            </div>

            {/* Work Progress Updates */}
            <div>
              <h2 className="font-heading text-2xl font-bold text-[#0B1F3A] mb-4">
                Work Progress Updates
              </h2>
              {Array.isArray(project.updates) && project.updates.length > 0 ? (
                <div className="space-y-4 border-l-2 border-[#0B1F3A]/20 pl-6">
                  {project.updates.map((upd) => (
                    <div key={upd.id} className="bg-[#F4F6F8] border border-slate-200 rounded-sm p-5">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{upd.update_date_text || 'Milestone Update'}</span>
                      </div>
                      <h3 className="mt-1 font-heading text-base font-bold text-[#0B1F3A]">
                        {upd.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600">{upd.summary}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Progress updates will appear here as published by the project administrator.
                </p>
              )}
            </div>

            {/* Project Gallery */}
            <div>
              <h2 className="font-heading text-2xl font-bold text-[#0B1F3A] mb-4">
                Project Image Gallery
              </h2>
              {Array.isArray(project.photos) && project.photos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {project.photos.map((photo) => (
                    <figure
                      key={photo.id}
                      className="border border-slate-200 rounded-sm overflow-hidden bg-white shadow-xs"
                    >
                      <div className="aspect-[3/4] bg-[#07162B] overflow-hidden">
                        <img
                          src={photo.image_url}
                          srcSet={
                            photo.responsive_image_url && photo.responsive_image_url !== photo.image_url
                              ? `${photo.responsive_image_url} 480w, ${photo.image_url} 768w`
                              : undefined
                          }
                          sizes="(max-width: 640px) 92vw, 340px"
                          alt={photo.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <figcaption className="p-3.5 text-xs text-slate-600">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#F59E0B] block mb-0.5">
                          {photo.category_display}
                        </span>
                        <p className="font-semibold text-[#0B1F3A]">{photo.title}</p>
                        {photo.caption && <p className="mt-1">{photo.caption}</p>}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <div className="border border-slate-200 bg-[#F4F6F8] rounded-sm p-6 text-center text-sm text-slate-600 flex flex-col items-center gap-3">
                  <ImageIcon className="h-6 w-6 text-[#F59E0B]" />
                  <span>
                    View verified site execution photography from Mirzapur &amp; Ayodhya in our
                    project gallery.
                  </span>
                  <Link
                    to="/gallery"
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1F3A] hover:text-[#D97706]"
                  >
                    <span>Open Site Photo Gallery</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </SlideReveal>

          {/* Specifications Sidebar */}
          <SlideReveal direction="right" className="lg:col-span-5 space-y-8">
            <div className="bg-[#F4F6F8] border border-slate-200 rounded-sm p-7">
              <h2 className="font-heading text-xl font-bold text-[#0B1F3A] pb-3 border-b border-slate-200">
                Project Specifications
              </h2>
              <dl className="mt-4 divide-y divide-slate-200 text-sm">
                {specs.map((row) => (
                  <div key={row.label} className="py-3 flex justify-between gap-4">
                    <dt className="text-slate-500">{row.label}</dt>
                    <dd className="font-semibold text-[#0B1F3A] text-right">{row.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 pt-5 border-t border-slate-200 space-y-3">
                {project.completion_certificate_url && (
                  <a
                    href={project.completion_certificate_url}
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-sm transition-colors"
                  >
                    <FileDown className="h-4 w-4 text-[#F59E0B]" />
                    <span>Download Completion Certificate</span>
                  </a>
                )}
                <Link
                  to={`/partner-with-us?intent=tender&scope=${encodeURIComponent(
                    `Tender Invitation: ${project.title}`
                  )}`}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] font-bold text-sm px-5 py-3 rounded-sm transition-colors"
                >
                  <span>Invite Us for a Tender</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Related Projects */}
            {related.length > 0 && (
              <div className="border border-slate-200 rounded-sm p-7 bg-white">
                <h3 className="font-heading text-lg font-bold text-[#0B1F3A] mb-4">
                  Related Projects
                </h3>
                <div className="space-y-4">
                  {related.map((rel) => (
                    <Link
                      key={rel.id}
                      to={`/projects/${rel.slug}`}
                      className="block p-4 border border-slate-200 rounded-sm hover:border-[#0B1F3A] transition-colors"
                    >
                      <span
                        className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm mb-1.5 ${
                          rel.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {rel.status_display}
                      </span>
                      <p className="font-heading font-bold text-[#0B1F3A]">{rel.title}</p>
                      <p className="text-xs text-slate-500 mt-1">{rel.location}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </SlideReveal>
        </div>
      </section>
    </>
  );
}

