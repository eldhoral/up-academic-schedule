import assert from 'node:assert/strict'
import { loadCurrentUser, canWrite, canManage, isDosen, isPenguji, ROLES, ROLE_LABEL } from '../src/lib/roles'
import { generatePassword } from '../src/lib/password'
import { bacaProfil, tandaiProfil } from '../src/lib/profil-header'
import { usernameDosen } from '../src/lib/akun-dosen'
import { alamatPemulihan, cekEmailPemulihan, cekUsername, emailLogin, namaLogin, namaTampil } from '../src/lib/login'

// ---- username logins: a bare username maps to <username>@penguji.local; shown without the domain
{
  assert.deepEqual(cekUsername('  Budi.S_01 '), { username: 'budi.s_01', tampil: 'Budi.S_01' }, 'trimmed, lowercased; shown as typed')
  assert.deepEqual(cekUsername('0311106301'), { username: '0311106301', tampil: '0311106301' }, 'an NIDN is a username')
  // kiprat 2026-11-30: longer usernames, and an email as the username
  assert.deepEqual(cekUsername('magisterpsikologi.univpancasila'), { username: 'magisterpsikologi.univpancasila', tampil: 'magisterpsikologi.univpancasila' }, '31 characters')
  assert.deepEqual(cekUsername('a'.repeat(64)), { username: 'a'.repeat(64), tampil: 'a'.repeat(64) })
  assert.deepEqual(cekUsername(' Akademik.Psikologi@Gmail.com '), { username: 'akademik.psikologi@gmail.com', tampil: 'Akademik.Psikologi@Gmail.com' }, 'an email is a username')
  for (const bad of ['', 'ab', 'a'.repeat(65), 'budi s', '-budi', 'budi!', 'budi@', '@up.ac.id', 'budi@up', 'a b@up.ac.id', 'x@penguji.local']) {
    assert.ok('error' in cekUsername(bad), bad)
  }
  assert.ok('error' in cekUsername('eks-d01-011226'), 'eks- is kept for the external day accounts')
  assert.equal(emailLogin('budi'), 'budi@penguji.local')
  assert.equal(emailLogin('a@b.id'), 'a@b.id')
  assert.equal(namaLogin('budi@penguji.local'), 'budi')
  assert.equal(namaLogin('a@b.id'), 'a@b.id', 'a real email stays as is')
  assert.equal(namaLogin(''), '')
  // kiprat 2026-11-30: the username shows as typed
  assert.equal(namaTampil('akademiks2@penguji.local', { username: 'AKADEMIKS2' }), 'AKADEMIKS2')
  assert.equal(namaTampil('budi@penguji.local', {}), 'budi', 'older accounts: from the email')
  assert.equal(namaTampil('budi@penguji.local', null), 'budi')
  // 2026-12-01: a username account's Lupa kata sandi link goes to its email pemulihan
  assert.deepEqual(cekEmailPemulihan('  Budi@UP.ac.id '), { email: 'budi@up.ac.id' })
  assert.deepEqual(cekEmailPemulihan(''), { email: '' }, 'blank = none')
  for (const bad of ['budi', 'budi@up', 'x@penguji.local']) assert.ok('error' in cekEmailPemulihan(bad), bad)
  assert.equal(alamatPemulihan('budi@penguji.local', { email_pemulihan: 'budi@up.ac.id' }), 'budi@up.ac.id')
  assert.equal(alamatPemulihan('budi@penguji.local', {}), null, 'username without one: nowhere to send')
  assert.equal(alamatPemulihan('a@b.id', { email_pemulihan: 'x@y.id' }), 'a@b.id', 'an email login gets the link itself')
  assert.equal(alamatPemulihan('0311@penguji.local', {}, 'ani@up.ac.id'), 'ani@up.ac.id', 'a DOSEN: the Data Dosen email')
  assert.equal(alamatPemulihan('0311@penguji.local', {}, ' '), null, 'blank Data Dosen email: nowhere to send')
}

