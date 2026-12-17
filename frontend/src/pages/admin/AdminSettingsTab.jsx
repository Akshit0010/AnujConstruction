import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  Lock,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../../api/client';

const BOOLEAN_SETTINGS = new Set([
  'show_phone_publicly',
  'show_full_address_publicly',
  'show_gst_publicly',
  'show_udyam_publicly',
  'gst_status_verified',
  'udyam_status_verified',
]);

const TEXT_SETTINGS_FIELDS = [
  'company_name',
  'legal_name',
  'constitution_of_business',
  'established_date_text',
  'commencement_date_text',
  'operating_state',
  'country',
  'registered_office_summary',
  'company_positioning',
  'tagline',
  'hero_headline',
  'hero_description',
  'established_year',
  'completed_projects_label',
  'ongoing_projects_label',
  'pipeline_capability_label',
  'gstin',
  'gst_trade_name',
  'gst_legal_name',
  'gst_registration_date',
  'gst_registration_type',
  'gst_constitution',
  'gst_state',
  'gst_jurisdiction',
  'gst_portal_url',
  'gst_verified_status_text',
  'gst_status_last_checked',
  'udyam_number',
  'udyam_enterprise_name',
  'udyam_classification',
  'udyam_classification_year',
  'udyam_classification_date',
  'udyam_registration_date',
  'udyam_commencement_date',
  'udyam_portal_url',
  'udyam_verified_status_text',
  'udyam_major_activity_internal',
  'udyam_nic_code_internal',
  'phone_number',
  'whatsapp_number',
  'email',
  'office_address',
  'google_maps_embed_url',
  'business_hours',
];

