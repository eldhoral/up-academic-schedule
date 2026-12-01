'use client'

import { useActionState, useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ImportPanel } from '@/components/import/ImportPanel'
import { ConfirmDeleteButton } from '@/components/ConfirmDeleteButton'
import { lecturerDisplayName } from '@/lib/import/tables'
import { createLecturerAction, deleteLecturerAction, jadwalLinkAction, updateLecturerAction, type FormState } from './actions'
import { useEscape } from '@/components/useEscape'

export type Lecturer = {
  kode_dosen: string
  nidn: string | null
  nama: string
  gelar_depan: string
  gelar_belakang: string
  email: string
  eksternal: boolean
  jadwal_token?: string | null
}

export function DosenClient({ lecturers, canEdit }: { lecturers: Lecturer[]; canEdit: boolean }) {
  const router = useRouter()
  const [editing, setEditing] = useState<Lecturer | 'new' | null>(null)
  const [query, setQuery] = useState('')
  const [linkMessage, setLinkMessage] = useState<{ ok: boolean; text: string } | null>(null)

  const filtered = lecturers.filter((l) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return l.kode_dosen.toLowerCase().includes(q) || l.nama.toLowerCase().includes(q) || !!l.nidn?.includes(q)
  })

  return (
    <div className="space-y-[1.2rem]">
      <div className="bg-[var(--lembar)] border border-[var(--garis)] rounded-[var(--r-sedang)] p-[1.6rem]">
        <div className="flex items-center justify-between pb-[1rem] border-b border-[var(--garis)] mb-[1.2rem] gap-[1rem] flex-wrap">
          <div>
            <h1 className="text-[1.3rem] font-semibold">Dosen</h1>
            <p className="text-[0.93rem] text-[var(--tinta-3)] mt-[0.2rem]">
              {lecturers.length} dosen
            </p>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => setEditing('new')}
              className="px-[0.8rem] py-[0.5rem] rounded-[var(--r-kecil)] bg-[var(--biru)] text-white text-[0.87rem] font-medium cursor-pointer hover:bg-[var(--biru-hover)] active:scale-[0.98] transition-colors"
            >
              Tambah dosen
            </button>
          )}
        </div>

        {linkMessage && (
          <div
            role="status"
            className={`rounded-[var(--r-kecil)] p-[0.6rem] text-[0.87rem] mb-[1rem] break-all border ${
              linkMessage.ok
                ? 'bg-[var(--hijau-lembut)] border-[var(--garis)] text-[var(--hijau)]'
                : 'bg-[var(--merah-lembut)] border-[var(--merah-garis)] text-[var(--merah)]'
            }`}
          >
            {linkMessage.text}
          </div>
        )}
        <input
          type="search"
          placeholder="Cari kode, nama, atau NIDN…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full max-w-[20rem] bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] mb-[1rem]"
        />

        <div className="overflow-x-auto border border-[var(--garis)] rounded-[var(--r-kecil)]">
          <table className="w-full text-[0.87rem] border-collapse">
            <thead className="bg-[var(--cekung)]">
              <tr>
                <Th>Kode</Th>
                <Th>NIDN</Th>
                <Th>Nama tercetak</Th>
                <Th>Email</Th>
                <Th className="text-right">&nbsp;</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.kode_dosen} className="border-t border-[var(--garis)] h-[2.4rem]">
                  <Td className="mono">{l.kode_dosen}</Td>
                  <Td className="mono">{l.nidn || '—'}</Td>
                  <Td>{lecturerDisplayName(l)}</Td>
                  <Td className="text-[var(--tinta-2)]">{l.email || '—'}</Td>
                  <Td className="text-right whitespace-nowrap">
                    <JadwalLinkButtons kodeDosen={l.kode_dosen} hasLink={!!l.jadwal_token} onMessage={setLinkMessage} />
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setEditing(l)}
                        className="ml-[0.8rem] text-[var(--biru)] hover:underline cursor-pointer bg-transparent border-0 p-0 text-[0.87rem]"
                      >
                        Ubah
                      </button>
                    )}
                  </Td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-[1.6rem] text-[var(--tinta-3)]">
                    {lecturers.length === 0
                      ? 'Belum ada data dosen — tambahkan satu, atau impor dari Excel di bawah.'
                      : <>Tidak ada dosen yang cocok dengan &ldquo;{query}&rdquo;.</>}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {canEdit && <ImportPanel tableSlug="lecturers" label="Dosen" onCommitted={() => router.refresh()} />}

      {editing && <LecturerFormModal lecturer={editing === 'new' ? null : editing} eksternal={false} onClose={() => setEditing(null)} />}
    </div>
  )
}

