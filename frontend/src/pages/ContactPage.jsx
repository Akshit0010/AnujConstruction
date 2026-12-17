import { Link, useSearchParams } from 'react-router-dom';
import {
  Clock,
  FileDown,
  FileSpreadsheet,
  Handshake,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import SeoHead from '../components/SeoHead';
import EnquiryForm from '../components/EnquiryForm';
import CopyTextButton from '../components/CopyTextButton';
import { SlideReveal } from '../components/motion/MotionPrimitives';

function cleanDigits(num) {
  return (num || '').replace(/[^\d]/g, '');
}

export default function ContactPage() {
  const { settings } = useSite();
  const [searchParams] = useSearchParams();
  const preselectedService = searchParams.get('service') || '';
  const preselectedScope = searchParams.get('scope') || '';

  const profileUrl = settings.company_profile_pdf_url || '/api/company-profile.pdf';

  const hasPhone = cleanDigits(settings.phone_number).length >= 10;
  const whatsappDigits = cleanDigits(settings.whatsapp_number);
  const hasWhatsapp = whatsappDigits.length >= 10;
  const hasEmail = Boolean(settings.email && settings.email.includes('@'));
  const hasAddress = Boolean(settings.office_address && settings.office_address.trim());
  const hasMap = Boolean(
    settings.google_maps_embed_url &&
      settings.google_maps_embed_url.startsWith('https://')
  );
  const hasAnyDirectContact =
    hasPhone || hasWhatsapp || hasEmail || hasAddress || Boolean(settings.business_hours);

  return (
    <>
      <SeoHead
        title="Contact Us & Request a Quote"
        description="Contact Anuj Construction for sewer pipeline construction, water pipeline contracting, subcontracting partnerships, and construction material quotations."
        path="/contact"
      />

      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F59E0B]">
            Tenders, Contracts &amp; Quotations
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-extrabold">
            Contact Us &amp; Request a Quote
          </h1>
          <p className="mt-4 max-w-3xl text-slate-300 text-base sm:text-lg leading-relaxed">
            Connect with Anuj Construction for infrastructure contracting packages, EPC
            subcontracting, and construction material supply across Uttar Pradesh.
          </p>
        </div>
      </section>

      <section id="quote-form" className="py-14 lg:py-20 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Information */}
          <SlideReveal direction="left" className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-sm p-7 space-y-5 shadow-xs">
              <h2 className="font-heading text-xl font-bold text-[#0B1F3A]">
                Corporate Desk
              </h2>

              {hasAnyDirectContact ? (
                <div className="space-y-4 text-sm">
                  {hasAddress && (
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Office Address
                        </p>
                        <p className="text-[#111827] mt-0.5 whitespace-pre-line">
                          {settings.office_address}
                        </p>
                      </div>
                    </div>
                  )}

                  {hasPhone && (
                    <div className="flex items-start gap-3">
                      <Phone className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Telephone
                        </p>
                        <a
                          href={`tel:${settings.phone_number.replace(/\s+/g, '')}`}
                          className="font-semibold text-[#0B1F3A] hover:text-[#D97706]"
                        >
                          {settings.phone_number}
                        </a>
                      </div>
                    </div>
                  )}

                  {hasEmail && (
                    <div className="flex items-start gap-3">
                      <Mail className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Email
                        </p>
                        <a
                          href={`mailto:${settings.email}`}
                          className="font-semibold text-[#0B1F3A] hover:text-[#D97706]"
                        >
                          {settings.email}
                        </a>
                      </div>
                    </div>
                  )}

                  {settings.business_hours && (
                    <div className="flex items-start gap-3">
                      <Clock className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Working Hours
                        </p>
                        <p className="text-[#111827]">{settings.business_hours}</p>
                      </div>
                    </div>
                  )}

                  <div className="pt-3 flex flex-wrap gap-3">
                    {hasPhone && (
                      <a
                        href={`tel:${settings.phone_number.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-2 bg-[#0B1F3A] text-white text-xs font-bold px-4 py-2.5 rounded-sm"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#F59E0B]" />
                        <span>Click to Call</span>
                      </a>
                    )}
                    {hasWhatsapp && (
                      <a
                        href={`https://wa.me/${whatsappDigits}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 rounded-sm"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>WhatsApp Desk</span>
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-slate-600">
                  <p>
                    Direct telephone, WhatsApp, and office address channels are displayed here
                    once configured and verified by the administrator.
                  </p>
                  <div className="flex items-start gap-2.5 bg-[#F4F6F8] border border-slate-200 p-3.5 rounded-sm text-xs text-slate-700">
                    <ShieldCheck className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
                    <span>
                      Please submit your project location and scope through the Request a Quote
                      form, or write to{' '}
                      <a
                        href="mailto:anujconstruction0@gmail.com"
                        className="font-semibold text-[#0B1F3A] hover:underline"
                      >
                        anujconstruction0@gmail.com
                      </a>
                      .
                    </span>
                  </div>
                </div>
              )}
            </div>

            {hasMap && (
              <div className="bg-white border border-slate-200 rounded-sm overflow-hidden shadow-xs">
                <iframe
                  title="Anuj Construction Office Location"
                  src={settings.google_maps_embed_url}
                  className="w-full h-64 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}

            {/* Statutory Registration Summary & B2B Quick Actions */}
            <div className="bg-white border border-slate-200 rounded-sm p-6 space-y-4 shadow-xs">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
                Corporate Credentials &amp; Tender Desk
              </p>
              <div className="space-y-2.5 text-xs">
                {settings.show_gst_publicly !== false && settings.gstin && (
                  <div className="flex items-center justify-between gap-2 bg-[#F4F6F8] px-3 py-2 rounded-sm border border-slate-200">
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">
                        GSTIN
                      </span>
                      <span className="font-mono font-bold text-[#0B1F3A]">{settings.gstin}</span>
                    </div>
                    <CopyTextButton text={settings.gstin} label="Copy" />
                  </div>
                )}
                {settings.show_udyam_publicly !== false && settings.udyam_number && (
                  <div className="flex items-center justify-between gap-2 bg-[#F4F6F8] px-3 py-2 rounded-sm border border-slate-200">
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">
                        Udyam ({settings.udyam_classification || 'Micro Enterprise'})
                      </span>
                      <span className="font-mono font-bold text-[#0B1F3A]">
                        {settings.udyam_number}
                      </span>
                    </div>
                    <CopyTextButton text={settings.udyam_number} label="Copy" />
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  to="/partner-with-us?intent=tender"
                  className="inline-flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] text-xs font-bold px-3 py-2 rounded-sm"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  <span>Invite Us for a Tender</span>
                </Link>
                <Link
                  to="/partner-with-us?type=vendor_credentials"
                  className="inline-flex items-center gap-1.5 bg-[#0B1F3A] hover:bg-[#153159] text-white text-xs font-bold px-3 py-2 rounded-sm"
                >
                  <span>Request Vendor Credentials</span>
                </Link>
                <Link
                  to="/partner-with-us?intent=boq"
                  className="inline-flex items-center gap-1.5 border border-slate-300 hover:border-[#0B1F3A] text-[#0B1F3A] text-xs font-semibold px-3 py-2 rounded-sm"
                >
                  <UploadCloud className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Submit Your BOQ</span>
                </Link>
                <a
                  href={profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-slate-300 hover:border-[#0B1F3A] text-[#0B1F3A] text-xs font-semibold px-3 py-2 rounded-sm"
                >
                  <FileDown className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Download Company Profile</span>
                </a>
                <Link
                  to="/partner-with-us?intent=subcontracting"
                  className="inline-flex items-center gap-1.5 border border-slate-300 hover:border-[#0B1F3A] text-[#0B1F3A] text-xs font-semibold px-3 py-2 rounded-sm"
                >
                  <Handshake className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Discuss Subcontracting Opportunities</span>
                </Link>
              </div>
            </div>
          </SlideReveal>

          {/* Quote Form */}
          <SlideReveal
            direction="right"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-sm p-6 sm:p-8 shadow-xs"
          >
            <h2 className="font-heading text-2xl font-bold text-[#0B1F3A] mb-2">
              Request a Quote / Business Enquiry
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Share your infrastructure requirements, subcontracting scope, or material
              supply schedule.
            </p>
            <EnquiryForm
              initialService={preselectedService}
              initialScope={preselectedScope}
            />
          </SlideReveal>
        </div>
      </section>
    </>
  );
}

