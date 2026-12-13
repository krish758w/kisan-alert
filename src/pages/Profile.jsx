import React, { useEffect, useState } from 'react'
import Sidebar from '../components/dashboard/Sidebar'
import Topbar from '../components/dashboard/Topbar'
import useReveal from '../hooks/useReveal'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { db } from '../firebase'
import { doc, setDoc } from 'firebase/firestore'
import { User, Phone, Mail, MapPin, Sprout, CheckCircle2, AlertCircle, Save, Pencil, X } from 'lucide-react'

export default function Profile() {
  useReveal()
  const { currentUser, userData } = useAuth()
  const { t } = useLanguage()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(null)

  useEffect(() => {
    if (currentUser === null) {
      window.location.hash = '#/login'
    }
  }, [currentUser])

  useEffect(() => {
    setName(userData?.name || currentUser?.displayName || '')
    setPhone(userData?.phone || '')
  }, [userData, currentUser])

  if (!currentUser) return null

  const savedName = userData?.name || currentUser?.displayName || ''
  const savedPhone = userData?.phone || ''
  const details = userData?.farmerDetails
  const farmLocation = details
    ? [details.village, details.district, details.state].filter(Boolean).join(', ')
    : 'Not set yet'

  const handleCancel = () => {
    setName(savedName)
    setPhone(savedPhone)
    setEditing(false)
    setStatus(null)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setStatus(null)
    try {
      await setDoc(
        doc(db, 'users', currentUser.uid),
        {
          name: name.trim(),
          phone: phone.trim(),
          email: currentUser.email || userData?.email || '',
          updatedAt: new Date(),
        },
        { merge: true }
      )
      setEditing(false)
      setStatus({ type: 'success', message: 'Profile updated in Firebase successfully.' })
    } catch (err) {
      console.error('Error updating profile:', err)
      setStatus({
        type: 'error',
        message: err?.message || 'Failed to update profile. Please try again.',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-brand-50 via-white to-emerald-50 overflow-x-hidden">
      <div className="pointer-events-none fixed -top-40 -left-40 w-[28rem] h-[28rem] rounded-full bg-brand-300/40 blur-3xl animate-blob" />
      <div className="pointer-events-none fixed top-1/2 -right-40 w-[28rem] h-[28rem] rounded-full bg-emerald-200/50 blur-3xl animate-blob" />

      <div className="relative flex">
        <Sidebar />
        <div className="flex-1 min-w-0 lg:ml-72">
          <Topbar />
          <main className="p-4 md:p-8 space-y-6">
            <div className="reveal">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-brand-700 text-xs font-semibold">
                👤 {t('profile.badge')}
              </span>
              <h1 className="mt-3 text-2xl md:text-4xl font-black text-slate-900">
                {t('profile.title1')} <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent">{t('profile.title2')}</span>
              </h1>
              <p className="text-slate-600 mt-1">{t('profile.subtitle')}</p>
            </div>

            {status && (
              <div
                className={`glass rounded-2xl px-4 py-3 text-sm font-medium flex items-center gap-2.5 ${
                  status.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900'
                    : 'border-red-200 bg-red-50/80 text-red-800'
                }`}
              >
                {status.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span>{status.message}</span>
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Personal Info (View-first, Edit on demand) */}
              <div className="glass rounded-3xl p-6 md:p-7 flex flex-col justify-between animate-fade-up">
                <div>
                  <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/60">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-black text-2xl grid place-items-center shadow-lg shrink-0">
                        {(savedName || currentUser.email || 'F').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 text-lg truncate">{savedName || 'Farmer'}</div>
                        <div className="text-xs text-slate-500 truncate">{currentUser.email}</div>
                      </div>
                    </div>

                    {!editing && (
                      <button
                        type="button"
                        onClick={() => {
                          setStatus(null)
                          setEditing(true)
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/80 border border-white text-brand-700 text-xs font-bold hover:bg-white shadow-sm transition shrink-0"
                      >
                        <Pencil className="w-3.5 h-3.5" /> {t('profile.edit')}
                      </button>
                    )}
                  </div>

                  {!editing ? (
                    <div className="mt-6 space-y-3 text-sm">
                      <InfoRow
                        icon={<User className="w-4 h-4 text-brand-600" />}
                        label={t('profile.fullName')}
                        value={savedName || 'Not set (click Edit)'}
                      />
                      <InfoRow
                        icon={<Phone className="w-4 h-4 text-brand-600" />}
                        label={t('profile.phone')}
                        value={savedPhone || 'Not set (click Edit)'}
                      />
                      <InfoRow
                        icon={<Mail className="w-4 h-4 text-brand-600" />}
                        label={t('profile.email')}
                        value={currentUser.email || 'Not set'}
                      />
                    </div>
                  ) : (
                    <form onSubmit={handleSave} className="mt-6 space-y-4">
                      <div>
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                          <User className="w-4 h-4 text-brand-600" /> {t('profile.fullName')}
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Enter your name"
                          required
                          className="w-full px-4 py-2.5 rounded-xl bg-white/70 border border-white/70 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                        />
                      </div>

                      <div>
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                          <Phone className="w-4 h-4 text-brand-600" /> {t('profile.phone')}
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full px-4 py-2.5 rounded-xl bg-white/70 border border-white/70 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                        />
                      </div>

                      <div>
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                          <Mail className="w-4 h-4 text-brand-600" /> {t('profile.email')}
                        </label>
                        <input
                          type="email"
                          value={currentUser.email || ''}
                          disabled
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-100/70 border border-white/70 text-sm text-slate-500 cursor-not-allowed"
                        />
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={saving}
                          className="flex-1 btn-primary justify-center py-2.5 text-sm disabled:opacity-60"
                        >
                          <Save className="w-4 h-4" />
                          {saving ? t('profile.saving') : t('profile.saveChanges')}
                        </button>
                        <button
                          type="button"
                          onClick={handleCancel}
                          disabled={saving}
                          className="btn-ghost py-2.5 px-4 text-sm"
                        >
                          <X className="w-4 h-4" /> {t('profile.cancel')}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>

              {/* Farm Details Summary */}
              <div className="glass rounded-3xl p-6 md:p-7 flex flex-col justify-between animate-fade-up">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-brand-700 grid place-items-center shadow-md text-white">
                      <Sprout className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest text-brand-600">Farm Details</div>
                      <h2 className="font-bold text-slate-900">{t('profile.farmTitle')}</h2>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3 text-sm">
                    <InfoRow icon={<MapPin className="w-4 h-4 text-brand-600" />} label="Location" value={farmLocation} />
                    <InfoRow label="Land Area" value={details?.landArea ? `${details.landArea} acres` : 'Not set'} />
                    <InfoRow label="Season" value={details?.season || 'Not set'} />
                    <InfoRow label="Current Crop" value={details?.currentCrop || 'Not set'} />
                    <InfoRow label="Soil Type" value={details?.soil || 'Not set'} />
                    <InfoRow label="Water Availability" value={details?.water || 'Not set'} />
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/60 flex flex-wrap gap-3">
                  <a href="#/crop" className="btn-primary py-2.5 px-5 text-sm">
                    {t('profile.editFarm')}
                  </a>
                  <a href="#/weather" className="btn-ghost py-2.5 px-5 text-sm">
                    {t('profile.viewWeather')}
                  </a>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-white/60 border border-white/70 px-4 py-2.5">
      <span className="flex items-center gap-2 text-slate-500 font-medium text-xs uppercase tracking-wider">
        {icon}
        {label}
      </span>
      <span className="font-semibold text-slate-900 text-right">{value}</span>
    </div>
  )
}
