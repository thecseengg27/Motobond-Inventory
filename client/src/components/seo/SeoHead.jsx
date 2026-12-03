import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://motobond-industries.example').replace(/\/$/, '');
const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || '';
const GSC_VERIFICATION = import.meta.env.VITE_GSC_VERIFICATION || '';

const ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Motobond Industries',
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.svg`,
  description:
    'Motobond Industries is a premier B2B supplier of precision automotive adhesive tapes, VHB acrylic bonding systems, and cut-to-length tape rolls for Tier 1 and Tier 2 OEM suppliers.',
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+91-20-6712-8900',
    contactType: 'sales',
    areaServed: 'IN',
    availableLanguage: ['English', 'Hindi'],
  },
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Plot B-14, Chakan Industrial Area Phase II, Taluka Khed',
    addressLocality: 'Pune',
    addressRegion: 'Maharashtra',
    postalCode: '410501',
    addressCountry: 'IN',
  },
};

export default function SeoHead({
  title,
  description,
  path = '/',
  noindex = false,
  enableAnalytics = false,
  jsonLd = null,
}) {
  const canonical = `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const fullTitle = title.includes('Motobond Industries')
    ? title
    : `${title} | Motobond Industries`;

  useEffect(() => {
    if (!enableAnalytics || !GA_ID || noindex) return;
    if (window.__motobondGaLoaded) {
      if (typeof window.gtag === 'function') {
        window.gtag('config', GA_ID, { page_path: path });
      }
      return;
    }
    window.__motobondGaLoaded = true;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { page_path: path });
  }, [enableAnalytics, noindex, path]);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />

      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow" />
      )}

      {!noindex && GSC_VERIFICATION && (
        <meta name="google-site-verification" content={GSC_VERIFICATION} />
      )}

      {!noindex && (
        <>
          <meta property="og:type" content="website" />
          <meta property="og:site_name" content="Motobond Industries" />
          <meta property="og:title" content={fullTitle} />
          <meta property="og:description" content={description} />
          <meta property="og:url" content={canonical} />
          <meta property="og:image" content={`${SITE_URL}/og-motobond.svg`} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={fullTitle} />
          <meta name="twitter:description" content={description} />
          <meta name="twitter:image" content={`${SITE_URL}/og-motobond.svg`} />
          <script type="application/ld+json">{JSON.stringify(ORGANIZATION_SCHEMA)}</script>
          {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
        </>
      )}
    </Helmet>
  );
}
