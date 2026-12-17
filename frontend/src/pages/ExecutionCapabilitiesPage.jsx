import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  HardHat,
  Layers,
  Wrench,
} from 'lucide-react';
import { api } from '../api/client';
import SeoHead from '../components/SeoHead';
import RegisteredActivitiesSection from '../components/RegisteredActivitiesSection';
import { SectionHeading, SlideReveal } from '../components/motion/MotionPrimitives';

export default function ExecutionCapabilitiesPage() {
  const [capabilities, setCapabilities] = useState([]);
  const [contractModels, setContractModels] = useState([]);
  const [resources, setResources] = useState([]);
  const [resourceFilter, setResourceFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const reduced = useReducedMotion();

  useEffect(() => {
    Promise.all([
      api.getCapabilities().catch(() => []),
      api.getContractModels().catch(() => []),
      api.getResources().catch(() => []),
    ])
      .then(([caps, models, res]) => {
        setCapabilities(caps);
        setContractModels(models);
        setResources(res);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredResources =
    resourceFilter === 'all'
      ? resources
      : resources.filter((r) => r.resource_type === resourceFilter);

  return (
    <>
      <SeoHead
        title="Execution Capabilities, Contracting Models & Fleet"
        description="Technical execution capabilities, 600 mm & 800 mm pipeline laying, contracting models, machinery mobilization, and skilled manpower for EPC contractors in India."
        path="/capabilities"
      />

      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
              For EPC Companies &amp; Procurement Managers
            </p>
            <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-extrabold">
              Execution Capabilities &amp; Contracting Models
            </h1>
            <p className="mt-4 max-w-3xl text-slate-300 text-base sm:text-lg leading-relaxed">
              Structured technical evaluation of our pipeline execution, manhole construction,
              contracting models, machinery mobilization, and field manpower readiness.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link
              to="/partner-with-us"
              className="group inline-flex items-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] font-bold text-sm px-6 py-3.5 rounded-sm transition-colors"
            >
              <span>Discuss Your Work Package</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Registered Business Activities (6 NIC Codes) & Technical Capabilities */}
      <RegisteredActivitiesSection />

      {/* Technical Capability Table & Grid */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="Technical Matrix"
            title="Field Execution Capabilities"
            subtitle="All operational capabilities below are verified and editable by our administration. Unconfirmed capacities or unverified headcounts are never fabricated."
          />

          {loading ? (
            <div className="h-64 bg-slate-100 rounded-sm animate-pulse" />
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-sm shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0B1F3A] text-white text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-5">Capability Area</th>
                    <th className="py-3.5 px-5">Category</th>
                    <th className="py-3.5 px-5">Execution Scope</th>
                    <th className="py-3.5 px-5">Technical Focus</th>
                    <th className="py-3.5 px-5">Coverage / Mobilization</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {capabilities.map((cap) => (
                    <tr key={cap.id} className="hover:bg-[#F4F6F8] transition-colors">
                      <td className="py-4 px-5 font-heading font-bold text-[#0B1F3A]">
                        {cap.title}
                      </td>
                      <td className="py-4 px-5">
                        <span className="inline-block text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-sm bg-amber-100 text-amber-900">
                          {cap.category}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-slate-700">{cap.summary}</td>
                      <td className="py-4 px-5 text-slate-600 text-xs">{cap.specifications}</td>
                      <td className="py-4 px-5 text-slate-600 text-xs">{cap.coverage_notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Contracting Models */}
      <section className="py-16 bg-[#F4F6F8] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Commercial Engagement"
              title="Available Contracting Models"
              subtitle="Only contracting models actively offered and confirmed by Anuj Construction are published below."
            />
            <Link
              to="/partner-with-us"
              className="group inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-sm shrink-0"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#F59E0B]" />
              <span>Discuss Your Work Package</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {contractModels.map((cm, idx) => (
              <motion.div
                key={cm.id}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className="bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-sm p-6 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F59E0B] mb-2">
                    <ClipboardCheck className="h-4 w-4" />
                    <span>Subcontracting Model</span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#0B1F3A]">{cm.title}</h3>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {cm.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-semibold text-slate-500">
                    {cm.ideal_for || 'EPC & Infrastructure Packages'}
                  </span>
                  <Link
                    to={`/partner-with-us?contract=${encodeURIComponent(cm.title)}`}
                    className="text-xs font-bold text-[#0B1F3A] hover:text-[#D97706] shrink-0"
                  >
                    Enquire &rarr;
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Plant, Machinery & Manpower */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Resource Transparency"
              title="Plant, Machinery & Manpower Readiness"
              subtitle="We clearly distinguish company-owned equipment/tools, hired machinery, and equipment provided by principal contractors."
            />

            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'All Resources' },
                { key: 'machinery', label: 'Plant & Machinery' },
                { key: 'manpower', label: 'Manpower & Supervision' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setResourceFilter(tab.key)}
                  className={`px-3.5 py-2 text-xs font-bold uppercase tracking-wider rounded-sm border cursor-pointer ${
                    resourceFilter === tab.key
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                      : 'bg-slate-50 text-slate-700 border-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredResources.map((res) => (
              <SlideReveal
                key={res.id}
                className="border border-slate-200 rounded-sm p-5 bg-[#F4F6F8] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F59E0B]">
                      {res.resource_type === 'machinery' ? (
                        <Wrench className="h-3.5 w-3.5" />
                      ) : (
                        <HardHat className="h-3.5 w-3.5" />
                      )}
                      {res.resource_type_display}
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-sm bg-white border border-slate-200 text-[#0B1F3A]">
                      {res.ownership_status_display}
                    </span>
                  </div>

                  <h3 className="mt-2 font-heading text-lg font-bold text-[#0B1F3A]">
                    {res.name}
                  </h3>
                  {res.notes && (
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{res.notes}</p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    {res.availability_status_display}
                  </span>
                  {res.quantity_or_capacity && (
                    <span className="font-semibold text-slate-700">
                      <Layers className="h-3.5 w-3.5 inline mr-1 text-[#F59E0B]" />
                      {res.quantity_or_capacity}
                    </span>
                  )}
                </div>
              </SlideReveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
