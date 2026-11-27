// Utility for navigating between Admin Portal and Member Website

export const redirectToWebsiteRegister = (returnTab: string = 'dashboard'): void => {
  if (typeof window === 'undefined') return;

  const envWebsite = process.env.NEXT_PUBLIC_WEBSITE_URL;
  let websiteOrigin = envWebsite;

  if (!websiteOrigin) {
    // Defaults: if admin is on port 3000, website is on port 3001
    const { protocol, hostname, port } = window.location;
    const targetPort = port === '3000' ? '3001' : '3001';
    websiteOrigin = `${protocol}//${hostname}:${targetPort}`;
  }

  const returnUrl = `${window.location.origin}/?tab=${returnTab}`;
  const targetUrl = `${websiteOrigin.replace(/\/+$/, '')}/register?source=admin&returnUrl=${encodeURIComponent(returnUrl)}`;

  window.location.href = targetUrl;
};
