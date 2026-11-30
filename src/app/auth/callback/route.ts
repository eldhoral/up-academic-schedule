import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { AKTIF_COOKIE, aktifCookieOptions } from '@/lib/sesi-aktif'
import { loadMenitIdle } from '@/lib/settings'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // The reset-password mail (resetPasswordAction) links here with the recovery token's hash.
  const tokenHash = searchParams.get('type') === 'recovery' ? searchParams.get('token_hash') : null
  const next = searchParams.get('next') ?? '/'

  if (code || tokenHash) {
    const supabase = await createClient()
    const { error } = code
      ? await supabase.auth.exchangeCodeForSession(code)
      : await supabase.auth.verifyOtp({ type: 'recovery', token_hash: tokenHash! })
    if (!error) {
      const forwardedHost = request.headers.get('x-forwarded-host')
      const isLocalEnv = process.env.NODE_ENV === 'development'
      const res = NextResponse.redirect(!isLocalEnv && forwardedHost ? `https://${forwardedHost}${next}` : `${origin}${next}`)
      // A fresh session starts its idle clock here, or the proxy would sign it straight out.
      const menit = await loadMenitIdle(supabase)
      res.cookies.set(AKTIF_COOKIE, String(menit), aktifCookieOptions(menit, !isLocalEnv))
      return res
    }
  }

  // Return the user to an error page or login with instructions
  return NextResponse.redirect(`${origin}/masuk?error=auth_callback_failed`)
}
