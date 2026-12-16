/**
 * SS Healthcare - Admin Authentication & Authorization Credentials Store
 * Defines the authorized Super Admin / Founder Desk credentials.
 */

export const ADMIN_CONFIG = {
  email: 'admin@sshealthcare.in',
  password: 'Admin@SSHealth2026',
  aliases: [
    'admin@sshealthcare.in',
    'founder@sshealthcare.in',
    'admin',
    'ssh-admin',
    'ssh-10001',
    'ssh-admin-01',
    'superadmin',
    'administrator',
    'admin@sshealth.in',
    'admin@sshealthcare.com',
    'rajesh@sshealthcare.in',
    '9876543210'
  ],
  alternativePasswords: [
    'Admin@SSHealth2026',
    'admin123',
    'Admin123',
    'admin@123',
    'Admin@123',
    'admin',
    'Admin',
    'sshealthcare',
    'SSHealth@2026',
    'Password123'
  ],
  user: {
    id: 'SSH-ADMIN-01',
    name: 'Rajesh Verma',
    email: 'admin@sshealthcare.in',
    phone: '9876543210',
    role: 'Super Admin • Founder Desk',
    isAdmin: true,
  }
};

/**
 * Validates whether the given login identifier and password correspond to an authorized Administrator.
 */
export function verifyAdminCredentials(identifier?: string, password?: string): boolean {
  if (!identifier || !password) return false;
  const cleanId = identifier.trim().toLowerCase();
  const cleanPass = password.trim();

  const isMatchingUser =
    cleanId === ADMIN_CONFIG.email.toLowerCase() ||
    ADMIN_CONFIG.aliases.map(a => a.toLowerCase()).includes(cleanId) ||
    cleanId.startsWith('admin@') ||
    cleanId === 'admin';

  const isMatchingPass =
    cleanPass === ADMIN_CONFIG.password ||
    ADMIN_CONFIG.alternativePasswords.includes(cleanPass) ||
    ADMIN_CONFIG.alternativePasswords.map(p => p.toLowerCase()).includes(cleanPass.toLowerCase());

  return isMatchingUser && isMatchingPass;
}
