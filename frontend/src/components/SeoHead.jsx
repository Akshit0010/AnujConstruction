import { useEffect } from 'react';
import { useSite } from '../context/SiteContext';

export default function SeoHead({ title, description, path = '' }) {
  const { settings } = useSite();

  useEffect(() => {
    const fullTitle = title
      ? `${title} | ${settings.company_name}`
      : `${settings.company_name} | ${settings.tagline}`;
    document.title = fullTitle;

    const descText =
      description ||
      'Anuj Construction specializes in sewer pipeline construction, water supply pipeline installation, manhole construction, civil infrastructure development, and construction material supply in Uttar Pradesh, India.';

    const setMeta = (selector, attrName, attrVal, content) => {
      let tag = document.querySelector(selector);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attrName, attrVal);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    const canonicalUrl = `${window.location.origin}${path || '/'}`;
    setMeta('meta[name="description"]', 'name', 'description', descText);
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', descText);
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

    let canonicalTag = document.querySelector('link[rel="canonical"]');
    if (!canonicalTag) {
      canonicalTag = document.createElement('link');
      canonicalTag.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalTag);
    }
    canonicalTag.setAttribute('href', canonicalUrl);

    // Organization structured data (JSON-LD) without fabricated claims
    let script = document.getElementById('org-jsonld');
    if (!script) {
      script = document.createElement('script');
      script.id = 'org-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const orgSchema = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: settings.company_name,
      description: settings.hero_description,
      foundingDate: settings.established_year || '2023',
      areaServed: {
        '@type': 'State',
        name: 'Uttar Pradesh, India',
      },
      url: `${window.location.origin}${path || '/'}`,
      ...(settings.email ? { email: settings.email } : {}),
      ...(settings.phone_number ? { telephone: settings.phone_number } : {}),
    };
    script.textContent = JSON.stringify(orgSchema);
  }, [title, description, path, settings]);

  return null;
}

