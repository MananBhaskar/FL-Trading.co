'use client';

import { useEffect } from 'react';

/**
 * Route /admin in the public website redirects seamlessly to the standalone Admin Portal.
 */
export default function AdminRouteRedirect() {
  useEffect(() => {
    const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL || 
      (typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.hostname}:3001` : 'http://localhost:3001');
    const isAuth = typeof window !== 'undefined' && localStorage.getItem('ssh_admin_auth') === 'true';
    const target = isAuth ? `${adminUrl}?auth=true` : adminUrl;
    window.location.replace(target);
  }, []);

  return null;
}
