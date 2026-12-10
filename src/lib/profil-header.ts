import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * The proxy already reads the signed-in user's profiles row to gate the page; it hands that row to the
 * page in this request header so getCurrentUser doesn't read it a second time. The proxy deletes any
 * incoming copy, and the value is HMAC-signed with the service-role key, so a client can't forge one
 * on a path the proxy never sees (its matcher skips image extensions). No key: no header, the page reads profiles itself.
 */
export const PROFIL_HEADER = 'x-krs-profil'

export type ProfilRow = { id: string; role: string; prodi_access: string | null; kode_dosen: string | null; berlaku_sampai: string | null }

const sign = (body: string, key: string) => createHmac('sha256', key).update(body).digest('base64url')

export function tandaiProfil(p: ProfilRow, key = process.env.SUPABASE_SERVICE_ROLE_KEY): string | null {
  if (!key) return null
  const body = Buffer.from(JSON.stringify(p)).toString('base64url')
  return `${body}.${sign(body, key)}`
}

/** The row the proxy signed, or null for a missing, tampered or unsigned header. */
export function bacaProfil(value: string | null | undefined, key = process.env.SUPABASE_SERVICE_ROLE_KEY): ProfilRow | null {
  if (!value || !key) return null
  const [body, sig] = value.split('.')
  if (!body || !sig) return null
  const got = Buffer.from(sig)
  const want = Buffer.from(sign(body, key))
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString()) as ProfilRow
  } catch {
    return null
  }
}
