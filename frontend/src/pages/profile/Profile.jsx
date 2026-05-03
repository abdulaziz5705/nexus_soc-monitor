import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { User, Upload } from 'lucide-react'
import { authService } from '@/services/auth'
import { useAuthStore } from '@/store/authStore'
import { Button, Input, Textarea, Alert, Skeleton } from '@/components/ui'

export default function Profile() {
  const { user, setUser } = useAuthStore()
  const queryClient = useQueryClient()

  const { data: profile, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: () => authService.me().then((r) => r.data),
    onSuccess: (data) => setUser(data),
  })

  const [form, setForm] = useState(null)
  const [msg, setMsg] = useState(null)

  const data = profile || user
  const currentForm = form || {
    bio: data?.profile?.bio || '',
    phone: data?.profile?.phone || '',
    company: data?.profile?.company || '',
  }

  const updateMutation = useMutation({
    mutationFn: (d) => authService.updateProfile(d),
    onSuccess: ({ data: updated }) => {
      setUser(updated)
      queryClient.invalidateQueries(['me'])
      setMsg({ type: 'success', text: 'Profile updated successfully.' })
      setForm(null)
    },
    onError: () => setMsg({ type: 'error', text: 'Update failed. Please try again.' }),
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    updateMutation.mutate(currentForm)
  }

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6">
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      {/* Header card */}
      <div className="bg-[#111827] border border-white/[0.07] rounded-xl p-6 mb-6 flex items-center gap-5">
        <div className="w-14 h-14 rounded-full bg-indigo-900/50 border border-indigo-800/40 flex items-center justify-center text-indigo-300 text-xl font-semibold">
          {data?.username?.[0]?.toUpperCase() || <User size={20} />}
        </div>
        <div>
          <p className="text-lg font-semibold text-white">{data?.first_name} {data?.last_name}</p>
          <p className="text-sm text-slate-500">{data?.email}</p>
          <span className="text-[10px] uppercase tracking-wider font-medium text-indigo-400 bg-indigo-950/50 px-2 py-0.5 rounded-full mt-1 inline-block">
            {data?.role || 'customer'}
          </span>
        </div>
      </div>

      {/* Edit form */}
      <div className="bg-[#111827] border border-white/[0.07] rounded-xl p-6">
        <h2 className="text-base font-semibold text-white mb-5">Profile details</h2>

        {msg && <div className="mb-5"><Alert type={msg.type}>{msg.text}</Alert></div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Textarea
            label="Bio"
            placeholder="Tell us about yourself…"
            rows={3}
            value={currentForm.bio}
            onChange={(e) => setForm({ ...currentForm, bio: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Phone"
              placeholder="+1 555 000 0000"
              value={currentForm.phone}
              onChange={(e) => setForm({ ...currentForm, phone: e.target.value })}
            />
            <Input
              label="Company"
              placeholder="Acme Corp"
              value={currentForm.company}
              onChange={(e) => setForm({ ...currentForm, company: e.target.value })}
            />
          </div>
          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" loading={updateMutation.isPending}>Save changes</Button>
            <a href="/uploads" className="btn-ghost">
              <Upload size={14} /> Manage uploads
            </a>
          </div>
        </form>
      </div>
    </div>
  )
}
