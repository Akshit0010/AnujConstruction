import { useEffect, useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { api } from '../../api/client';

const CATEGORIES = [
  'Site Supervisor',
  'Civil Engineer',
  'Computer Operator',
  'Accountant',
  'Site Staff',
  'Internships',
];

export default function AdminCareersTab({ onStatsChange }) {
  const [vacancies, setVacancies] = useState([]);
  const [applications, setApplications] = useState([]);
  const [jobForm, setJobForm] = useState({
    title: '',
    category: 'Site Supervisor',
    location: 'Ayodhya, Uttar Pradesh',
    employment_type: 'Full-Time',
    experience_required: '',
    qualification: '',
    description: '',
    is_active: true,
  });

  const load = async () => {
    const [v, a] = await Promise.all([api.getAdminVacancies(), api.getAdminApplications()]);
    setVacancies(v);
    setApplications(a);
  };

  useEffect(() => {
    load();
  }, []);

  const handlePublishJob = async (e) => {
    e.preventDefault();
    await api.createVacancy(jobForm);
    setJobForm({
      title: '',
      category: 'Site Supervisor',
      location: 'Ayodhya, Uttar Pradesh',
      employment_type: 'Full-Time',
      experience_required: '',
      qualification: '',
      description: '',
      is_active: true,
    });
    await load();
    onStatsChange?.();
  };

  const toggleVacancy = async (job) => {
    await api.updateVacancy(job.id, { is_active: !job.is_active });
    setVacancies((prev) =>
      prev.map((j) => (j.id === job.id ? { ...j, is_active: !j.is_active } : j))
    );
  };

  const deleteVacancy = async (id) => {
    if (!window.confirm('Delete this job vacancy?')) return;
    await api.deleteVacancy(id);
    setVacancies((prev) => prev.filter((j) => j.id !== id));
  };

  const updateApplicationStatus = async (id, status) => {
    await api.updateApplication(id, { status });
    setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  return (
    <div className="space-y-8">
      {/* Publish Vacancy */}
      <form
        onSubmit={handlePublishJob}
        className="bg-white border border-slate-200 rounded-sm p-6 space-y-4 shadow-xs"
      >
        <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
          Publish New Job Vacancy
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Job Title (e.g. Senior Site Supervisor)"
            value={jobForm.title}
            onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={jobForm.category}
            onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Location"
            value={jobForm.location}
            onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Experience Required"
            value={jobForm.experience_required}
            onChange={(e) =>
              setJobForm({ ...jobForm, experience_required: e.target.value })
            }
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Qualification Required"
            value={jobForm.qualification}
            onChange={(e) => setJobForm({ ...jobForm, qualification: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Employment Type (Full-Time / Contract)"
            value={jobForm.employment_type}
            onChange={(e) => setJobForm({ ...jobForm, employment_type: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <textarea
          rows={2}
          required
          placeholder="Job Responsibilities & Site Scope"
          value={jobForm.description}
          onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
          className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 bg-[#0B1F3A] text-white text-xs font-bold px-5 py-2.5 rounded-sm cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#F59E0B]" />
          <span>Publish Vacancy</span>
        </button>
      </form>

      {/* Vacancies List */}
      <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-3">
        <h3 className="font-heading text-base font-bold text-[#0B1F3A]">
          Managed Job Vacancies ({vacancies.length})
        </h3>
        {vacancies.length === 0 ? (
          <p className="text-sm text-slate-500">No vacancies created yet.</p>
        ) : (
          vacancies.map((job) => (
            <div
              key={job.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-slate-200 p-4 rounded-sm"
            >
              <div>
                <p className="font-heading font-bold text-sm text-[#0B1F3A]">
                  {job.title} ({job.category})
                </p>
                <p className="text-xs text-slate-500">
                  {job.location} &bull; {job.applications_count} applications
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleVacancy(job)}
                  className={`px-3 py-1 text-xs font-bold rounded-sm cursor-pointer ${
                    job.is_active
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {job.is_active ? 'Active' : 'Closed'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteVacancy(job.id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-sm cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Candidate Applications */}
      <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-4">
        <h3 className="font-heading text-base font-bold text-[#0B1F3A]">
          Received Job Applications ({applications.length})
        </h3>
        {applications.length === 0 ? (
          <p className="text-sm text-slate-500">No candidate applications submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <div
                key={app.id}
                className="border border-slate-200 rounded-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-heading font-bold text-[#0B1F3A]">
                    {app.full_name} &mdash; <span className="text-[#D97706]">{app.position}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {app.email} &bull; {app.mobile_number} &bull; Qualification: {app.qualification} &bull;
                    Exp: {app.experience}
                  </p>
                  {app.message && <p className="text-xs text-slate-600 mt-1.5">{app.message}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={app.status}
                    onChange={(e) => updateApplicationStatus(app.id, e.target.value)}
                    className="rounded-sm border border-slate-300 px-2.5 py-1.5 text-xs font-bold"
                  >
                    <option value="new">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  {app.resume_download_url && (
                    <button
                      type="button"
                      onClick={() =>
                        api.downloadWithAuth(
                          app.resume_download_url,
                          `${app.full_name.replace(/\s+/g, '_')}_resume.pdf`
                        )
                      }
                      className="inline-flex items-center gap-1.5 bg-[#0B1F3A] text-white text-xs font-bold px-3 py-1.5 rounded-sm cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5 text-[#F59E0B]" />
                      <span>Resume</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

