import SeoHead from '../components/SeoHead';

export default function PrivacyPolicyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy"
        description="Privacy Policy for Anuj Construction website, business enquiries, and career applications."
        path="/privacy-policy"
      />
      <section className="bg-[#0B1F3A] text-white py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold">Privacy Policy</h1>
          <p className="mt-2 text-sm text-slate-300">ANUJ CONSTRUCTION &bull; India</p>
        </div>
      </section>
      <section className="py-14 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-slate-700 text-sm sm:text-base leading-relaxed">
          <p>
            ANUJ CONSTRUCTION respects the privacy of business partners, prospective clients,
            and job applicants who submit information through this corporate website.
          </p>
          <h2 className="font-heading text-xl font-bold text-[#0B1F3A]">
            1. Information We Collect
          </h2>
          <p>
            When you submit a business enquiry, quotation request, or career application, we
            collect only the contact details, project scope information, and resume files you
            voluntarily provide.
          </p>
          <h2 className="font-heading text-xl font-bold text-[#0B1F3A]">
            2. How Information Is Used &amp; Protected
          </h2>
          <p>
            Submitted enquiries are used strictly to prepare project quotations, evaluate
            subcontracting partnerships, or respond to material supply requests. Candidate
            resumes and private documents are stored in restricted server storage and are
            accessible solely to authorized firm administrators.
          </p>
          <h2 className="font-heading text-xl font-bold text-[#0B1F3A]">
            3. Data Retention &amp; Updates
          </h2>
          <p>
            We do not sell or distribute enquiry or applicant data to third parties. To
            request correction or deletion of your submitted contact record, please contact us
            through the Contact Us page.
          </p>
        </div>
      </section>
    </>
  );
}

