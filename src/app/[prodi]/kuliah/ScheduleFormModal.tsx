'use client'

import { useActionState, useEffect, useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Select } from '@/components/Select'
import { CariSelect } from '@/components/CariSelect'
import { ConfirmDeleteButton } from '@/components/ConfirmDeleteButton'
import { lecturerDisplayName } from '@/lib/import/tables'
import { daftarKurikulum } from '@/lib/kurikulum'
import { createScheduleAction, deleteScheduleAction, updateScheduleAction, type FormState } from './penjadwalan-actions'
import { checkScheduleClashes, type BebanSummary, type ClashCheckResult } from './clash-actions'
import { HARI_DB as HARI, hariLabel } from '@/lib/hari'
import { addMinutes } from '@/lib/sesi-generator'
import type { Course, KuliahContext, Lecturer, Room, ScheduleRow, SessionRow } from './penjadwalan-types'
import { useEscape } from '@/components/useEscape'

const CLASH_LABEL: Record<string, string> = { dosen: 'Dosen', kelas: 'Kelas', ruangan: 'Ruangan' }

export function ScheduleFormModal({
  context,
  courses,
  lecturers,
  rooms,
  sessions,
  kelasOptions,
  maksMahasiswaPerKelas,
  minMahasiswaPilihan,
  menitPerSks,
  hariAktif,
  editing,
  onClose,
  onSaved,
}: {
  context: KuliahContext
  courses: Course[]
  lecturers: Lecturer[]
  rooms: Room[]
  sessions: SessionRow[]
  kelasOptions: string[]
  maksMahasiswaPerKelas: number
  minMahasiswaPilihan: number
  menitPerSks: number // Pengaturan "Menit per SKS": waktu bebas fills jam selesai from jam mulai + SKS
  hariAktif: string[] // Pengaturan "Hari aktif kuliah": the only days offered for a class
  editing: ScheduleRow | null
  onClose: () => void
  onSaved: () => void
}) {
  const action = editing ? updateScheduleAction.bind(null, editing.id) : createScheduleAction
  const [state, formAction, isPending] = useActionState<FormState, FormData>(action, null)
  useEscape(onClose, isPending)
  const router = useRouter()

  useEffect(() => {
    if (state && 'success' in state) {
      router.refresh()
      onSaved()
    }
  }, [state, router, onSaved])

  const kurikulumList = useMemo(() => daftarKurikulum(courses), [courses])
  const editingCourse = editing ? courses.find((c) => c.kode_mk === editing.kode_mk) ?? null : null
  const [kurikulum, setKurikulum] = useState(
    editingCourse ? daftarKurikulum([editingCourse])[0] ?? '' : kurikulumList[0] ?? ''
  )

  const [showAllCourses, setShowAllCourses] = useState(!!editing)
  const [kodeMk, setKodeMk] = useState(editing?.kode_mk ?? '')
  const selectedCourse = courses.find((c) => c.kode_mk === kodeMk) ?? null

  const coursesInKurikulum = useMemo(
    () => courses.filter((c) => c.kurikulum.includes(kurikulum)),
    [courses, kurikulum]
  )
  const visibleCourses = useMemo(() => {
    const scoped = showAllCourses ? coursesInKurikulum : coursesInKurikulum.filter((c) => c.smt === context.semester_ke)
    return scoped.length > 0 ? scoped : coursesInKurikulum
  }, [coursesInKurikulum, showAllCourses, context.semester_ke])

  function pickKurikulum(next: string) {
    setKurikulum(next)
    if (!editing) setKodeMk('')
  }

  const [sesiMode, setSesiMode] = useState<'terjadwal' | 'bebas'>(editing ? 'bebas' : 'terjadwal')
  const [showAllSessions, setShowAllSessions] = useState(false)
  const [sesiId, setSesiId] = useState('')
  const [hari, setHari] = useState(editing?.hari ?? '')
  const [jamMulai, setJamMulai] = useState(editing?.jam_mulai?.slice(0, 5) ?? '')
  const [jamSelesai, setJamSelesai] = useState(editing?.jam_selesai?.slice(0, 5) ?? '')

  const activeSessions = sessions.filter((s) => s.active && s.jenis_kelas === context.jenis_kelas && hariAktif.includes(s.hari))
  const visibleSessions =
    showAllSessions || !selectedCourse ? activeSessions : activeSessions.filter((s) => s.sks === selectedCourse.sks)

  // Waktu bebas: jam selesai follows jam mulai + SKS × menit per SKS; still editable for odd cases.
  function autoSelesai(mulai: string, course: Course | null) {
    if (mulai && course?.sks) setJamSelesai(addMinutes(mulai, course.sks * menitPerSks))
  }

  function pickCourse(kode: string) {
    setKodeMk(kode)
    if (sesiMode === 'bebas') autoSelesai(jamMulai, courses.find((c) => c.kode_mk === kode) ?? null)
  }

  function pickSesi(id: string) {
    setSesiId(id)
    const s = sessions.find((x) => x.id === id)
    if (s) {
      setHari(s.hari)
      setJamMulai(s.jam_mulai.slice(0, 5))
      setJamSelesai(s.jam_selesai.slice(0, 5))
    }
  }

  const [dosenRows, setDosenRows] = useState<string[]>(
    editing?.schedule_lecturers.length
      ? editing.schedule_lecturers.sort((a, b) => a.urutan - b.urutan).map((sl) => sl.lecturers?.kode_dosen ?? '')
      : []
  )

  const jumlahMhsDefault = editing?.jumlah_mhs ?? 0
  const [jumlahMhs, setJumlahMhs] = useState(jumlahMhsDefault)
  const overCapacity = maksMahasiswaPerKelas > 0 && jumlahMhs > maksMahasiswaPerKelas
  const underPilihan = selectedCourse?.jenis_mk === 'B' && jumlahMhs > 0 && jumlahMhs < minMahasiswaPilihan

  const [kelas, setKelas] = useState(editing?.kelas ?? kelasOptions[0] ?? 'A')
  const [roomId, setRoomId] = useState(editing?.room_id ?? '')
  const [minggu, setMinggu] = useState<'setiap' | 'ganjil' | 'genap'>(editing?.minggu ?? 'setiap')

  const [livePreview, setLivePreview] = useState<ClashCheckResult | null>(null)
  const [isCheckingClash, startClashCheck] = useTransition()
  const [overrideConfirmed, setOverrideConfirmed] = useState(false)
  const [overrideReason, setOverrideReason] = useState('')

  const candidateComplete = !!(hari && jamMulai && jamSelesai && kelas)

  useEffect(() => {
    if (!candidateComplete) return
    const dosenCodes = dosenRows.filter(Boolean)
    startClashCheck(async () => {
      const result = await checkScheduleClashes(context.academic_year_id, {
        prodi: context.prodi,
        id: editing?.id,
        kode_mk: kodeMk,
        hari,
        jam_mulai: jamMulai,
        jam_selesai: jamSelesai,
        minggu,
        kelas,
        jenis_kelas: context.jenis_kelas,
        semester_ke: context.semester_ke,
        room_id: roomId || null,
        dosenCodes,
      })
      setLivePreview(result)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidateComplete, kodeMk, hari, jamMulai, jamSelesai, kelas, roomId, minggu, dosenRows.join(',')])

  // Kapasitas 0 means not recorded: such a room is still offered.
  const fittingFreeRooms = (livePreview?.freeRooms ?? []).filter((r) => !(r.kapasitas > 0 && r.kapasitas < jumlahMhs))

  const dosenName = (kode: string) => {
    const l = lecturers.find((x) => x.kode_dosen === kode)
    return l ? lecturerDisplayName(l) : kode
  }

  const needsOverride = state && 'needsOverride' in state ? state : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto" role="dialog" aria-modal="true">
      <div className="w-full max-w-[34rem] my-auto bg-[var(--lembar)] border border-[var(--garis-kuat)] rounded-[var(--r-sedang)] p-[1.4rem]">
        <h3 className="m-0 text-[1.1rem] font-semibold mb-[1rem]">{editing ? 'Edit jadwal' : 'Tambah mata kuliah'}</h3>

        {state && 'error' in state && (
          <div role="alert" className="bg-[var(--merah-lembut)] border border-[var(--merah-garis)] rounded-[var(--r-kecil)] p-[0.6rem] text-[0.87rem] text-[var(--merah)] mb-[1rem]">
            {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-[1rem]">
          <input type="hidden" name="prodi" value={context.prodi} />
          <input type="hidden" name="academic_year_id" value={context.academic_year_id} />
          <input type="hidden" name="jenis_kelas" value={context.jenis_kelas} />
          <input type="hidden" name="semester_ke" value={context.semester_ke} />
          <input type="hidden" name="hari" value={hari} />
          <input type="hidden" name="jam_mulai" value={jamMulai} />
          <input type="hidden" name="jam_selesai" value={jamSelesai} />
          <input type="hidden" name="sesi_mode" value={sesiMode} />

          <Field label="Kurikulum">
            <Select
              value={kurikulum}
              onValueChange={pickKurikulum}
              placeholder="— pilih kurikulum —"
              ariaLabel="Kurikulum"
              options={kurikulumList.map((k) => ({ value: k, label: k }))}
              className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] min-h-[2.4rem]"
            />
          </Field>

          <Field label="Mata Kuliah">
            <CariSelect
              name="kode_mk"
              value={kodeMk}
              onValueChange={pickCourse}
              placeholder="— pilih mata kuliah —"
              ariaLabel="Mata Kuliah"
              options={visibleCourses.map((c) => ({
                value: c.kode_mk,
                kode: c.kode_mk,
                nama: c.nama_mk,
                label: `${c.kode_mk} — ${c.nama_mk} — ${c.sks} SKS`,
              }))}
              className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] min-h-[2.4rem]"
            />
            <label className="mt-[0.3rem] flex items-center gap-[0.4rem] text-[0.8rem] text-[var(--tinta-3)]">
              <input
                type="checkbox"
                checked={showAllCourses}
                onChange={(e) => setShowAllCourses(e.target.checked)}
                className="w-[0.9rem] h-[0.9rem]"
              />
              Tampilkan semua mata kuliah (bukan hanya semester {context.semester_ke})
            </label>
          </Field>

          <Field label="Sesi">
            {sesiMode === 'terjadwal' ? (
              <>
                <Select
                  value={sesiId}
                  onValueChange={pickSesi}
                  placeholder="— pilih sesi —"
                  ariaLabel="Sesi"
                  options={visibleSessions.map((s) => ({
                    value: s.id,
                    label: `${hariLabel(s.hari)} · ${s.jam_mulai.slice(0, 5)}–${s.jam_selesai.slice(0, 5)} (${s.sks} SKS)`,
                  }))}
                  className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] min-h-[2.4rem]"
                />
                <div className="mt-[0.3rem] flex items-center gap-[1rem] flex-wrap">
                  <label className="flex items-center gap-[0.4rem] text-[0.8rem] text-[var(--tinta-3)]">
                    <input
                      type="checkbox"
                      checked={showAllSessions}
                      onChange={(e) => setShowAllSessions(e.target.checked)}
                      className="w-[0.9rem] h-[0.9rem]"
                    />
                    Tampilkan semua sesi (abaikan SKS)
                  </label>
                  <button
                    type="button"
                    onClick={() => setSesiMode('bebas')}
                    className="text-[0.8rem] text-[var(--biru)] hover:underline cursor-pointer bg-transparent border-0 p-0"
                  >
                    Waktu bebas →
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-[0.5rem]">
                <div className="flex gap-[0.6rem]">
                  <Select
                    value={hari}
                    onValueChange={setHari}
                    required
                    placeholder="— hari —"
                    ariaLabel="Hari"
                    // A row saved before its day was switched off keeps that day, so it still edits as is.
                    options={HARI.filter((h) => hariAktif.includes(h) || h === editing?.hari).map((h) => ({ value: h, label: hariLabel(h) }))}
                    className="flex-1 bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] min-h-[2.4rem]"
                  />
                  <input
                    type="time"
                    value={jamMulai}
                    onChange={(e) => {
                      setJamMulai(e.target.value)
                      autoSelesai(e.target.value, selectedCourse)
                    }}
                    required
                    className="bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] mono min-h-[2.4rem]"
                  />
                  <input
                    type="time"
                    value={jamSelesai}
                    onChange={(e) => setJamSelesai(e.target.value)}
                    required
                    className="bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] mono min-h-[2.4rem]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setSesiMode('terjadwal')}
                  className="text-[0.8rem] text-[var(--biru)] hover:underline cursor-pointer bg-transparent border-0 p-0"
                >
                  ← Pilih dari sesi terjadwal
                </button>
              </div>
            )}
          </Field>

          <Field label="Kelas">
            <Select
              name="kelas"
              required
              value={kelas}
              onValueChange={setKelas}
              ariaLabel="Kelas"
              options={kelasOptions.map((k) => ({ value: k, label: k }))}
              // A short box, so its list of letters stays short too, not across the form (kiprat 2026-11-27).
              className="w-[8rem] bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] min-h-[2.4rem]"
            />
          </Field>

          <Field label="Dosen">
            <div className="space-y-[0.5rem]">
              {dosenRows.map((kode, i) => (
                <div key={i} className="flex gap-[0.5rem]">
                  <Select
                    cari
                    name="dosen"
                    value={kode}
                    onValueChange={(v) => setDosenRows((prev) => prev.map((row, j) => (j === i ? v : row)))}
                    placeholder="— pilih dosen —"
                    ariaLabel="Dosen"
                    options={lecturers.map((l) => ({ value: l.kode_dosen, label: lecturerDisplayName(l) }))}
                    className="flex-1 bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] min-h-[2.4rem]"
                  />
                  <button
                    type="button"
                    onClick={() => setDosenRows((prev) => prev.filter((_, j) => j !== i))}
                    className="px-[0.6rem] rounded-[var(--r-kecil)] border border-[var(--garis-kuat)] text-[var(--merah)] cursor-pointer hover:bg-[var(--merah-lembut)]"
                    aria-label="Hapus dosen"
                  >
                    ×
                  </button>
                </div>
              ))}
              {dosenRows.length === 0 && (
                <p className="text-[0.8rem] text-[var(--tinta-3)]">
                  Tanpa dosen — tercetak sebagai <span className="mono">MKWU</span>.
                </p>
              )}
              <button
                type="button"
                onClick={() => setDosenRows((prev) => [...prev, ''])}
                className="px-[0.6rem] py-[0.3rem] rounded-[var(--r-kecil)] border border-[var(--garis-kuat)] text-[0.8rem] cursor-pointer hover:bg-[var(--cekung)]"
              >
                + Tambah dosen
              </button>
            </div>
          </Field>

          <div className="flex gap-[0.8rem]">
            <Field label="Ruangan Luring" className="flex-1">
              <Select
                name="room_id"
                value={roomId}
                onValueChange={setRoomId}
                placeholder="—"
                ariaLabel="Ruangan Luring"
                options={rooms.map((r) => ({ value: r.id, label: r.nama }))}
                className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] min-h-[2.4rem]"
              />
            </Field>
            <Field label="Ruangan Daring" className="flex-1">
              <input
                name="zoom_id"
                defaultValue={editing?.zoom_id ?? ''}
                className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] mono"
              />
            </Field>
          </div>

          <div className="flex gap-[0.8rem]">
            <Field label="Jumlah Mahasiswa" className="flex-1">
              <input
                name="jumlah_mhs"
                type="number"
                min={0}
                value={jumlahMhs}
                onChange={(e) => setJumlahMhs(parseInt(e.target.value, 10) || 0)}
                className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] mono"
              />
              {overCapacity && (
                <p className="mt-[0.2rem] text-[0.8rem] text-[var(--kuning)]">Melebihi batas anjuran {maksMahasiswaPerKelas} mahasiswa.</p>
              )}
              {underPilihan && (
                <p className="mt-[0.2rem] text-[0.8rem] text-[var(--kuning)]">Di bawah batas minimum anjuran {minMahasiswaPilihan} mahasiswa untuk mata kuliah pilihan.</p>
              )}
            </Field>
            {context.jenis_kelas === 'regsus' && (
              <Field label="Minggu" className="flex-1">
                <Select
                  name="minggu"
                  value={minggu}
                  onValueChange={(v) => setMinggu(v as 'setiap' | 'ganjil' | 'genap')}
                  ariaLabel="Minggu"
                  options={[
                    { value: 'setiap', label: 'Setiap minggu' },
                    { value: 'ganjil', label: 'Minggu ganjil (A)' },
                    { value: 'genap', label: 'Minggu genap (B)' },
                  ]}
                  className="w-full bg-[var(--cekung)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.93rem] min-h-[2.4rem]"
                />
              </Field>
            )}
          </div>

          <input type="hidden" name="confirm_override" value={overrideConfirmed ? 'ya' : 'tidak'} />
          <input type="hidden" name="override_reason" value={overrideReason} />

          {isCheckingClash && <p className="text-[0.8rem] text-[var(--tinta-3)]">Memeriksa bentrokan…</p>}

          {candidateComplete && livePreview && livePreview.clashes.length > 0 && (
            <ClashList clashes={livePreview.clashes} />
          )}

          {candidateComplete && fittingFreeRooms.length > 0 && (
            <div className="text-[0.87rem]">
              <span className="text-[var(--tinta-3)]">Ruangan kosong pada waktu ini:</span>
              <div className="flex flex-wrap gap-[0.4rem] mt-[0.3rem]">
                {fittingFreeRooms.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRoomId(r.id)}
                    className="px-[0.6rem] py-[0.2rem] rounded-[var(--r-kecil)] border border-[var(--garis-kuat)] bg-[var(--lembar)] text-[0.8rem] cursor-pointer hover:bg-[var(--cekung)]"
                  >
                    {r.nama}
                  </button>
                ))}
              </div>
            </div>
          )}

          {candidateComplete && livePreview && livePreview.beban.length > 0 && <BebanList beban={livePreview.beban} dosenName={dosenName} />}

          {needsOverride && (
            <div className="bg-[var(--merah-lembut)] border border-[var(--merah-garis)] rounded-[var(--r-kecil)] p-[0.8rem] space-y-[0.6rem]">
              <p className="text-[0.87rem] text-[var(--merah)] font-medium">
                Penyimpanan diblokir oleh{' '}
                {[...needsOverride.clashes, ...needsOverride.beban].filter((c) => c.policy === 'blok').length} bentrokan.
              </p>
              <ClashList clashes={needsOverride.clashes} />
              <BebanList beban={needsOverride.beban} dosenName={dosenName} />
              <label className="flex items-start gap-[0.4rem] text-[0.87rem]">
                <input
                  type="checkbox"
                  checked={overrideConfirmed}
                  onChange={(e) => setOverrideConfirmed(e.target.checked)}
                  className="mt-[0.2rem] w-[1rem] h-[1rem]"
                />
                Tetap simpan — jadwal ini sudah benar sesuai yang dimasukkan.
              </label>
              {overrideConfirmed && (
                <input
                  type="text"
                  required
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="Alasan menerobos bentrokan ini…"
                  className="w-full bg-[var(--lembar)] border border-[var(--garis-kuat)] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] text-[0.87rem]"
                />
              )}
            </div>
          )}

          <div className="flex gap-[0.6rem] justify-between pt-[0.4rem] border-t border-[var(--garis)]">
            {editing && (
              <ConfirmDeleteButton
                onConfirm={() => deleteScheduleAction(context.prodi, editing.id)}
                onDeleted={() => {
                  router.refresh()
                  onSaved()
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

function ClashList({ clashes }: { clashes: { type: string; policy: string; detail: string; nama_mk: string; kelas: string; hari: string; jam_mulai: string; jam_selesai: string; overlapMinutes: number }[] }) {
  return (
    <ul className="m-0 pl-0 list-none space-y-[0.4rem]">
      {clashes.map((c, i) => (
        <li
          key={i}
          className={`text-[0.87rem] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] border ${
            c.policy === 'blok'
              ? 'bg-[var(--merah-lembut)] border-[var(--merah-garis)] text-[var(--merah-teks)]'
              : 'bg-[var(--kuning-lembut)] border-[var(--kuning-garis)] text-[var(--kuning)]'
          }`}
        >
          <span className="font-medium">{CLASH_LABEL[c.type] ?? c.type}</span> bentrok dengan{' '}
          <b>{c.nama_mk}</b> (Kelas {c.kelas}, {c.detail}) — {hariLabel(c.hari)} {c.jam_mulai.slice(0, 5)}–{c.jam_selesai.slice(0, 5)},{' '}
          tumpang tindih {c.overlapMinutes} menit.
        </li>
      ))}
    </ul>
  )
}

function BebanList({ beban, dosenName }: { beban: BebanSummary[]; dosenName: (kode: string) => string }) {
  if (beban.length === 0) return null
  return (
    <ul className="m-0 pl-0 list-none space-y-[0.4rem]">
      {beban.map((b) => (
        <li
          key={b.kode_dosen}
          className={`text-[0.87rem] rounded-[var(--r-kecil)] px-[0.6rem] py-[0.4rem] border ${
            b.policy === 'blok'
              ? 'bg-[var(--merah-lembut)] border-[var(--merah-garis)] text-[var(--merah-teks)]'
              : 'bg-[var(--kuning-lembut)] border-[var(--kuning-garis)] text-[var(--kuning)]'
          }`}
        >
          <span className="font-medium">Beban SKS</span> &mdash; <b>{dosenName(b.kode_dosen)}</b> menjadi {b.sks} SKS tahun akademik ini, melebihi batas{' '}
          {b.maks} SKS.
        </li>
      ))}
    </ul>
  )
}

// A plain div, not <label> — several sections below (Mata Kuliah, Sesi, Dosen)
// hold more than one control, and a <label> may only wrap a single one.
function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`block ${className}`}>
      <span className="block text-[0.8rem] font-medium text-[var(--tinta-2)] mb-[0.25rem]">{label}</span>
      {children}
    </div>
  )
}
