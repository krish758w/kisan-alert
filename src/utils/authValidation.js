/**
 * Authentication validation, sanitization, and Firebase error mapping utilities.
 */

export function sanitizeFullName(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ')
}

export function validateFullName(value) {
  const cleaned = sanitizeFullName(value)
  if (!cleaned) {
    return 'Full name is required.'
  }
  if (!/^[A-Za-z\s]+$/.test(cleaned)) {
    return 'Full name can only contain letters and spaces.'
  }
  if (cleaned.length < 2) {
    return 'Full name must be at least 2 characters.'
  }
  if (cleaned.length > 50) {
    return 'Full name cannot exceed 50 characters.'
  }
  return ''
}

export function sanitizeMobileInput(value) {
  return String(value ?? '').replace(/\D/g, '').slice(0, 10)
}

export function validateMobileNumber(value) {
  const raw = String(value ?? '').trim()
  if (!raw) {
    return 'Mobile number is required.'
  }
  if (!/^\d+$/.test(raw)) {
    return 'Mobile number must contain only numeric digits.'
  }
  if (raw.length !== 10) {
    return 'Mobile number must be exactly 10 digits.'
  }
  if (!/^[6-9]/.test(raw)) {
    return 'Mobile number must start with 6, 7, 8, or 9.'
  }
  return ''
}

export function sanitizeEmail(value) {
  return String(value ?? '').trim().toLowerCase()
}

export function validateEmail(value) {
  const cleaned = sanitizeEmail(value)
  if (!cleaned) {
    return 'Email address is required.'
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
    return 'Please enter a valid email address.'
  }
  return ''
}

export function validatePassword(value) {
  const raw = String(value ?? '')
  if (!raw) {
    return 'Password is required.'
  }
  if (raw.length < 6) {
    return 'Password must be at least 6 characters.'
  }
  return ''
}

export function validateConfirmPassword(password, confirmPassword) {
  const rawConfirm = String(confirmPassword ?? '')
  if (!rawConfirm) {
    return 'Please confirm your password.'
  }
  if (String(password ?? '') !== rawConfirm) {
    return 'Passwords do not match.'
  }
  return ''
}

const FIREBASE_ERROR_MESSAGES = {
  'auth/email-already-in-use': 'An account with this email already exists. Please sign in instead.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/weak-password': 'Password must be at least 6 characters long.',
  'auth/user-not-found': 'No account found with this email address.',
  'auth/wrong-password': 'Incorrect password. Please try again.',
  'auth/invalid-credential': 'Invalid email or password. Please check your credentials and try again.',
  'auth/too-many-requests': 'Too many failed attempts. Please wait a few minutes before trying again.',
  'auth/network-request-failed': 'Network error. Please check your internet connection and try again.',
  'auth/user-disabled': 'This account has been disabled. Please contact support.',
  'auth/operation-not-allowed': 'Email/password sign-in is currently unavailable.',
}

export function getFirebaseAuthErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback
  const code = error.code || ''
  if (FIREBASE_ERROR_MESSAGES[code]) {
    return FIREBASE_ERROR_MESSAGES[code]
  }
  if (typeof error.message === 'string' && error.message.toLowerCase().includes('network')) {
    return FIREBASE_ERROR_MESSAGES['auth/network-request-failed']
  }
  return fallback
}
