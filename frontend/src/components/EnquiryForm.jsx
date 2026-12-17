import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Send, AlertCircle } from 'lucide-react';
import { api } from '../api/client';

const DEFAULT_SERVICES = [
  'Sewer Pipeline Construction',
  'Water Supply Pipeline Construction',
  'Manhole Construction & Installation',
  'Pipeline Laying and Installation',
  'Civil Infrastructure Development',
  'Construction Material Supply',
];

export default function EnquiryForm({
  initialService = '',
  initialScope = '',
  compact = false,
}) {
  const [form, setForm] = useState({
    full_name: '',
    company_name: '',
    email: '',
    phone_number: '',
    project_location: '',
    required_service: initialService || DEFAULT_SERVICES[0],
    estimated_quantity_scope: initialScope || '',
    message: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (initialService) {
      setForm((prev) => ({ ...prev, required_service: initialService }));
    }
  }, [initialService]);

  useEffect(() => {
    if (initialScope) {
      setForm((prev) => ({ ...prev, estimated_quantity_scope: initialScope }));
    }
  }, [initialScope]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.message.trim().length < 10) {
      setErrorMsg('Please enter at least 10 characters in Project Details / Message.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const response = await api.submitEnquiry(form);
      setSubmitResult(response);
      setForm({
        full_name: '',
        company_name: '',
        email: '',
        phone_number: '',
        project_location: '',
        required_service: initialService || DEFAULT_SERVICES[0],
        estimated_quantity_scope: initialScope || '',
        message: '',
        website: '',
      });
    } catch (err) {
      setErrorMsg(
        err.message || 'Unable to submit your enquiry. Please verify all required fields.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitResult) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="bg-emerald-50 border border-emerald-200 rounded-sm p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-heading text-lg font-bold text-[#0B1F3A]">
              Business Enquiry Received (Ref #{submitResult.reference_id})
            </h3>
            <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
              Thank you for contacting ANUJ CONSTRUCTION. Your project or material quotation
              enquiry has been received and recorded under reference #{submitResult.reference_id}.
              Our contracting and estimation team will review your requirements and respond
              shortly.
            </p>
            <button
              type="button"
              onClick={() => setSubmitResult(null)}
              className="mt-4 inline-flex items-center text-xs font-bold uppercase tracking-wider text-[#0B1F3A] border border-[#0B1F3A]/30 px-4 py-2 rounded-sm hover:bg-[#0B1F3A] hover:text-white transition-colors cursor-pointer"
            >
              Submit Another Enquiry
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Hidden anti-spam honeypot field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="enquiry-website">Website</label>
        <input
          id="enquiry-website"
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

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="full_name"
            required
            value={form.full_name}
            onChange={handleChange}
            placeholder="Your full name"
            className="w-full rounded-sm border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0B1F3A] focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
            Company / Organization
          </label>
          <input
            type="text"
            name="company_name"
            value={form.company_name}
            onChange={handleChange}
            placeholder="Firm or EPC company name"
            className="w-full rounded-sm border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0B1F3A] focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
            Email Address <span className="text-red-600">*</span>
          </label>
          <input
            type="email"
            name="email"
            required
            value={form.email}
            onChange={handleChange}
            placeholder="name@company.com"
            className="w-full rounded-sm border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0B1F3A] focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
            Phone Number <span className="text-red-600">*</span>
          </label>
          <input
            type="tel"
            name="phone_number"
            required
            value={form.phone_number}
            onChange={handleChange}
            placeholder="+91 98XXXXXXXX"
            className="w-full rounded-sm border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0B1F3A] focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
            Project Location <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="project_location"
            required
            value={form.project_location}
            onChange={handleChange}
            placeholder="City / District, State"
            className="w-full rounded-sm border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0B1F3A] focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
            Required Service <span className="text-red-600">*</span>
          </label>
          <select
            name="required_service"
            required
            value={form.required_service}
            onChange={handleChange}
            className="w-full rounded-sm border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0B1F3A] focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]"
          >
            {DEFAULT_SERVICES.map((svc) => (
              <option key={svc} value={svc}>
                {svc}
              </option>
            ))}
            <option value="Business Partnership / Joint Execution">
              Business Partnership / Joint Execution
            </option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
          Estimated Quantity or Project Scope
        </label>
        <input
          type="text"
          name="estimated_quantity_scope"
          value={form.estimated_quantity_scope}
          onChange={handleChange}
          placeholder="e.g., 600 mm / 800 mm pipeline length, or material volume in MT/Cubic Meters"
          className="w-full rounded-sm border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0B1F3A] focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
          Project Details / Message <span className="text-red-600">*</span>
        </label>
        <textarea
          name="message"
          rows={compact ? 3 : 4}
          required
          value={form.message}
          onChange={handleChange}
          placeholder="Describe site conditions, timeline, or material delivery requirements..."
          className="w-full rounded-sm border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0B1F3A] focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]"
        />
      </div>

      <motion.button
        type="submit"
        disabled={submitting}
        whileHover={{ scale: 1.015 }}
        whileTap={{ scale: 0.985 }}
        className="group inline-flex items-center justify-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] disabled:opacity-60 text-white font-bold text-sm px-6 py-3 rounded-sm transition-colors w-full sm:w-auto cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
      >
        <Send className="h-4 w-4 text-[#F59E0B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        <span>{submitting ? 'Submitting Enquiry...' : 'Submit Business Enquiry'}</span>
      </motion.button>
    </form>
  );
}

