import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileDown,
  HardHat,
  ShieldCheck,
  Target,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import AnimatedTimeline from '../components/AnimatedTimeline';
import RegisteredActivitiesSection from '../components/RegisteredActivitiesSection';
import { SectionHeading, SlideReveal } from '../components/motion/MotionPrimitives';
import { useSite } from '../context/SiteContext';

const CORE_VALUES = [
  {
    title: 'Execution Integrity',
    desc: 'Honest communication, realistic timelines, and accountable workmanship on every civil and pipeline assignment.',
  },
  {
    title: 'Quality Standards',
    desc: 'Proper trench preparation, graded bedding materials, accurate alignment, and durable structural finishes.',
  },
  {
    title: 'Workplace Safety',
    desc: 'Protective barricading, shoring discipline, PPE adherence, and daily site hazard vigilance.',
  },
  {
    title: 'Dependable Partnerships',
    desc: 'Supporting principal contractors and infrastructure agencies with consistent site mobilization and material supply.',
  },
];

export default function AboutPage() {
  const { settings } = useSite();
  const reduced = useReducedMotion();

  return (
    <>
      <SeoHead
        title="About Us"
        description="Learn about Anuj Construction, established in 2023, specializing in sewer pipeline construction, water supply pipeline installation, manhole construction, civil infrastructure development, and construction material supply across Uttar Pradesh."
        path="/about"
      />

      {/* Page Header */}
      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
            Company Profile
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-extrabold">
            About {settings.company_name}
          </h1>
          <p className="mt-4 max-w-3xl text-slate-300 text-base sm:text-lg leading-relaxed">
            {settings.tagline} A Proprietorship firm committed to dependable civil
            engineering, pipeline execution, and construction material supply across India.
          </p>
        </div>
      </section>

      {/* Overview & History */}
      <section className="py-16 lg:py-22 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <SlideReveal direction="left" className="lg:col-span-7 space-y-6">
              <SectionHeading
                eyebrow="Overview & History"
                title="Building Essential Civic & Pipeline Infrastructure"
              />
              <p className="text-slate-700 leading-relaxed text-base">
                Established in 2023, Anuj Construction is an infrastructure contracting firm
                specializing in sewer pipeline construction, water supply pipeline installation,
                manhole construction, civil infrastructure development and construction material
                supply. In 2023, the firm worked with EMS Limited and began its field
                contracting journey in May 2023 with an infrastructure project in Mirzapur,
                Uttar Pradesh (completed on 4 Feb 2024). Following its successful completion,
                we continued our journey with an ongoing project in Ayodhya, involving 600 mm
                and 800 mm diameter pipeline works.
              </p>
              <p className="text-slate-600 leading-relaxed">
                Operating as a Proprietorship firm in India, we bridge field-level civil
                execution with reliable bulk material logistics—helping principal contractors,
                urban local bodies, and infrastructure partners complete underground utility
                corridors safely and on schedule.
              </p>

              <div className="pt-4 flex flex-wrap gap-4">
                <Link
                  to="/projects"
                  className="group inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-sm font-bold px-5 py-3 rounded-sm transition-colors"
                >
                  <span>View Our Projects</span>
                  <ArrowRight className="h-4 w-4 text-[#F59E0B] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                {settings.company_profile_pdf_url && (
                  <a
                    href={settings.company_profile_pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-[#0B1F3A] text-[#0B1F3A] hover:bg-slate-50 text-sm font-bold px-5 py-3 rounded-sm transition-colors"
                  >
                    <FileDown className="h-4 w-4 text-[#F59E0B]" />
                    <span>Download Company Profile PDF</span>
                  </a>
                )}
              </div>
            </SlideReveal>

            <SlideReveal
              direction="right"
              className="lg:col-span-5 space-y-6"
            >
              <div className="bg-[#0B1F3A] rounded-sm overflow-hidden border border-slate-200 shadow-sm">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src="/images/supporting-engineers.webp"
                    alt="Illustrative civil engineers reviewing pipeline alignment drawings on construction site"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2.5 right-2.5 bg-[#0B1F3A]/85 text-slate-200 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                    Illustrative Visual
                  </span>
                </div>
              </div>

              <div className="bg-[#F4F6F8] border border-slate-200 rounded-sm p-7 space-y-5">
                <h3 className="font-heading text-lg font-bold text-[#0B1F3A] border-b border-slate-200 pb-3">
                  Verified Corporate Facts
                </h3>
              <dl className="space-y-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Trade &amp; Legal Name</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    {settings.company_name} (Legal: {settings.legal_name || 'ANUJ'})
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Business Constitution</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    {settings.constitution_of_business || 'Proprietorship'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Established</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    {settings.established_date_text || '22 May 2023'}
                  </dd>
                </div>
                {settings.show_gst_publicly !== false && settings.gstin && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">GSTIN</dt>
                    <dd className="font-semibold text-[#0B1F3A] text-right font-mono">
                      {settings.gstin}
                    </dd>
                  </div>
                )}
                {settings.show_udyam_publicly !== false && settings.udyam_number && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Udyam Registration</dt>
                    <dd className="font-semibold text-[#0B1F3A] text-right">
                      {settings.udyam_number} ({settings.udyam_classification || 'Micro Enterprise'})
                    </dd>
                  </div>
                )}
                {settings.show_phone_publicly !== false && settings.phone_number && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Contact Number</dt>
                    <dd className="font-semibold text-[#0B1F3A] text-right">
                      {settings.phone_number}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Business Email</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    {settings.email || 'anujconstruction0@gmail.com'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Primary Region</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    {settings.operating_state || 'Uttar Pradesh'}, {settings.country || 'India'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Core Specializations</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    Sewer Pipelines, Water Pipelines, Manhole Construction, Excavation &amp; Earthwork, Infrastructure Subcontracting, Material Supply
                  </dd>
                </div>
              </dl>
              <div className="pt-3 border-t border-slate-200">
                <Link
                  to="/credentials"
                  className="text-xs font-bold uppercase tracking-wider text-[#D97706] hover:underline"
                >
                  View GST &amp; Udyam Credentials &rarr;
                </Link>
              </div>
              </div>
            </SlideReveal>
          </div>
        </div>
      </section>

      {/* Registered Business Activities & Technical Capabilities */}
      <RegisteredActivitiesSection />

      {/* Vision & Mission */}
      <section className="py-16 bg-[#F4F6F8] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <SlideReveal direction="left">
            <div className="bg-white border border-slate-200 rounded-sm p-8 h-full hover:shadow-md transition-shadow">
              <div className="h-11 w-11 rounded-sm bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center mb-5">
                <Compass className="h-5 w-5" />
              </div>
              <h2 className="font-heading text-2xl font-bold text-[#0B1F3A]">Our Vision</h2>
              <p className="mt-3 text-slate-600 leading-relaxed">
                To grow into a trusted civil engineering and pipeline infrastructure partner
                across India, recognized for engineering discipline, timely execution, and
                transparent collaboration with leading construction enterprises.
              </p>
            </div>
          </SlideReveal>

          <SlideReveal direction="right" delay={0.08}>
            <div className="bg-white border border-slate-200 rounded-sm p-8 h-full hover:shadow-md transition-shadow">
              <div className="h-11 w-11 rounded-sm bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center mb-5">
                <Target className="h-5 w-5" />
              </div>
              <h2 className="font-heading text-2xl font-bold text-[#0B1F3A]">Our Mission</h2>
              <p className="mt-3 text-slate-600 leading-relaxed">
                To execute sewer and water pipeline infrastructure and deliver construction
                materials with strict adherence to technical specifications, site safety, and
                schedule commitments while building lasting client trust.
              </p>
            </div>
          </SlideReveal>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Principles"
            title="Core Values"
            className="max-w-2xl mb-10"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CORE_VALUES.map((val, idx) => (
              <motion.div
                key={val.title}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                whileHover={{ y: -3 }}
                className="border border-slate-200 hover:border-[#0B1F3A]/40 rounded-sm p-6 bg-white shadow-xs transition-colors"
              >
                <CheckCircle2 className="h-5 w-5 text-[#F59E0B] mb-3" />
                <h3 className="font-heading text-lg font-bold text-[#0B1F3A]">{val.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{val.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Quality Commitment & Workplace Safety */}
      <section className="py-16 bg-[#0B1F3A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-10">
          <SlideReveal direction="left" className="border border-white/15 bg-white/5 rounded-sm p-8">
            <div className="flex items-center gap-3 mb-4">
              <ShieldCheck className="h-6 w-6 text-[#F59E0B]" />
              <h2 className="font-heading text-2xl font-bold">Quality Commitment</h2>
            </div>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              We verify aggregate grading, sand cleanliness, bedding compaction, and pipe
              jointing alignment at each stage of execution. Every structural chamber and
              pipeline segment is inspected to ensure reliable long-term serviceability.
            </p>
          </SlideReveal>

          <SlideReveal direction="right" className="border border-white/15 bg-white/5 rounded-sm p-8">
            <div className="flex items-center gap-3 mb-4">
              <HardHat className="h-6 w-6 text-[#F59E0B]" />
              <h2 className="font-heading text-2xl font-bold">Workplace Safety</h2>
            </div>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Underground trenching and heavy machinery operations require strict discipline.
              Our sites enforce hard hats, reflective vests, safety boots, trench edge
              barricading, traffic cones, and safe material stacking around active corridors.
            </p>
          </SlideReveal>
        </div>
      </section>

      {/* Scroll-Triggered Journey Timeline */}
      <section className="py-16 lg:py-22 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Chronology"
            title="Company Journey Timeline"
            className="max-w-2xl mb-14"
          />
          <AnimatedTimeline light />
        </div>
      </section>
    </>
  );
}
