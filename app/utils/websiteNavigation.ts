// Utility for navigating between Admin Portal and Member Website

export const getWebsiteOrigin = (): string => {
  if (typeof window === 'undefined') return 'http://localhost:3000';

  // 1. If stored from the login redirect query parameter (?websiteUrl=...)
  try {
    const saved = localStorage.getItem('ssh_website_url');
    if (saved && saved.startsWith('http') && !saved.includes(':3001')) {
      return saved.replace(/\/+$/, '');
    }
  } catch {}

  // 2. Document referrer if it came from the public website
  if (typeof document !== 'undefined' && document.referrer) {
    try {
      const refUrl = new URL(document.referrer);
      if (refUrl.origin !== window.location.origin && !refUrl.origin.includes(':3001')) {
        return refUrl.origin.replace(/\/+$/, '');
      }
    } catch {}
  }

  // 3. Environment variable if available
  const envWebsite = process.env.NEXT_PUBLIC_WEBSITE_URL || process.env.NEXT_PUBLIC_SITE_URL;
  if (envWebsite && envWebsite.startsWith('http') && !envWebsite.includes(':3001')) {
    return envWebsite.replace(/\/+$/, '');
  }

  // 4. Localhost check: If admin is on port 3001 (or 3002), website is on port 3000!
  const { protocol, hostname, port } = window.location;
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return `${protocol}//${hostname}:3000`;
  }

  // 5. In production on Vercel:
  return 'https://ss-health-care-fe.vercel.app';
};

export const redirectToWebsiteRegister = (returnTab: string = 'dashboard'): void => {
  if (typeof window === 'undefined') return;

  const websiteOrigin = getWebsiteOrigin();
  const returnUrl = `${window.location.origin}/?tab=${returnTab}`;
  const targetUrl = `${websiteOrigin}/register?source=admin&returnUrl=${encodeURIComponent(returnUrl)}`;

  window.location.href = targetUrl;
};
