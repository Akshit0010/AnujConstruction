import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Building2,
  Compass,
  Droplets,
  FileDown,
  FileSpreadsheet,
  Hammer,
  Handshake,
  HardHat,
  PackageCheck,
  ShieldCheck,
  UploadCloud,
  Wrench,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SectionHeading } from './motion/MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

const NIC_ICON_MAP = {
  '41001': Building2,
  '42205': Wrench,
  '43123': Hammer,
  '46632': PackageCheck,
  '42204': Droplets,
  '42203': Compass,
};

const CORE_SERVICES_HIGHLIGHT = [
  'Sewer Pipeline Construction',
  'Water Pipeline Construction',
  'Manhole Construction',
  'Underground Pipeline Execution',
  'Excavation and Earthwork',
  'Construction Material Supply',
  'Infrastructure Subcontracting',
];

const DEFAULT_NIC_ACTIVITIES = [
  { code: '41001', activity: 'Construction of Buildings' },
  { code: '42205', activity: 'Construction and Repair of Sewer Systems' },
  { code: '43123', activity: 'Excavation, Earthwork, Site Preparation and Trench Digging' },
  { code: '46632', activity: 'Wholesale of Construction Materials' },
  { code: '42204', activity: 'Construction and Maintenance of Water Pipelines' },
  { code: '42203', activity: 'Construction of Long-Distance and Urban Pipelines' },
];

export default function RegisteredActivitiesSection({
  compact = false,
  showConversionBar = true,
  className = '',
}) {
  const { settings } = useSite();
  const reduced = useReducedMotion();
  const sectionRef = useRef(null);

  const profileUrl = settings.company_profile_pdf_url || '/api/company-profile.pdf';
  const activities =
    Array.isArray(settings.registered_nic_activities) &&
    settings.registered_nic_activities.length > 0
      ? settings.registered_nic_activities
      : DEFAULT_NIC_ACTIVITIES;

  useEffect(() => {
    if (reduced || !sectionRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.nic-activity-card',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.48,
          stagger: 0.06,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            once: true,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced, activities.length]);

  if (settings.show_udyam_publicly === false) return null;

  return (
    <section
      ref={sectionRef}
      className={`py-14 lg:py-20 bg-white border-y border-slate-200 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <SectionHeading
            eyebrow={`Udyam Registration ${settings.udyam_number || 'UDYAM-UP-09-0010541'} • Updated ${
              settings.udyam_classification_date || '14 December 2026'
            }`}
            title="Registered Business Activities & Technical Capabilities"
            subtitle="Officially listed NIC classification activities on our Udyam Registration Certificate paired with Anuj Construction's field infrastructure execution services."
          />
          <Link
            to="/credentials"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B1F3A] hover:text-[#D97706] shrink-0"
          >
            <ShieldCheck className="h-4 w-4 text-[#F59E0B]" />
            <span>View Statutory Certificates</span>
          </Link>
        </div>

        {/* Six Officially Listed NIC Codes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {activities.map((item) => {
            const Icon = NIC_ICON_MAP[item.code] || HardHat;
            return (
              <motion.article
                key={item.code}
                whileHover={reduced ? undefined : { y: -3 }}
                className="nic-activity-card group bg-[#F4F6F8] border border-slate-200 hover:border-[#0B1F3A]/40 rounded-sm p-5 flex items-start gap-4 transition-all shadow-2xs hover:shadow-md"
              >
                <div className="h-11 w-11 rounded-sm bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#D97706] bg-amber-100/80 px-2 py-0.5 rounded-sm">
                    NIC Code {item.code}
                  </span>
                  <h3 className="mt-1.5 font-heading text-base font-bold text-[#0B1F3A] leading-snug">
                    {item.activity}
                  </h3>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Core Execution Services Strip */}
        {!compact && (
          <div className="bg-[#0B1F3A] text-white rounded-sm p-6 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F59E0B]">
                Core Field Execution Scope
              </p>
              <span className="text-xs text-slate-300">
                600 mm &amp; 800 mm Pipeline Execution &bull; Uttar Pradesh &amp; Pan-India
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {CORE_SERVICES_HIGHLIGHT.map((svc) => (
                <span
                  key={svc}
                  className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-2 rounded-sm text-xs font-semibold text-white"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                  <span>{svc}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Transparent Compliance Disclaimer */}
        <p className="text-xs text-slate-500 leading-relaxed">
          Statutory listing of NIC codes on the Udyam Registration Certificate reflects enterprise
          activity classification only; Anuj Construction makes no claim of unrestricted MSME
          benefits or automatic government tender eligibility.
        </p>

        {/* B2B Conversion CTAs */}
        {showConversionBar && (
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/partner-with-us?intent=tender"
              className="inline-flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] text-xs font-bold uppercase tracking-wider px-4 py-3 rounded-sm transition-colors"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Invite Us for a Tender</span>
            </Link>
            <Link
              to="/partner-with-us?type=vendor_credentials"
              className="inline-flex items-center gap-1.5 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold uppercase tracking-wider px-4 py-3 rounded-sm transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Request Vendor Credentials</span>
            </Link>
            <Link
              to="/partner-with-us?intent=boq"
              className="inline-flex items-center gap-1.5 border border-slate-300 hover:border-[#0B1F3A] text-[#0B1F3A] text-xs font-bold uppercase tracking-wider px-4 py-3 rounded-sm transition-colors"
            >
              <UploadCloud className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Submit Your BOQ</span>
            </Link>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-slate-300 hover:border-[#0B1F3A] text-[#0B1F3A] text-xs font-bold uppercase tracking-wider px-4 py-3 rounded-sm transition-colors"
            >
              <FileDown className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Download Company Profile</span>
            </a>
            <Link
              to="/partner-with-us?intent=subcontracting"
              className="inline-flex items-center gap-1.5 border border-slate-300 hover:border-[#0B1F3A] text-[#0B1F3A] text-xs font-bold uppercase tracking-wider px-4 py-3 rounded-sm transition-colors"
            >
              <Handshake className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Discuss Subcontracting Opportunities</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
