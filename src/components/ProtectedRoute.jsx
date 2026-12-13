import React, { useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth()

  useEffect(() => {
    if (!loading && !currentUser) {
      window.location.hash = '#/login'
    }
  }, [currentUser, loading])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 via-white to-emerald-50">
        <div className="flex items-center gap-3 text-brand-700 font-semibold">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Verifying session...</span>
        </div>
      </div>
    )
  }

  if (!currentUser) {
    return null
  }

  return children
}
