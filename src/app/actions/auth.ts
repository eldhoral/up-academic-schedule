'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { AKTIF_COOKIE, aktifCookieOptions, sedangDipakai } from '@/lib/sesi-aktif'
import { loadMenitIdle } from '@/lib/settings'
import { humanDbError } from '@/lib/db-error'
import { emailLogin } from '@/lib/penilaian/akun-eksternal'
import { eksternalAktif } from '@/lib/penilaian/akses'
import { smtpTransport } from '@/lib/mailer'
import { alamatPemulihan, namaTampil } from '@/lib/login'

export type AuthState = {
  error?: string
  message?: string
  success?: boolean
}

/** Best-effort: sign-in/out never fails because logging failed (e.g. service
 *  role key not configured yet), but the failure is logged so it's visible. */
async function logAuthEvent(
  action: 'LOGIN' | 'LOGOUT' | 'UPDATE',
  userId: string,
  email: string,
  newData?: Record<string, unknown>
) {
  try {
    const admin = createAdminClient()
    const { error } = await admin.from('audit_log').insert({
      actor_id: userId,
      actor_email: email,
      action,
      table_name: 'auth',
      ...(newData && { record_id: userId, new_data: newData }),
    })
    if (error) console.error(`audit_log ${action} insert failed:`, error.message)
  } catch (err) {
    console.error(`audit_log ${action} insert failed:`, err)
  }
}

/** A path on this site. '//host' and '/\\host' are rejected: browsers read both as another site. */
const pathSendiri = (p: unknown): p is string => typeof p === 'string' && /^\/(?![/\\])/.test(p)

export async function signInAction(
  prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const input = (formData.get('email') as string)?.trim()
  const password = formData.get('password') as string
  const redirectTo = (formData.get('redirectTo') as string) || '/'

  if (!input || !password) {
    return {
      error: 'Silakan isi email atau username dan kata sandi.',
    }
  }
  // A penguji eksternal signs in with the bare username of its day account.
  const email = emailLogin(input)

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!supabaseUrl || supabaseUrl.includes('placeholder')) {
    return {
      error:
        'Supabase belum dikonfigurasi. Silakan atur NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY pada berkas .env.local Anda.',
    }
  }

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    // Specific check for rate-limiting
    if (error.status === 429 || error.message.toLowerCase().includes('rate limit')) {
      return {
        error: 'Terlalu banyak percobaan masuk yang gagal. Proses masuk ditunda sementara. Silakan tunggu 15 menit lalu coba lagi.',
      }
    }

    // Standard credential error per PLAN.md §3.1c
    return {
      error: 'Username/email dan kata sandi tidak cocok. Periksa kembali keduanya lalu coba lagi. Setelah lima kali gagal, proses masuk akan ditunda selama 15 menit.',
    }
  }

  // An EKSTERNAL day account past berlaku_sampai: the password still works, the account doesn't.
  const { data: profile } = await supabase.from('profiles').select('role, berlaku_sampai').eq('id', data.user.id).maybeSingle()
  if (profile?.role === 'EKSTERNAL' && !(profile.berlaku_sampai && eksternalAktif(profile.berlaku_sampai))) {
    await supabase.auth.signOut()
    return { error: 'Akun ini sudah tidak berlaku.' }
  }

  const menit = await loadMenitIdle(supabase)
  // One active login per account: refused while another browser is signed in and active within the idle limit.
  const klaim = await supabase.rpc('klaim_sesi')
  if (klaim.error) {
    // ponytail: fail open (missing migration, DB hiccup) so nobody is locked out; the rule is a policy, not the security boundary.
    console.error('klaim_sesi failed:', klaim.error.message)
  } else if (klaim.data === false) {
    // 'local': end only this new session; the default ('global') would sign out the browser that holds the account too.
    await supabase.auth.signOut({ scope: 'local' })
    return { error: sedangDipakai(menit) }
  }

  await logAuthEvent('LOGIN', data.user.id, data.user.email ?? email)
  ;(await cookies()).set(AKTIF_COOKIE, String(menit), aktifCookieOptions(menit, process.env.NODE_ENV === 'production'))

  redirect(pathSendiri(redirectTo) ? redirectTo : '/')
}

/** A DOSEN account's Data Dosen email; null for any other account. */
async function emailDosen(admin: ReturnType<typeof createAdminClient>, userId: string): Promise<string | null> {
  const { data: p } = await admin.from('profiles').select('role, kode_dosen').eq('id', userId).maybeSingle()
  if (p?.role !== 'DOSEN' || !p.kode_dosen) return null
  const { data: l } = await admin.from('lecturers').select('email').eq('kode_dosen', p.kode_dosen).maybeSingle()
  return (l?.email as string | null | undefined) ?? null
}

