import { redirect } from 'next/navigation'
import { AppShell } from '@/components/AppShell'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/roles'
import { createAdminClient } from '@/lib/supabase/admin'
import { akunUsername, namaTampil } from '@/lib/login'
import { PenggunaClient, type Profile, type DosenOption } from './PenggunaClient'

export default async function PenggunaPage() {
  const me = await getCurrentUser()
  if (!me) redirect('/masuk')
  if (me.role !== 'SUPERADMIN') redirect('/')

  const supabase = await createClient()
  const [{ data }, { data: lecturers }, auth] = await Promise.all([
    supabase.from('profiles').select('*').order('created_at'),
    supabase.from('lecturers').select('kode_dosen, nama, eksternal, email').order('nama'),
    // ponytail: one page of 1000 logins; page through listUsers if the faculty ever has more.
    createAdminClient().auth.admin.listUsers({ perPage: 1000 }),
  ])
  // The username as typed lives in Auth's app_metadata (see namaTampil).
  const meta = new Map((auth.data?.users ?? []).map((u) => [u.id, u.app_metadata]))

  return (
    <AppShell active="/pengguna">
      <main className="flex-1 p-[1.3rem] max-w-[1400px] w-full mx-auto">
        <PenggunaClient
          users={((data as Profile[]) ?? []).map((u) => {
            const m = meta.get(u.id)
            // null = an email login, which gets the reset link itself; '' = a username login with no email pemulihan yet.
            const email_pemulihan = akunUsername(u.email) ? (typeof m?.email_pemulihan === 'string' ? m.email_pemulihan : '') : null
            return { ...u, email: namaTampil(u.email, m), email_pemulihan }
          })}
          currentUserId={me.id}
          dosen={(lecturers as DosenOption[]) ?? []}
        />
      </main>
    </AppShell>
  )
}
