import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff, LockKeyhole, UserCircle2 } from 'lucide-react'
import { useSocAuthStore } from '@/store/socAuthStore'
import { socAuthService } from '@/services/socAuth'
import { Button, Alert } from '@/components/ui'

export default function SocLogin() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { setSocAuth } = useSocAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = location.state?.from?.pathname || '/soc-monitor'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data } = await socAuthService.login(form)
      setSocAuth(data.token, data.user)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err.response?.data?.detail || 'SOC login failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-500/30">
            <Shield size={20} className="text-emerald-400" />
          </div>
          <h1 className="text-2xl font-semibold text-white">SOC Analyst Access</h1>
          <p className="mt-2 text-sm text-slate-500">
            Restricted portal for monitoring, triage, and incident review.
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6 shadow-2xl shadow-black/20">
          {error && (
            <div className="mb-5">
              <Alert type="error">{error}</Alert>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Analyst email
              </label>
              <div className="relative">
                <UserCircle2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  placeholder="analyst@nexus.demo"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input pl-10"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Password
              </label>
              <div className="relative">
                <LockKeyhole size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input pl-10 pr-10"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  onClick={() => setShowPw((v) => !v)}
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <Button type="submit" loading={loading} className="w-full justify-center">
              Sign in to SOC
            </Button>
          </form>

          <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-300">
            SOC access is limited to pre-provisioned analyst accounts. Public registration is disabled.
          </div>
        </div>
      </div>
    </div>
  )
}