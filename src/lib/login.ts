/**
 * Username logins: Supabase Auth needs an email, so a bare username signs in as <username>@penguji.local.
 * Used by accounts made on Pengguna with a username and by the external examiners' day accounts.
 */
const DOMAIN = 'penguji.local'

export const emailLogin = (input: string): string => (input.includes('@') ? input : `${input}@${DOMAIN}`)

/** What the person types to sign in: the username for a username login, else the email itself. */
export const namaLogin = (email: string): string => (email.endsWith(`@${DOMAIN}`) ? email.slice(0, -DOMAIN.length - 1) : email)

/**
 * The login name as the Super Admin typed it (kiprat 2026-11-30: AKADEMIKS2 showed as akademiks2). Auth stores emails
 * lowercased, so the typed form lives in app_metadata.username (only the service role can write it); older accounts fall back to namaLogin.
 */
export const namaTampil = (email: string, appMetadata?: Record<string, unknown> | null): string =>
  (typeof appMetadata?.username === 'string' && appMetadata.username) || namaLogin(email)

export const USERNAME_MAX = 64
const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/

/** A username login: its Auth email is <username>@penguji.local, an address with no inbox. */
export const akunUsername = (email: string): boolean => email.endsWith(`@${DOMAIN}`)

/**
 * The real address a username account's Lupa kata sandi link goes to (2026-12-01), set by the Super Admin on Pengguna and
 * kept in app_metadata.email_pemulihan (only the service role writes it). Blank = none.
 */
export function cekEmailPemulihan(raw: string): { email: string } | { error: string } {
  const email = raw.trim().toLowerCase()
  if (!email) return { email: '' }
  if (email.length > 254 || !EMAIL.test(email) || akunUsername(email)) return { error: 'Email pemulihan tidak valid.' }
  return { email }
}

/**
 * Where the reset link goes: the login itself when it is a real email; else, for a DOSEN, the Data Dosen email (the one
 * source for a lecturer's address); else the email pemulihan. null = nowhere to send.
 */
export const alamatPemulihan = (email: string, appMetadata?: Record<string, unknown> | null, emailDosen?: string | null): string | null =>
  !akunUsername(email) ? email : emailDosen?.trim() || (typeof appMetadata?.email_pemulihan === 'string' && appMetadata.email_pemulihan) || null

/**
 * A new username: 3-64 of a-z 0-9 . _ -, starting with a letter or digit, or a real email address
 * (kiprat 2026-11-30). eks- belongs to the external day accounts; @penguji.local is the bare usernames' domain.
 */
export function cekUsername(raw: string): { username: string; tampil: string } | { error: string } {
  const tampil = raw.trim()
  const username = tampil.toLowerCase()
  if (username.includes('@')) {
    if (username.length > 254 || !EMAIL.test(username)) return { error: 'Alamat email tidak valid.' }
    if (username.endsWith(`@${DOMAIN}`)) return { error: `Alamat @${DOMAIN} dipakai sistem; tulis username saja.` }
    return { username, tampil }
  }
  if (!new RegExp(`^[a-z0-9][a-z0-9._-]{2,${USERNAME_MAX - 1}}$`).test(username)) {
    return { error: `Username 3–${USERNAME_MAX} karakter: huruf, angka, titik, garis bawah, atau tanda hubung, diawali huruf atau angka. Bisa juga alamat email.` }
  }
  if (username.startsWith('eks-')) return { error: 'Username yang diawali "eks-" dipakai untuk akun penguji eksternal.' }
  return { username, tampil }
}
