import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  HardHat,
  Layers,
  Truck,
  Wrench,
} from 'lucide-react';
import { api } from '../api/client';
import SeoHead from '../components/SeoHead';
import { FALLBACK_SERVICES } from '../data/fallbackCatalog';

const SERVICE_ICONS = [Wrench, Layers, Truck, Building2, Compass, HardHat];

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const reduced = useReducedMotion();

  useEffect(() => {
    api
      .getServices()
      .then((d) => setServices(Array.isArray(d) ? d : FALLBACK_SERVICES))
      .catch(() => setServices(FALLBACK_SERVICES))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SeoHead
        title="Our Services"
        description="Sewer pipeline construction, water supply pipeline construction, manhole construction & installation, pipeline laying, civil infrastructure development, and construction material supply."
        path="/services"
      />

      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
            Engineering &amp; Execution
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-extrabold">
            Our Infrastructure Services
          </h1>
          <p className="mt-4 max-w-3xl text-slate-300 text-base sm:text-lg leading-relaxed">
            Comprehensive underground utility pipeline execution, civil infrastructure works,
            subcontracting support, and construction material logistics.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-96 bg-white border border-slate-200 rounded-sm animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((svc, idx) => {
                const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
                return (
                  <motion.div
                    key={svc.id}
                    initial={reduced ? false : { opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{
                      duration: 0.48,
                      delay: idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <article className="group relative bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-sm overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col h-full hover:-translate-y-1">
                      <span className="absolute top-0 left-0 right-0 h-[3px] bg-[#F59E0B] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 z-20" />

                      <div className="relative aspect-[16/10] overflow-hidden bg-[#07162B]">
                        <img
                          src={svc.image_url}
                          alt={`${svc.title} — illustrative infrastructure service visual`}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <span className="absolute top-3 right-3 bg-[#0B1F3A]/80 text-slate-200 text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                          Illustrative
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/70 via-[#0B1F3A]/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
                        <div className="absolute bottom-3 left-4 h-9 w-9 rounded-sm bg-[#0B1F3A]/90 border border-[#F59E0B]/50 text-[#F59E0B] flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>

                      <div className="p-6 flex-1 flex flex-col">
                        <h2 className="font-heading text-xl font-bold text-[#0B1F3A]">
                          {svc.title}
                        </h2>
                        <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                          {svc.short_description}
                        </p>

                        {Array.isArray(svc.scope_of_work) && svc.scope_of_work.length > 0 && (
                          <ul className="mt-4 space-y-1.5 text-xs text-slate-600 flex-1">
                            {svc.scope_of_work.slice(0, 3).map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#F59E0B] shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                          <Link
                            to={`/services/${svc.slug}`}
                            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1F3A] hover:text-[#D97706]"
                          >
                            <span>Learn More</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                          </Link>
                          <Link
                            to={`/contact?service=${encodeURIComponent(svc.title)}#quote-form`}
                            className="bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] text-xs font-bold px-3.5 py-2 rounded-sm transition-colors"
                          >
                            Tender Invitation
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
      </section>
    </>
  );
}
