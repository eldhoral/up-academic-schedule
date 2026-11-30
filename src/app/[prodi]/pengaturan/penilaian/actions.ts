'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { humanDbError } from '@/lib/db-error'
import { managerOnly } from '@/lib/prodi-server'
import {
  validateAspek, validateKetentuan, validatePeriode, validatePertanyaan, validatePilihanYudisium, validatePredikat, validateSks, validateTabelNilai, validateTanggal,
  type Aspek, type BarisNilai, type BarisPredikat, type Pertanyaan, type Yudisium,
} from '@/lib/penilaian/aturan'
import { parseProdi } from '@/lib/prodi'

export type Kunci =
  | 'aspek_bimbingan' | 'aspek_sidang' | 'pilihan_yudisium' | 'tabel_nilai' | 'predikat' | 'sks_skripsi' | 'tanggal_mulai_penilaian'
  | 'pertanyaan_prasidang' | 'periode_bimbingan' | 'ketentuan_sidang'
export type Hasil = { error: string } | { ok: true }

const BENTUK = 'Data tidak berbentuk benar. Muat ulang halaman lalu coba lagi.'
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const isStr = (v: unknown): v is string => typeof v === 'string'
const rows = (v: unknown): Record<string, unknown>[] | null => (Array.isArray(v) && v.every(isObj) ? v : null)

/** Shape check, then the same validate* the editor shows inline. Returns the value to store. */
function periksa(kunci: Kunci, value: unknown): { error: string } | { nilai: unknown } {
  const r = rows(value)
  if (kunci === 'aspek_bimbingan' || kunci === 'aspek_sidang') {
    if (!r || !r.every((x) => isStr(x.label) && isNum(x.bobot) && Array.isArray(x.sub) && x.sub.every(isStr))) return { error: BENTUK }
    const a: Aspek[] = r.map((x) => ({
      label: (x.label as string).trim(), bobot: x.bobot as number,
      sub: (x.sub as string[]).map((s) => s.trim()).filter(Boolean),
    }))
    return validateAspek(a) ? { error: validateAspek(a)! } : { nilai: a }
  }
  if (kunci === 'pilihan_yudisium') {
    if (!r || !r.every((x) => isStr(x.label) && typeof x.lulus === 'boolean')) return { error: BENTUK }
    const y: Yudisium[] = r.map((x) => ({ label: (x.label as string).trim(), lulus: x.lulus as boolean }))
    return validatePilihanYudisium(y) ? { error: validatePilihanYudisium(y)! } : { nilai: y }
  }
  if (kunci === 'tabel_nilai') {
    if (!r || !r.every((x) => isNum(x.min) && isStr(x.huruf) && isNum(x.mutu))) return { error: BENTUK }
    const t: BarisNilai[] = r.map((x) => ({ min: x.min as number, huruf: (x.huruf as string).trim(), mutu: x.mutu as number }))
    return validateTabelNilai(t) ? { error: validateTabelNilai(t)! } : { nilai: t }
  }
  if (kunci === 'predikat') {
    if (!r || !r.every((x) => isNum(x.min) && isNum(x.max) && isStr(x.predikat) && typeof x.butuhTepatWaktu === 'boolean')) return { error: BENTUK }
    const p: BarisPredikat[] = r.map((x) => ({
      min: x.min as number, max: x.max as number, predikat: (x.predikat as string).trim(), butuhTepatWaktu: x.butuhTepatWaktu as boolean,
    }))
    return validatePredikat(p) ? { error: validatePredikat(p)! } : { nilai: p }
  }
  if (kunci === 'pertanyaan_prasidang') {
    if (!r || !r.every((x) => isStr(x.teks) && isStr(x.jenis))) return { error: BENTUK }
    const q = r.map((x) => ({ teks: (x.teks as string).trim(), jenis: x.jenis as Pertanyaan['jenis'] }))
    return validatePertanyaan(q) ? { error: validatePertanyaan(q)! } : { nilai: q }
  }
  if (kunci === 'ketentuan_sidang') {
    if (!Array.isArray(value) || !value.every(isStr)) return { error: BENTUK }
    const l = value.map((x) => x.trim())
    return validateKetentuan(l) ? { error: validateKetentuan(l)! } : { nilai: l }
  }
  if (kunci === 'periode_bimbingan') {
    const v = value as { mulai?: unknown; selesai?: unknown } | null
    if (typeof v !== 'object' || v === null || !isStr(v.mulai) || !isStr(v.selesai)) return { error: BENTUK }
    const p = { mulai: v.mulai, selesai: v.selesai }
    return validatePeriode(p) ? { error: validatePeriode(p)! } : { nilai: p }
  }
  if (kunci === 'sks_skripsi') {
    if (!isNum(value)) return { error: BENTUK }
    return validateSks(value) ? { error: validateSks(value)! } : { nilai: value }
  }
  if (!isStr(value)) return { error: BENTUK }
  return validateTanggal(value) ? { error: validateTanggal(value)! } : { nilai: value }
}

const KUNCI: readonly string[] = [
  'aspek_bimbingan', 'aspek_sidang', 'pilihan_yudisium', 'tabel_nilai', 'predikat', 'sks_skripsi', 'tanggal_mulai_penilaian',
  'pertanyaan_prasidang', 'periode_bimbingan', 'ketentuan_sidang',
]

/** Super Admin, either prodi's rules. Writes on the session client so the audit log names the real actor. */
export async function saveAturanAction(prodi: string, kunci: Kunci, value: unknown): Promise<Hasil> {
  const denied = await managerOnly()
  if (denied) return denied
  if (!parseProdi(prodi)) return { error: 'Prodi tidak dikenali.' }
  if (!KUNCI.includes(kunci)) return { error: 'Aturan tidak dikenali.' }

  const cek = periksa(kunci, value)
  if ('error' in cek) return cek

  const supabase = await createClient()
  const { error } = await supabase.from('aturan_penilaian').upsert({ prodi, kunci, nilai: cek.nilai }, { onConflict: 'prodi,kunci' })
  if (error) return { error: humanDbError(error) }

  revalidatePath('/[prodi]/pengaturan/penilaian', 'page')
  return { ok: true }
}
