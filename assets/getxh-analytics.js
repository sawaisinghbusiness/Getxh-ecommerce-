(() => {
  // Analytics load automatically for every visitor; there is no consent banner.
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', 'G-9ZZ27CSQVJ', {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: location.origin + location.pathname,
    page_referrer: document.referrer.split(/[?#]/)[0]
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-9ZZ27CSQVJ';
  document.head.append(script);

  // Keep Clarity off URLs with query strings or hashes (they can carry tokens).
  if (location.search || location.hash) return;
  document.body.setAttribute('data-clarity-mask', 'true');
  window.clarity = window.clarity || function () {
    (window.clarity.q = window.clarity.q || []).push(arguments);
  };
  window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  const clarityScript = document.createElement('script');
  clarityScript.async = true;
  clarityScript.src = 'https://www.clarity.ms/tag/zew78wjn1u';
  document.head.append(clarityScript);
})();
