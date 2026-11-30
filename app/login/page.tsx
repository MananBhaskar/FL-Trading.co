'use client';

import { AdminProvider } from '../context/AdminContext';
import { AdminLoginView } from '../components/AdminLoginView';

export default function LoginPage() {
  return (
    <AdminProvider>
      <AdminLoginView />
    </AdminProvider>
  );
}
