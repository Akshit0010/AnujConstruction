import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { api } from '../api/client';

/**
 * Simplified Tender Invitation form collecting only Name, Mobile No, Email, and Location.
 */
export default function EnquiryForm({
  initialService = '',
  initialScope = '',
  compact = false,
}) {
  const [form, setForm] = useState({
    full_name: '',
    phone_number: '',
    email: '',
    project_location: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      const payload = {
        enquiry_type: 'tender',
        required_service: initialService || 'Tender Invitation',
        estimated_quantity_scope: initialScope || '',
        full_name: form.full_name.trim(),
        phone_number: form.phone_number.trim(),
        email: form.email.trim(),
        project_location: form.project_location.trim(),
        website: form.website,
      };
      const response = await api.submitEnquiry(payload);
      setSubmitResult(response);
      setForm({
        full_name: '',
        phone_number: '',
        email: '',
        project_location: '',
        website: '',
      });
    } catch (err) {
      setErrorMsg(
        err.message || 'Unable to submit your tender invitation. Please check all fields.'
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
              Tender Invitation Received (Ref #{submitResult.reference_id})
            </h3>
            <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
              Thank you for contacting ANUJ CONSTRUCTION. Your tender invitation has been
              recorded under reference <strong>#{submitResult.reference_id}</strong>. Our
              engineering and contracting team will contact you shortly.
            </p>
            <button
              type="button"
              onClick={() => setSubmitResult(null)}
              className="mt-4 inline-flex items-center text-xs font-bold uppercase tracking-wider text-[#0B1F3A] border border-[#0B1F3A]/30 px-4 py-2 rounded-sm hover:bg-[#0B1F3A] hover:text-white transition-colors cursor-pointer"
            >
              Send Another Tender Invitation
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
        <label htmlFor="tender-website">Website</label>
        <input
          id="tender-website"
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
            Name <span className="text-red-600">*</span>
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
            Mobile No <span className="text-red-600">*</span>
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
            Email <span className="text-red-600">*</span>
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
            Location <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="project_location"
            required
            value={form.project_location}
            onChange={handleChange}
            placeholder="City / District / State"
            className="w-full rounded-sm border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0B1F3A] focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]"
          />
        </div>
      </div>

      <motion.button
        type="submit"
        disabled={submitting}
        whileHover={{ scale: 1.015 }}
        whileTap={{ scale: 0.985 }}
        className="group inline-flex items-center justify-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] disabled:opacity-60 text-white font-bold text-sm px-6 py-3 rounded-sm transition-colors w-full sm:w-auto cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
      >
        <Send className="h-4 w-4 text-[#F59E0B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        <span>{submitting ? 'Submitting Tender Invitation...' : 'Submit Tender Invitation'}</span>
      </motion.button>
    </form>
  );
}
