import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Award,
  Building2,
  CalendarCheck2,
  ExternalLink,
  FileCheck2,
  FileDown,
  FolderLock,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../api/client';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';
import CopyTextButton from '../components/CopyTextButton';
import RegisteredActivitiesSection from '../components/RegisteredActivitiesSection';

gsap.registerPlugin(ScrollTrigger);

export default function CredentialsPage() {
  const { settings } = useSite();
  const [certs, setCerts] = useState([]);
  const [references, setReferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const cardsContainerRef = useRef(null);
  const reduced = useReducedMotion();

  const profileUrl = settings.company_profile_pdf_url || '/api/company-profile.pdf';

  useEffect(() => {
    Promise.all([
      api.getCertifications().catch(() => []),
      api.getClientReferences().catch(() => []),
    ])
      .then(([c, r]) => {
        setCerts(c);
        setReferences(r);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (reduced || !cardsContainerRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.credential-card-anim',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: cardsContainerRef.current,
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, cardsContainerRef);
    return () => ctx.revert();
  }, [reduced]);

  const gstPortal = settings.gst_portal_url || 'https://www.gst.gov.in/';
  const udyamPortal = settings.udyam_portal_url || 'https://udyamregistration.gov.in/';

  return (
    <>
      <SeoHead
        title="Built on Trust. Backed by Credentials. | GST & Udyam Registration"
        description="Anuj Construction is a GST-registered proprietorship (09FCSPA6422D1ZM) and Udyam-registered micro enterprise (UDYAM-UP-09-0010541) specializing in sewer pipeline construction, water supply pipelines, and manhole construction."
        path="/credentials"
      />

      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
              EPC Vendor Qualification &amp; Statutory Compliance
            </p>
            <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-extrabold leading-tight">
              Built on Trust. Backed by Credentials.
            </h1>
            <p className="mt-4 max-w-3xl text-slate-300 text-base sm:text-lg leading-relaxed">
              Anuj Construction is a GST-registered proprietorship and Udyam-registered micro
              enterprise specializing in infrastructure execution, sewer pipeline construction,
              water supply pipelines and manhole construction.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <Link
              to="/partner-with-us?type=vendor_credentials"
              className="group inline-flex items-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] font-bold text-xs uppercase tracking-wider px-5 py-3.5 rounded-sm transition-colors"
            >
              <span>Request Vendor Credentials</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/35 text-white hover:bg-white/10 font-bold text-xs uppercase tracking-wider px-4 py-3.5 rounded-sm transition-colors"
            >
              <FileDown className="h-4 w-4 text-[#F59E0B]" />
              <span>Download Company Profile</span>
            </a>
          </div>
        </div>
      </section>

      <section ref={cardsContainerRef} className="py-14 lg:py-20 bg-[#F4F6F8] min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Primary Statutory Registration Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
            {/* Card 1: GST Registration */}
            {settings.show_gst_publicly !== false && (
              <article className="credential-card-anim group bg-white border-2 border-[#0B1F3A]/15 hover:border-[#F59E0B] rounded-sm p-6 sm:p-7 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <motion.div
                      whileHover={reduced ? undefined : { scale: 1.08, rotate: -3 }}
                      className="h-11 w-11 rounded-sm bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center shrink-0"
                    >
                      <FileCheck2 className="h-5 w-5" />
                    </motion.div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#F59E0B]">
                        Goods &amp; Services Tax (India)
                      </span>
                      <h2 className="font-heading text-xl font-extrabold text-[#0B1F3A]">
                        GST Registration
                      </h2>
                    </div>
                  </div>
                  {settings.gst_status_verified && settings.gst_verified_status_text ? (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-sm bg-emerald-100 text-emerald-800 shrink-0">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {settings.gst_verified_status_text}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-sm bg-slate-100 text-slate-700 shrink-0">
                      Registered (Verify Online)
                    </span>
                  )}
                </div>

                {settings.gstin && (
                  <div className="mt-5 bg-[#F4F6F8] border border-slate-200 rounded-sm p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                        GSTIN
                      </span>
                      <span className="font-heading text-lg sm:text-xl font-extrabold tracking-wide text-[#0B1F3A]">
                        {settings.gstin}
                      </span>
                    </div>
                    <CopyTextButton text={settings.gstin} label="Copy GSTIN" />
                  </div>
                )}

                <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm flex-1">
                  <div>
                    <dt className="text-xs text-slate-500">Registered Trade Name</dt>
                    <dd className="font-semibold text-[#0B1F3A]">
                      {settings.gst_trade_name || settings.company_name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Legal Name</dt>
                    <dd className="font-semibold text-[#0B1F3A]">
                      {settings.gst_legal_name || settings.legal_name || 'ANUJ'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Registration Date</dt>
                    <dd className="font-semibold text-[#0B1F3A]">
                      {settings.gst_registration_date || '22 May 2023'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Registration Type</dt>
                    <dd className="font-semibold text-[#0B1F3A]">
                      {settings.gst_registration_type || 'Regular'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Constitution of Business</dt>
                    <dd className="font-semibold text-[#0B1F3A]">
                      {settings.gst_constitution || 'Proprietorship'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Registration State &amp; Jurisdiction</dt>
                    <dd className="font-semibold text-[#0B1F3A]">
                      {settings.gst_state || 'Uttar Pradesh'} &bull;{' '}
                      {settings.gst_jurisdiction || 'Baraut Sector-1'}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[11px] text-slate-500">
                    {settings.gst_status_verified && settings.gst_status_last_checked
                      ? `Verification check recorded: ${settings.gst_status_last_checked}`
                      : 'Check current filing & registration status directly on gst.gov.in.'}
                  </p>
                  <a
                    href={gstPortal}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-sm transition-colors"
                  >
                    <span>Verify GST Registration</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#F59E0B]" />
                  </a>
                </div>
              </article>
            )}

            {/* Card 2: MSME / Udyam Registration */}
            {settings.show_udyam_publicly !== false && (
              <article className="credential-card-anim group bg-white border-2 border-[#0B1F3A]/15 hover:border-[#F59E0B] rounded-sm p-6 sm:p-7 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <motion.div
                      whileHover={reduced ? undefined : { scale: 1.08, rotate: 3 }}
                      className="h-11 w-11 rounded-sm bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center shrink-0"
                    >
                      <Award className="h-5 w-5" />
                    </motion.div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#F59E0B]">
                        Ministry of MSME Registration
                      </span>
                      <h2 className="font-heading text-xl font-extrabold text-[#0B1F3A]">
                        MSME / Udyam Registration
                      </h2>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-sm bg-amber-100 text-[#0B1F3A] shrink-0">
                    {settings.udyam_classification || 'Micro Enterprise'}
                  </span>
                </div>

                {settings.udyam_number && (
                  <div className="mt-5 bg-[#F4F6F8] border border-slate-200 rounded-sm p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                        Udyam Registration Number
                      </span>
                      <span className="font-heading text-lg sm:text-xl font-extrabold tracking-wide text-[#0B1F3A]">
                        {settings.udyam_number}
                      </span>
                    </div>
                    <CopyTextButton text={settings.udyam_number} label="Copy Udyam" />
                  </div>
                )}

                <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm flex-1">
                  <div>
                    <dt className="text-xs text-slate-500">Enterprise Name</dt>
                    <dd className="font-semibold text-[#0B1F3A]">
                      {settings.udyam_enterprise_name || settings.company_name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Enterprise Classification</dt>
                    <dd className="font-semibold text-[#0B1F3A]">
                      {settings.udyam_classification || 'Micro Enterprise'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Classification Year</dt>
                    <dd className="font-semibold text-[#0B1F3A]">
                      {settings.udyam_classification_year || '2026-27'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Certificate / Classification Date</dt>
                    <dd className="font-semibold text-[#0B1F3A]">
                      {settings.udyam_classification_date || '14 December 2026'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Udyam Registration Date</dt>
                    <dd className="font-semibold text-[#0B1F3A]">
                      {settings.udyam_registration_date || '23 May 2023'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Business Commencement Date</dt>
                    <dd className="font-semibold text-[#0B1F3A]">
                      {settings.udyam_commencement_date || '22 May 2023'}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[11px] text-slate-500">
                    {settings.udyam_status_verified && settings.udyam_verified_status_text
                      ? settings.udyam_verified_status_text
                      : 'Verify Udyam registration certificate on the official MSME portal.'}
                  </p>
                  <a
                    href={udyamPortal}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-sm transition-colors"
                  >
                    <span>Verify Udyam Registration</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#F59E0B]" />
                  </a>
                </div>
              </article>
            )}
          </div>

          {/* Secondary Structured Corporate Cards: Business Establishment, Registered Office, Vendor Documentation */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {/* Card 3: Business Establishment */}
            <article className="credential-card-anim bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-sm p-6 shadow-xs transition-all flex flex-col">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="h-10 w-10 rounded-sm bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center shrink-0">
                  <CalendarCheck2 className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#F59E0B]">
                    Legal Entity
                  </span>
                  <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
                    Business Establishment
                  </h2>
                </div>
              </div>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Trade Name</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    {settings.company_name}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Legal Name</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    {settings.legal_name || 'ANUJ'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Constitution</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    {settings.constitution_of_business || 'Proprietorship'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Established</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    {settings.established_date_text || '22 May 2023'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Commencement</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    {settings.commencement_date_text || '22 May 2023'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Jurisdiction</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    {settings.operating_state || 'Uttar Pradesh'}, {settings.country || 'India'}
                  </dd>
                </div>
              </dl>
            </article>

            {/* Card 4: Registered Office */}
            <article className="credential-card-anim bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-sm p-6 shadow-xs transition-all flex flex-col">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="h-10 w-10 rounded-sm bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#F59E0B]">
                    Headquarters
                  </span>
                  <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
                    Registered Office
                  </h2>
                </div>
              </div>
              <div className="mt-4 space-y-3 text-sm flex-1">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Location
                  </p>
                  {settings.show_full_address_publicly !== false && settings.office_address ? (
                    <p className="mt-1 text-slate-700 leading-relaxed">{settings.office_address}</p>
                  ) : (
                    <p className="mt-1 text-slate-700 leading-relaxed">
                      {settings.registered_office_summary ||
                        'Baraut, Baghpat, Uttar Pradesh – 250611'}
                    </p>
                  )}
                </div>

                {settings.show_phone_publicly !== false && settings.phone_number && (
                  <div className="flex items-center gap-2 pt-1">
                    <Phone className="h-4 w-4 text-[#F59E0B] shrink-0" />
                    <a
                      href={`tel:${settings.phone_number.replace(/\s+/g, '')}`}
                      className="font-semibold text-[#0B1F3A] hover:text-[#D97706]"
                    >
                      {settings.phone_number}
                    </a>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#F59E0B] shrink-0" />
                  <a
                    href={`mailto:${settings.email || 'anujconstruction0@gmail.com'}`}
                    className="font-semibold text-[#0B1F3A] hover:text-[#D97706] break-all"
                  >
                    {settings.email || 'anujconstruction0@gmail.com'}
                  </a>
                </div>
              </div>
            </article>

            {/* Card 5: Vendor Documentation */}
            <article className="credential-card-anim bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-sm p-6 shadow-xs transition-all flex flex-col">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="h-10 w-10 rounded-sm bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center shrink-0">
                  <FolderLock className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#F59E0B]">
                    EPC Empanelment
                  </span>
                  <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
                    Vendor Documentation
                  </h2>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-600 leading-relaxed flex-1">
                Original statutory certificates, work orders, and financial capability records are
                stored securely off public directories and shared upon formal vendor onboarding
                requests from EPC procurement teams.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link
                  to="/partner-with-us?type=vendor_credentials"
                  className="inline-flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-sm transition-colors"
                >
                  <span>Request Vendor Credentials</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          </div>

          {/* Registered Business Activities (6 Official NIC Codes) & Technical Capabilities */}
          <RegisteredActivitiesSection className="rounded-sm border border-slate-200 shadow-xs !py-10" />

          {/* Privacy Notice */}
          <div className="bg-white border border-slate-200 rounded-sm p-5 flex items-start gap-3 text-sm text-slate-700">
            <ShieldCheck className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
            <p>
              Original statutory certificates, confidential work orders, proprietor identity, PAN,
              and financial records remain stored securely in private access-controlled storage.
              Procurement departments may submit a formal{' '}
              <Link
                to="/partner-with-us?type=vendor_credentials"
                className="font-bold text-[#0B1F3A] underline"
              >
                Request Vendor Credentials
              </Link>{' '}
              enquiry for verified onboarding packets.
            </p>
          </div>

          {/* Admin-Managed Vendor Documentation Checklist */}
          <div className="space-y-4">
            <h2 className="font-heading text-2xl font-bold text-[#0B1F3A]">
              Statutory &amp; Project Credential Index
            </h2>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-24 bg-white border border-slate-200 rounded-sm animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {certs.map((cert) => (
                  <article
                    key={cert.id}
                    className="bg-white border border-slate-200 rounded-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#F59E0B]">
                          {cert.category_display}
                        </span>
                        {cert.is_published ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-sm bg-emerald-100 text-emerald-800">
                            <FileCheck2 className="h-3 w-3" />
                            Published Record
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-sm bg-slate-100 text-slate-600">
                            <Lock className="h-3 w-3" />
                            Protected / Available on Request
                          </span>
                        )}
                      </div>

                      <h3 className="font-heading text-lg font-bold text-[#0B1F3A]">
                        {cert.title}
                      </h3>

                      {cert.is_published ? (
                        <div className="text-sm text-slate-600 space-y-1">
                          {cert.registration_number && (
                            <p className="flex flex-wrap items-center gap-2">
                              <span>
                                <span className="font-semibold text-[#111827]">Reference No.:</span>{' '}
                                {cert.registration_number}
                              </span>
                              <CopyTextButton
                                text={cert.registration_number}
                                label="Copy"
                                className="py-0.5 px-2"
                              />
                            </p>
                          )}
                          {cert.issuing_authority && (
                            <p>
                              <span className="font-semibold text-[#111827]">Authority:</span>{' '}
                              {cert.issuing_authority}
                            </p>
                          )}
                          {cert.verification_status_note && (
                            <p className="text-xs text-slate-500">
                              <span className="font-semibold">Verification Note:</span>{' '}
                              {cert.verification_status_note}
                            </p>
                          )}
                          {cert.notes && <p className="text-xs text-slate-500">{cert.notes}</p>}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          Held securely in private administrative storage; shared directly during
                          EPC vendor empanelment or tender evaluation.
                        </p>
                      )}
                    </div>

                    {cert.is_published && cert.document_url ? (
                      <a
                        href={cert.document_url}
                        className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-sm shrink-0"
                      >
                        <FileDown className="h-4 w-4 text-[#F59E0B]" />
                        <span>Download Document</span>
                      </a>
                    ) : (
                      <Link
                        to={`/partner-with-us?type=vendor_credentials&scope=${encodeURIComponent(
                          `Requesting Credential Verification: ${cert.title}`
                        )}`}
                        className="inline-flex items-center gap-1.5 border border-slate-300 hover:border-[#0B1F3A] text-[#0B1F3A] text-xs font-bold px-3.5 py-2 rounded-sm shrink-0"
                      >
                        <span>Request Access</span>
                      </Link>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>

          {references.length > 0 && (
            <div className="pt-6 space-y-4">
              <h2 className="font-heading text-2xl font-bold text-[#0B1F3A]">
                Published Client References
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {references.map((ref) => (
                  <div
                    key={ref.id}
                    className="bg-white border border-slate-200 rounded-sm p-6 space-y-2"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#F59E0B]">
                      <Building2 className="h-4 w-4" />
                      <span>{ref.location || 'Infrastructure Project'}</span>
                    </div>
                    <h3 className="font-heading font-bold text-[#0B1F3A]">{ref.client_name}</h3>
                    <p className="text-xs font-semibold text-slate-700">{ref.project_title}</p>
                    {ref.work_scope && (
                      <p className="text-xs text-slate-600">{ref.work_scope}</p>
                    )}
                    {ref.reference_note && (
                      <p className="text-xs text-slate-500 italic">{ref.reference_note}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
