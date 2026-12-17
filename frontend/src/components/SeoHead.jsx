import { useEffect } from 'react';
import { useSite } from '../context/SiteContext';

export default function SeoHead({ title, description, path = '' }) {
  const { settings } = useSite();

  useEffect(() => {
    const brandName = 'Anuj Construction';
    const defaultTitle = 'Anuj Construction | Infrastructure & Pipeline Contractors';
    const defaultDesc =
      'Specialists in sewer and water pipelines, manhole construction and material supply. Delivering reliable infrastructure solutions since 2023.';

    const fullTitle = title ? `${title} | ${brandName}` : defaultTitle;
    document.title = fullTitle;

    const descText = description || defaultDesc;

    const setMeta = (selector, attrName, attrVal, content) => {
      let tag = document.querySelector(selector);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attrName, attrVal);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    const origin = window.location.origin;
    const canonicalUrl = `${origin}${path || '/'}`;

    setMeta('meta[name="description"]', 'name', 'description', descText);
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', brandName);
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', descText);
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta(
      'meta[property="og:image"]',
      'property',
      'og:image',
      `${origin}/images/hero-infrastructure.webp`
    );

    let canonicalTag = document.querySelector('link[rel="canonical"]');
    if (!canonicalTag) {
      canonicalTag = document.createElement('link');
      canonicalTag.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalTag);
    }
    canonicalTag.setAttribute('href', canonicalUrl);

    // WebSite + Organization JSON-LD structured data for Google site name & sitelinks
    let script = document.getElementById('org-jsonld');
    if (!script) {
      script = document.createElement('script');
      script.id = 'org-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const structuredData = [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: brandName,
        alternateName: 'ANUJ CONSTRUCTION',
        url: `${origin}/`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: brandName,
        legalName: settings.legal_name || 'ANUJ',
        description: defaultDesc,
        foundingDate: '2023-05-22',
        logo: `${origin}/images/favicon.png`,
        areaServed: {
          '@type': 'State',
          name: 'Uttar Pradesh, India',
        },
        url: canonicalUrl,
        ...(settings.email ? { email: settings.email } : {}),
        ...(settings.phone_number ? { telephone: settings.phone_number } : {}),
      },
    ];
    script.textContent = JSON.stringify(structuredData);
  }, [title, description, path, settings]);

  return null;
}
