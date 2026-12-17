import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import SeoHead from '../components/SeoHead';
import { FALLBACK_SERVICES } from '../data/fallbackCatalog';

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const normalizedSlug = (slug || '').replace(/\/+$/, '').toLowerCase();
    setLoading(true);
    setNotFound(false);
    api
      .getService(normalizedSlug)
      .then((svc) => {
        if (svc && typeof svc === 'object' && svc.slug) {
          setService(svc);
          return;
        }
        throw new Error('Invalid service payload');
      })
      .catch(() => {
        const found = FALLBACK_SERVICES.find((s) => s.slug === normalizedSlug);
        if (found) {
          setService({
            ...found,
            full_description: found.short_description,
            scope_of_work: [],
          });
        } else {
          setNotFound(true);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20">
        <div className="h-72 bg-slate-100 rounded-sm animate-pulse" />
      </div>
    );
  }

  if (notFound || !service) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-heading text-3xl font-bold text-[#0B1F3A]">Service Not Found</h1>
        <p className="mt-3 text-slate-600">
          The requested service page is unavailable or currently unpublished.
        </p>
        <Link
          to="/services"
          className="mt-6 inline-flex items-center gap-2 bg-[#0B1F3A] text-white text-sm font-bold px-5 py-3 rounded-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Services</span>
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={service.title}
        description={service.short_description}
        path={`/services/${service.slug}`}
      />

      <section className="bg-[#0B1F3A] text-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-[#F59E0B] mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Services</span>
          </Link>
          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold">{service.title}</h1>
          <p className="mt-4 max-w-3xl text-slate-300 text-base sm:text-lg leading-relaxed">
            {service.short_description}
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-8">
            <div className="relative rounded-sm overflow-hidden border border-slate-200 bg-[#07162B]">
              <img
                src={service.image_url}
                alt={`${service.title} — illustrative service visual`}
                className="w-full aspect-[16/10] object-cover"
              />
              <span className="absolute bottom-3 right-3 bg-[#0B1F3A]/85 text-slate-200 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm">
                Illustrative Service Visual
              </span>
            </div>

            <div>
              <h2 className="font-heading text-2xl font-bold text-[#0B1F3A]">
                Service Overview
              </h2>
              <p className="mt-3 text-slate-700 leading-relaxed whitespace-pre-line">
                {service.full_description}
              </p>
            </div>

            {Array.isArray(service.scope_of_work) && service.scope_of_work.length > 0 ? (
              <div>
                <h2 className="font-heading text-2xl font-bold text-[#0B1F3A] mb-4">
                  Scope of Work
                </h2>
                <div className="grid grid-cols-1 gap-3">
                  {service.scope_of_work.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-3 bg-[#F4F6F8] border border-slate-200 p-4 rounded-sm"
                    >
                      <CheckCircle2 className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
                      <span className="text-sm font-medium text-[#111827]">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-[#F4F6F8] border border-slate-200 rounded-sm p-5 text-sm text-slate-600">
                Specific technical sub-capabilities and project-wise specifications are
                published here upon confirmation by the firm administrator. Use{' '}
                <strong>Tender Invitation</strong> to share your contact details and location.
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-28 bg-[#F4F6F8] border border-slate-200 rounded-sm p-7 space-y-5">
              <h3 className="font-heading text-xl font-bold text-[#0B1F3A]">
                Invite Us for {service.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Submit your Name, Mobile No, Email, and Location to invite Anuj Construction for a
                tender.
              </p>
              <Link
                to={`/contact?service=${encodeURIComponent(service.title)}#quote-form`}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] font-bold text-sm px-6 py-3.5 rounded-sm transition-colors"
              >
                <span>Tender Invitation</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <div className="pt-4 border-t border-slate-200 text-xs text-slate-500">
                Execution coverage: Uttar Pradesh and surrounding infrastructure corridors in
                India.
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

