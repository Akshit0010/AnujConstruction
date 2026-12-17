import { useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, MapPin, UploadCloud, AlertCircle } from 'lucide-react';
import { api } from '../api/client';
import SeoHead from '../components/SeoHead';

const JOB_CATEGORIES = [
  'All',
  'Site Supervisor',
  'Civil Engineer',
  'Computer Operator',
  'Accountant',
  'Site Staff',
  'Internships',
];

const POSITION_OPTIONS = [
  'Site Supervisor',
  'Civil Engineer',
  'Computer Operator',
  'Accountant',
  'Site Staff',
  'Internships',
];

export default function CareersPage() {
  const [vacancies, setVacancies] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    vacancy: '',
    full_name: '',
    email: '',
    mobile_number: '',
    position: 'Site Supervisor',
    qualification: '',
    experience: '',
    message: '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .getVacancies(selectedCategory === 'All' ? '' : selectedCategory)
      .then(setVacancies)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedCategory]);

  const handleSelectVacancy = (job) => {
    setForm((prev) => ({
      ...prev,
      vacancy: String(job.id),
      position: job.title,
    }));
    const el = document.getElementById('application-form');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resumeFile) {
      setErrorMsg('Please attach your resume (PDF, DOC, or DOCX).');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const fd = new FormData();
      if (form.vacancy) fd.append('vacancy', form.vacancy);
      fd.append('full_name', form.full_name);
      fd.append('email', form.email);
      fd.append('mobile_number', form.mobile_number);
      fd.append('position', form.position);
      fd.append('qualification', form.qualification);
      fd.append('experience', form.experience);
      fd.append('message', form.message);
      fd.append('resume', resumeFile);

      await api.submitApplication(fd);
      setSubmitted(true);
      setForm({
        vacancy: '',
        full_name: '',
        email: '',
        mobile_number: '',
        position: 'Site Supervisor',
        qualification: '',
        experience: '',
        message: '',
      });
      setResumeFile(null);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to submit application. Check file type and fields.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Careers"
        description="Join Anuj Construction. Explore active site engineering, supervisor, accountant, and infrastructure field openings across Uttar Pradesh."
        path="/careers"
      />

      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
            Human Resources &amp; Site Teams
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-extrabold">
            Careers at Anuj Construction
          </h1>
          <p className="mt-4 max-w-3xl text-slate-300 text-base sm:text-lg leading-relaxed">
            Build your civil engineering and infrastructure execution career with a growing
            firm committed to field discipline, safety, and timely project delivery.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Active Vacancies */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2 className="font-heading text-2xl font-bold text-[#0B1F3A]">
                Current Openings
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Only active positions published by our administrator are listed below.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {JOB_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-bold uppercase tracking-wider rounded-sm border transition-colors cursor-pointer ${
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
              <div className="space-y-4">
                {[1, 2].map((n) => (
                  <div key={n} className="h-36 bg-white border border-slate-200 rounded-sm animate-pulse" />
                ))}
              </div>
            ) : vacancies.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-sm p-8 space-y-3">
                <div className="flex items-center gap-2.5 text-[#0B1F3A]">
                  <Briefcase className="h-5 w-5 text-[#F59E0B]" />
                  <h3 className="font-heading text-lg font-bold">
                    No Active Vacancies Published Right Now
                  </h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  There are currently no open positions published for this category.
                  Prospective Civil Engineers, Site Supervisors, Accountants, Computer
                  Operators, Site Staff, and Interns may still submit their resume via the
                  application form for upcoming project mobilizations.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {vacancies.map((job) => (
                  <article
                    key={job.id}
                    className="bg-white border border-slate-200 rounded-sm p-6 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#F59E0B]">
                        {job.category} &bull; {job.employment_type}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-[#F59E0B]" />
                        {job.location}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-heading text-xl font-bold text-[#0B1F3A]">
                      {job.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {job.description}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 text-xs text-slate-600">
                      <div className="flex flex-wrap gap-4">
                        {job.experience_required && (
                          <span>
                            <strong>Experience:</strong> {job.experience_required}
                          </span>
                        )}
                        {job.qualification && (
                          <span>
                            <strong>Qualification:</strong> {job.qualification}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectVacancy(job)}
                        className="bg-[#0B1F3A] hover:bg-[#153159] text-white font-bold px-4 py-2 rounded-sm cursor-pointer"
                      >
                        Apply Now
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Job Application Form */}
          <div id="application-form" className="lg:col-span-5">
            <div className="bg-white border border-slate-200 rounded-sm p-6 sm:p-8 shadow-xs">
              <h2 className="font-heading text-2xl font-bold text-[#0B1F3A]">
                Submit Job Application
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Resumes are stored securely and accessible only to authorized administrators.
              </p>

              {submitted ? (
                <div className="mt-6 bg-emerald-50 border border-emerald-200 rounded-sm p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
                    <div>
                      <h3 className="font-heading font-bold text-[#0B1F3A]">
                        Application Submitted Successfully
                      </h3>
                      <p className="mt-1 text-sm text-slate-700">
                        Thank you for applying to ANUJ CONSTRUCTION. Our team will review your
                        resume and contact you if shortlisted.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="mt-4 text-xs font-bold uppercase tracking-wider text-[#0B1F3A] underline cursor-pointer"
                      >
                        Submit Another Application
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  {errorMsg && (
                    <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-800 text-xs p-3 rounded-sm">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                      placeholder="Applicant full name"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                        Email <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="email@example.com"
                        className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                        Mobile Number <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={form.mobile_number}
                        onChange={(e) => setForm({ ...form, mobile_number: e.target.value })}
                        placeholder="10-digit mobile"
                        className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Position <span className="text-red-600">*</span>
                    </label>
                    {vacancies.length > 0 ? (
                      <select
                        value={form.position}
                        onChange={(e) => setForm({ ...form, position: e.target.value })}
                        className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                      >
                        {vacancies.map((v) => (
                          <option key={v.id} value={v.title}>
                            {v.title} ({v.category})
                          </option>
                        ))}
                        {POSITION_OPTIONS.map((p) => (
                          <option key={p} value={p}>
                            General: {p}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <select
                        value={form.position}
                        onChange={(e) => setForm({ ...form, position: e.target.value })}
                        className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                      >
                        {POSITION_OPTIONS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                        Qualification <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={form.qualification}
                        onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                        placeholder="e.g. Diploma / B.Tech Civil"
                        className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                        Experience <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={form.experience}
                        onChange={(e) => setForm({ ...form, experience: e.target.value })}
                        placeholder="e.g. 2 years / Fresher"
                        className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Resume Upload (PDF, DOC, DOCX &bull; Max 5 MB){' '}
                      <span className="text-red-600">*</span>
                    </label>
                    <label className="flex items-center gap-3 border border-dashed border-slate-300 rounded-sm p-3.5 cursor-pointer hover:border-[#0B1F3A] bg-slate-50">
                      <UploadCloud className="h-5 w-5 text-[#F59E0B] shrink-0" />
                      <span className="text-xs text-slate-600 truncate">
                        {resumeFile ? resumeFile.name : 'Choose resume file...'}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                      Message
                    </label>
                    <textarea
                      rows={3}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Brief note on relevant pipeline or site experience..."
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-60 text-[#0B1F3A] font-bold text-sm px-6 py-3 rounded-sm transition-colors cursor-pointer"
                  >
                    {submitting ? 'Submitting Application...' : 'Submit Application'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

