import React, { useState, useEffect, useRef } from 'react'
import {
  Leaf,
  Mail,
  Lock,
  ArrowRight,
  User,
  Phone,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import useReveal from '../hooks/useReveal'
import { auth, db } from '../firebase'
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { useAuth } from '../context/AuthContext'
import {
  sanitizeFullName,
  validateFullName,
  sanitizeMobileInput,
  validateMobileNumber,
  sanitizeEmail,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  getFirebaseAuthErrorMessage,
} from '../utils/authValidation'

export default function Register() {
  useReveal()
  const { currentUser } = useAuth()
  const isRegisteringRef = useRef(false)

  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  })

  const [fieldErrors, setFieldErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  // Auto-redirect if already logged in via Firebase (unless registration flow is finishing Firestore write)
  useEffect(() => {
    if (currentUser && !isRegisteringRef.current) {
      window.location.hash = '#/dashboard'
    }
  }, [currentUser])

  const validateSingleField = (fieldName, value, currentForm = form) => {
    switch (fieldName) {
      case 'name':
        return validateFullName(value)
      case 'mobile':
        return validateMobileNumber(value)
      case 'email':
        return validateEmail(value)
      case 'password':
        return validatePassword(value)
      case 'confirmPassword':
        return validateConfirmPassword(currentForm.password, value)
      case 'acceptedTerms':
        return value ? '' : 'You must accept the Terms and Conditions to register.'
      default:
        return ''
    }
  }

  const handleFieldChange = (fieldName, rawValue) => {
    let nextValue = rawValue
    if (fieldName === 'mobile') {
      nextValue = sanitizeMobileInput(rawValue)
    }

    const updatedForm = { ...form, [fieldName]: nextValue }
    setForm(updatedForm)
    setError('')

    if (touched[fieldName] || fieldName === 'mobile' || fieldName === 'password' || fieldName === 'confirmPassword') {
      const nextErrors = {
        ...fieldErrors,
        [fieldName]: validateSingleField(fieldName, nextValue, updatedForm),
      }
      if (fieldName === 'password' && (touched.confirmPassword || updatedForm.confirmPassword)) {
        nextErrors.confirmPassword = validateConfirmPassword(nextValue, updatedForm.confirmPassword)
      }
      setFieldErrors(nextErrors)
    }
  }

  const handleBlur = (fieldName) => {
    let valueToValidate = form[fieldName]
    if (fieldName === 'name') {
      valueToValidate = sanitizeFullName(valueToValidate)
      setForm((prev) => ({ ...prev, name: valueToValidate }))
    } else if (fieldName === 'email') {
      valueToValidate = sanitizeEmail(valueToValidate)
      setForm((prev) => ({ ...prev, email: valueToValidate }))
    }

    setTouched((prev) => ({ ...prev, [fieldName]: true }))
    setFieldErrors((prev) => ({
      ...prev,
      [fieldName]: validateSingleField(fieldName, valueToValidate),
    }))
  }

  const validateAllFields = () => {
    const cleanName = sanitizeFullName(form.name)
    const cleanMobile = sanitizeMobileInput(form.mobile)
    const cleanEmail = sanitizeEmail(form.email)

    const errors = {
      name: validateFullName(cleanName),
      mobile: validateMobileNumber(cleanMobile),
      email: validateEmail(cleanEmail),
      password: validatePassword(form.password),
      confirmPassword: validateConfirmPassword(form.password, form.confirmPassword),
      acceptedTerms: form.acceptedTerms ? '' : 'You must accept the Terms and Conditions to register.',
    }

    setForm((prev) => ({
      ...prev,
      name: cleanName,
      mobile: cleanMobile,
      email: cleanEmail,
    }))
    setTouched({
      name: true,
      mobile: true,
      email: true,
      password: true,
      confirmPassword: true,
      acceptedTerms: true,
    })
    setFieldErrors(errors)

    const hasError = Object.values(errors).some(Boolean)
    return {
      isValid: !hasError,
      cleanName,
      cleanMobile,
      cleanEmail,
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    if (loading) return

    setError('')
    setSuccess('')

    const { isValid, cleanName, cleanMobile, cleanEmail } = validateAllFields()
    if (!isValid) {
      setError('Please fix the highlighted fields before creating your account.')
      return
    }

    setLoading(true)
    isRegisteringRef.current = true

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, form.password)
      const user = userCredential.user

      await updateProfile(user, { displayName: cleanName })

      // Persist profile to Firestore without blocking redirect if Firestore is slow or rules deny writes
      const profileWrite = setDoc(doc(db, 'users', user.uid), {
        name: cleanName,
        phone: cleanMobile,
        mobileNumber: cleanMobile,
        email: cleanEmail,
        createdAt: serverTimestamp(),
      }).catch((fsErr) => {
        console.warn('Firestore profile write failed:', fsErr)
      })

      await Promise.race([
        profileWrite,
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ])

      setSuccess('Account created successfully! Redirecting to your dashboard...')
      isRegisteringRef.current = false
      window.location.hash = '#/dashboard'
    } catch (err) {
      console.error('Registration error:', err)
      isRegisteringRef.current = false
      setError(getFirebaseAuthErrorMessage(err, 'Unable to create your account. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  const inputBaseClass =
    'w-full pl-11 py-2.5 rounded-xl border bg-white/50 focus:bg-white focus:outline-none focus:ring-2 transition-all text-slate-900 placeholder:text-slate-400'
  const validBorderClass = 'border-slate-200 focus:ring-brand-500/20 focus:border-brand-500'
  const errorBorderClass = 'border-red-400 focus:ring-red-500/20 focus:border-red-500'

  const passwordValid = form.password.length >= 6

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-brand-50 via-white to-emerald-50 flex items-center justify-center overflow-hidden px-4 py-12">
      {/* decorative blobs */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full bg-brand-300/40 blur-3xl animate-blob" />
      <div className="pointer-events-none absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-emerald-200/50 blur-3xl animate-blob" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 w-96 h-96 rounded-full bg-lime-200/40 blur-3xl animate-blob" />

      <div className="w-full max-w-md reveal z-10">
        <div className="glass rounded-3xl p-8 md:p-10 shadow-2xl">
          <div className="text-center mb-8">
            <a
              href="#home"
              className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg mb-4 hover:scale-105 transition"
            >
              <Leaf className="w-8 h-8 text-white" />
            </a>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create Account</h1>
            <p className="text-slate-600 mt-2">Join Kisan Alert to grow smarter.</p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleRegister} noValidate>
            {/* Full Name */}
            <div>
              <label htmlFor="register-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className={`h-5 w-5 ${fieldErrors.name ? 'text-red-400' : 'text-slate-400'}`} />
                </div>
                <input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  onBlur={() => handleBlur('name')}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? 'register-name-error' : undefined}
                  className={`${inputBaseClass} pr-4 ${fieldErrors.name ? errorBorderClass : validBorderClass}`}
                  placeholder="Ramesh Kumar"
                  maxLength={50}
                  disabled={loading}
                />
              </div>
              {fieldErrors.name && (
                <p id="register-name-error" className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            {/* Mobile Number */}
            <div>
              <label htmlFor="register-phone" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Mobile Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Phone className={`h-5 w-5 ${fieldErrors.mobile ? 'text-red-400' : 'text-slate-400'}`} />
                </div>
                <input
                  id="register-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  value={form.mobile}
                  onChange={(e) => handleFieldChange('mobile', e.target.value)}
                  onBlur={() => handleBlur('mobile')}
                  aria-invalid={Boolean(fieldErrors.mobile)}
                  aria-describedby={fieldErrors.mobile ? 'register-phone-error' : 'register-phone-hint'}
                  className={`${inputBaseClass} pr-4 ${fieldErrors.mobile ? errorBorderClass : validBorderClass}`}
                  placeholder="9876543210"
                  maxLength={10}
                  disabled={loading}
                />
              </div>
              {fieldErrors.mobile ? (
                <p id="register-phone-error" className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.mobile}
                </p>
              ) : (
                <p id="register-phone-hint" className="mt-1 text-xs text-slate-500">
                  10-digit Indian mobile number starting with 6–9
                </p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label htmlFor="register-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className={`h-5 w-5 ${fieldErrors.email ? 'text-red-400' : 'text-slate-400'}`} />
                </div>
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
                  className={`${inputBaseClass} pr-4 ${fieldErrors.email ? errorBorderClass : validBorderClass}`}
                  placeholder="ramesh@example.com"
                  disabled={loading}
                />
              </div>
              {fieldErrors.email && (
                <p id="register-email-error" className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="register-password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className={`h-5 w-5 ${fieldErrors.password ? 'text-red-400' : 'text-slate-400'}`} />
                </div>
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => handleFieldChange('password', e.target.value)}
                  onBlur={() => handleBlur('password')}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'register-password-error' : 'register-password-hint'}
                  className={`${inputBaseClass} pr-11 ${fieldErrors.password ? errorBorderClass : validBorderClass}`}
                  placeholder="••••••••"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {fieldErrors.password ? (
                <p id="register-password-error" className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.password}
                </p>
              ) : (
                <p
                  id="register-password-hint"
                  className={`mt-1 text-xs ${passwordValid ? 'text-emerald-600 font-medium' : 'text-slate-500'}`}
                >
                  {passwordValid
                    ? 'Password length looks good.'
                    : 'Minimum 6 characters (letters, numbers, or symbols allowed).'}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="register-confirm-password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className={`h-5 w-5 ${fieldErrors.confirmPassword ? 'text-red-400' : 'text-slate-400'}`} />
                </div>
                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
                  onBlur={() => handleBlur('confirmPassword')}
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  aria-describedby={fieldErrors.confirmPassword ? 'register-confirm-error' : undefined}
                  className={`${inputBaseClass} pr-11 ${fieldErrors.confirmPassword ? errorBorderClass : validBorderClass}`}
                  placeholder="••••••••"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                  disabled={loading}
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p id="register-confirm-error" className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            {/* Terms and Conditions */}
            <div>
              <div className="flex items-start">
                <input
                  id="register-terms"
                  type="checkbox"
                  checked={form.acceptedTerms}
                  onChange={(e) => {
                    const checked = e.target.checked
                    setForm((prev) => ({ ...prev, acceptedTerms: checked }))
                    setTouched((prev) => ({ ...prev, acceptedTerms: true }))
                    setFieldErrors((prev) => ({
                      ...prev,
                      acceptedTerms: checked ? '' : 'You must accept the Terms and Conditions to register.',
                    }))
                  }}
                  aria-invalid={Boolean(fieldErrors.acceptedTerms)}
                  aria-describedby={fieldErrors.acceptedTerms ? 'register-terms-error' : undefined}
                  className={`mt-1 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 ${
                    fieldErrors.acceptedTerms ? 'border-red-400' : ''
                  }`}
                  disabled={loading}
                />
                <label htmlFor="register-terms" className="ml-2.5 block text-sm text-slate-600">
                  I agree to the{' '}
                  <span className="font-semibold text-brand-700">Terms and Conditions</span> and{' '}
                  <span className="font-semibold text-brand-700">Privacy Policy</span>.
                </label>
              </div>
              {fieldErrors.acceptedTerms && (
                <p id="register-terms-error" className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.acceptedTerms}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary justify-center text-lg py-3 mt-6 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-5 h-5 ml-1" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <a href="#/login" className="font-semibold text-brand-600 hover:text-brand-700 transition-colors">
              Sign In
            </a>
          </div>
        </div>

        <div className="mt-6 text-center">
          <a href="#home" className="text-sm text-slate-500 hover:text-slate-700 transition-colors">
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  )
}
