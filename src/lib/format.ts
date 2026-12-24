/**
 * Formatting and Validation Utilities for Nestora
 *
 * Rules:
 * - Currency PKR, always shown as 'Rs. 1,250'
 * - Customer phone numbers are Pakistani mobiles: 03XXXXXXXXX (11 digits)
 */

import { z } from 'zod';

/**
 * Format a numeric amount to PKR currency format.
 * Example: 1250 -> "Rs. 1,250", 0 -> "Rs. 0"
 */
export function formatPKR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return 'Rs. 0';
  }

  // Format with thousands separator, no decimal pennies since PKR is commonly whole rupees
  const formatted = new Intl.NumberFormat('en-PK', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(Math.round(amount));

  return `Rs. ${formatted}`;
}

/**
 * Regular expression for standard 11-digit Pakistani mobile numbers:
 * Starts with '03', followed by exactly 9 digits.
 */
export const PAKISTANI_MOBILE_REGEX = /^03[0-9]{9}$/;

/**
 * Clean and normalize a phone string:
 * Removes spaces, hyphens, parentheses.
 * If user entered "+923001234567" or "923001234567", normalizes to "03001234567".
 */
export function normalizePakistaniPhone(raw: string): string {
  if (!raw) return '';
  let cleaned = raw.replace(/[\s\-()]/g, '');

  if (cleaned.startsWith('+92')) {
    cleaned = '0' + cleaned.slice(3);
  } else if (cleaned.startsWith('92') && cleaned.length === 12) {
    cleaned = '0' + cleaned.slice(2);
  }

  return cleaned;
}

/**
 * Check whether a string is a valid Pakistani mobile number (03XXXXXXXXX).
 */
export function isValidPakistaniPhone(raw: string): boolean {
  const normalized = normalizePakistaniPhone(raw);
  return PAKISTANI_MOBILE_REGEX.test(normalized);
}

/**
 * Format a Pakistani mobile number for clean, readable display (e.g. "+92 300 1234567").
 */
export function formatPhoneDisplay(phone: string): string {
  if (!phone) return '';
  const norm = normalizePakistaniPhone(phone);
  if (norm.length === 11 && norm.startsWith('0')) {
    return `+92 ${norm.slice(1, 4)} ${norm.slice(4)}`;
  }
  return phone;
}

/**
 * Converts a Pakistani mobile number (e.g. "03001234567") to international WhatsApp format (e.g. "923001234567")
 * and returns the full wa.me link with an optional prefilled message.
 */
export function buildWhatsAppLink(phone: string, message?: string): string {
  let intlPhone = phone.replace(/[\s\-()+]/g, '');

  if (intlPhone.startsWith('03')) {
    intlPhone = '92' + intlPhone.slice(1);
  } else if (!intlPhone.startsWith('92') && intlPhone.startsWith('3')) {
    intlPhone = '92' + intlPhone;
  }

  const encodedMessage = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${intlPhone}${encodedMessage}`;
}

/**
 * Format a 24-hour time string (e.g. "18:00:00" or "17:30") into friendly 12-hour format ("6:00 PM").
 */
export function formatCutoffTime(rawTime: string | null | undefined): string {
  if (!rawTime) return '6:00 PM';
  const parts = rawTime.split(':');
  const hours = parseInt(parts[0] || '18', 10);
  const minutes = parseInt(parts[1] || '0', 10);
  if (isNaN(hours) || isNaN(minutes)) return '6:00 PM';
  const period = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  const mins = String(minutes).padStart(2, '0');
  return `${h12}:${mins} ${period}`;
}

/**
 * Zod schema for Pakistani phone validation.
 */
export const pakistaniPhoneSchema = z
  .string()
  .transform((val) => normalizePakistaniPhone(val))
  .refine((val) => PAKISTANI_MOBILE_REGEX.test(val), {
    message: 'Phone number must be an 11-digit Pakistani mobile number (e.g. 03001234567)',
  });
