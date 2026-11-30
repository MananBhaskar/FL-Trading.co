'use client';

import React, { useEffect } from 'react';
import { AdminProvider, useAdmin } from '../context/AdminContext';
import { AdminLoginView } from '../components/AdminLoginView';
import { useRouter } from 'next/navigation';

function LoginPageContent() {
  const { isAuthenticated } = useAdmin();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/');
    }
  }, [isAuthenticated, router]);

  return <AdminLoginView />;
}

export default function LoginPage() {
  return (
    <AdminProvider>
      <LoginPageContent />
    </AdminProvider>
  );
}