/** input: the email or username the person signs in with. A username account's link goes to alamatPemulihan. */
export async function resetPasswordAction(input: string): Promise<AuthState> {
  const login = typeof input === 'string' ? input.trim() : ''
  if (!login) {
    return {
      error: 'Silakan masukkan email atau username Anda.',
    }
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!supabaseUrl || supabaseUrl.includes('placeholder')) {
    return {
      error: 'Supabase belum dikonfigurasi. Silakan atur berkas .env.local Anda.',
    }
  }

  // Never the request's Origin or Host: a caller sets those, and the mailed link would hand the token to their host.
  // SITE_URL for a self-hosted (Docker) deploy; Vercel sets VERCEL_PROJECT_PRODUCTION_URL (the production domain).
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const origin = process.env.SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:3000')

  // Supabase's own mailer delivers only to the project's team members, so the client never got the mail
  // (kiprat 2026-11-30): the link is made here and sent through the app's Gmail SMTP, like the revisi mail.
  // ponytail: failures are only logged, since an error message would tell whether the address has an account.
  try {
    const admin = createAdminClient()
    const { data, error } = await admin.auth.admin.generateLink({ type: 'recovery', email: emailLogin(login) })
    // ponytail: a username account with no address still gets a link made, never sent; it expires unused.
    const ke = data.user && alamatPemulihan(data.user.email ?? '', data.user.app_metadata, await emailDosen(admin, data.user.id))
    if (error) {
      if (error.code !== 'user_not_found') console.error('Tautan atur ulang kata sandi gagal dibuat:', error.message)
    } else if (ke) {
      const transport = smtpTransport()
      if (!transport) throw new Error('SMTP belum dikonfigurasi')
      const link = `${origin}/auth/callback?token_hash=${encodeURIComponent(data.properties.hashed_token)}&type=recovery&next=/atur-kata-sandi`
      const text = `Yth. Pengguna,\n\nKami menerima permintaan atur ulang kata sandi untuk akun ${namaTampil(data.user.email ?? '', data.user.app_metadata)}. Buka tautan berikut untuk membuat kata sandi baru:\n\n${link}\n\nTautan hanya berlaku satu kali dan untuk waktu terbatas. Abaikan email ini bila Anda tidak memintanya.\n\nSalam,\nAkademik F.Psi UP`
      const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      const [awal, akhir] = text.split(link).map((s) => esc(s).replace(/\n/g, '<br>'))
      await transport({
        to: [ke],
        subject: 'Atur Ulang Kata Sandi — Sistem Informasi Akademik Psikologi',
        text,
        html: `<div style="font-family:Arial,sans-serif;font-size:14px">${awal}<a href="${esc(link)}">Atur ulang kata sandi</a>${akhir}</div>`,
      })
    }
  } catch (err) {
    console.error('Email atur ulang kata sandi gagal dikirim:', err instanceof Error ? err.message : err)
  }

  // Same confirmation regardless of whether the account exists or has an email (per PLAN.md §3.1c)
  return {
    success: true,
    message: 'Jika akun tersebut terdaftar dan memiliki email, tautan atur ulang kata sandi telah dikirim ke email itu. Silakan periksa kotak masuk Anda.',
  }
}

/** Matches the Pengguna page's rule for a new account's first password. */
const MIN_PASSWORD = 8

export async function updatePasswordAction(
  _prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const password = (formData.get('password') as string) ?? ''
  const confirm = (formData.get('confirm') as string) ?? ''

  if (password.length < MIN_PASSWORD) return { error: `Kata sandi minimal ${MIN_PASSWORD} karakter.` }
  if (password !== confirm) return { error: 'Kedua kata sandi tidak sama. Ketik ulang kata sandi baru.' }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi Anda telah berakhir. Silakan masuk kembali.' }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    if (error.code === 'same_password') return { error: 'Kata sandi baru harus berbeda dari kata sandi lama.' }
    if (error.code === 'weak_password') return { error: 'Kata sandi terlalu lemah. Gunakan kombinasi huruf dan angka yang lebih panjang.' }
    if (error.code === 'reauthentication_needed') return { error: 'Demi keamanan, silakan keluar lalu masuk kembali sebelum mengganti kata sandi.' }
    return { error: humanDbError(error) }
  }

  // ponytail: audit_log's action CHECK only allows INSERT/UPDATE/DELETE/LOGIN/LOGOUT, so a
  // password change is an UPDATE on "auth"; add a PASSWORD action with a migration if it needs its own filter.
  await logAuthEvent('UPDATE', user.id, user.email ?? '', { kata_sandi: 'diganti' })
  return { success: true, message: 'Kata sandi berhasil disimpan.' }
}

/** formData.redirectTo (optional): the page to return to after signing in again. */
export async function signOutAction(formData?: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (user) await logAuthEvent('LOGOUT', user.id, user.email ?? '')

  // Free the account for another login; best-effort, the sign-out goes ahead regardless.
  const lepas = await supabase.rpc('lepas_sesi')
  if (lepas.error) console.error('lepas_sesi failed:', lepas.error.message)
  await supabase.auth.signOut()
  const back = formData?.get('redirectTo')
  redirect(pathSendiri(back) ? `/masuk?redirectTo=${encodeURIComponent(back)}` : '/masuk')
}
