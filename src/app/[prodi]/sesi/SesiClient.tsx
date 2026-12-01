'use client'

import { useActionState, useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Select } from '@/components/Select'
import { ConfirmDeleteButton } from '@/components/ConfirmDeleteButton'
import { useProdi } from '@/lib/use-prodi'
import type { GeneratedSlot } from '@/lib/sesi-generator'
import { HARI_DB as HARI, hariLabel } from '@/lib/hari'
import type { JenisKelas } from '@/lib/prodi'
import {
  commitGeneratedSessions,
  deleteSessionAction,
  previewGeneratedSessions,
  updateSessionAction,
  type FormState,
} from './actions'
import { useEscape } from '@/components/useEscape'

export type SessionRow = {
  id: string
  hari: string
  jenis_kelas: JenisKelas
  sesi_ke: number
  jam_mulai: string
  jam_selesai: string
  sks: number
  active: boolean
}

const JENIS_LABEL: Record<JenisKelas, string> = { reguler: 'Reguler', regsus: 'Reguler Khusus' }
const JENIS: JenisKelas[] = ['reguler', 'regsus']
// Reguler Khusus starts in the evening; a longer pattern runs past midnight
const REGSUS_PATTERN = '2,3'

export function SesiClient({
  sessions,
  jamMulaiReguler,
  jamMulaiRegsus,
  jedaMenit,
  hariAktif,
  defaultPattern,
  canEdit,
}: {
  sessions: SessionRow[]
  jamMulaiReguler: string
  jamMulaiRegsus?: string // S2 has no Reguler Khusus
  jedaMenit: number
  hariAktif: string[]
  defaultPattern: string
  canEdit: boolean
}) {
  const router = useRouter()
  const [editing, setEditing] = useState<SessionRow | null>(null)

  const hasRegsus = jamMulaiRegsus !== undefined
  const byHari = HARI.map((h) => ({
    hari: h,
    groups: JENIS.map((j) => ({ jenis: j, rows: sessions.filter((s) => s.hari === h && s.jenis_kelas === j) })).filter(
      (g) => g.rows.length > 0
    ),
  })).filter((d) => d.groups.length > 0)

  return (
    <div className="space-y-[1.2rem]">
      {canEdit && (
        <GeneratorPanel
          jamMulaiReguler={jamMulaiReguler}
          jamMulaiRegsus={jamMulaiRegsus}
          jedaMenit={jedaMenit}
          hariAktif={hariAktif}
          defaultPattern={defaultPattern}
          onSaved={() => router.refresh()}
        />
      )}

      <div className="bg-[var(--lembar)] border border-[var(--garis)] rounded-[var(--r-sedang)] p-[1.6rem]">
        <div className="flex items-center justify-between pb-[1rem] border-b border-[var(--garis)] mb-[1.2rem]">
          <div>
            <h2 className="text-[1.07rem] font-semibold">Sesi tersimpan</h2>
            <p className="text-[0.87rem] text-[var(--tinta-3)] mt-[0.2rem]">
              {sessions.length} sesi
            </p>
          </div>
        </div>

        {byHari.length === 0 && <p className="text-[0.93rem] text-[var(--tinta-3)] py-[1rem]">Belum ada sesi — buat jadwal hari di atas.</p>}

        <div className="space-y-[1.2rem]">
          {byHari.map(({ hari, groups }) => (
            <div key={hari}>
              <h3 className="text-[0.87rem] font-semibold text-[var(--tinta-2)] mb-[0.4rem]">{hariLabel(hari)}</h3>
              <div className="space-y-[0.8rem]">
                {groups.map(({ jenis, rows }) => (
                  <div key={jenis}>
                    {hasRegsus && <h4 className="text-[0.8rem] font-medium text-[var(--tinta-3)] mb-[0.3rem]">{JENIS_LABEL[jenis]}</h4>}
                    <div className="overflow-x-auto border border-[var(--garis)] rounded-[var(--r-kecil)]">
                      <table className="w-full text-[0.87rem] border-collapse">
                        <thead className="bg-[var(--cekung)]">
                          <tr>
                            <Th>Sesi</Th>
                            <Th>Jam</Th>
                            <Th className="text-right">SKS</Th>
                            <Th>Status</Th>
                            <Th className="text-right">&nbsp;</Th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows
                            .sort((a, b) => a.sesi_ke - b.sesi_ke)
                            .map((s) => (
                              <tr key={s.id} className="border-t border-[var(--garis)] h-[2.4rem]">
                                <Td className="mono">{s.sesi_ke}</Td>
                                <Td className="mono">
                                  {s.jam_mulai.slice(0, 5)}–{s.jam_selesai.slice(0, 5)}
                                </Td>
                                <Td className="text-right mono">{s.sks}</Td>
                                <Td>
                                  <span
                                    className={`inline-block px-[0.4rem] py-[0.1rem] rounded-[var(--r-kecil)] text-[0.8rem] font-medium ${
                                      s.active ? 'bg-[var(--hijau-lembut)] text-[var(--hijau)]' : 'bg-[var(--cekung)] text-[var(--tinta-3)]'
                                    }`}
                                  >
                                    {s.active ? 'Aktif' : 'Nonaktif'}
                                  </span>
                                </Td>
                                <Td className="text-right">
                                  {canEdit && (
                                    <button
                                      type="button"
                                      onClick={() => setEditing(s)}
                                      className="text-[var(--biru)] hover:underline cursor-pointer bg-transparent border-0 p-0 text-[0.87rem]"
                                    >
                                      Ubah
                                    </button>
                                  )}
                                </Td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {editing && <SessionFormModal session={editing} hasRegsus={hasRegsus} onClose={() => setEditing(null)} />}
    </div>
  )
}

function GeneratorPanel({
  jamMulaiReguler,
  jamMulaiRegsus,
  jedaMenit,
  hariAktif,
  defaultPattern,
  onSaved,
}: {
  jamMulaiReguler: string
  jamMulaiRegsus?: string
  jedaMenit: number
  hariAktif: string[]
  defaultPattern: string
  onSaved: () => void
}) {
  const prodi = useProdi()
  const [hari, setHari] = useState(hariAktif[0])
  const [jenis, setJenis] = useState<JenisKelas>('reguler')
  const jenisStart = (j: JenisKelas) => (j === 'regsus' && jamMulaiRegsus ? jamMulaiRegsus : jamMulaiReguler).slice(0, 5)
  const [startJam, setStartJam] = useState(jenisStart('reguler'))
  const [pattern, setPattern] = useState(defaultPattern)
  const [jeda, setJeda] = useState(jedaMenit)
  const [replaceDay, setReplaceDay] = useState(false)
  const [preview, setPreview] = useState<GeneratedSlot[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [isPreviewing, startPreview] = useTransition()
  const [isSaving, startSaving] = useTransition()

  function pickJenis(j: JenisKelas) {
    setJenis(j)
    setStartJam(jenisStart(j))
    setPattern(j === 'regsus' ? REGSUS_PATTERN : defaultPattern)
    setPreview(null)
  }

  function handlePreview() {
    setError(null)
    setMessage(null)
    startPreview(async () => {
      const result = await previewGeneratedSessions({ prodi, hari, jenisKelas: jenis, startJam, pattern, jedaMenit: jeda, replaceDay })
      if (result.ok) setPreview(result.preview)
      else {
        setError(result.error)
        setPreview(null)
      }
    })
  }

  function handleSave() {
    if (!preview) return
    startSaving(async () => {
      const result = await commitGeneratedSessions(prodi, hari, jenis, replaceDay, preview)
      if (result.ok) {
        setMessage(`${preview.length} sesi berhasil disimpan untuk ${hariLabel(hari)}${jamMulaiRegsus ? ` ${JENIS_LABEL[jenis]}` : ''}.`)
        setPreview(null)
        onSaved()
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <div className="bg-[var(--lembar)] border border-[var(--garis)] rounded-[var(--r-sedang)] p-[1.6rem]">
      <h1 className="text-[1.3rem] font-semibold">Sesi Perkuliahan</h1>
      <p className="text-[0.93rem] text-[var(--tinta-3)] mt-[0.2rem] mb-[1.2rem]">
        Buat rangkaian sesi berurutan dalam satu hari dari jam mulai dan pola SKS. Jeda dan istirahat siang mengikuti
        Pengaturan; baris tetap dapat diubah setelahnya.
      </p>

      <div className="flex flex-wrap gap-[0.8rem] items-end">
        <Field label="Hari">
          <Select
            value={hari}
            onValueChange={setHari}
            options={hariAktif.map((h) => ({ value: h, label: hariLabel(h) }))}
            ariaLabel="Hari"
            className="bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] min-h-[2.4rem]"
          />
        </Field>

        {jamMulaiRegsus && (
          <Field label="Jenis kelas">
            <Select
              value={jenis}
              onValueChange={(v) => pickJenis(v as JenisKelas)}
              options={JENIS.map((j) => ({ value: j, label: JENIS_LABEL[j] }))}
              ariaLabel="Jenis kelas"
              className="bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] min-h-[2.4rem]"
            />
          </Field>
        )}

        <Field label="Jam mulai">
          <div className="flex gap-[0.4rem] items-center">
            <input
              type="time"
              value={startJam}
              onChange={(e) => setStartJam(e.target.value)}
              className="bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] min-h-[2.4rem] mono"
            />
            <button
              type="button"
              onClick={() => setStartJam(jenisStart(jenis))}
              className="text-[0.8rem] text-[var(--biru)] hover:underline cursor-pointer bg-transparent border-0 whitespace-nowrap"
            >
              Default
            </button>
          </div>
        </Field>

        <Field label="SKS pattern" className="flex-1 min-w-[14rem]">
          <input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder={defaultPattern}
            className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] mono"
          />
        </Field>

        <Field label="Jeda (menit)">
          <input
            type="number"
            min={0}
            value={jeda}
            onChange={(e) => setJeda(parseInt(e.target.value, 10) || 0)}
            className="w-[5rem] bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] mono"
          />
        </Field>

        <label className="flex items-center gap-[0.4rem] text-[0.87rem] pb-[0.5rem]">
          <input type="checkbox" checked={replaceDay} onChange={(e) => setReplaceDay(e.target.checked)} className="w-[1rem] h-[1rem]" />
          Ganti sesi {hariLabel(hari)}
          {jamMulaiRegsus ? ` ${JENIS_LABEL[jenis]}` : ''} yang ada
        </label>

        <button
          type="button"
          onClick={handlePreview}
          disabled={isPreviewing}
          className="px-[0.8rem] py-[0.5rem] rounded-[var(--r-kecil)] border border-[var(--garis-kuat)] text-[0.87rem] font-medium cursor-pointer hover:bg-[var(--cekung)] disabled:opacity-60"
        >
          {isPreviewing ? 'Menghitung…' : 'Pratinjau'}
        </button>
      </div>

      {error && <p className="mt-[0.8rem] text-[0.87rem] text-[var(--merah)]">{error}</p>}
      {message && <p className="mt-[0.8rem] text-[0.87rem] text-[var(--hijau)]">{message}</p>}

      {preview && (
        <div className="mt-[1rem]">
          <div className="overflow-x-auto border border-[var(--garis)] rounded-[var(--r-kecil)] max-h-[16rem] overflow-y-auto">
            <table className="w-full text-[0.87rem] border-collapse">
              <thead className="sticky top-0 bg-[var(--cekung)]">
                <tr>
                  <Th>Sesi</Th>
                  <Th>Jam</Th>
                  <Th className="text-right">SKS</Th>
                </tr>
              </thead>
              <tbody>
                {preview.map((s) => (
                  <tr key={s.sesi_ke} className="border-t border-[var(--garis)]">
                    <Td className="mono">{s.sesi_ke}</Td>
                    <Td className="mono">
                      {s.jam_mulai}–{s.jam_selesai}
                    </Td>
                    <Td className="text-right mono">{s.sks}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="mt-[0.8rem] px-[0.8rem] py-[0.5rem] rounded-[var(--r-kecil)] bg-[var(--biru)] text-white text-[0.87rem] font-medium cursor-pointer hover:bg-[var(--biru-hover)] active:scale-[0.98] disabled:opacity-50"
          >
            {isSaving ? 'Menyimpan…' : `Simpan ${preview.length} sesi`}
          </button>
        </div>
      )}
    </div>
  )
}

function SessionFormModal({ session, hasRegsus, onClose }: { session: SessionRow; hasRegsus: boolean; onClose: () => void }) {
  const prodi = useProdi()
  const boundAction = updateSessionAction.bind(null, prodi, session.id)
  const [state, formAction, isPending] = useActionState<FormState, FormData>(boundAction, null)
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
      <div className="w-full max-w-[24rem] bg-[var(--lembar)] border border-[var(--garis-kuat)] rounded-[var(--r-sedang)] p-[1.4rem]">
        <h3 className="m-0 text-[1.1rem] font-semibold mb-[1rem]">
          Ubah {hariLabel(session.hari)}
          {hasRegsus ? ` ${JENIS_LABEL[session.jenis_kelas]}` : ''} · sesi {session.sesi_ke}
        </h3>

        {state && 'error' in state && (
          <div role="alert" className="bg-[var(--merah-lembut)] border border-[var(--merah-garis)] rounded-[var(--r-kecil)] p-[0.6rem] text-[0.87rem] text-[var(--merah)] mb-[1rem]">
            {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-[0.8rem]">
          <input type="hidden" name="hari" value={session.hari} />
          {hasRegsus && (
            <Field label="Jenis kelas">
              <Select
                name="jenis_kelas"
                defaultValue={session.jenis_kelas}
                options={JENIS.map((j) => ({ value: j, label: JENIS_LABEL[j] }))}
                ariaLabel="Jenis kelas"
                className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] min-h-[2.4rem]"
              />
            </Field>
          )}
          <Field label="Sesi ke">
            <input
              name="sesi_ke"
              type="number"
              min={1}
              required
              defaultValue={session.sesi_ke}
              className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] mono"
            />
          </Field>
          <div className="flex gap-[0.8rem]">
            <Field label="Jam mulai" className="flex-1">
              <input
                name="jam_mulai"
                type="time"
                required
                defaultValue={session.jam_mulai.slice(0, 5)}
                className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] mono"
              />
            </Field>
            <Field label="Jam selesai" className="flex-1">
              <input
                name="jam_selesai"
                type="time"
                required
                defaultValue={session.jam_selesai.slice(0, 5)}
                className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] mono"
              />
            </Field>
          </div>
          <Field label="SKS">
            <input
              name="sks"
              type="number"
              min={1}
              required
              defaultValue={session.sks}
              className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] mono"
            />
          </Field>
          <label className="flex items-center gap-[0.5rem] text-[0.93rem]">
            <input type="checkbox" name="active" defaultChecked={session.active} className="w-[1rem] h-[1rem]" />
            Aktif
          </label>

          <div className="flex gap-[0.6rem] justify-between pt-[0.4rem]">
            <ConfirmDeleteButton
              onConfirm={() => deleteSessionAction(prodi, session.id)}
              onDeleted={() => {
                router.refresh()
                onClose()
              }}
            />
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
