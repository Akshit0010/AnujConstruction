import { Link, useSearchParams } from 'react-router-dom';
import {
  ExternalLink,
  FileCheck2,
  FileDown,
  FileSpreadsheet,
  Mail,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';
import CopyTextButton from '../components/CopyTextButton';
import EnquiryForm from '../components/EnquiryForm';

export default function PartnerWithUsPage() {
  const { settings } = useSite();
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') || 'Tender Invitation';
  const initialScope = searchParams.get('scope') || '';

  const profileUrl = settings.company_profile_pdf_url || '/ANUJ_CONSTRUCTION_Company_Profile.pdf';

  const scrollToForm = () => {
    const el = document.getElementById('partner-enquiry-form');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <>
      <SeoHead
        title="Tender Invitation — Partner With Anuj Construction"
        description="Invite Anuj Construction for infrastructure tenders across sewer pipelines, water pipelines, manhole construction, and material supply."
        path="/partner-with-us"
      />

      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
              Tender Invitation Portal
            </p>
            <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-extrabold">
              Invite Us for a Tender
            </h1>
            <p className="mt-4 max-w-3xl text-slate-300 text-base sm:text-lg leading-relaxed">
              We welcome infrastructure developers, EPC contractors and project management
              companies seeking dependable subcontracting and project execution partners for
              sewerage, water supply and civil infrastructure works.
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-2.5">
            <button
              type="button"
              onClick={scrollToForm}
              className="inline-flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] font-bold text-xs px-5 py-3 rounded-sm transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Tender Invitation</span>
            </button>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-[#F59E0B] text-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#0B1F3A] font-bold text-xs px-5 py-3 rounded-sm transition-colors"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Download Company Profile</span>
            </a>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Procurement Desk & Registered Credentials Summary */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200 rounded-sm p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
                <FileCheck2 className="h-4 w-4" />
                <span>Statutory Vendor Profile</span>
              </div>
              <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
                Registered Corporate Credentials
              </h2>
              <dl className="space-y-3 text-xs border-t border-slate-100 pt-3">
                <div>
                  <dt className="text-slate-400 uppercase font-bold">Trade &amp; Legal Name</dt>
                  <dd className="font-semibold text-[#0B1F3A] mt-0.5">
                    {settings.company_name} (Legal: {settings.legal_name || 'ANUJ'}) &bull;{' '}
                    {settings.constitution_of_business || 'Proprietorship'}
                  </dd>
                </div>
                {settings.show_gst_publicly !== false && settings.gstin && (
                  <div className="bg-[#F4F6F8] p-3 rounded-sm border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <dt className="text-[10px] font-bold uppercase text-slate-500">
                          GSTIN (Regular)
                        </dt>
                        <dd className="font-heading text-sm font-extrabold text-[#0B1F3A]">
                          {settings.gstin}
                        </dd>
                      </div>
                      <CopyTextButton text={settings.gstin} label="Copy" />
                    </div>
                    <a
                      href={settings.gst_portal_url || 'https://www.gst.gov.in/'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B1F3A] hover:text-[#D97706]"
                    >
                      <span>Verify GST Registration</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
                {settings.show_udyam_publicly !== false && settings.udyam_number && (
                  <div className="bg-[#F4F6F8] p-3 rounded-sm border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <dt className="text-[10px] font-bold uppercase text-slate-500">
                          Udyam ({settings.udyam_classification || 'Micro Enterprise'})
                        </dt>
                        <dd className="font-heading text-sm font-extrabold text-[#0B1F3A]">
                          {settings.udyam_number}
                        </dd>
                      </div>
                      <CopyTextButton text={settings.udyam_number} label="Copy" />
                    </div>
                    <a
                      href={settings.udyam_portal_url || 'https://udyamregistration.gov.in/'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B1F3A] hover:text-[#D97706]"
                    >
                      <span>Verify Udyam Registration</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
                <div>
                  <dt className="text-slate-400 uppercase font-bold">Registered Office</dt>
                  <dd className="text-slate-700 mt-0.5">
                    {settings.registered_office_summary ||
                      'Baraut, Baghpat, Uttar Pradesh – 250611'}
                  </dd>
                </div>
                {Array.isArray(settings.registered_nic_activities) &&
                  settings.registered_nic_activities.length > 0 && (
                    <div className="pt-2 border-t border-slate-100">
                      <dt className="text-slate-400 uppercase font-bold mb-1.5">
                        Registered Udyam NIC Activities (
                        {settings.udyam_classification_date || '14 December 2026'})
                      </dt>
                      <dd className="space-y-1 text-[11px] text-slate-700">
                        {settings.registered_nic_activities.map((item) => (
                          <div key={item.code} className="flex gap-1.5">
                            <span className="font-mono font-bold text-[#0B1F3A] shrink-0">
                              {item.code}:
                            </span>
                            <span>{item.activity}</span>
                          </div>
                        ))}
                      </dd>
                    </div>
                  )}
              </dl>
              <Link
                to="/credentials"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1F3A] hover:text-[#D97706] underline"
              >
                <span>View Full Corporate Credentials &amp; Certificates</span>
              </Link>
            </div>

            <div className="bg-white border border-slate-200 rounded-sm p-6 space-y-4 shadow-xs">
              <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
                Tender &amp; Procurement Desk
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every tender invitation is logged with a tracking reference and routed directly to
                our team at <strong>{settings.email || 'anujconstruction0@gmail.com'}</strong>.
              </p>
              <div className="pt-2 border-t border-slate-100 text-sm space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Official Website Email
                </p>
                <a
                  href={`mailto:${settings.email || 'anujconstruction0@gmail.com'}`}
                  className="inline-flex items-center gap-2 font-semibold text-[#0B1F3A] hover:text-[#D97706]"
                >
                  <Mail className="h-4 w-4 text-[#F59E0B]" />
                  <span>{settings.email || 'anujconstruction0@gmail.com'}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Tender Invitation Form */}
          <div
            id="partner-enquiry-form"
            className="lg:col-span-8 bg-white border border-slate-200 rounded-sm p-6 sm:p-8 shadow-xs self-start"
          >
            <div className="border-b border-slate-200 pb-4 mb-5">
              <h2 className="font-heading text-2xl font-bold text-[#0B1F3A]">
                Tender Invitation
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Enter your Name, Mobile No, Email, and Location to invite Anuj Construction for a
                tender.
              </p>
            </div>
            <EnquiryForm initialService={initialService} initialScope={initialScope} />
          </div>
        </div>
      </section>
    </>
  );
}