// ---- dev account script: username = NIDN, else a placeholder from the kode; unique, lowercase
{
  const u = usernameDosen([
    { kode_dosen: 'D001', nidn: ' 0311106301 ' },
    { kode_dosen: 'D.02 X', nidn: null },
    { kode_dosen: 'D003', nidn: '' },
    { kode_dosen: 'D004', nidn: '0311106301' }, // the same NIDN twice
    { kode_dosen: 'd003', nidn: null }, // a placeholder that collides once lowercased
  ])
  assert.deepEqual([...u], [
    ['D001', '0311106301'], ['D.02 X', 'dev-d02x'], ['D003', 'dev-d003'], ['D004', '0311106301-2'], ['d003', 'dev-d003-2'],
  ])
  assert.ok([...u.values()].every((x) => !x.includes('@')), 'a bare username: the login form appends the domain')
}

type Profile = { role: string; prodi_access: string | null; kode_dosen?: string | null; berlaku_sampai?: string | null }

/** A client whose token holds `claims` and whose profiles table holds `profile`; counts the calls. */
function fakeClient(claims: { sub: string; email?: string } | null, profile: Profile | null) {
  const calls = { getClaims: 0, getUser: 0, profiles: 0 }
  const client = {
    auth: {
      getClaims: async () => (calls.getClaims++, { data: claims ? { claims } : null, error: null }),
      getUser: async () => (calls.getUser++, { data: { user: claims ? { id: claims.sub, email: claims.email } : null }, error: null }),
    },
    from: (table: string) => {
      assert.equal(table, 'profiles')
      calls.profiles++
      const query = { select: () => query, eq: () => query, single: async () => ({ data: profile }) }
      return query
    },
  }
  return { client: client as never, calls }
}

