import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import SeoHead from '../components/SeoHead';

export default function NotFoundPage() {
  return (
    <>
      <SeoHead title="Page Not Found (404)" path="/404" />
      <section className="py-24 bg-[#F4F6F8] min-h-[65vh] flex items-center">
        <div className="max-w-xl mx-auto px-4 text-center">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-sm bg-[#0B1F3A] text-[#F59E0B] mb-6">
            <Compass className="h-7 w-7" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F59E0B]">
            Error 404
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-extrabold text-[#0B1F3A]">
            Page Not Found
          </h1>
          <p className="mt-3 text-slate-600">
            The requested page could not be found on the Anuj Construction portal.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#153159] text-white text-sm font-bold px-6 py-3 rounded-sm transition-colors"
            >
              <ArrowLeft className="h-4 w-4 text-[#F59E0B]" />
              <span>Return Home</span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 border border-slate-300 bg-white hover:border-[#0B1F3A] text-[#0B1F3A] text-sm font-bold px-6 py-3 rounded-sm transition-colors"
            >
              <span>Contact Us</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

