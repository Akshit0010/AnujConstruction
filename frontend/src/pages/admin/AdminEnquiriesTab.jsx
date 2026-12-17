import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  MailCheck,
  RefreshCw,
  Send,
  Trash2,
} from 'lucide-react';
import { api } from '../../api/client';

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'quotation_submitted', label: 'Quotation Submitted' },
  { value: 'negotiation', label: 'Negotiation' },
  { value: 'work_awarded', label: 'Work Awarded' },
  { value: 'closed', label: 'Closed' },
];

export default function AdminEnquiriesTab({ onStatsChange }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [retryingId, setRetryingId] = useState(null);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [banner, setBanner] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getAdminEnquiries();
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id, status) => {
    await api.updateEnquiry(id, { status });
    setItems((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    onStatsChange?.();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this business enquiry?')) return;
    await api.deleteEnquiry(id);
    setItems((prev) => prev.filter((e) => e.id !== id));
    onStatsChange?.();
  };

  const handleRetryEmail = async (id) => {
    setRetryingId(id);
    setBanner(null);
    try {
      const updated = await api.retryEnquiryEmail(id);
      setItems((prev) => prev.map((e) => (e.id === id ? updated : e)));
      setBanner({
        type: 'success',
        text: `Enquiry #${id} email notification sent successfully.`,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err.message || `Failed to retry email for enquiry #${id}.`,
      });
      await load();
    } finally {
      setRetryingId(null);
    }
  };

  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    setBanner(null);
    try {
      const res = await api.testAdminSmtp();
      setBanner({
        type: 'success',
        text: res.detail || 'SMTP connection verified and test email sent.',
      });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err.message || 'SMTP verification failed. Check backend/.env credentials.',
      });
    } finally {
      setTestingSmtp(false);
    }
  };

  const handleExportCsv = async () => {
    const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
    await api.downloadWithAuth(
      `/api/admin/enquiries/export-csv/${qs}`,
      'anuj_construction_enquiries.csv'
    );
  };

  const visible = items.filter((i) => {
    if (statusFilter && i.status !== statusFilter) return false;
    if (typeFilter && i.enquiry_type !== typeFilter) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#0B1F3A]">
            Tender, Partnership &amp; Quotation Enquiries
          </h2>
          <p className="text-xs text-slate-500">
            Track RFQ statuses, download private BOQ attachments, retry email notifications, or export CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="">All Enquiry Types</option>
            <option value="tender">Tender / Work Package</option>
            <option value="partnership">Business Partnership</option>
            <option value="vendor_credentials">Vendor Credentials</option>
            <option value="quote">Quotation Request</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={testingSmtp}
            onClick={handleTestSmtp}
            className="inline-flex items-center gap-1.5 border border-[#0B1F3A] bg-white hover:bg-slate-50 disabled:opacity-60 text-[#0B1F3A] text-xs font-bold px-3.5 py-2 rounded-sm cursor-pointer"
          >
            <Send className="h-3.5 w-3.5 text-[#F59E0B]" />
            <span>{testingSmtp ? 'Testing SMTP...' : 'Send Test Email'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold px-4 py-2 rounded-sm cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#F59E0B]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`flex items-start gap-2.5 p-3.5 rounded-sm border text-xs sm:text-sm ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {banner.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {loading ? (
        <div className="h-40 bg-white border border-slate-200 rounded-sm animate-pulse" />
      ) : visible.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-sm p-8 text-center text-sm text-slate-500">
          No enquiries match the selected filters.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((enq) => (
            <div
              key={enq.id}
              className="bg-white border border-slate-200 rounded-sm p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading font-bold text-[#0B1F3A]">
                      #{enq.id} &bull; {enq.full_name}
                    </h3>
                    {enq.designation && (
                      <span className="text-xs text-slate-500">({enq.designation})</span>
                    )}
                    {enq.company_name && (
                      <span className="text-xs font-semibold text-slate-700">
                        &bull; {enq.company_name}
                      </span>
                    )}
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm bg-[#0B1F3A] text-[#F59E0B]">
                      {enq.enquiry_type_display || 'Enquiry'}
                    </span>
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-sm bg-slate-100 text-slate-700">
                      {enq.required_service}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm ${
                        enq.email_sent
                          ? 'bg-emerald-100 text-emerald-800'
                          : enq.email_delivery_mode === 'failed'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      <MailCheck className="h-3 w-3" />
                      {enq.email_sent
                        ? enq.acknowledgement_sent
                          ? 'Email & Client Ack Sent'
                          : 'Admin Email Sent'
                        : enq.email_delivery_mode === 'failed'
                        ? 'Email Delivery Failed'
                        : 'Email Pending SMTP'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {enq.email} &bull; {enq.phone_number} &bull; Location: {enq.project_location} &bull;{' '}
                    {new Date(enq.created_at).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                  {!enq.email_sent && enq.email_error && (
                    <p className="text-[11px] text-amber-800 mt-1">{enq.email_error}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {enq.boq_download_url && (
                    <button
                      type="button"
                      onClick={() =>
                        api.downloadWithAuth(
                          enq.boq_download_url,
                          `BOQ_Enquiry_${enq.id}.pdf`
                        )
                      }
                      className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-[#0B1F3A] text-xs font-bold px-3 py-1.5 rounded-sm cursor-pointer"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5 text-[#F59E0B]" />
                      <span>BOQ File</span>
                    </button>
                  )}
                  {!enq.email_sent && (
                    <button
                      type="button"
                      disabled={retryingId === enq.id}
                      onClick={() => handleRetryEmail(enq.id)}
                      className="inline-flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-60 text-[#0B1F3A] text-xs font-bold px-3 py-1.5 rounded-sm cursor-pointer"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${
                          retryingId === enq.id ? 'animate-spin' : ''
                        }`}
                      />
                      <span>{retryingId === enq.id ? 'Sending...' : 'Retry Email'}</span>
                    </button>
                  )}
                  <select
                    value={enq.status}
                    onChange={(e) => handleStatusChange(enq.id, e.target.value)}
                    className="rounded-sm border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-[#0B1F3A]"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(enq.id)}
                    aria-label="Delete enquiry"
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-sm cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {(enq.project_name ||
                enq.tender_reference ||
                enq.contract_model ||
                enq.pipeline_diameter ||
                enq.estimated_pipeline_length ||
                enq.estimated_manholes) && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs bg-slate-50 border border-slate-200 p-3 rounded-sm">
                  {enq.project_name && (
                    <p>
                      <strong>Project:</strong> {enq.project_name}
                    </p>
                  )}
                  {enq.tender_reference && (
                    <p>
                      <strong>Tender/RFQ:</strong> {enq.tender_reference}
                    </p>
                  )}
                  {enq.contract_model && (
                    <p>
                      <strong>Contract:</strong> {enq.contract_model}
                    </p>
                  )}
                  {enq.pipeline_diameter && (
                    <p>
                      <strong>Diameter:</strong> {enq.pipeline_diameter}
                    </p>
                  )}
                  {enq.estimated_pipeline_length && (
                    <p>
                      <strong>Est. Length:</strong> {enq.estimated_pipeline_length}
                    </p>
                  )}
                  {enq.estimated_manholes && (
                    <p>
                      <strong>Manholes:</strong> {enq.estimated_manholes}
                    </p>
                  )}
                  {enq.expected_mobilization_date && (
                    <p>
                      <strong>Mobilization:</strong> {enq.expected_mobilization_date}
                    </p>
                  )}
                  {enq.bid_submission_deadline && (
                    <p>
                      <strong>Bid Deadline:</strong> {enq.bid_submission_deadline}
                    </p>
                  )}
                </div>
              )}

              {enq.estimated_quantity_scope && (
                <p className="text-xs text-slate-700">
                  <strong>Scope / Additional Notes:</strong> {enq.estimated_quantity_scope}
                </p>
              )}
              <p className="text-sm text-slate-700 bg-[#F4F6F8] p-3 rounded-sm">{enq.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