export default function AdminSettingsTab({ onSettingsSaved }) {
  const [settingsForm, setSettingsForm] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [certs, setCerts] = useState([]);
  const [certFiles, setCertFiles] = useState({});
  const [savingCertId, setSavingCertId] = useState(null);

  const load = async () => {
    const [s, c] = await Promise.all([api.getAdminSettings(), api.getAdminCertifications()]);
    setSettingsForm(s);
    setCerts(c);
  };

  useEffect(() => {
    load();
  }, []);

  const updateField = (field, val) => {
    setSettingsForm((prev) => ({ ...prev, [field]: val }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice('');
    setErrorMsg('');
    try {
      const fd = new FormData();
      TEXT_SETTINGS_FIELDS.forEach((f) => fd.append(f, settingsForm[f] ?? ''));
      BOOLEAN_SETTINGS.forEach((f) => fd.append(f, String(Boolean(settingsForm[f]))));
      fd.append(
        'registered_nic_activities',
        JSON.stringify(settingsForm.registered_nic_activities || [])
      );
      if (logoFile) fd.append('company_logo', logoFile);
      if (bannerFile) fd.append('hero_banner', bannerFile);
      if (pdfFile) fd.append('company_profile_pdf', pdfFile);

      const updated = await api.updateAdminSettings(fd, true);
      setSettingsForm(updated);
      setLogoFile(null);
      setBannerFile(null);
      setPdfFile(null);
      setSavedNotice('Corporate settings, GST/Udyam records & visibility controls saved.');
      onSettingsSaved?.();
    } catch (err) {
      setErrorMsg(err.message || 'Unable to save site settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCert = async (cert) => {
    setSavingCertId(cert.id);
    setSavedNotice('');
    setErrorMsg('');
    try {
      const fd = new FormData();
      fd.append('registration_number', cert.registration_number || '');
      fd.append('issuing_authority', cert.issuing_authority || '');
      fd.append('verification_status_note', cert.verification_status_note || '');
      fd.append('verified_on_text', cert.verified_on_text || '');
      fd.append('notes', cert.notes || '');
      fd.append('is_published', String(Boolean(cert.is_published)));
      if (certFiles[cert.id]) {
        fd.append('document', certFiles[cert.id]);
      }
      const updated = await api.updateCertification(cert.id, fd, true);
      setCerts((prev) => prev.map((c) => (c.id === cert.id ? updated : c)));
      setCertFiles((prev) => {
        const copy = { ...prev };
        delete copy[cert.id];
        return copy;
      });
      setSavedNotice(`Updated "${cert.title}" credential record.`);
    } catch (err) {
      setErrorMsg(err.message || `Unable to update "${cert.title}".`);
    } finally {
      setSavingCertId(null);
    }
  };

  const handleDownloadPrivateCert = async (cert) => {
    await api.downloadWithAuth(
      `/api/admin/certifications/${cert.id}/document/`,
      `${cert.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_document`
    );
  };

  if (!settingsForm) {
    return <div className="h-48 bg-white border border-slate-200 rounded-sm animate-pulse" />;
  }

  return (
    <div className="space-y-8">
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-4 py-3 rounded-sm">
          {errorMsg}
        </div>
      )}
      {savedNotice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-4 py-3 rounded-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Corporate Settings, Contact Visibility, GST & Udyam Management */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white border border-slate-200 rounded-sm p-6 space-y-6 shadow-xs"
      >
        <div>
          <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
            Corporate Identity, GST / Udyam Credentials &amp; Visibility Controls
          </h2>
          <p className="text-xs text-slate-500">
            Manage registration records, public visibility of registered phone &amp; street address,
            homepage copy, and official company documents.
          </p>
        </div>

        {/* Branding & Hero Copy */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Trade Name
            </label>
            <input
              type="text"
              value={settingsForm.company_name || ''}
              onChange={(e) => updateField('company_name', e.target.value)}
              className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Legal Name
            </label>
            <input
              type="text"
              value={settingsForm.legal_name || ''}
              onChange={(e) => updateField('legal_name', e.target.value)}
              className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Constitution of Business
            </label>
            <input
              type="text"
              value={settingsForm.constitution_of_business || ''}
              onChange={(e) => updateField('constitution_of_business', e.target.value)}
              className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Tagline
            </label>
            <input
              type="text"
              value={settingsForm.tagline || ''}
              onChange={(e) => updateField('tagline', e.target.value)}
              className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Established Date
            </label>
            <input
              type="text"
              value={settingsForm.established_date_text || ''}
              onChange={(e) => updateField('established_date_text', e.target.value)}
              className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Business Commencement Date
            </label>
            <input
              type="text"
              value={settingsForm.commencement_date_text || ''}
              onChange={(e) => updateField('commencement_date_text', e.target.value)}
              className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Hero Headline
            </label>
            <input
              type="text"
              value={settingsForm.hero_headline || ''}
              onChange={(e) => updateField('hero_headline', e.target.value)}
              className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Hero Supporting Description
            </label>
            <textarea
              rows={2}
              value={settingsForm.hero_description || ''}
              onChange={(e) => updateField('hero_description', e.target.value)}
              className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Verified Company Statistics */}
        <div className="border-t border-slate-200 pt-4">
          <h3 className="font-heading text-sm font-bold text-[#0B1F3A] mb-3">
            Homepage Statistics Bar
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Established Year"
              value={settingsForm.established_year || ''}
              onChange={(e) => updateField('established_year', e.target.value)}
              className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Completed Projects Label"
              value={settingsForm.completed_projects_label || ''}
              onChange={(e) => updateField('completed_projects_label', e.target.value)}
              className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Ongoing Projects Label"
              value={settingsForm.ongoing_projects_label || ''}
              onChange={(e) => updateField('ongoing_projects_label', e.target.value)}
              className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Pipeline Capability Label"
              value={settingsForm.pipeline_capability_label || ''}
              onChange={(e) => updateField('pipeline_capability_label', e.target.value)}
              className="rounded-sm border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Registered Office & Business Contact Management */}
        <div className="border-t border-slate-200 pt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-sm font-bold text-[#0B1F3A]">
              Registered Office &amp; Business Contact Management
            </h3>
            <div className="flex flex-wrap gap-4 text-xs font-bold text-[#0B1F3A]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settingsForm.show_phone_publicly)}
                  onChange={(e) => updateField('show_phone_publicly', e.target.checked)}
                />
                <span>Show Mobile Number Publicly</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settingsForm.show_full_address_publicly)}
                  onChange={(e) => updateField('show_full_address_publicly', e.target.checked)}
                />
                <span>Show Complete Street Address Publicly</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Registered Mobile Number
              </label>
              <input
                type="text"
                placeholder="+91 XXXXXXXXXX"
                value={settingsForm.phone_number || ''}
                onChange={(e) => updateField('phone_number', e.target.value)}
                className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                WhatsApp Number
              </label>
              <input
                type="text"
                placeholder="+91 ..."
                value={settingsForm.whatsapp_number || ''}
                onChange={(e) => updateField('whatsapp_number', e.target.value)}
                className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Official Website Email
              </label>
              <input
                type="email"
                value={settingsForm.email || ''}
                onChange={(e) => updateField('email', e.target.value)}
                className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Complete Registered Office Address
              </label>
              <input
                type="text"
                value={settingsForm.office_address || ''}
                onChange={(e) => updateField('office_address', e.target.value)}
                className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Footer Summary Office Address
              </label>
              <input
                type="text"
                value={settingsForm.registered_office_summary || ''}
                onChange={(e) => updateField('registered_office_summary', e.target.value)}
                className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Business Hours
              </label>
              <input
                type="text"
                value={settingsForm.business_hours || ''}
                onChange={(e) => updateField('business_hours', e.target.value)}
                className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Google Maps Embed URL
              </label>
              <input
                type="url"
                placeholder="https://..."
                value={settingsForm.google_maps_embed_url || ''}
                onChange={(e) => updateField('google_maps_embed_url', e.target.value)}
                className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* GST Registration Management */}
        <div className="border-t border-slate-200 pt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-sm font-bold text-[#0B1F3A]">
                GST Registration Management
              </h3>
              <p className="text-[11px] text-slate-500">
                Do not enable &ldquo;Status Independently Verified&rdquo; until checked directly on gst.gov.in.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-[#0B1F3A]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settingsForm.show_gst_publicly)}
                  onChange={(e) => updateField('show_gst_publicly', e.target.checked)}
                />
                <span>Show GST Publicly</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-emerald-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settingsForm.gst_status_verified)}
                  onChange={(e) => updateField('gst_status_verified', e.target.checked)}
                />
                <span>GST Status Independently Verified</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                GSTIN
              </label>
              <input
                type="text"
                value={settingsForm.gstin || ''}
                onChange={(e) => updateField('gstin', e.target.value)}
                className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                GST Trade Name
              </label>
              <input
                type="text"
                value={settingsForm.gst_trade_name || ''}
                onChange={(e) => updateField('gst_trade_name', e.target.value)}
                className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                GST Legal Name
              </label>
              <input
                type="text"
                value={settingsForm.gst_legal_name || ''}
                onChange={(e) => updateField('gst_legal_name', e.target.value)}
                className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Registration Date &amp; Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={settingsForm.gst_registration_date || ''}
                  onChange={(e) => updateField('gst_registration_date', e.target.value)}
                  className="rounded-sm border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={settingsForm.gst_registration_type || ''}
                  onChange={(e) => updateField('gst_registration_type', e.target.value)}
                  className="rounded-sm border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                State &amp; Jurisdiction
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={settingsForm.gst_state || ''}
                  onChange={(e) => updateField('gst_state', e.target.value)}
                  className="rounded-sm border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={settingsForm.gst_jurisdiction || ''}
                  onChange={(e) => updateField('gst_jurisdiction', e.target.value)}
                  className="rounded-sm border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Verified Status Text &amp; Check Date
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="e.g. Active"
                  value={settingsForm.gst_verified_status_text || ''}
                  onChange={(e) => updateField('gst_verified_status_text', e.target.value)}
                  className="rounded-sm border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Checked Date"
                  value={settingsForm.gst_status_last_checked || ''}
                  onChange={(e) => updateField('gst_status_last_checked', e.target.value)}
                  className="rounded-sm border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* MSME / Udyam Registration Management */}
        <div className="border-t border-slate-200 pt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-sm font-bold text-[#0B1F3A]">
                MSME / Udyam Registration Management
              </h3>
              <p className="text-[11px] text-slate-500">
                Udyam Major Activity &amp; NIC Code are retained below strictly as internal
                administrative records and never exposed publicly.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-[#0B1F3A]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settingsForm.show_udyam_publicly)}
                  onChange={(e) => updateField('show_udyam_publicly', e.target.checked)}
                />
                <span>Show Udyam Publicly</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-emerald-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settingsForm.udyam_status_verified)}
                  onChange={(e) => updateField('udyam_status_verified', e.target.checked)}
                />
                <span>Udyam Status Verified</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Udyam Registration Number
              </label>
              <input
                type="text"
                value={settingsForm.udyam_number || ''}
                onChange={(e) => updateField('udyam_number', e.target.value)}
                className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Enterprise Classification &amp; Year
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={settingsForm.udyam_classification || ''}
                  onChange={(e) => updateField('udyam_classification', e.target.value)}
                  className="rounded-sm border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={settingsForm.udyam_classification_year || ''}
                  onChange={(e) => updateField('udyam_classification_year', e.target.value)}
                  className="rounded-sm border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Classification &amp; Registration Dates
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={settingsForm.udyam_classification_date || ''}
                  onChange={(e) => updateField('udyam_classification_date', e.target.value)}
                  className="rounded-sm border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={settingsForm.udyam_registration_date || ''}
                  onChange={(e) => updateField('udyam_registration_date', e.target.value)}
                  className="rounded-sm border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-sm p-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
              <Lock className="h-4 w-4 text-amber-700 shrink-0" />
              <span>Internal Admin-Only Udyam Record (Major Activity Retained Private)</span>
            </div>
            <input
              type="text"
              placeholder="Internal Major Activity (e.g. Trading)"
              value={settingsForm.udyam_major_activity_internal || ''}
              onChange={(e) => updateField('udyam_major_activity_internal', e.target.value)}
              className="rounded-sm border border-amber-300 bg-white px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="Primary Internal NIC Code"
              value={settingsForm.udyam_nic_code_internal || ''}
              onChange={(e) => updateField('udyam_nic_code_internal', e.target.value)}
              className="rounded-sm border border-amber-300 bg-white px-3 py-1.5 text-xs font-mono"
            />
          </div>

          <div className="bg-[#F4F6F8] border border-slate-200 rounded-sm p-4 space-y-2.5">
            <p className="text-xs font-bold text-[#0B1F3A]">
              Officially Listed Udyam NIC Business Activities (14 December 2026 Certificate)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {(settingsForm.registered_nic_activities || []).map((act, idx) => (
                <div key={`${act.code}-${idx}`} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={act.code || ''}
                    onChange={(e) => {
                      const next = [...(settingsForm.registered_nic_activities || [])];
                      next[idx] = { ...next[idx], code: e.target.value };
                      updateField('registered_nic_activities', next);
                    }}
                    className="w-24 rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono font-bold text-[#0B1F3A]"
                  />
                  <input
                    type="text"
                    value={act.activity || ''}
                    onChange={(e) => {
                      const next = [...(settingsForm.registered_nic_activities || [])];
                      next[idx] = { ...next[idx], activity: e.target.value };
                      updateField('registered_nic_activities', next);
                    }}
                    className="flex-1 rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* File Uploads: Logo, Banner, Profile PDF */}
        <div className="border-t border-slate-200 pt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Upload Company Logo</label>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Upload Homepage Banner</label>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Replace Company Profile PDF
            </label>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold px-6 py-3 rounded-sm cursor-pointer"
        >
          <Save className="h-4 w-4 text-[#F59E0B]" />
          <span>{saving ? 'Saving Settings...' : 'Save Corporate Settings & Credentials'}</span>
        </button>
      </form>

      {/* Private Certificate Uploads, Replacement & Verification Records */}
      <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
              Private Registration Certificates &amp; Verification Records
            </h2>
            <p className="text-xs text-slate-500">
              Original GST/Udyam certificates and confidential PDFs are stored strictly in private
              server storage outside static directories. Leave &ldquo;Publish Document Publicly&rdquo;
              unchecked to keep originals accessible only to authenticated admins.
            </p>
          </div>
          <div className="flex gap-2 text-xs">
            <a
              href={settingsForm.gst_portal_url || 'https://www.gst.gov.in/'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 border border-slate-300 px-3 py-1.5 rounded-sm font-semibold text-[#0B1F3A] hover:border-[#0B1F3A]"
            >
              <span>GST Portal</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={settingsForm.udyam_portal_url || 'https://udyamregistration.gov.in/'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 border border-slate-300 px-3 py-1.5 rounded-sm font-semibold text-[#0B1F3A] hover:border-[#0B1F3A]"
            >
              <span>Udyam Portal</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="space-y-4">
          {certs.map((cert) => (
            <div
              key={cert.id}
              className="border border-slate-200 rounded-sm p-4 space-y-3 bg-[#F4F6F8]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#F59E0B]" />
                  <p className="font-heading font-bold text-[#0B1F3A]">
                    {cert.title}{' '}
                    <span className="text-xs text-slate-500">({cert.category_display})</span>
                  </p>
                  {cert.has_document && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm bg-emerald-100 text-emerald-800">
                      <FileCheck2 className="h-3 w-3" />
                      Private File Stored
                    </span>
                  )}
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0B1F3A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(cert.is_published)}
                    onChange={(e) =>
                      setCerts((prev) =>
                        prev.map((c) =>
                          c.id === cert.id ? { ...c, is_published: e.target.checked } : c
                        )
                      )
                    }
                  />
                  <span>Publish Publicly</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Registration / Certificate Number"
                  value={cert.registration_number || ''}
                  onChange={(e) =>
                    setCerts((prev) =>
                      prev.map((c) =>
                        c.id === cert.id ? { ...c, registration_number: e.target.value } : c
                      )
                    )
                  }
                  className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Issuing Authority"
                  value={cert.issuing_authority || ''}
                  onChange={(e) =>
                    setCerts((prev) =>
                      prev.map((c) =>
                        c.id === cert.id ? { ...c, issuing_authority: e.target.value } : c
                      )
                    )
                  }
                  className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Status Verification Record (e.g. Checked 14 Dec 2026)"
                  value={cert.verification_status_note || ''}
                  onChange={(e) =>
                    setCerts((prev) =>
                      prev.map((c) =>
                        c.id === cert.id ? { ...c, verification_status_note: e.target.value } : c
                      )
                    )
                  }
                  className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    title="Upload or Replace Private Certificate"
                    onChange={(e) =>
                      setCertFiles({ ...certFiles, [cert.id]: e.target.files?.[0] })
                    }
                    className="text-xs w-full"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                {cert.has_document ? (
                  <button
                    type="button"
                    onClick={() => handleDownloadPrivateCert(cert)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1F3A] hover:text-[#D97706] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Private Stored File</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-500">No private document uploaded yet.</span>
                )}

                <button
                  type="button"
                  disabled={savingCertId === cert.id}
                  onClick={() => handleSaveCert(cert)}
                  className="bg-[#0B1F3A] hover:bg-[#153159] disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-sm cursor-pointer"
                >
                  {savingCertId === cert.id ? 'Updating...' : 'Update / Replace Credential'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
