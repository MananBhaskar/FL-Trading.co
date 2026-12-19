/**
 * SS Healthcare - Admin Authentication & Authorization Credentials Store
 * Defines the authorized Super Admin / Founder Desk credentials.
 */

export const ADMIN_CONFIG = {
  email: 'admin@fltrading.co',
  password: 'Admin@12345',
  aliases: [
    'admin@fltrading.co',
    'admin@flthub.net',
    'fl_admin',
    'admin',
    'superadmin',
    'administrator',
    '9999999999',
    'admin@sshealthcare.in',
  ],
  alternativePasswords: [
    'Admin@12345',
    'Admin@SSHealth2026',
    'admin123',
    'Admin123',
    'admin@123',
    'Admin@123',
    'Password123',
  ],
  user: {
    id: 'FL_ADMIN',
    name: 'FL Trading',
    email: 'admin@fltrading.co',
    phone: '9999999999',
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
