// Utility for navigating between Admin Portal and Member Website

export const getWebsiteOrigin = (): string => {
  if (typeof window === 'undefined') return 'http://localhost:3000';

  const envWebsite = process.env.NEXT_PUBLIC_WEBSITE_URL || process.env.NEXT_PUBLIC_SITE_URL;
  if (envWebsite) return envWebsite.replace(/\/+$/, '');

  const saved = localStorage.getItem('ssh_website_url');
  if (saved) return saved.replace(/\/+$/, '');

  const { protocol, hostname, port } = window.location;
  // If admin is running on port 3001 or 3002, website is typically on port 3000
  const targetPort = port === '3000' ? '3001' : '3000';
  return `${protocol}//${hostname}:${targetPort}`;
};

export const redirectToWebsiteRegister = (returnTab: string = 'dashboard'): void => {
  if (typeof window === 'undefined') return;

  const websiteOrigin = getWebsiteOrigin();
  const returnUrl = `${window.location.origin}/?tab=${returnTab}`;
  const targetUrl = `${websiteOrigin}/register?source=admin&returnUrl=${encodeURIComponent(returnUrl)}`;

  window.location.href = targetUrl;
};
