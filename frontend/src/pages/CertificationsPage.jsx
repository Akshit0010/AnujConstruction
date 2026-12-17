import { useEffect, useState } from 'react';
import { FileCheck2, FileDown, Lock, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';
import SeoHead from '../components/SeoHead';

export default function CertificationsPage() {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getCertifications()
      .then(setCerts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SeoHead
        title="Registrations & Business Credentials"
        description="Official statutory registrations, Udyam/MSME, GST, and work completion credentials managed by Anuj Construction."
        path="/certifications"
      />

      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
            Governance &amp; Compliance
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-extrabold">
            Registrations &amp; Credentials
          </h1>
          <p className="mt-4 max-w-3xl text-slate-300 text-base sm:text-lg leading-relaxed">
            Statutory registration records and work completion credentials. Registration
            numbers and supporting documents are published strictly after administrator
            verification and approval.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-[#F4F6F8] min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="bg-white border border-slate-200 rounded-sm p-5 flex items-start gap-3 text-sm text-slate-700">
            <ShieldCheck className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
            <p>
              To ensure transparency and accuracy, ANUJ CONSTRUCTION publishes only verified
              registration identifiers and completion documents approved by the firm
              administrator. Unverified credentials or third-party certifications are not
              displayed.
            </p>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-28 bg-white border border-slate-200 rounded-sm animate-pulse" />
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
                          Verified &amp; Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-sm bg-slate-100 text-slate-600">
                          <Lock className="h-3 w-3" />
                          Unpublished / Pending Verification
                        </span>
                      )}
                    </div>

                    <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
                      {cert.title}
                    </h2>

                    {cert.is_published ? (
                      <div className="text-sm text-slate-600 space-y-1">
                        {cert.registration_number && (
                          <p>
                            <span className="font-semibold text-[#111827]">
                              Reference / Registration No.:
                            </span>{' '}
                            {cert.registration_number}
                          </p>
                        )}
                        {cert.issuing_authority && (
                          <p>
                            <span className="font-semibold text-[#111827]">Issuing Authority:</span>{' '}
                            {cert.issuing_authority}
                          </p>
                        )}
                        {cert.notes && <p className="text-xs text-slate-500">{cert.notes}</p>}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        Registration numbers and supporting PDFs remain restricted until
                        verified and published by the administrator.
                      </p>
                    )}
                  </div>

                  {cert.is_published && cert.document_url && (
                    <a
                      href={cert.document_url}
                      className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-sm shrink-0 transition-colors"
                    >
                      <FileDown className="h-4 w-4 text-[#F59E0B]" />
                      <span>Download Document</span>
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

