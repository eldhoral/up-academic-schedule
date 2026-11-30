'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Select } from '@/components/Select'
import { buatPasswordBaruAction, perpanjangAction } from './actions'
import { useEscape } from '@/components/useEscape'
import { lecturerDisplayName } from '@/lib/import/tables'
import { JadwalLinkButtons, LecturerFormModal, type Lecturer } from '@/app/dosen/DosenClient'

export type Akun = {
  userId: string
  kode: string
  nama: string
  tanggal: string
  username: string
  berlakuSampai: string | null
  aktif: boolean
  mahasiswa: { npm: string; nama: string; jam: string }[]
}

const tanggalPanjang = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

const BUTTON = 'px-[0.7rem] py-[0.4rem] rounded-[var(--r-kecil)] border border-[var(--garis-kuat)] text-[0.87rem] cursor-pointer hover:bg-[var(--cekung)] disabled:opacity-60'
const HARI = Array.from({ length: 7 }, (_, i) => ({ value: String(i + 1), label: `+${i + 1} hari` }))

export function AkunClient({ akun, dosen, bisaPerpanjang }: { akun: Akun[]; dosen: Lecturer[]; bisaPerpanjang: boolean }) {
  const [reset, setReset] = useState<Akun | null>(null)

  return (
    <div className="px-[1.3rem] py-[1rem]">
      {/* Super Admin only, as on Data Dosen (bisaPerpanjang = canManage). */}
      <DosenEksternal dosen={dosen} bisaUbah={bisaPerpanjang} />

      <h2 className="m-0 mt-[1.6rem] mb-[0.3rem] text-[1.07rem] font-semibold">Akun per tanggal sidang</h2>
      <p className="m-0 mb-[1rem] text-[0.87rem] text-[var(--tinta-3)] max-w-[44rem]">
        Satu akun per dosen eksternal per tanggal sidang, dipakai untuk semua mahasiswa yang diuji hari itu. Akun berlaku sampai sehari setelah sidang.
        Akun dibuat otomatis saat sidang skripsi disimpan dengan dosen eksternal sebagai Anggota Penguji I.
      </p>
      {akun.length === 0 && <p className="m-0 text-[0.93rem] text-[var(--tinta-3)]">Belum ada akun penguji eksternal.</p>}
      {/* One card per dosen; its day accounts open under Detail (kiprat 2026-11-27: a dosen can have 8+ days). */}
      <ul className="m-0 p-0 list-none grid gap-[0.8rem] items-start [grid-template-columns:repeat(auto-fill,minmax(min(100%,22rem),1fr))]">
        {[...Map.groupBy(akun, (a) => a.kode).values()].map((hari) => (
          <DosenCard key={hari[0].kode} hari={hari} bisaPerpanjang={bisaPerpanjang} onReset={setReset} />
        ))}
      </ul>
      {reset && <PasswordModal akun={reset} onClose={() => setReset(null)} />}
    </div>
  )
}

