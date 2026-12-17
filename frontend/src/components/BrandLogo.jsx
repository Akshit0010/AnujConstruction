import { useSite } from '../context/SiteContext';

export default function BrandLogo({ light = false, size = 'nav' }) {
  const { settings } = useSite();
  const logoUrl = settings.company_logo_url;
  const isOfficialBundledLogo =
    !logoUrl || logoUrl.endsWith('anuj-construction-logo.png');

  const resolvedSrc = isOfficialBundledLogo
    ? light
      ? '/images/anuj-logo-light.png'
      : '/images/anuj-logo-dark.png'
    : logoUrl;

  const sizeClass =
    size === 'footer'
      ? 'h-16 sm:h-18 w-auto max-w-[200px]'
      : 'h-12 sm:h-14 w-auto max-w-[175px]';

  return (
    <div className="flex items-center">
      <img
        src={resolvedSrc}
        alt={settings.company_name || 'ANUJ CONSTRUCTION'}
        className={`${sizeClass} object-contain select-none transition-all duration-300`}
      />
    </div>
  );
}
