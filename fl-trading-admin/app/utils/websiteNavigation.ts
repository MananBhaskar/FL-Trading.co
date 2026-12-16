// Utility for navigating between Admin Portal and Member Website

export const getWebsiteOrigin = (): string => {
  if (typeof window === 'undefined') return 'http://localhost:3000';

  const { protocol, hostname } = window.location;
  const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';

  // 1. If stored from the login redirect query parameter (?websiteUrl=...)
  try {
    const saved = localStorage.getItem('ssh_website_url');
    if (
      saved &&
      saved.startsWith('http') &&
      (!isLocalhost || saved.includes('localhost') || saved.includes('127.0.0.1')) &&
      !saved.includes(':3001') &&
      !saved.includes('admin.vercel.app') &&
      !saved.includes('ss-health-care-fe.vercel.app')
    ) {
      return saved.replace(/\/+$/, '');
    }
  } catch { }

  // 2. Document referrer if it came from the public website
  if (typeof document !== 'undefined' && document.referrer) {
    try {
      const refUrl = new URL(document.referrer);
      if (
        refUrl.origin !== window.location.origin &&
        (!isLocalhost || refUrl.hostname === 'localhost' || refUrl.hostname === '127.0.0.1') &&
        !refUrl.origin.includes(':3001') &&
        !refUrl.origin.includes('admin.vercel.app') &&
        !refUrl.origin.includes('ss-health-care-fe.vercel.app')
      ) {
        return refUrl.origin.replace(/\/+$/, '');
      }
    } catch { }
  }

  // 3. Localhost check: If admin is on port 3001 (or 3002), website is on port 3000!
  if (isLocalhost) {
    return `${protocol}//${hostname}:3000`;
  }

  // 4. Environment variable if available (production / non-localhost)
  const envWebsite = process.env.NEXT_PUBLIC_WEBSITE_URL || process.env.NEXT_PUBLIC_SITE_URL;
  if (
    envWebsite &&
    envWebsite.startsWith('http') &&
    !envWebsite.includes(':3001') &&
    !envWebsite.includes('admin.vercel.app') &&
    !envWebsite.includes('ss-health-care-fe.vercel.app')
  ) {
    return envWebsite.replace(/\/+$/, '');
  }

  // 5. In production on Vercel: if admin hostname contains "-admin.", replace with "."
  if (hostname.includes('-admin.')) {
    return `${protocol}//${hostname.replace('-admin.', '.')}`;
  }

  return 'http://localhost:3000';
};

export const redirectToWebsiteRegister = (returnTab: string = 'dashboard'): void => {
  if (typeof window === 'undefined') return;

  const websiteOrigin = getWebsiteOrigin();
  const returnUrl = `${window.location.origin}/?tab=${returnTab}`;
  const targetUrl = `${websiteOrigin}/register?source=admin&returnUrl=${encodeURIComponent(returnUrl)}`;

  window.location.href = targetUrl;
};
