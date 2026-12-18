import { TranslationKey } from '../i18n/translations';

/**
 * Shared form validation helpers for Admin Portal forms & modals.
 */

export type TranslatorFn = (key: TranslationKey) => string;

export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const isValidPhone = (phone: string): boolean => {
  const digits = phone.replace(/\D/g, '');
  return (
    digits.length === 10 ||
    (digits.length === 12 && digits.startsWith('91')) ||
    (digits.length === 11 && digits.startsWith('0'))
  );
};

export const isValidPan = (pan: string): boolean =>
  /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.trim().toUpperCase());

export const isValidIfsc = (ifsc: string): boolean =>
  /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.trim().toUpperCase());

export const isValidGstin = (gstin: string): boolean =>
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstin.trim().toUpperCase());

export interface ProductValidationInput {
  name: string;
  price: number;
  mrp: number;
  bv: number;
  packCount: number;
  padCount: number;
  stockQuantity: number;
}

export const validateProductFields = (
  input: ProductValidationInput,
  t?: TranslatorFn
): Record<string, string> => {
  const msg = (key: TranslationKey, fallback: string) => (t ? t(key) : fallback);
  const errors: Record<string, string> = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = msg('val.nameMin', 'Product title must be at least 2 characters.');
  }
  if (!Number.isFinite(input.price) || input.price <= 0) {
    errors.price = msg('val.priceGtZero', 'Distributor Price (DP) must be greater than ₹0.');
  }
  if (!Number.isFinite(input.mrp) || input.mrp <= 0) {
    errors.mrp = msg('val.mrpGtZero', 'Customer MRP must be greater than ₹0.');
  } else if (Number.isFinite(input.price) && input.price > 0 && input.mrp < input.price) {
    errors.mrp = msg('val.mrpGtePrice', 'Customer MRP cannot be less than Distributor Price.');
  }
  if (!Number.isFinite(input.stockQuantity) || input.stockQuantity < 0) {
    errors.stockQuantity = msg('val.stockNonNeg', 'Stock quantity cannot be negative.');
  }
  if (!Number.isFinite(input.packCount) || input.packCount < 1) {
    errors.packCount = msg('val.packMin', 'Pack count must be at least 1.');
  }
  if (!Number.isFinite(input.padCount) || input.padCount < 1) {
    errors.padCount = msg('val.padMin', 'Pad count must be at least 1.');
  }
  return errors;
};

export const validateProductForm = (input: ProductValidationInput): string | null => {
  const errors = validateProductFields(input);
  const first = Object.values(errors)[0];
  return first || null;
};

export interface AssociateValidationInput {
  name: string;
  phone: string;
  email: string;
  password?: string;
  pan?: string;
  ifsc?: string;
  requireEmail?: boolean;
  requirePassword?: boolean;
}

export const validateAssociateFields = (
  input: AssociateValidationInput,
  t?: TranslatorFn
): Record<string, string> => {
  const msg = (key: TranslationKey, fallback: string) => (t ? t(key) : fallback);
  const errors: Record<string, string> = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = msg('val.fullNameMin', 'Full name must be at least 2 characters.');
  }
  if (!input.phone.trim() || !isValidPhone(input.phone)) {
    errors.phone = msg('val.phone10', 'Please enter a valid 10-digit mobile number.');
  }
  if (input.requireEmail && !input.email.trim()) {
    errors.email = msg('val.emailReq', 'Email address is required.');
  } else if (input.email.trim() && !isValidEmail(input.email)) {
    errors.email = msg('val.emailValid', 'Please enter a valid email address (e.g. name@example.com).');
  }
  if (input.requirePassword && (!input.password || input.password.trim().length < 6)) {
    errors.password = msg('val.passwordMin', 'Password must be at least 6 characters.');
  } else if (input.password && input.password.trim().length > 0 && input.password.trim().length < 6) {
    errors.password = msg('val.passwordMin', 'Password must be at least 6 characters.');
  }
  if (input.pan && input.pan.trim() && !isValidPan(input.pan)) {
    errors.pan = msg('val.panFormat', 'PAN must be 10 characters (e.g. ABCDE1234F).');
  }
  if (input.ifsc && input.ifsc.trim() && !isValidIfsc(input.ifsc)) {
    errors.ifsc = msg('val.ifscFormat', 'IFSC code must be 11 characters (e.g. SBIN0001234).');
  }
  return errors;
};

export const validateAssociateForm = (input: AssociateValidationInput): string | null => {
  const errors = validateAssociateFields(input);
  const first = Object.values(errors)[0];
  return first || null;
};
