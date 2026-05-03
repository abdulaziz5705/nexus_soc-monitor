import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { authService } from '@/services/auth'
import { Button, Input, Alert } from '@/components/ui'

export default function Register() {
  const [form, setForm] = useState({
    first_name: '', last_name: '', username: '', email: '', password: '',
  })
  const [errors, setErrors] = useState({})
  const [globalError, setGlobalError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
    setGlobalError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setGlobalError('')
    setLoading(true)
    try {
      const { data } = await authService.register(form)
      setAuth(data.token, data.user)
      navigate('/')
    } catch (err) {
      const data = err.response?.data

      if (!data) {
        setGlobalError('Tarmoq xatosi. Backend 8000-portda ishlayaptimi?')
        return
      }

      const fieldErrors = {}
      let hasFieldErrors = false

      Object.entries(data).forEach(([key, val]) => {
        const msg = Array.isArray(val) ? val[0] : val
        if (key === 'non_field_errors') {
          setGlobalError(msg)
        } else {
          fieldErrors[key] = msg
          hasFieldErrors = true
        }
      })

      if (hasFieldErrors) {
        setErrors(fieldErrors)
      } else if (!data.non_field_errors) {
        setGlobalError(typeof data === 'string' ? data : 'Ro\'yxatdan o\'tish muvaffaqiyatsiz. Ma\'lumotlarni tekshiring.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Shield size={18} className="text-white" />
          </div>
          <h1 className="text-xl font-semibold text-white">Hisob yarating</h1>
          <p className="text-sm text-slate-500 mt-1">Nexus Commerce ga qo'shiling</p>
        </div>

        <div className="bg-[#111827] border border-white/[0.07] rounded-xl p-6">

          {globalError && (
            <div className="mb-5">
              <Alert type="error">{globalError}</Alert>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            {/* Ism qatori */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Ism</label>
                <input
                  className={`input ${errors.first_name ? 'border-red-500/60' : ''}`}
                  placeholder="Ali"
                  value={form.first_name}
                  onChange={set('first_name')}
                />
                {errors.first_name && <p className="text-xs text-red-400">{errors.first_name}</p>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Familiya</label>
                <input
                  className={`input ${errors.last_name ? 'border-red-500/60' : ''}`}
                  placeholder="Valiyev"
                  value={form.last_name}
                  onChange={set('last_name')}
                />
                {errors.last_name && <p className="text-xs text-red-400">{errors.last_name}</p>}
              </div>
            </div>

            {/* Foydalanuvchi nomi */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Foydalanuvchi nomi</label>
              <input
                className={`input ${errors.username ? 'border-red-500/60' : ''}`}
                placeholder="alivaliyev"
                value={form.username}
                onChange={set('username')}
                required
              />
              {errors.username
                ? <p className="text-xs text-red-400">{errors.username}</p>
                : <p className="text-xs text-slate-600">Faqat harf, raqam va pastki chiziq</p>
              }
            </div>

            {/* Elektron pochta */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Elektron pochta</label>
              <input
                type="email"
                className={`input ${errors.email ? 'border-red-500/60' : ''}`}
                placeholder="ali@kompaniya.com"
                value={form.email}
                onChange={set('email')}
                required
              />
              {errors.email && <p className="text-xs text-red-400">{errors.email}</p>}
            </div>

            {/* Parol */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Parol</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className={`input pr-10 ${errors.password ? 'border-red-500/60' : ''}`}
                  placeholder="Kamida 8 ta belgi"
                  value={form.password}
                  onChange={set('password')}
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  onClick={() => setShowPw((v) => !v)}
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password
                ? <p className="text-xs text-red-400">{errors.password}</p>
                : <p className="text-xs text-slate-600">Kamida 8 ta belgi</p>
              }
            </div>

            <Button type="submit" loading={loading} className="w-full justify-center mt-1">
              Hisob yaratish
            </Button>
          </form>

          <p className="text-center text-xs text-slate-600 mt-5">
            Hisobingiz bormi?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 transition-colors">
              Kirish
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}