/** Copy the dosen's Jadwal Dosen link (made on first use), or replace it. Also on Akun Penguji Eksternal for the external dosen. */
export function JadwalLinkButtons({ kodeDosen, hasLink, onMessage }: { kodeDosen: string; hasLink: boolean; onMessage: (m: { ok: boolean; text: string }) => void }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [confirmReset, setConfirmReset] = useState(false)
  const link = 'text-[var(--biru)] hover:underline cursor-pointer bg-transparent border-0 p-0 text-[0.87rem] disabled:opacity-50'

  const run = (reset: boolean) =>
    startTransition(async () => {
      const result = await jadwalLinkAction(kodeDosen, reset)
      setConfirmReset(false)
      if ('error' in result) {
        onMessage({ ok: false, text: result.error })
        return
      }
      const url = `${window.location.origin}/jadwal-dosen/${result.token}`
      try {
        await navigator.clipboard.writeText(url)
        onMessage({ ok: true, text: `${reset ? 'Link baru' : 'Link'} jadwal ${kodeDosen} disalin: ${url}` })
      } catch {
        onMessage({ ok: true, text: `Link jadwal ${kodeDosen}: ${url}` })
      }
      router.refresh()
    })

  return (
    <>
      <button type="button" disabled={isPending} onClick={() => run(false)} className={link}>
        Link jadwal
      </button>
      {hasLink &&
        (confirmReset ? (
          <>
            <button type="button" disabled={isPending} onClick={() => run(true)} className={`ml-[0.8rem] ${link} text-[var(--merah)]`}>
              Ya, ganti link
            </button>
            <button type="button" onClick={() => setConfirmReset(false)} className={`ml-[0.6rem] ${link}`}>
              Batal
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setConfirmReset(true)} className={`ml-[0.8rem] ${link}`}>
            Reset link
          </button>
        ))}
    </>
  )
}

/** Add or edit a dosen. eksternal is fixed by the page: Data Dosen keeps internal dosen, Akun Penguji Eksternal the external ones. */
export function LecturerFormModal({ lecturer, eksternal, onClose }: { lecturer: Lecturer | null; eksternal: boolean; onClose: () => void }) {
  const action = lecturer ? updateLecturerAction : createLecturerAction
  const [state, formAction, isPending] = useActionState<FormState, FormData>(action, null)
  useEscape(onClose, isPending)
  const router = useRouter()

  useEffect(() => {
    if (state && 'success' in state) {
      router.refresh()
      onClose()
    }
  }, [state, router, onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-[26rem] bg-[var(--lembar)] border border-[var(--garis-kuat)] rounded-[var(--r-sedang)] p-[1.4rem]">
        <h3 className="m-0 text-[1.1rem] font-semibold mb-[1rem]">
          {lecturer ? `Ubah ${lecturer.kode_dosen}` : eksternal ? 'Tambah dosen eksternal' : 'Tambah dosen'}
        </h3>

        {state && 'error' in state && (
          <div role="alert" className="bg-[var(--merah-lembut)] border border-[var(--merah-garis)] rounded-[var(--r-kecil)] p-[0.6rem] text-[0.87rem] text-[var(--merah)] mb-[1rem]">
            {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-[0.8rem]">
          <Field label="Kode Dosen">
            <input
              name="kode_dosen"
              required
              defaultValue={lecturer?.kode_dosen}
              readOnly={!!lecturer}
              className={`w-full border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] ${
                lecturer ? 'bg-[var(--cekung)] text-[var(--tinta-3)]' : 'bg-[var(--cekung)]'
              }`}
            />
          </Field>
          <Field label="NIDN">
            <input
              name="nidn"
              defaultValue={lecturer?.nidn ?? ''}
              className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] mono"
            />
          </Field>
          <div className="flex gap-[0.8rem]">
            <Field label="Gelar depan" className="flex-1">
              <input
                name="gelar_depan"
                defaultValue={lecturer?.gelar_depan}
                placeholder="Dr."
                className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem]"
              />
            </Field>
            <Field label="Nama" className="flex-[2]">
              <input
                name="nama"
                required
                defaultValue={lecturer?.nama}
                className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem]"
              />
            </Field>
          </div>
          <Field label="Gelar belakang">
            <input
              name="gelar_belakang"
              defaultValue={lecturer?.gelar_belakang}
              placeholder=", M.Si., Psikolog"
              className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem]"
            />
          </Field>

          <Field label="Email">
            <input
              name="email"
              type="email"
              defaultValue={lecturer?.email}
              className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem]"
            />
          </Field>
          {eksternal && <input type="hidden" name="eksternal" value="on" />}

          <div className="flex gap-[0.6rem] justify-between pt-[0.4rem]">
            {lecturer && (
              <ConfirmDeleteButton
                onConfirm={() => deleteLecturerAction(lecturer.kode_dosen)}
                onDeleted={() => {
                  router.refresh()
                  onClose()
                }}
              />
            )}
            <div className="flex gap-[0.6rem] ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-[0.7rem] py-[0.4rem] rounded-[var(--r-kecil)] border border-[var(--garis-kuat)] text-[0.87rem] cursor-pointer hover:bg-[var(--cekung)]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="px-[0.8rem] py-[0.4rem] rounded-[var(--r-kecil)] bg-[var(--biru)] text-white text-[0.87rem] font-medium cursor-pointer hover:bg-[var(--biru-hover)] disabled:opacity-60"
              >
                {isPending ? 'Menyimpan…' : 'Simpan'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[0.8rem] font-medium text-[var(--tinta-2)] mb-[0.25rem]">{label}</span>
      {children}
    </label>
  )
}

function Th({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <th className={`text-left px-[0.6rem] py-[0.4rem] font-medium text-[var(--tinta-3)] ${className}`}>{children}</th>
}

function Td({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-[0.6rem] py-[0.4rem] ${className}`}>{children}</td>
}
