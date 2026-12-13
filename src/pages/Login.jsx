import React, { useState, useEffect } from 'react'
import {
  Leaf,
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import useReveal from '../hooks/useReveal'
import { auth } from '../firebase'
import {
  signInWithEmailAndPassword,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from 'firebase/auth'
import { useAuth } from '../context/AuthContext'
import {
  sanitizeEmail,
  validateEmail,
  validatePassword,
  getFirebaseAuthErrorMessage,
} from '../utils/authValidation'

export default function Login() {
  useReveal()
  const { currentUser } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)

  const [fieldErrors, setFieldErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (currentUser) {
      window.location.hash = '#/dashboard'
    }
  }, [currentUser])

  const handleEmailChange = (value) => {
    setEmail(value)
    setError('')
    setSuccess('')
    if (touched.email) {
      setFieldErrors((prev) => ({ ...prev, email: validateEmail(value) }))
    }
  }

  const handlePasswordChange = (value) => {
    setPassword(value)
    setError('')
    setSuccess('')
    if (touched.password) {
      setFieldErrors((prev) => ({ ...prev, password: validatePassword(value) }))
    }
  }

  const handleBlur = (fieldName) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }))
    if (fieldName === 'email') {
      const cleanEmail = sanitizeEmail(email)
      setEmail(cleanEmail)
      setFieldErrors((prev) => ({ ...prev, email: validateEmail(cleanEmail) }))
    } else if (fieldName === 'password') {
      setFieldErrors((prev) => ({ ...prev, password: validatePassword(password) }))
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    if (loading) return

    setError('')
    setSuccess('')

    const cleanEmail = sanitizeEmail(email)
    setEmail(cleanEmail)

    const emailErr = validateEmail(cleanEmail)
    const passwordErr = validatePassword(password)

    setTouched({ email: true, password: true })
    setFieldErrors({ email: emailErr, password: passwordErr })

    if (emailErr || passwordErr) {
      setError('Please fix the highlighted fields before signing in.')
      return
    }

    setLoading(true)

    try {
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      )
      await signInWithEmailAndPassword(auth, cleanEmail, password)
      setSuccess('Signed in successfully! Redirecting to your dashboard...')
      window.location.hash = '#/dashboard'
    } catch (err) {
      console.error('Login error:', err)
      setError(getFirebaseAuthErrorMessage(err, 'Invalid email or password.'))
    } finally {
      setLoading(false)
    }
  }

  const inputBaseClass =
    'w-full pl-11 py-3 rounded-xl border bg-white/50 focus:bg-white focus:outline-none focus:ring-2 transition-all text-slate-900 placeholder:text-slate-400'
  const validBorderClass = 'border-slate-200 focus:ring-brand-500/20 focus:border-brand-500'
  const errorBorderClass = 'border-red-400 focus:ring-red-500/20 focus:border-red-500'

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
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome Back
            </h1>
            <p className="text-slate-600 mt-2">
              Sign in to manage your farm smarter.
            </p>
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

          <form className="space-y-5" onSubmit={handleLogin} noValidate>
              <div>
                <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className={`h-5 w-5 ${fieldErrors.email ? 'text-red-400' : 'text-slate-400'}`} />
                  </div>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    onBlur={() => handleBlur('email')}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                    className={`${inputBaseClass} pr-4 ${fieldErrors.email ? errorBorderClass : validBorderClass}`}
                    placeholder="ramesh@example.com"
                    disabled={loading}
                  />
                </div>
                {fieldErrors.email && (
                  <p id="login-email-error" className="mt-1.5 text-xs font-medium text-red-600">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className={`h-5 w-5 ${fieldErrors.password ? 'text-red-400' : 'text-slate-400'}`} />
                  </div>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    onBlur={() => handleBlur('password')}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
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
                {fieldErrors.password && (
                  <p id="login-password-error" className="mt-1.5 text-xs font-medium text-red-600">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={loading}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600">
                  Remember me
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary justify-center text-lg py-3 mt-4 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-5 h-5 ml-1" />
                  </>
                )}
              </button>
            </form>

          <div className="mt-8 text-center text-sm text-slate-600">
            Don't have an account?{' '}
            <a href="#/register" className="font-semibold text-brand-600 hover:text-brand-700 transition-colors">
              Get Started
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