async function main() {
  // The token's claims identify the user; no extra round trip to the Auth server.
  {
    const { client, calls } = fakeClient({ sub: 'u1', email: 'a@b.id' }, { role: 'SCHEDULER', prodi_access: 's2', kode_dosen: null })
    assert.deepEqual(await loadCurrentUser(client), { id: 'u1', email: 'a@b.id', role: 'SCHEDULER', prodiAccess: 's2', kodeDosen: null, berlakuSampai: null })
    assert.deepEqual(calls, { getClaims: 1, getUser: 0, profiles: 1 })
  }

  // The proxy's signed profiles row stands in for the query, but only when it is this user's and untampered.
  {
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key'
    const row = { id: 'u1', role: 'SUPERADMIN', prodi_access: 's1', kode_dosen: null, berlaku_sampai: null }
    const tanda = tandaiProfil(row)!
    assert.deepEqual(bacaProfil(tanda), row)
    assert.equal(bacaProfil(tanda, 'other-key'), null, 'signed with another key')
    assert.equal(bacaProfil(tandaiProfil({ ...row, role: 'SUPERADMIN' }, 'attacker')), null, 'forged by a client')
    const [body, sig] = tanda.split('.')
    const lain = Buffer.from(JSON.stringify({ ...row, role: 'VIEWER' })).toString('base64url')
    assert.equal(bacaProfil(`${lain}.${sig}`), null, 'body swapped under a valid signature')
    assert.equal(bacaProfil(body), null, 'unsigned')
    assert.equal(bacaProfil(null), null)

    const viewer = { role: 'VIEWER', prodi_access: 's2', kode_dosen: null }
    const pakai = fakeClient({ sub: 'u1', email: 'a@b.id' }, viewer)
    assert.equal((await loadCurrentUser(pakai.client, tanda))?.role, 'SUPERADMIN', 'header row used')
    assert.equal(pakai.calls.profiles, 0, 'no profiles query')

    const orangLain = fakeClient({ sub: 'u9' }, viewer)
    assert.equal((await loadCurrentUser(orangLain.client, tanda))?.role, 'VIEWER', "another user's header is ignored")
    assert.equal(orangLain.calls.profiles, 1)

    const palsu = fakeClient({ sub: 'u1' }, viewer)
    assert.equal((await loadCurrentUser(palsu.client, `${lain}.${sig}`))?.role, 'VIEWER', 'a tampered header is ignored')
    assert.equal(palsu.calls.profiles, 1)

    delete process.env.SUPABASE_SERVICE_ROLE_KEY
    assert.equal(tandaiProfil(row), null, 'no key: no header')
    assert.equal(bacaProfil(tanda), null, 'no key: nothing trusted')
  }

  // Signed out: no profile query at all.
  {
    const { client, calls } = fakeClient(null, null)
    assert.equal(await loadCurrentUser(client), null)
    assert.equal(calls.profiles, 0)
  }

  // SUPERADMIN always gets every prodi; a missing profile is no user.
  {
    const { client } = fakeClient({ sub: 'u2' }, { role: 'SUPERADMIN', prodi_access: 's1' })
    assert.equal((await loadCurrentUser(client))?.prodiAccess, 'all')
    assert.equal(await loadCurrentUser(fakeClient({ sub: 'u3' }, null).client), null)
  }

  // DOSEN: linked to one lecturer, S1 only, never writes or manages; staff never carry a kode_dosen.
  {
    const dosen = await loadCurrentUser(fakeClient({ sub: 'u4' }, { role: 'DOSEN', prodi_access: 'all', kode_dosen: 'DSN01' }).client)
    assert.equal(dosen?.kodeDosen, 'DSN01')
    assert.equal(dosen?.prodiAccess, 's1')
    assert.equal((await loadCurrentUser(fakeClient({ sub: 'u5' }, { role: 'VIEWER', prodi_access: 's1', kode_dosen: 'DSN01' }).client))?.kodeDosen, null)
    assert.equal(canWrite('DOSEN'), false)
    assert.equal(canManage('DOSEN'), false)
    assert.equal(isDosen('DOSEN'), true)
    assert.equal(isDosen('VIEWER'), false)
    assert.equal(isDosen(null), false)
  }

  // EKSTERNAL: a day account. Valid through berlaku_sampai (Jakarta), never writes or manages, expired = signed out.
  {
    const besok = new Date(Date.now() + 36 * 3600e3).toISOString().slice(0, 10)
    const lalu = new Date(Date.now() - 48 * 3600e3).toISOString().slice(0, 10)
    const aktif = await loadCurrentUser(fakeClient({ sub: 'u6', email: 'eks-x@penguji.local' }, { role: 'EKSTERNAL', prodi_access: 'all', kode_dosen: 'EXT01', berlaku_sampai: besok }).client)
    assert.deepEqual(aktif, { id: 'u6', email: 'eks-x', // a username login shows without the domain
 role: 'EKSTERNAL', prodiAccess: 's1', kodeDosen: 'EXT01', berlakuSampai: besok })
    assert.equal(await loadCurrentUser(fakeClient({ sub: 'u7' }, { role: 'EKSTERNAL', prodi_access: 'all', kode_dosen: 'EXT01', berlaku_sampai: lalu }).client), null)
    assert.equal(canWrite('EKSTERNAL'), false)
    assert.equal(canManage('EKSTERNAL'), false)
    assert.equal(isDosen('EKSTERNAL'), false)
    assert.equal(isPenguji('EKSTERNAL'), true)
    assert.equal(isPenguji('DOSEN'), true)
    assert.equal(isPenguji('VIEWER'), false)
    assert.equal(isPenguji(null), false)
    assert.ok(ROLES.includes('EKSTERNAL'))
    assert.equal(ROLE_LABEL.EKSTERNAL, 'Penguji Eksternal')
    // A DOSEN never carries a berlaku_sampai.
    assert.equal((await loadCurrentUser(fakeClient({ sub: 'u8' }, { role: 'DOSEN', prodi_access: 's1', kode_dosen: 'D1', berlaku_sampai: besok }).client))?.berlakuSampai, null)
  }

  // Admin-generated password: 12 characters, never the look-alikes 0 O 1 l I, and not the same twice.
  {
    const seen = new Set<string>()
    for (let i = 0; i < 200; i++) {
      const p = generatePassword()
      assert.match(p, /^[A-HJ-NP-Za-km-z2-9]{12}$/)
      seen.add(p)
    }
    assert.equal(seen.size, 200)
  }

  console.log('roles: all checks passed')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