/** The dosen eksternal records (kode, name, email), kept here instead of Data Dosen (kiprat 2026-11-27). */
function DosenEksternal({ dosen, bisaUbah }: { dosen: Lecturer[]; bisaUbah: boolean }) {
  const [editing, setEditing] = useState<Lecturer | 'new' | null>(null)
  const [linkMessage, setLinkMessage] = useState<{ ok: boolean; text: string } | null>(null)
  return (
    <section>
      <div className="flex items-center justify-between gap-[1rem] flex-wrap mb-[0.6rem]">
        <div>
          <h2 className="m-0 text-[1.07rem] font-semibold">Dosen eksternal</h2>
          <p className="m-0 text-[0.87rem] text-[var(--tinta-3)]">{dosen.length} dosen · dipilih sebagai Anggota Penguji I di Jadwal Sidang</p>
        </div>
        {bisaUbah && (
          <button type="button" onClick={() => setEditing('new')} className="px-[0.8rem] py-[0.5rem] rounded-[var(--r-kecil)] bg-[var(--biru)] text-white text-[0.87rem] font-medium cursor-pointer hover:bg-[var(--biru-hover)] active:scale-[0.98] transition-colors">
            Tambah dosen eksternal
          </button>
        )}
      </div>
      {linkMessage && (
        <div
          role="status"
          className={`mb-[0.6rem] px-[0.8rem] py-[0.5rem] rounded-[var(--r-kecil)] border text-[0.87rem] break-all ${
            linkMessage.ok
              ? 'bg-[var(--hijau-lembut)] border-[var(--garis)] text-[var(--hijau)]'
              : 'bg-[var(--merah-lembut)] border-[var(--merah-garis)] text-[var(--merah)]'
          }`}
        >
          {linkMessage.text}
        </div>
      )}
      <div className="overflow-x-auto border border-[var(--garis)] rounded-[var(--r-kecil)] bg-[var(--lembar)]">
        <table className="w-full text-[0.87rem] border-collapse">
          <thead className="bg-[var(--cekung)]">
            <tr>
              <th className="text-left px-[0.6rem] py-[0.4rem] font-medium text-[var(--tinta-3)]">Kode</th>
              <th className="text-left px-[0.6rem] py-[0.4rem] font-medium text-[var(--tinta-3)]">Nama tercetak</th>
              <th className="text-left px-[0.6rem] py-[0.4rem] font-medium text-[var(--tinta-3)]">Email</th>
              <th className="px-[0.6rem] py-[0.4rem]"><span className="sr-only">Aksi</span></th>
            </tr>
          </thead>
          <tbody>
            {dosen.map((l) => (
              <tr key={l.kode_dosen} className="border-t border-[var(--garis)]">
                <td className="px-[0.6rem] py-[0.4rem] mono">{l.kode_dosen}</td>
                <td className="px-[0.6rem] py-[0.4rem]">{lecturerDisplayName(l)}</td>
                <td className="px-[0.6rem] py-[0.4rem] text-[var(--tinta-2)]">{l.email || '—'}</td>
                <td className="px-[0.6rem] py-[0.4rem] text-right whitespace-nowrap">
                  {/* The dashboard link the examiner opens without signing in (kiprat 2026-11-30). */}
                  <JadwalLinkButtons kodeDosen={l.kode_dosen} hasLink={!!l.jadwal_token} onMessage={setLinkMessage} />
                  {bisaUbah && (
                    <button type="button" onClick={() => setEditing(l)} className="ml-[0.8rem] text-[var(--biru)] hover:underline cursor-pointer bg-transparent border-0 p-0 text-[0.87rem]">
                      Ubah
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {dosen.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-[1.2rem] text-[var(--tinta-3)]">Belum ada dosen eksternal.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {editing && <LecturerFormModal lecturer={editing === 'new' ? null : editing} eksternal onClose={() => setEditing(null)} />}
    </section>
  )
}

/** A dosen eksternal: its name and day count; Detail lists each day's account (newest first, as the page reads them). */
function DosenCard({ hari, bisaPerpanjang, onReset }: { hari: Akun[]; bisaPerpanjang: boolean; onReset: (a: Akun) => void }) {
  const aktif = hari.filter((a) => a.aktif).length
  const mahasiswa = hari.reduce((n, a) => n + a.mahasiswa.length, 0)
  return (
    <li className="bg-[var(--lembar)] border border-[var(--garis-kuat)] rounded-[var(--r-sedang)] p-[1rem]">
      <div className="flex items-start justify-between gap-[0.6rem]">
        <div className="min-w-0">
          <h2 className="m-0 text-[1rem] font-semibold">{hari[0].nama}</h2>
          <p className="m-0 text-[0.87rem] text-[var(--tinta-2)]">
            {hari.length} tanggal sidang · {mahasiswa} mahasiswa
          </p>
        </div>
        <span
          className={`shrink-0 px-[0.5rem] py-[0.13rem] rounded-[var(--r-kecil)] text-[0.8rem] font-medium ${
            aktif ? 'bg-[var(--hijau-lembut)] text-[var(--hijau)]' : 'bg-[var(--cekung)] text-[var(--tinta-2)] border border-[var(--garis)]'
          }`}
        >
          {aktif ? `${aktif} aktif` : 'Kedaluwarsa'}
        </span>
      </div>
      <details className="mt-[0.6rem] group">
        <summary className="cursor-pointer text-[0.87rem] text-[var(--biru)] select-none">
          <span className="group-open:hidden">Lihat detail</span>
          <span className="hidden group-open:inline">Tutup detail</span>
        </summary>
        <ul className="m-0 mt-[0.6rem] p-0 list-none flex flex-col gap-[0.6rem]">
          {hari.map((a) => (
            <AkunCard key={a.userId} akun={a} bisaPerpanjang={bisaPerpanjang} onReset={() => onReset(a)} />
          ))}
        </ul>
      </details>
    </li>
  )
}

function AkunCard({ akun: a, bisaPerpanjang, onReset }: { akun: Akun; bisaPerpanjang: boolean; onReset: () => void }) {
  const router = useRouter()
  const [hari, setHari] = useState('1')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  function perpanjang() {
    setError('')
    startTransition(async () => {
      const res = await perpanjangAction(a.userId, Number(hari))
      if ('error' in res) setError(res.error)
      else router.refresh()
    })
  }

  return (
    <li className="border border-[var(--garis)] rounded-[var(--r-kecil)] p-[0.8rem] flex flex-col gap-[0.6rem]">
      <div className="flex items-start justify-between gap-[0.6rem]">
        <h3 className="m-0 text-[0.93rem] font-semibold">{tanggalPanjang(a.tanggal)}</h3>
        <span
          className={`shrink-0 px-[0.5rem] py-[0.13rem] rounded-[var(--r-kecil)] text-[0.8rem] font-medium ${
            a.aktif ? 'bg-[var(--hijau-lembut)] text-[var(--hijau)]' : 'bg-[var(--cekung)] text-[var(--tinta-2)] border border-[var(--garis)]'
          }`}
        >
          {a.aktif ? 'Aktif' : 'Kedaluwarsa'}
        </span>
      </div>

      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-[0.8rem] gap-y-[0.25rem] text-[0.87rem]">
        <dt className="text-[var(--tinta-3)]">Username</dt>
        <dd className="m-0 mono select-all break-all">{a.username}</dd>
        <dt className="text-[var(--tinta-3)]">Berlaku sampai</dt>
        <dd className="m-0">{a.berlakuSampai ? tanggalPanjang(a.berlakuSampai) : '—'}</dd>
      </dl>

      <div className="text-[0.87rem]">
        <p className="m-0 mb-[0.25rem] text-[var(--tinta-3)]">Mahasiswa hari itu</p>
        {a.mahasiswa.length === 0 ? (
          <p className="m-0 text-[var(--tinta-3)]">Tidak ada lagi sidang dengan dosen ini pada tanggal tersebut.</p>
        ) : (
          <ul className="m-0 pl-0 list-none space-y-[0.13rem]">
            {a.mahasiswa.map((m) => (
              <li key={m.npm}>
                <span className="mono text-[var(--tinta-2)]">{m.jam}</span> {m.nama} <span className="mono text-[var(--tinta-3)]">({m.npm})</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && (
        <div role="alert" className="bg-[var(--merah-lembut)] border border-[var(--merah-garis)] rounded-[var(--r-kecil)] p-[0.5rem] text-[0.87rem] text-[var(--merah-teks)]">
          {error}
        </div>
      )}

      <div className="mt-auto pt-[0.6rem] border-t border-[var(--garis)] flex flex-wrap items-center gap-[0.5rem]">
        <button type="button" onClick={onReset} className={BUTTON}>
          Buat password baru
        </button>
        {bisaPerpanjang && (
          <div className="flex items-center gap-[0.4rem] ml-auto">
            <Select value={hari} onValueChange={setHari} options={HARI} ariaLabel={`Perpanjang akun ${a.username}`} className="min-w-[7rem] text-[0.87rem]" />
            <button type="button" onClick={perpanjang} disabled={isPending} className={BUTTON}>
              {isPending ? 'Memperpanjang…' : 'Perpanjang'}
            </button>
          </div>
        )}
      </div>
    </li>
  )
}

/** Confirm, then show the new password once. The old one stops working at once. */
function PasswordModal({ akun, onClose }: { akun: Akun; onClose: () => void }) {
  const [password, setPassword] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [isPending, startTransition] = useTransition()
  useEscape(onClose, isPending)

  function buat() {
    setError('')
    startTransition(async () => {
      const res = await buatPasswordBaruAction(akun.userId)
      if ('error' in res) setError(res.error)
      else setPassword(res.password)
    })
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`Username: ${akun.username}\nKata sandi: ${password ?? ''}`)
      setCopied(true)
    } catch {
      setError('Tidak dapat menyalin. Catat kata sandi secara manual.')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="sandi-judul">
      <div className="w-full max-w-[26rem] bg-[var(--lembar)] border border-[var(--garis-kuat)] rounded-[var(--r-sedang)] p-[1.4rem]">
        <h3 id="sandi-judul" className="m-0 text-[1.1rem] font-semibold mb-[0.6rem]">Buat password baru</h3>

        {error && (
          <div role="alert" className="bg-[var(--merah-lembut)] border border-[var(--merah-garis)] rounded-[var(--r-kecil)] p-[0.6rem] text-[0.87rem] text-[var(--merah-teks)] mb-[0.8rem]">
            {error}
          </div>
        )}

        {password === null ? (
          <p className="text-[0.93rem] text-[var(--tinta-2)] mb-[1rem]">
            Buat kata sandi baru untuk <strong>{akun.nama}</strong> (<span className="mono">{akun.username}</span>)? Kata sandi lama langsung tidak berlaku.
          </p>
        ) : (
          <>
            <p className="text-[0.93rem] text-[var(--tinta-2)] mb-[0.6rem]">
              Kata sandi baru untuk <span className="mono">{akun.username}</span>:
            </p>
            <code className="block mb-[0.6rem] bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[1rem] tracking-[0.05em] select-all">
              {password}
            </code>
            <p className="text-[0.8rem] text-[var(--tinta-3)] mb-[1rem]">Kata sandi ini tidak akan ditampilkan lagi. Serahkan langsung ke penguji.</p>
          </>
        )}

        <div className="flex gap-[0.6rem] justify-end">
          {password !== null && (
            <button type="button" onClick={copy} className={BUTTON}>
              {copied ? 'Tersalin' : 'Salin'}
            </button>
          )}
          <button type="button" onClick={onClose} className={BUTTON}>
            {password === null ? 'Batal' : 'Tutup'}
          </button>
          {password === null && (
            <button
              type="button"
              disabled={isPending}
              onClick={buat}
              className="px-[0.8rem] py-[0.4rem] rounded-[var(--r-kecil)] bg-[var(--biru)] text-white text-[0.87rem] font-medium cursor-pointer hover:bg-[var(--biru-hover)] disabled:opacity-60"
            >
              {isPending ? 'Membuat…' : 'Buat password baru'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
