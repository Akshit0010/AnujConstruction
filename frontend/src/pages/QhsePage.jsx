import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  HardHat,
  Info,
  Leaf,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { SectionHeading, SlideReveal } from '../components/motion/MotionPrimitives';

const QHSE_PRACTICES = [
  {
    icon: CheckCircle2,
    title: 'Quality Workmanship',
    detail:
      'Disciplined setting-out, accurate invert level control, proper mortar/concrete curing, and neat structural finishes across pipeline and manhole packages.',
  },
  {
    icon: HardHat,
    title: 'Mandatory PPE Usage',
    detail:
      'Safety helmets, high-visibility reflective jackets, safety boots, and task-appropriate gloves enforced for site supervisors, fitters, masons, and labour teams.',
  },
  {
    icon: ShieldAlert,
    title: 'Excavation & Trench Safety',
    detail:
      'Edge barricading, warning cones/tape along road corridors, safe spoil setback from trench edges, shoring support in deep cuts, and dewatering coordination.',
  },
  {
    icon: ClipboardCheck,
    title: 'Pipeline Installation Quality',
    detail:
      'Clean bedding preparation, crane-assisted pipe lowering, gasket/joint inspection, alignment checks, and layered backfill compaction.',
  },
  {
    icon: CheckCircle2,
    title: 'Material Inspection',
    detail:
      'Verification of aggregate grading (10/20/40 mm, GSB), river sand cleanliness, and stone dust consistency prior to structural or bedding placement.',
  },
  {
    icon: HardHat,
    title: 'Manhole & Confined-Space Safety',
    detail:
      'Strict entry supervision, ventilation checks before chamber access, ladder/access safety, and secure barricading around open manhole shafts.',
  },
  {
    icon: ShieldCheck,
    title: 'Site Supervision & Reporting',
    detail:
      'Dedicated field supervision conducting pre-work safety briefings and daily progress alignment with principal EPC engineering teams.',
  },
  {
    icon: Leaf,
    title: 'Environmental Responsibility',
    detail:
      'Dust suppression during aggregate handling, prompt trench reinstatement, and responsible disposal of excess excavated material.',
  },
  {
    icon: ClipboardCheck,
    title: 'Project Specification Compliance',
    detail:
      'Execution aligned with principal contractor method statements, client engineering drawings, and statutory site guidelines.',
  },
];

export default function QhsePage() {
  return (
    <>
      <SeoHead
        title="Quality, Health, Safety & Environment (QHSE)"
        description="Anuj Construction Quality, Health, Safety & Environment practices covering trench excavation safety, manhole confined-space protocols, PPE usage, and pipeline workmanship."
        path="/qhse"
      />

      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
            Quality &amp; Field Safety Governance
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-extrabold">
            Quality, Health, Safety &amp; Environment (QHSE)
          </h1>
          <p className="mt-4 max-w-3xl text-slate-300 text-base sm:text-lg leading-relaxed">
            Structured workmanship controls, trench and confined-space safety practices, and
            accountable field supervision for sewerage, water supply, and civil execution.
          </p>
        </div>
      </section>

      <section className="py-14 bg-[#F4F6F8] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="bg-white border border-slate-200 rounded-sm p-5 flex items-start gap-3 text-sm text-slate-700">
            <Info className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
            <p>
              <strong>Transparency Statement:</strong> Below are Anuj Construction&apos;s
              active site quality commitments and implemented field safety practices. We
              strictly distinguish implemented operational practices from third-party
              certifications and do not claim ISO certifications without verified
              documentation.
            </p>
          </div>

          <SectionHeading
            eyebrow="Implemented Practices"
            title="Nine Pillars of Site Quality & Safety"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {QHSE_PRACTICES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <SlideReveal
                  key={item.title}
                  delay={idx * 0.04}
                  className="bg-white border border-slate-200 rounded-sm p-6 shadow-xs"
                >
                  <div className="h-10 w-10 rounded-sm bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">{item.title}</h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.detail}</p>
                </SlideReveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 bg-[#0B1F3A] text-white rounded-sm p-8 sm:p-10">
          <div className="max-w-2xl">
            <h2 className="font-heading text-2xl font-bold">
              Evaluate Our Vendor Qualification &amp; Compliance Records
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Procurement teams can review published registrations or request restricted vendor
              credential packages directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/credentials"
              className="inline-flex items-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-sm"
            >
              <span>View Credentials</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
