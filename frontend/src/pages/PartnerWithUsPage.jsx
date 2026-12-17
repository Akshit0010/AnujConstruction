import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  FileDown,
  FileSpreadsheet,
  Handshake,
  Mail,
  Send,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import { api } from '../api/client';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';
import CopyTextButton from '../components/CopyTextButton';

const WORK_TYPES = [
  'Sewer Pipeline Construction',
  'Water Supply Pipeline Construction',
  'Manhole Construction & Installation',
  'Large-Diameter Pipeline Laying',
  'Civil Infrastructure Works',
  'Construction Material Supply',
  'Infrastructure Subcontracting',
  'Skilled Labour Contracting',
];

const FALLBACK_CONTRACT_MODELS = [
  'Pipeline Execution Subcontracting',
  'Manhole Construction Contracts',
  'Item-Rate Contracts',
  'Labour-Only Contracts',
  'Material Supply Contracts',
  'To Be Discussed',
];

export default function PartnerWithUsPage() {
  const { settings } = useSite();
  const [searchParams] = useSearchParams();
  const rawType = searchParams.get('type');
  const rawIntent = searchParams.get('intent');
  const initialType =
    rawType ||
    (rawIntent === 'subcontracting'
      ? 'partnership'
      : rawIntent === 'credentials'
      ? 'vendor_credentials'
      : 'tender');
  const initialContract = searchParams.get('contract') || '';
  const initialScope = searchParams.get('scope') || '';

  const selectPortalIntent = (typeValue, focusBoq = false) => {
    setForm((prev) => ({ ...prev, enquiry_type: typeValue }));
    const el = document.getElementById(focusBoq ? 'boq-upload-section' : 'partner-enquiry-form');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const [contractOptions, setContractOptions] = useState(FALLBACK_CONTRACT_MODELS);
  const [form, setForm] = useState({
    enquiry_type: initialType,
    company_name: '',
    full_name: '',
    designation: '',
    email: '',
    phone_number: '',
    project_name: '',
    project_location: '',
    tender_reference: '',
    required_service: WORK_TYPES[0],
    contract_model: initialContract || FALLBACK_CONTRACT_MODELS[0],
    pipeline_diameter: '',
    estimated_pipeline_length: '',
    estimated_manholes: '',
    expected_mobilization_date: '',
    bid_submission_deadline: '',
    message: '',
    estimated_quantity_scope: initialScope,
    website: '',
  });
  const [boqFile, setBoqFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const profileUrl = settings.company_profile_pdf_url || '/api/company-profile.pdf';

  useEffect(() => {
    api
      .getContractModels()
      .then((models) => {
        if (Array.isArray(models) && models.length > 0) {
          const names = [...models.map((m) => m.title), 'To Be Discussed'];
          setContractOptions(names);
          if (!initialContract) {
            setForm((prev) => ({ ...prev, contract_model: names[0] }));
          }
        }
      })
      .catch(() => {});
  }, [initialContract]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.message.trim().length < 10) {
      setErrorMsg('Please describe the Scope of Work (minimum 10 characters).');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        fd.append(k, v || '');
      });
      if (boqFile) {
        fd.append('boq_document', boqFile);
      }
      const res = await api.submitEnquiry(fd, true);
      setSubmitResult(res);
      setBoqFile(null);
    } catch (err) {
      setErrorMsg(
        err.message || 'Unable to submit tender enquiry. Please verify required fields and file format.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Partner With Anuj Construction — Tender & Subcontracting Portal"
        description="Tender invitation, BOQ upload, and work package enquiry portal for EPC companies, infrastructure developers, and project management teams."
        path="/partner-with-us"
      />

      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
              Tender &amp; Business Partnership Portal
            </p>
            <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-extrabold">
              Partner With Anuj Construction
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
              onClick={() => selectPortalIntent('vendor_credentials')}
              className="inline-flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] font-bold text-xs px-4 py-3 rounded-sm transition-colors cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Request Vendor Credentials</span>
            </button>
            <button
              type="button"
              onClick={() => selectPortalIntent('tender')}
              className="inline-flex items-center gap-1.5 border border-white/40 hover:bg-white/10 text-white font-semibold text-xs px-4 py-3 rounded-sm transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Invite Us for a Tender</span>
            </button>
            <button
              type="button"
              onClick={() => selectPortalIntent('tender', true)}
              className="inline-flex items-center gap-1.5 border border-white/40 hover:bg-white/10 text-white font-semibold text-xs px-4 py-3 rounded-sm transition-colors cursor-pointer"
            >
              <UploadCloud className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Submit Your BOQ</span>
            </button>
            <button
              type="button"
              onClick={() => selectPortalIntent('partnership')}
              className="inline-flex items-center gap-1.5 border border-white/40 hover:bg-white/10 text-white font-semibold text-xs px-4 py-3 rounded-sm transition-colors cursor-pointer"
            >
              <Handshake className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Discuss Subcontracting Opportunities</span>
            </button>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-[#F59E0B] text-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#0B1F3A] font-bold text-xs px-4 py-3 rounded-sm transition-colors"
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
                        <dt className="text-[10px] font-bold uppercase text-slate-500">GSTIN (Regular)</dt>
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
                        Registered Udyam NIC Activities ({settings.udyam_classification_date || '14 December 2026'})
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
                Procurement &amp; Tender Desk
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every tender invitation, RFQ, BOQ package, or vendor credential request is
                logged with a tracking reference and routed directly to our estimation desk at{' '}
                <strong>{settings.email || 'anujconstruction0@gmail.com'}</strong>.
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
              <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1.5">
                <p className="font-bold text-[#0B1F3A]">Supported Attachments:</p>
                <p>PDF, XLSX, XLS, DOCX, DOC (Max 15 MB) stored in restricted access storage.</p>
              </div>
            </div>
          </div>

          {/* Tender Invitation & Work Package Form */}
          <div
            id="partner-enquiry-form"
            className="lg:col-span-8 bg-white border border-slate-200 rounded-sm p-6 sm:p-8 shadow-xs"
          >
            {submitResult ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-emerald-50 border border-emerald-200 rounded-sm p-6 sm:p-8"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-heading text-xl font-bold text-[#0B1F3A]">
                      Tender / Work Package Enquiry Recorded (Ref #{submitResult.reference_id})
                    </h2>
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                      Thank you for engaging ANUJ CONSTRUCTION. Your tender / work package
                      submission has been securely recorded under reference{' '}
                      <strong>#{submitResult.reference_id}</strong>. Our engineering and
                      contracting team will review your BOQ/scope and respond shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitResult(null)}
                      className="mt-5 inline-flex items-center text-xs font-bold uppercase tracking-wider text-[#0B1F3A] border border-[#0B1F3A]/30 px-4 py-2 rounded-sm hover:bg-[#0B1F3A] hover:text-white transition-colors cursor-pointer"
                    >
                      Submit Another Work Package
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="border-b border-slate-200 pb-4">
                  <h2 className="font-heading text-2xl font-bold text-[#0B1F3A]">
                    Tender Invitation &amp; Work Package Enquiry
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Provide project specifications, pipeline/manhole estimates, and optional BOQ
                    or tender documents.
                  </p>
                </div>

                {/* Hidden Honeypot */}
                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={handleChange}
                  />
                </div>

                {errorMsg && (
                  <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-800 text-sm p-3.5 rounded-sm">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Submission Purpose
                    </label>
                    <select
                      name="enquiry_type"
                      value={form.enquiry_type}
                      onChange={handleChange}
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    >
                      <option value="tender">Tender / Work Package Invitation</option>
                      <option value="partnership">Business Partnership / Subcontracting</option>
                      <option value="vendor_credentials">Vendor Credentials Request</option>
                      <option value="quote">Project / Material Quotation</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Company Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      name="company_name"
                      required
                      value={form.company_name}
                      onChange={handleChange}
                      placeholder="EPC / Infrastructure Company"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Contact Person <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      name="full_name"
                      required
                      value={form.full_name}
                      onChange={handleChange}
                      placeholder="Full name"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Designation
                    </label>
                    <input
                      type="text"
                      name="designation"
                      value={form.designation}
                      onChange={handleChange}
                      placeholder="e.g. Project Manager / Procurement Head"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Official Business Email <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="name@company.com"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Mobile Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone_number"
                      required
                      value={form.phone_number}
                      onChange={handleChange}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Project Name
                    </label>
                    <input
                      type="text"
                      name="project_name"
                      value={form.project_name}
                      onChange={handleChange}
                      placeholder="Project / Scheme name"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Project Location <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      name="project_location"
                      required
                      value={form.project_location}
                      onChange={handleChange}
                      placeholder="City / District, State"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Tender or RFQ Reference
                    </label>
                    <input
                      type="text"
                      name="tender_reference"
                      value={form.tender_reference}
                      onChange={handleChange}
                      placeholder="RFQ / NIT / Work Package No."
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Type of Work <span className="text-red-600">*</span>
                    </label>
                    <select
                      name="required_service"
                      value={form.required_service}
                      onChange={handleChange}
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    >
                      {WORK_TYPES.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Contract Model
                    </label>
                    <select
                      name="contract_model"
                      value={form.contract_model}
                      onChange={handleChange}
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    >
                      {contractOptions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Pipeline Diameter
                    </label>
                    <input
                      type="text"
                      name="pipeline_diameter"
                      value={form.pipeline_diameter}
                      onChange={handleChange}
                      placeholder="e.g. 600 mm, 800 mm"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Estimated Pipeline Length
                    </label>
                    <input
                      type="text"
                      name="estimated_pipeline_length"
                      value={form.estimated_pipeline_length}
                      onChange={handleChange}
                      placeholder="e.g. 1.5 km / 1500 m"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Estimated Number of Manholes
                    </label>
                    <input
                      type="text"
                      name="estimated_manholes"
                      value={form.estimated_manholes}
                      onChange={handleChange}
                      placeholder="e.g. 25 chambers"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Expected Mobilization Date
                    </label>
                    <input
                      type="text"
                      name="expected_mobilization_date"
                      value={form.expected_mobilization_date}
                      onChange={handleChange}
                      placeholder="e.g. Next month / DD-MM-YYYY"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Bid Submission Deadline
                    </label>
                    <input
                      type="text"
                      name="bid_submission_deadline"
                      value={form.bid_submission_deadline}
                      onChange={handleChange}
                      placeholder="e.g. DD-MM-YYYY"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Scope of Work <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    name="message"
                    rows={4}
                    required
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Describe pipeline scope, depth, manhole specifications, material supply responsibilities, or tender instructions..."
                    className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div id="boq-upload-section">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    BOQ or Tender Document Upload (PDF, XLSX, DOCX &bull; Max 15 MB)
                  </label>
                  <label className="flex items-center gap-3 border border-dashed border-slate-300 rounded-sm p-3.5 cursor-pointer hover:border-[#0B1F3A] bg-slate-50">
                    <UploadCloud className="h-5 w-5 text-[#F59E0B] shrink-0" />
                    <span className="text-xs text-slate-600 truncate">
                      {boqFile ? boqFile.name : 'Attach BOQ / RFQ / Tender File (optional)...'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.xlsx,.xls,.docx,.doc"
                      onChange={(e) => setBoqFile(e.target.files?.[0] || null)}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Additional Requirements
                  </label>
                  <input
                    type="text"
                    name="estimated_quantity_scope"
                    value={form.estimated_quantity_scope}
                    onChange={handleChange}
                    placeholder="Any special site conditions, safety pre-qualification, or vendor registration notes"
                    className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  className="group inline-flex items-center justify-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] disabled:opacity-60 text-white font-bold text-sm px-7 py-3.5 rounded-sm transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4 text-[#F59E0B]" />
                  <span>
                    {submitting ? 'Submitting Work Package...' : 'Submit Tender / Work Package Enquiry'}
                  </span>
                </motion.button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
