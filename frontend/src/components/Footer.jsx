import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, FileDown, ShieldCheck, ArrowUpRight } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useSite } from '../context/SiteContext';
import { SlideReveal } from './motion/MotionPrimitives';

export default function Footer() {
  const { settings } = useSite();
  const hasContactDetails = Boolean(
    settings.phone_number || settings.email || settings.office_address
  );

  const profileUrl = settings.company_profile_pdf_url || '/ANUJ_CONSTRUCTION_Company_Profile.pdf';

  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-slate-800">
      <SlideReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <BrandLogo light size="footer" />
            <p className="text-sm text-slate-300 leading-relaxed">
              <strong>{settings.company_positioning}</strong> &bull; {settings.tagline} A
              Proprietorship civil and pipeline execution firm established in{' '}
              {settings.established_year || '2023'} in India.
            </p>
            <div className="text-xs text-slate-300 space-y-1 bg-white/5 border border-white/10 rounded-sm p-3">
              {settings.show_gst_publicly !== false && settings.gstin && (
                <p>
                  <span className="text-[#F59E0B] font-bold">GSTIN:</span> {settings.gstin}
                </p>
              )}
              {settings.show_udyam_publicly !== false && settings.udyam_number && (
                <p>
                  <span className="text-[#F59E0B] font-bold">Udyam:</span>{' '}
                  {settings.udyam_number}
                </p>
              )}
            </div>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F59E0B] hover:text-amber-300 border border-[#F59E0B]/40 px-3.5 py-2 rounded-sm"
            >
              <FileDown className="h-4 w-4" />
              <span>Download Company Profile (PDF)</span>
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white mb-4">
              EPC &amp; Procurement
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/projects" className="hover:text-[#F59E0B] transition-colors">
                  Projects
                </Link>
              </li>
              <li>
                <Link to="/capabilities" className="hover:text-[#F59E0B] transition-colors">
                  Technical Capabilities
                </Link>
              </li>
              <li>
                <Link to="/credentials" className="hover:text-[#F59E0B] transition-colors">
                  Corporate Credentials
                </Link>
              </li>
              <li>
                <Link to="/partner-with-us" className="hover:text-[#F59E0B] transition-colors">
                  Tender Invitation
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F59E0B] transition-colors">
                  About Us &amp; Journey
                </Link>
              </li>
              <li>
                <Link to="/qhse" className="hover:text-[#F59E0B] transition-colors">
                  Quality &amp; Safety (QHSE)
                </Link>
              </li>
            </ul>
          </div>

          {/* Core Services */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white mb-4">
              Core Capabilities
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/services/sewer-pipeline-construction"
                  className="hover:text-[#F59E0B] transition-colors"
                >
                  Sewer Pipeline Construction
                </Link>
              </li>
              <li>
                <Link
                  to="/services/water-supply-pipeline-construction"
                  className="hover:text-[#F59E0B] transition-colors"
                >
                  Water Supply Pipeline Construction
                </Link>
              </li>
              <li>
                <Link
                  to="/services/manhole-construction-and-installation"
                  className="hover:text-[#F59E0B] transition-colors"
                >
                  Manhole Construction &amp; Installation
                </Link>
              </li>
              <li>
                <Link
                  to="/services/pipeline-laying-and-installation"
                  className="hover:text-[#F59E0B] transition-colors"
                >
                  Pipeline Laying &amp; Installation
                </Link>
              </li>
              <li>
                <Link
                  to="/services/civil-infrastructure-works"
                  className="hover:text-[#F59E0B] transition-colors"
                >
                  Civil Infrastructure Development
                </Link>
              </li>
              <li>
                <Link
                  to="/services/construction-material-supply"
                  className="hover:text-[#F59E0B] transition-colors"
                >
                  Construction Material Supply
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Registered Office */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white mb-4">
              Registered Office &amp; Desk
            </h3>
            <ul className="space-y-3 text-sm mb-5">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                    Registered Office
                  </span>
                  {settings.registered_office_summary ||
                    'Baraut, Baghpat, Uttar Pradesh – 250611'}
                </span>
              </li>
              {settings.phone_number && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#F59E0B] shrink-0" />
                  <a
                    href={`tel:${settings.phone_number.replace(/\s+/g, '')}`}
                    className="hover:text-white"
                  >
                    {settings.phone_number}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#F59E0B] shrink-0" />
                <a
                  href={`mailto:${settings.email || 'anujconstruction0@gmail.com'}`}
                  className="hover:text-white"
                >
                  {settings.email || 'anujconstruction0@gmail.com'}
                </a>
              </li>
            </ul>
            <Link
              to="/partner-with-us?intent=tender"
              className="group inline-flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1F3A] font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-sm transition-colors"
            >
              <span>Tender Invitation</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} {settings.company_name}. Proprietorship Firm, India.
            All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms of Use
            </Link>
            <Link
              to="/admin/"
              className="inline-flex items-center gap-1 text-slate-400 hover:text-[#F59E0B] transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </SlideReveal>
    </footer>
  );
}
