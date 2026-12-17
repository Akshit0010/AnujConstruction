import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Layers, PackageCheck } from 'lucide-react';
import { api } from '../api/client';
import SeoHead from '../components/SeoHead';

export default function MaterialsPage() {
  const [materials, setMaterials] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const reduced = useReducedMotion();

  useEffect(() => {
    api
      .getMaterials()
      .then(setMaterials)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(materials.map((m) => m.category)));
    return ['All', ...unique];
  }, [materials]);

  const filtered =
    selectedCategory === 'All'
      ? materials
      : materials.filter((m) => m.category === selectedCategory);

  return (
    <>
      <SeoHead
        title="Construction Material Supply"
        description="Bulk construction material supplier in Uttar Pradesh: Granular Sub Base (GSB), 10 mm, 20 mm, 40 mm aggregates, Wet Mix & WBM, Coarse Sand, Fine Sand, Ganga Sand, and Stone Dust."
        path="/materials"
      />

      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
              Bulk Supply &amp; Logistics
            </p>
            <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-extrabold">
              Construction Material Supply
            </h1>
            <p className="mt-4 max-w-3xl text-slate-300 text-base sm:text-lg leading-relaxed">
              Reliable supply of graded aggregates, road sub-base mixes, river sands, and
              stone dust for infrastructure sites, pipeline bedding, and civil works.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link
              to="/contact?service=Construction%20Material%20Supply#quote-form"
              className="group inline-flex items-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] font-bold text-sm px-6 py-3.5 rounded-sm transition-colors"
            >
              <span>Bulk Supply Enquiry</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-[#F4F6F8] min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5 mb-10">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-sm border transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-[#0B1F3A]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-64 bg-white border border-slate-200 rounded-sm animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((mat, idx) => (
                <motion.div
                  key={mat.id}
                  initial={reduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.42, delay: idx * 0.03 }}
                >
                  <article className="group bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-sm p-6 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col h-full hover:-translate-y-1">
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F59E0B]">
                        <Layers className="h-3.5 w-3.5" />
                        {mat.category}
                      </span>
                      <PackageCheck className="h-4 w-4 text-[#0B1F3A]" />
                    </div>

                    <h2 className="font-heading text-xl font-bold text-[#0B1F3A]">{mat.name}</h2>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed flex-1">
                      {mat.description}
                    </p>

                    {mat.typical_applications && (
                      <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600">
                        <span className="font-bold uppercase tracking-wider text-[#0B1F3A] block mb-1">
                          Typical Applications
                        </span>
                        <p>{mat.typical_applications}</p>
                      </div>
                    )}

                    <div className="mt-5 pt-4 border-t border-slate-100">
                      <Link
                        to={`/contact?service=Construction%20Material%20Supply&scope=${encodeURIComponent(
                          `Material Quotation Request: ${mat.name}`
                        )}#quote-form`}
                        className="group/btn w-full inline-flex items-center justify-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-sm transition-colors"
                      >
                        <span>Request Material Quotation</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#F59E0B] transition-transform duration-200 group-hover/btn:translate-x-1" />
                      </Link>
                    </div>
                  </article>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
