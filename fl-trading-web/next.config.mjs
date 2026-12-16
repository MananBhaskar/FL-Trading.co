const normalizeHttpUrl = (value) => {
  const trimmed = (value || '').trim().replace(/\/+$/, '');
  return /^https?:\/\//i.test(trimmed) ? trimmed : '';
};

const resolvedBackendUrl =
  normalizeHttpUrl(process.env.NEXT_PUBLIC_DATABASE_URL) ||
  normalizeHttpUrl(process.env.DATABASE_URL) ||
  normalizeHttpUrl(process.env.database_url) ||
  normalizeHttpUrl(process.env.NEXT_PUBLIC_API_BASE_URL) ||
  normalizeHttpUrl(process.env.BACKEND_API_URL);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ...(resolvedBackendUrl
    ? {
        env: {
          NEXT_PUBLIC_DATABASE_URL: resolvedBackendUrl,
          NEXT_PUBLIC_API_BASE_URL: resolvedBackendUrl,
        },
      }
    : {}),
};

export default nextConfig;
