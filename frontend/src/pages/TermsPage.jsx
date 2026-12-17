import SeoHead from '../components/SeoHead';

export default function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms of Use"
        description="Terms of Use for Anuj Construction corporate infrastructure website."
        path="/terms"
      />
      <section className="bg-[#0B1F3A] text-white py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold">Terms of Use</h1>
          <p className="mt-2 text-sm text-slate-300">ANUJ CONSTRUCTION &bull; India</p>
        </div>
      </section>
      <section className="py-14 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-slate-700 text-sm sm:text-base leading-relaxed">
          <p>
            By accessing this website of ANUJ CONSTRUCTION, you agree to use the information
            provided strictly for lawful business evaluation, tendering, material supply
            enquiries, or employment applications.
          </p>
          <h2 className="font-heading text-xl font-bold text-[#0B1F3A]">
            1. Informational Purpose
          </h2>
          <p>
            Project profiles, service descriptions, and material listings on this website are
            provided for corporate overview purposes. Formal commercial terms, quantities, and
            execution schedules are governed exclusively by signed work orders or supply
            agreements.
          </p>
          <h2 className="font-heading text-xl font-bold text-[#0B1F3A]">
            2. Acceptable Use
          </h2>
          <p>
            Automated scraping, unauthorized access attempts against administrative routes, or
            submission of misleading enquiries is prohibited.
          </p>
        </div>
      </section>
    </>
  );
}

