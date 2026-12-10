import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { eksternalAktif, halamanDosen } from '@/lib/penilaian/akses'
import { AKTIF_COOKIE } from '@/lib/sesi-aktif'
import { PROFIL_HEADER, tandaiProfil } from '@/lib/profil-header'

export async function updateSession(request: NextRequest) {
  // Only this proxy may set the profile header (see profil-header.ts): drop any copy the client sent.
  request.headers.delete(PROFIL_HEADER)
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  const pathname = request.nextUrl.pathname

  // Don't intercept static assets or API/auth callback routes. Images never reach here (config.matcher).
  // No extension skip: a dynamic segment like /api/export/x.pdf would dodge the login and DOSEN gate.
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/auth') ||
    pathname.startsWith('/jadwal-dosen/') || // the lecturer's secret link and calendar feed: no session
    pathname === '/favicon.ico'
  ) {
    return supabaseResponse
  }

  // If env vars are placeholder or not set, allow access to /masuk
  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('placeholder')) {
    return supabaseResponse
  }

  try {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    })

    // getClaims refreshes an expired session like getUser, but verifies the JWT locally
    // when the project uses asymmetric signing keys instead of asking the Auth server.
    const { data } = await supabase.auth.getClaims()
    const user = data?.claims ?? null

    const isMasuk = pathname === '/masuk'

    // No activity in the browser for the Pengaturan idle limit: the idle cookie expired, so the session ends (see sesi-aktif.ts).
    if (user && !request.cookies.has(AKTIF_COOKIE)) {
      // Free the account (one login per account), then end the session.
      await supabase.rpc('lepas_sesi')
      await supabase.auth.signOut()
      if (isMasuk) return supabaseResponse
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return withCookies(new NextResponse('Sesi berakhir karena tidak ada aktivitas. Masuk kembali.', { status: 401 }), supabaseResponse)
      }
      return withCookies(redirectToMasuk(request, pathname), supabaseResponse)
    }

    // If unauthenticated and trying to access protected route, redirect to /masuk
    if (!user && !isMasuk) return redirectToMasuk(request, pathname)

    // If authenticated and visiting /masuk, redirect to dashboard or redirectTo target
    if (user && isMasuk) {
      // An expired EKSTERNAL is signed out here, or it would bounce between /masuk and its pages forever.
      if (await eksternalKedaluwarsa(supabase, user.sub)) {
        await supabase.auth.signOut()
        return supabaseResponse
      }
      const redirectTo = request.nextUrl.searchParams.get('redirectTo') || '/'
      const url = request.nextUrl.clone()
      url.pathname = redirectTo.startsWith('/') ? redirectTo : `/${redirectTo}`
      url.searchParams.delete('redirectTo')
      return NextResponse.redirect(url)
    }

    // A DOSEN or EKSTERNAL account sees only its grading pages. Deny by default, so a new staff page, export
    // route or action POST can't reach it. RLS (is_staff) still guards the data underneath.
    // The EKSTERNAL list is the narrower one: a page open to neither skips nothing, a page open to both needs no role check.
    // One profiles read per staff request, handed on to getCurrentUser so the page doesn't repeat it.
    // ponytail: a JWT claim (Supabase access token hook) would drop this read too, at the cost of role changes waiting for a token refresh.
    if (user && !isMasuk && !halamanDosen(pathname, 'EKSTERNAL')) {
      const { data: profile, error } = await supabase.from('profiles').select('role, berlaku_sampai, prodi_access, kode_dosen').eq('id', user.sub).maybeSingle()
      // Not a redirect to /masuk: a signed-in user there is sent straight back, which would loop.
      if (error) return withCookies(new NextResponse('Gagal memeriksa akun. Muat ulang halaman.', { status: 503 }), supabaseResponse)
      if (profile?.role === 'EKSTERNAL' && !(profile.berlaku_sampai && eksternalAktif(profile.berlaku_sampai))) {
        await supabase.auth.signOut()
        return withCookies(redirectToMasuk(request, pathname), supabaseResponse)
      }
      const blocked = tolakDosen(request, profile?.role)
      if (blocked) return withCookies(blocked, supabaseResponse)
      const tanda = profile && tandaiProfil({ id: user.sub, ...profile })
      if (tanda) {
        request.headers.set(PROFIL_HEADER, tanda)
        supabaseResponse = withCookies(NextResponse.next({ request }), supabaseResponse)
      }
    }
  } catch (err) {
    // Fail closed: an auth check that throws must not let the request through.
    console.error('Session update error in proxy:', err)
    if (pathname !== '/masuk') return redirectToMasuk(request, pathname)
  }

  return supabaseResponse
}

function redirectToMasuk(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone()
  url.pathname = '/masuk'
  if (pathname !== '/') {
    url.searchParams.set('redirectTo', pathname)
  }
  return NextResponse.redirect(url)
}

async function eksternalKedaluwarsa(supabase: ReturnType<typeof createServerClient>, userId: string): Promise<boolean> {
  const { data } = await supabase.from('profiles').select('role, berlaku_sampai').eq('id', userId).maybeSingle()
  return data?.role === 'EKSTERNAL' && !(data.berlaku_sampai && eksternalAktif(data.berlaku_sampai))
}

/** A DOSEN or EKSTERNAL off its own pages: a page visit goes to Penilaian Saya, anything else (a staff action's POST) gets 403. */
export function tolakDosen(request: NextRequest, role: unknown): NextResponse | null {
  if ((role !== 'DOSEN' && role !== 'EKSTERNAL') || halamanDosen(request.nextUrl.pathname, role)) return null
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new NextResponse('Akun ini tidak dapat membuka halaman ini.', { status: 403 })
  }
  const url = request.nextUrl.clone()
  url.pathname = '/penilaian'
  url.search = ''
  return NextResponse.redirect(url)
}

/** Keep the refreshed session cookies on a response we build ourselves. */
function withCookies(res: NextResponse, from: NextResponse) {
  from.cookies.getAll().forEach((c) => res.cookies.set(c))
  return res
}
