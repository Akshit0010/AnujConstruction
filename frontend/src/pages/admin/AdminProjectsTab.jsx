import { useEffect, useState } from 'react';
import { CheckCircle2, ImagePlus, Plus, RefreshCw, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { api } from '../../api/client';

const PHOTO_CATEGORIES = [
  { value: 'sewer_pipeline', label: 'Sewer Pipeline' },
  { value: 'water_pipeline', label: 'Water Pipeline' },
  { value: 'manhole', label: 'Manhole Construction' },
  { value: 'workforce', label: 'Workforce' },
  { value: 'site_execution', label: 'Site Execution' },
  { value: 'machinery', label: 'Machinery' },
  { value: 'site', label: 'Site Execution (Legacy)' },
  { value: 'pipeline', label: 'Pipeline Installation (Legacy)' },
];

const VIDEO_EXT_RE = /\.(mp4|mov|avi|mkv|webm|flv|wmv|m4v|3gp|mpeg|mpg)$/i;

const EMPTY_PROJECT = {
  title: '',
  location: '',
  status: 'ongoing',
  category: 'Pipeline Infrastructure',
  pipeline_diameters: '',
  start_date_text: '',
  completion_date_text: '',
  client_name: '',
  contract_type: '',
  project_length: '',
  executed_pipeline_length: '',
  number_of_manholes: '',
  manpower_deployed: '',
  machinery_deployed: '',
  work_order_reference: '',
  project_scope: '',
  manhole_works_summary: '',
  is_completion_cert_published: false,
  description: '',
  is_featured: true,
};

export default function AdminProjectsTab({ onStatsChange }) {
  const [projects, setProjects] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [coverFile, setCoverFile] = useState(null);
  const [certFile, setCertFile] = useState(null);
  const [saving, setSaving] = useState(false);

  // Progress update quick-add
  const [updProjectId, setUpdProjectId] = useState('');
  const [updTitle, setUpdTitle] = useState('');
  const [updDate, setUpdDate] = useState('');
  const [updSummary, setUpdSummary] = useState('');

  // Multi-photo upload state (photos only — no video upload)
  const [photoProjectId, setPhotoProjectId] = useState('');
  const [photoCategory, setPhotoCategory] = useState('site_execution');
  const [photoTitlePrefix, setPhotoTitlePrefix] = useState('Site Execution Photograph');
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoDisplayOrder, setPhotoDisplayOrder] = useState(0);
  const [photoHeroSlider, setPhotoHeroSlider] = useState(false);
  const [photoPublished, setPhotoPublished] = useState(true);
  const [photoSafetyApproved, setPhotoSafetyApproved] = useState(false);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [photoError, setPhotoError] = useState('');
  const [photoNotice, setPhotoNotice] = useState('');
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [savingPhotoId, setSavingPhotoId] = useState(null);

  const load = async () => {
    const [p, g] = await Promise.all([api.getAdminProjects(), api.getAdminGallery()]);
    setProjects(p);
    setPhotos(g);
    if (!updProjectId && p.length > 0) setUpdProjectId(String(p[0].id));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        fd.append(k, typeof v === 'boolean' ? String(v) : v);
      });
      if (coverFile) fd.append('cover_image', coverFile);
      if (certFile) fd.append('completion_certificate', certFile);

      if (editingId) {
        await api.updateProject(editingId, fd, true);
      } else {
        await api.createProject(fd, true);
      }
      setForm(EMPTY_PROJECT);
      setEditingId(null);
      setCoverFile(null);
      setCertFile(null);
      await load();
      onStatsChange?.();
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (p) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      location: p.location,
      status: p.status,
      category: p.category,
      pipeline_diameters: p.pipeline_diameters || '',
      start_date_text: p.start_date_text || '',
      completion_date_text: p.completion_date_text || '',
      client_name: p.client_name || '',
      contract_type: p.contract_type || '',
      project_length: p.project_length || '',
      executed_pipeline_length: p.executed_pipeline_length || '',
      number_of_manholes: p.number_of_manholes || '',
      manpower_deployed: p.manpower_deployed || '',
      machinery_deployed: p.machinery_deployed || '',
      work_order_reference: p.work_order_reference || '',
      project_scope: p.project_scope || '',
      manhole_works_summary: p.manhole_works_summary || '',
      is_completion_cert_published: Boolean(p.is_completion_cert_published),
      description: p.description,
      is_featured: p.is_featured,
    });
  };

  const handleQuickStatus = async (p, newStatus) => {
    await api.updateProject(p.id, { status: newStatus });
    await load();
    onStatsChange?.();
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Delete this project record?')) return;
    await api.deleteProject(id);
    await load();
    onStatsChange?.();
  };

  const handleAddUpdate = async (e) => {
    e.preventDefault();
    if (!updProjectId) return;
    await api.createProjectUpdate({
      project: Number(updProjectId),
      title: updTitle,
      update_date_text: updDate,
      summary: updSummary,
    });
    setUpdTitle('');
    setUpdDate('');
    setUpdSummary('');
    await load();
  };

  const handleSelectPhotoFiles = (fileList) => {
    setPhotoError('');
    setPhotoNotice('');
    const picked = Array.from(fileList || []);
    const bad = picked.filter(
      (f) => VIDEO_EXT_RE.test(f.name) || (f.type && f.type.startsWith('video/'))
    );
    if (bad.length > 0) {
      setPhotoError(
        'Video uploads are disabled. Only verified construction photographs (JPG, JPEG, PNG, WEBP) are accepted.'
      );
      setPhotoFiles(picked.filter((f) => !bad.includes(f)));
      return;
    }
    setPhotoFiles(picked);
  };

  const handleUploadPhotos = async (e) => {
    e.preventDefault();
    if (!photoFiles.length) return;
    setPhotoError('');
    setPhotoNotice('');
    setUploadingPhotos(true);
    try {
      for (let i = 0; i < photoFiles.length; i += 1) {
        const fd = new FormData();
        if (photoProjectId) fd.append('project', photoProjectId);
        fd.append('category', photoCategory);
        fd.append(
          'title',
          photoFiles.length > 1 ? `${photoTitlePrefix} (${i + 1})` : photoTitlePrefix
        );
        fd.append('caption', photoCaption);
        fd.append('display_order', String(Number(photoDisplayOrder) + i));
        fd.append('is_placeholder', 'false');
        fd.append('is_hero_slider', String(Boolean(photoHeroSlider)));
        fd.append('is_published', String(Boolean(photoPublished)));
        fd.append('is_safety_approved', String(Boolean(photoSafetyApproved)));
        fd.append('image', photoFiles[i]);
        await api.uploadPhoto(fd);
      }
      setPhotoFiles([]);
      setPhotoCaption('');
      setPhotoNotice('Photograph(s) uploaded. Remember both Publish and Safety Approval must be checked for public visibility.');
      await load();
    } catch (err) {
      setPhotoError(err.message || 'Unable to upload photographs.');
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handlePhotoLocalChange = (id, field, value) => {
    setPhotos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleSavePhotoMeta = async (item) => {
    setSavingPhotoId(item.id);
    setPhotoError('');
    setPhotoNotice('');
    try {
      await api.updatePhoto(item.id, {
        project: item.project ? Number(item.project) : null,
        title: item.title,
        caption: item.caption || '',
        category: item.category,
        display_order: Number(item.display_order) || 0,
        is_hero_slider: Boolean(item.is_hero_slider),
        is_published: Boolean(item.is_published),
        is_safety_approved: Boolean(item.is_safety_approved),
      });
      setPhotoNotice(`Updated "${item.title}".`);
      await load();
    } catch (err) {
      setPhotoError(err.message || 'Unable to save photograph changes.');
    } finally {
      setSavingPhotoId(null);
    }
  };

  const handleReplacePhotoFile = async (item, file) => {
    if (!file) return;
    setPhotoError('');
    setPhotoNotice('');
    if (VIDEO_EXT_RE.test(file.name) || (file.type && file.type.startsWith('video/'))) {
      setPhotoError('Video uploads are disabled. Please select a JPG, PNG, or WEBP photograph.');
      return;
    }
    setSavingPhotoId(item.id);
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('is_placeholder', 'false');
      await api.updatePhoto(item.id, fd, true);
      setPhotoNotice(`Replaced image file for "${item.title}".`);
      await load();
    } catch (err) {
      setPhotoError(err.message || 'Unable to replace photograph file.');
    } finally {
      setSavingPhotoId(null);
    }
  };

  const handleDeletePhoto = async (id) => {
    if (!window.confirm('Delete this site photograph?')) return;
    await api.deletePhoto(id);
    setPhotos((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Add / Edit Project Case Study Form */}
      <form
        onSubmit={handleSaveProject}
        className="bg-white border border-slate-200 rounded-sm p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
              {editingId ? 'Edit Project Case Study' : 'Add New Project Case Study'}
            </h2>
            <p className="text-xs text-slate-500">
              Empty fields stay hidden publicly until verified details are provided here.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_PROJECT);
              }}
              className="text-xs font-semibold text-slate-600 underline cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <input
            type="text"
            required
            placeholder="Project Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Location (City, State)"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </select>

          <input
            type="text"
            required
            placeholder="Category (e.g. Pipeline Infrastructure)"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Client / Principal Contractor Name"
            value={form.client_name}
            onChange={(e) => setForm({ ...form, client_name: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Contract Type (e.g. Item-Rate / Subcontract)"
            value={form.contract_type}
            onChange={(e) => setForm({ ...form, contract_type: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />

          <input
            type="text"
            placeholder="Pipeline Diameters (e.g. 600 mm and 800 mm)"
            value={form.pipeline_diameters}
            onChange={(e) => setForm({ ...form, pipeline_diameters: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Total Pipeline Length (verified)"
            value={form.project_length}
            onChange={(e) => setForm({ ...form, project_length: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Executed Pipeline Length (verified)"
            value={form.executed_pipeline_length}
            onChange={(e) =>
              setForm({ ...form, executed_pipeline_length: e.target.value })
            }
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />

          <input
            type="text"
            placeholder="Number of Manholes (verified)"
            value={form.number_of_manholes}
            onChange={(e) => setForm({ ...form, number_of_manholes: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Start Date (editable)"
            value={form.start_date_text}
            onChange={(e) => setForm({ ...form, start_date_text: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Completion Date (editable)"
            value={form.completion_date_text}
            onChange={(e) => setForm({ ...form, completion_date_text: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />

          <input
            type="text"
            placeholder="Manpower Deployed (verified)"
            value={form.manpower_deployed}
            onChange={(e) => setForm({ ...form, manpower_deployed: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Machinery Deployed (verified)"
            value={form.machinery_deployed}
            onChange={(e) => setForm({ ...form, machinery_deployed: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Work Order Reference"
            value={form.work_order_reference}
            onChange={(e) => setForm({ ...form, work_order_reference: e.target.value })}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <textarea
          rows={3}
          required
          placeholder="Project Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <textarea
            rows={2}
            placeholder="Project Scope (optional)"
            value={form.project_scope}
            onChange={(e) => setForm({ ...form, project_scope: e.target.value })}
            className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Manhole Construction Activities (optional, editable)"
            value={form.manhole_works_summary}
            onChange={(e) => setForm({ ...form, manhole_works_summary: e.target.value })}
            className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-5">
            <label className="font-semibold text-slate-700">
              Cover Image:{' '}
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                className="ml-1"
              />
            </label>
            <label className="font-semibold text-slate-700">
              Completion Certificate (PDF/Img):{' '}
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setCertFile(e.target.files?.[0] || null)}
                className="ml-1"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 font-bold text-[#0B1F3A] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.is_completion_cert_published)}
                onChange={(e) =>
                  setForm({ ...form, is_completion_cert_published: e.target.checked })
                }
              />
              <span>Publish Completion Certificate</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold px-5 py-2.5 rounded-sm cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#F59E0B]" />
            <span>{saving ? 'Saving...' : editingId ? 'Update Project' : 'Save Project'}</span>
          </button>
        </div>
      </form>

      {/* Projects Table */}
      <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-4">
        <h3 className="font-heading text-base font-bold text-[#0B1F3A]">Existing Projects</h3>
        <div className="space-y-3">
          {projects.map((p) => (
            <div
              key={p.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-slate-200 p-4 rounded-sm"
            >
              <div>
                <p className="font-heading font-bold text-[#0B1F3A]">{p.title}</p>
                <p className="text-xs text-slate-500">
                  {p.location} &bull; {p.category}
                  {p.pipeline_diameters ? ` • ${p.pipeline_diameters}` : ''}
                  {p.client_name ? ` • Client: ${p.client_name}` : ''}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={p.status}
                  onChange={(e) => handleQuickStatus(p, e.target.value)}
                  className="rounded-sm border border-slate-300 px-2.5 py-1.5 text-xs font-bold"
                >
                  <option value="completed">Completed</option>
                  <option value="ongoing">Ongoing</option>
                </select>
                <button
                  type="button"
                  onClick={() => handleEditClick(p)}
                  className="px-3 py-1.5 text-xs font-bold border border-slate-300 rounded-sm hover:bg-slate-50 cursor-pointer"
                >
                  Edit Case Study
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteProject(p.id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-sm cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Progress Update */}
      <form
        onSubmit={handleAddUpdate}
        className="bg-white border border-slate-200 rounded-sm p-6 space-y-3 shadow-xs"
      >
        <h3 className="font-heading text-base font-bold text-[#0B1F3A]">
          Add Work Progress Update
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={updProjectId}
            onChange={(e) => setUpdProjectId(e.target.value)}
            className="rounded-sm border border-slate-300 px-3 py-2 text-xs"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Milestone Title"
            value={updTitle}
            onChange={(e) => setUpdTitle(e.target.value)}
            className="rounded-sm border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Date / Status Label (e.g. Ongoing)"
            value={updDate}
            onChange={(e) => setUpdDate(e.target.value)}
            className="rounded-sm border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            placeholder="Factual Progress Summary"
            value={updSummary}
            onChange={(e) => setUpdSummary(e.target.value)}
            className="flex-1 rounded-sm border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="bg-[#0B1F3A] text-white text-xs font-bold px-4 py-2 rounded-sm cursor-pointer shrink-0"
          >
            Post Update
          </button>
        </div>
      </form>

      {/* Multi-Photo Gallery & Slider Manager (Photographs Only) */}
      <form
        onSubmit={handleUploadPhotos}
        className="bg-white border border-slate-200 rounded-sm p-6 space-y-5 shadow-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ImagePlus className="h-5 w-5 text-[#F59E0B]" />
            <div>
              <h3 className="font-heading text-lg font-bold text-[#0B1F3A]">
                Site Photograph &amp; Slider Manager
              </h3>
              <p className="text-xs text-slate-500">
                Upload verified site photographs (JPG, PNG, WEBP only; video uploads disabled).
                Both <strong>Publish</strong> and <strong>Safety Approved</strong> are required for public display.
              </p>
            </div>
          </div>
        </div>

        {photoError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-4 py-2.5 rounded-sm">
            {photoError}
          </div>
        )}
        {photoNotice && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium px-4 py-2.5 rounded-sm flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{photoNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
          <select
            value={photoProjectId}
            onChange={(e) => setPhotoProjectId(e.target.value)}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Unassigned (General Gallery)</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <select
            value={photoCategory}
            onChange={(e) => setPhotoCategory(e.target.value)}
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          >
            {PHOTO_CATEGORIES.filter((c) => !c.value.match(/^(site|pipeline)$/)).map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={photoTitlePrefix}
            onChange={(e) => setPhotoTitlePrefix(e.target.value)}
            placeholder="Photograph Title"
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            value={photoDisplayOrder}
            onChange={(e) => setPhotoDisplayOrder(e.target.value)}
            placeholder="Display Order"
            className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <input
          type="text"
          value={photoCaption}
          onChange={(e) => setPhotoCaption(e.target.value)}
          placeholder="Optional Photograph Caption (e.g., 600 mm HDPE butt-fusion inside braced steel shoring)"
          className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
        />

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp"
              onChange={(e) => handleSelectPhotoFiles(e.target.files)}
              className="text-xs"
            />
            <label className="inline-flex items-center gap-1.5 font-semibold text-[#0B1F3A] cursor-pointer">
              <input
                type="checkbox"
                checked={photoHeroSlider}
                onChange={(e) => setPhotoHeroSlider(e.target.checked)}
              />
              <span>Homepage Slider</span>
            </label>
            <label className="inline-flex items-center gap-1.5 font-semibold text-[#0B1F3A] cursor-pointer">
              <input
                type="checkbox"
                checked={photoPublished}
                onChange={(e) => setPhotoPublished(e.target.checked)}
              />
              <span>Publish</span>
            </label>
            <label className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 cursor-pointer">
              <input
                type="checkbox"
                checked={photoSafetyApproved}
                onChange={(e) => setPhotoSafetyApproved(e.target.checked)}
              />
              <span>Safety Approved</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={uploadingPhotos || photoFiles.length === 0}
            className="inline-flex items-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-50 text-[#0B1F3A] text-xs font-bold px-5 py-2.5 rounded-sm cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            <span>
              {uploadingPhotos
                ? 'Uploading...'
                : `Upload ${photoFiles.length || ''} Photograph(s)`}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 pt-5 border-t border-slate-200">
          {photos.map((item) => {
            const isPublic = item.is_published && item.is_safety_approved;
            return (
              <div
                key={item.id}
                className="border border-slate-200 rounded-sm overflow-hidden bg-[#F4F6F8] flex flex-col"
              >
                <div className="relative aspect-[3/4] max-h-60 w-full bg-[#07162B] overflow-hidden">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-contain"
                  />
                  <span
                    className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider ${
                      isPublic
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 text-amber-300'
                    }`}
                  >
                    <ShieldCheck className="h-3 w-3" />
                    {isPublic ? 'Publicly Visible' : 'Hidden / Pending Approval'}
                  </span>
                  {item.is_placeholder && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-amber-100 text-amber-900 rounded-sm text-[10px] font-bold uppercase">
                      Legacy
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-2.5 text-xs flex-1 flex flex-col">
                  <input
                    type="text"
                    value={item.title || ''}
                    onChange={(e) => handlePhotoLocalChange(item.id, 'title', e.target.value)}
                    placeholder="Title"
                    className="w-full rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-[#0B1F3A]"
                  />
                  <textarea
                    rows={2}
                    value={item.caption || ''}
                    onChange={(e) => handlePhotoLocalChange(item.id, 'caption', e.target.value)}
                    placeholder="Caption"
                    className="w-full rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-slate-600"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={item.project || ''}
                      onChange={(e) =>
                        handlePhotoLocalChange(
                          item.id,
                          'project',
                          e.target.value ? Number(e.target.value) : null
                        )
                      }
                      className="rounded-sm border border-slate-300 bg-white px-2 py-1.5"
                    >
                      <option value="">Unassigned</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                    <select
                      value={item.category}
                      onChange={(e) => handlePhotoLocalChange(item.id, 'category', e.target.value)}
                      className="rounded-sm border border-slate-300 bg-white px-2 py-1.5"
                    >
                      {PHOTO_CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <label className="inline-flex items-center gap-1 text-slate-700">
                      <span>Order:</span>
                      <input
                        type="number"
                        min={0}
                        value={item.display_order ?? 0}
                        onChange={(e) =>
                          handlePhotoLocalChange(item.id, 'display_order', e.target.value)
                        }
                        className="w-16 rounded-sm border border-slate-300 bg-white px-2 py-1"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(item.is_hero_slider)}
                        onChange={(e) =>
                          handlePhotoLocalChange(item.id, 'is_hero_slider', e.target.checked)
                        }
                      />
                      <span>Slider</span>
                    </label>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(item.is_published)}
                        onChange={(e) =>
                          handlePhotoLocalChange(item.id, 'is_published', e.target.checked)
                        }
                      />
                      <span>Publish</span>
                    </label>
                    <label className="inline-flex items-center gap-1 text-emerald-800 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(item.is_safety_approved)}
                        onChange={(e) =>
                          handlePhotoLocalChange(item.id, 'is_safety_approved', e.target.checked)
                        }
                      />
                      <span>Safety OK</span>
                    </label>
                  </div>

                  <div className="pt-2 mt-auto border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B1F3A] hover:text-[#D97706] cursor-pointer">
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Replace File</span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        className="hidden"
                        onChange={(e) => handleReplacePhotoFile(item, e.target.files?.[0])}
                      />
                    </label>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={savingPhotoId === item.id}
                        onClick={() => handleSavePhotoMeta(item)}
                        className="bg-[#0B1F3A] hover:bg-[#153159] disabled:opacity-50 text-white font-bold px-3 py-1.5 rounded-sm cursor-pointer"
                      >
                        {savingPhotoId === item.id ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-sm cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </form>
    </div>
  );
}
