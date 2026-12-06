// API tiruan (mock) untuk versi DESWEB: tidak ada backend.
// Nama fungsi api.get/post/put/delete sama dengan versi IPPL, jadi halaman tidak perlu banyak diubah.
// Data disimpan di localStorage supaya perubahan (tambah/hapus wadah, chat) tetap ada saat halaman di-refresh.
import { AKUN_DEMO, PAKET, DATA_ADMIN, dataAwal, jawabanChat, HASIL_ANALISIS_CONTOH } from './mockData'

// Penyimpanan per akun:
// - 'sagaraAkun'        : daftar akun (akun demo + akun hasil registrasi)
// - 'sagaraMock:<id>'   : data milik satu akun (wadah, chat, langganan, ...)
// - 'sagaraAkunAktif'   : id akun yang sedang login
const KUNCI_AKUN = 'sagaraAkun'
const KUNCI_AKTIF = 'sagaraAkunAktif'
const kunciData = (id) => `sagaraMock:${id}`

function bacaJSON(kunci) {
  try {
    return JSON.parse(localStorage.getItem(kunci))
  } catch {
    return null // data rusak dianggap tidak ada
  }
}
function tulisJSON(kunci, nilai) {
  try {
    localStorage.setItem(kunci, JSON.stringify(nilai))
  } catch {
    // localStorage penuh/tidak tersedia: data hanya hidup sampai refresh
  }
}

// Daftar akun. Akun demo selalu ada di urutan pertama.
function daftarAkun() {
  const akun = bacaJSON(KUNCI_AKUN)
  if (Array.isArray(akun) && akun.length) return akun
  const awal = [{ id: 'demo', ...AKUN_DEMO.pengguna }]
  tulisJSON(KUNCI_AKUN, awal)
  return awal
}
const simpanDaftarAkun = (akun) => tulisJSON(KUNCI_AKUN, akun)

// Data awal akun baru: kosong, paket Gratis
function dataKosong(akun) {
  return {
    akun: { nama: akun.nama, email: akun.email, status_akun: 'GRATIS', paket: 'GRATIS', tanggal_daftar: new Date().toISOString() },
    idBerikut: 100, wadah: [], hewan: [], parameter: [], chat: [], analisis: [], langganan: [],
    pemakaian: { tanggal: new Date().toDateString(), chat: 0, foto: 0 },
  }
}

// Membaca data akun yang sedang login (atau akun tertentu jika id diberikan)
function baca(id = localStorage.getItem(KUNCI_AKTIF)) {
  const akun = daftarAkun().find((a) => a.id === id)
  if (!akun) gagal(401, 'Sesi berakhir, silakan masuk kembali')
  const d = bacaJSON(kunciData(id))
  if (d) return d
  const awal = id === 'demo' ? dataAwal() : dataKosong(akun)
  tulisJSON(kunciData(id), awal)
  return awal
}
const simpan = (d) => tulisJSON(kunciData(localStorage.getItem(KUNCI_AKTIF)), d)

// Jeda kecil agar terasa seperti memanggil server (indikator "memuat" ikut terlihat)
const jeda = (ms = 300) => new Promise((r) => setTimeout(r, ms))
const gagal = (status, pesan, tambahan = {}) => {
  throw { status, pesan, ...tambahan }
}
const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const kataSandiValid = (k) => k.length >= 8 && /[A-Za-z]/.test(k) && /[0-9]/.test(k)

function paketAktif(d) {
  return PAKET[d.akun.paket] || PAKET.GRATIS
}

// Kuota chat/foto dihitung per hari, direset otomatis jika tanggal berganti
function pemakaianHariIni(d) {
  const hariIni = new Date().toDateString()
  if (d.pemakaian.tanggal !== hariIni) d.pemakaian = { tanggal: hariIni, chat: 0, foto: 0 }
  return d.pemakaian
}

function kuotaWadah(d) {
  const p = paketAktif(d)
  const terpakai = d.wadah.length
  return {
    statusAkun: d.akun.status_akun, paket: p.kode, namaPaket: p.nama,
    terpakai, batas: p.wadah, boleh: terpakai < p.wadah,
    pesan: d.akun.status_akun === 'GRATIS'
      ? 'Kuota wadah akun gratis sudah penuh. Upgrade ke akun premium untuk menambah wadah.'
      : 'Batas wadah pada paket Anda telah tercapai',
  }
}

function cariWadah(d, id) {
  const w = d.wadah.find((x) => x.id_wadah === Number(id))
  if (!w) gagal(404, 'Wadah tidak ditemukan')
  return w
}

function validasiWadah(isi) {
  if (!isi.namaWadah || !isi.jenisWadah || !isi.volume) gagal(400, 'Harap isi kolom ini')
  if (!['AKUARIUM', 'KOLAM'].includes(isi.jenisWadah)) gagal(400, 'Jenis wadah harus Akuarium atau Kolam')
  for (const h of isi.hewan || []) {
    if (!h.jenisHewan || !h.jumlah || !['PEMELIHARAAN', 'BREEDING'].includes(h.tujuan)) {
      gagal(400, 'Data hewan belum lengkap atau tidak valid')
    }
  }
}

function simpanIsiWadah(d, id, isi) {
  d.hewan = d.hewan.filter((h) => h.id_wadah !== id)
  for (const h of isi.hewan || []) {
    d.hewan.push({ id_hewan: d.idBerikut++, id_wadah: id, jenis_hewan: h.jenisHewan, jumlah: Number(h.jumlah), tujuan: h.tujuan })
  }
  if (isi.suhu || isi.ph) {
    d.parameter.push({
      id_parameter: d.idBerikut++, id_wadah: id,
      suhu: isi.suhu ? Number(isi.suhu) : null, ph: isi.ph ? Number(isi.ph) : null,
      tanggal_catat: new Date().toISOString(),
    })
  }
}

// ===== Daftar "endpoint" tiruan =====
async function tangani(metode, url, body) {
  await jeda()
  const publik = ['/auth/login', '/auth/register', '/admin/login'].includes(url) || url.startsWith('/admin/')
  const d = publik ? null : baca()
  const [path, query] = url.split('?')
  const q = new URLSearchParams(query || '')
  const bagian = path.split('/').filter(Boolean) // contoh: ['wadah', '1']

  // ---------- Autentikasi (login if-else, saran dosen) ----------
  if (metode === 'POST' && path === '/auth/login') {
    const email = (body.email || '').trim().toLowerCase()
    const kataSandi = body.kataSandi || ''
    if (!email || !kataSandi) gagal(400, 'Harap isi kolom ini')

    // Pengecekan login dengan if-else (saran dosen, karena tidak ada database)
    const akun = daftarAkun().find((a) => a.email === email)
    if (!akun) {
      gagal(401, 'Email atau kata sandi salah')
    } else if (akun.kataSandi !== kataSandi) {
      gagal(401, 'Email atau kata sandi salah')
    } else {
      localStorage.setItem(KUNCI_AKTIF, akun.id)
    }
    const data = baca(akun.id)
    return {
      pesan: 'Login berhasil', token: `token-${akun.id}`,
      pengguna: { idPengguna: akun.id, nama: data.akun.nama, email: data.akun.email, statusAkun: data.akun.status_akun },
    }
  }

  if (metode === 'POST' && path === '/auth/register') {
    const email = (body.email || '').trim().toLowerCase()
    if (!body.nama || !email || !body.kataSandi) gagal(400, 'Harap isi kolom ini')
    if (!FORMAT_EMAIL.test(email)) gagal(400, 'Format email tidak valid')
    if (!kataSandiValid(body.kataSandi)) gagal(400, 'Kata sandi minimal 8 karakter dan harus mengandung huruf dan angka')
    const akun = daftarAkun()
    if (akun.some((a) => a.email === email) || email === AKUN_DEMO.admin.email) {
      gagal(409, 'Email sudah digunakan, silakan gunakan email lain')
    }
    akun.push({ id: `u${Date.now()}`, nama: body.nama.trim(), email, kataSandi: body.kataSandi })
    simpanDaftarAkun(akun)
    return { pesan: 'Registrasi berhasil' }
  }

  if (metode === 'POST' && path === '/admin/login') {
    const email = (body.email || '').trim().toLowerCase()
    if (!email || !body.kataSandi) gagal(400, 'Harap isi kolom ini')
    if (email === AKUN_DEMO.admin.email && body.kataSandi === AKUN_DEMO.admin.kataSandi) {
      return { pesan: 'Login admin berhasil', token: 'token-admin-demo', admin: { nama: AKUN_DEMO.admin.nama, email } }
    } else if (daftarAkun().some((a) => a.email === email)) {
      gagal(403, 'Akun tidak memiliki akses ke panel admin')
    } else {
      gagal(401, 'Email atau kata sandi salah')
    }
  }

  // ---------- Akun ----------
  if (path === '/akun') {
    if (metode === 'GET') return { akun: d.akun }
    const email = (body.email || '').trim().toLowerCase()
    if (!body.nama || !email) gagal(400, 'Harap isi kolom ini')
    if (!FORMAT_EMAIL.test(email)) gagal(400, 'Format email tidak valid')
    const semua = daftarAkun()
    const saya = semua.find((a) => a.id === localStorage.getItem(KUNCI_AKTIF))
    if (semua.some((a) => a.email === email && a !== saya)) gagal(409, 'Email sudah digunakan, silakan gunakan email lain')
    if (body.kataSandiBaru) {
      if (body.kataSandiLama !== saya.kataSandi) gagal(400, 'Kata sandi lama salah')
      if (!kataSandiValid(body.kataSandiBaru)) gagal(400, 'Kata sandi minimal 8 karakter dan harus mengandung huruf dan angka')
      saya.kataSandi = body.kataSandiBaru
    }
    saya.nama = body.nama.trim()
    saya.email = email
    simpanDaftarAkun(semua)
    d.akun.nama = saya.nama
    d.akun.email = email
    simpan(d)
    return {
      pesan: 'Perubahan data akun berhasil disimpan',
      pengguna: { idPengguna: saya.id, nama: d.akun.nama, email: d.akun.email, statusAkun: d.akun.status_akun },
    }
  }

  // ---------- Wadah ----------
  if (bagian[0] === 'wadah') {
    if (metode === 'GET' && path === '/wadah/kuota') {
      const k = kuotaWadah(d)
      if (!k.boleh) gagal(403, k.pesan, k)
      return k
    }
    if (metode === 'GET' && bagian.length === 1) {
      const wadah = [...d.wadah]
        .sort((a, b) => new Date(b.tanggal_dibuat) - new Date(a.tanggal_dibuat))
        .map((w) => ({
          ...w,
          total_hewan: d.hewan.filter((h) => h.id_wadah === w.id_wadah).reduce((s, h) => s + h.jumlah, 0),
        }))
      return { wadah }
    }
    if (metode === 'POST' && bagian.length === 1) {
      const k = kuotaWadah(d)
      if (!k.boleh) gagal(403, k.pesan, k)
      validasiWadah(body)
      const baru = {
        id_wadah: d.idBerikut++, nama_wadah: body.namaWadah, jenis_wadah: body.jenisWadah,
        volume: Number(body.volume), tanggal_dibuat: new Date().toISOString(),
      }
      d.wadah.push(baru)
      simpanIsiWadah(d, baru.id_wadah, body)
      simpan(d)
      return { pesan: 'Wadah berhasil ditambahkan', wadah: baru }
    }
    const w = cariWadah(d, bagian[1])
    if (metode === 'GET') {
      const param = d.parameter.filter((p) => p.id_wadah === w.id_wadah)
        .sort((a, b) => new Date(b.tanggal_catat) - new Date(a.tanggal_catat))
      return { wadah: w, hewan: d.hewan.filter((h) => h.id_wadah === w.id_wadah), parameterAir: param[0] || null }
    }
    if (metode === 'PUT') {
      validasiWadah(body)
      w.nama_wadah = body.namaWadah
      w.jenis_wadah = body.jenisWadah
      w.volume = Number(body.volume)
      simpanIsiWadah(d, w.id_wadah, body)
      simpan(d)
      return { pesan: 'Perubahan wadah berhasil disimpan', wadah: w }
    }
    if (metode === 'DELETE') {
      const id = w.id_wadah
      d.wadah = d.wadah.filter((x) => x.id_wadah !== id)
      d.hewan = d.hewan.filter((x) => x.id_wadah !== id)
      d.parameter = d.parameter.filter((x) => x.id_wadah !== id)
      d.chat = d.chat.filter((x) => x.id_wadah !== id)
      d.analisis = d.analisis.filter((x) => x.id_wadah !== id)
      simpan(d)
      return { pesan: 'Wadah berhasil dihapus' }
    }
  }

  // ---------- Chatbot (jawaban berupa skrip/mock) ----------
  if (bagian[0] === 'chat') {
    if (metode === 'GET' && bagian.length === 1) {
      const riwayat = d.wadah.map((w) => {
        const pesan = d.chat.filter((p) => p.id_wadah === w.id_wadah)
        const foto = d.analisis.filter((a) => a.id_wadah === w.id_wadah)
        const waktu = [...pesan.map((p) => p.waktu_kirim), ...foto.map((a) => a.waktu_analisis)].sort().pop() || null
        return {
          id_wadah: w.id_wadah, nama_wadah: w.nama_wadah, jenis_wadah: w.jenis_wadah,
          jumlah_pesan: pesan.length, jumlah_foto: foto.length,
          pertanyaan_terakhir: pesan.filter((p) => p.pengirim === 'PENGGUNA').pop()?.isi_pesan || null,
          aktivitas_terakhir: waktu,
        }
      }).sort((a, b) => (b.aktivitas_terakhir || '').localeCompare(a.aktivitas_terakhir || ''))
      return { riwayat }
    }
    if (metode === 'POST') {
      if (!body.pertanyaan?.trim()) gagal(400, 'Harap masukkan pertanyaan')
      const w = cariWadah(d, body.idWadah)
      const pakai = pemakaianHariIni(d)
      const batas = paketAktif(d).chat
      if (pakai.chat >= batas) gagal(403, 'Kuota chat hari ini sudah habis', { terpakai: pakai.chat, batas })
      const param = d.parameter.filter((p) => p.id_wadah === w.id_wadah).pop()
      const jawaban = jawabanChat(body.pertanyaan, w, d.hewan.filter((h) => h.id_wadah === w.id_wadah), param)
      const waktu = new Date().toISOString()
      d.chat.push({ id_pesan: d.idBerikut++, id_wadah: w.id_wadah, pengirim: 'PENGGUNA', isi_pesan: body.pertanyaan.trim(), waktu_kirim: waktu })
      d.chat.push({ id_pesan: d.idBerikut++, id_wadah: w.id_wadah, pengirim: 'AI', isi_pesan: jawaban, waktu_kirim: waktu })
      pakai.chat++
      simpan(d)
      await jeda(700) // efek "AI sedang mengetik"
      return { jawaban, sisaKuota: batas - pakai.chat }
    }
    const w = cariWadah(d, bagian[1])
    if (metode === 'GET') return { pesan: d.chat.filter((p) => p.id_wadah === w.id_wadah) }
    if (metode === 'DELETE') {
      d.chat = d.chat.filter((p) => p.id_wadah !== w.id_wadah)
      simpan(d)
      return { pesan: 'Riwayat chat berhasil dihapus' }
    }
  }

  // ---------- Analisis foto (hasil berupa mock) ----------
  if (bagian[0] === 'analisis-foto') {
    if (metode === 'POST') {
      const foto = body.get('foto')
      if (!foto) gagal(400, 'Harap pilih foto terlebih dahulu')
      if (!['image/jpeg', 'image/png'].includes(foto.type)) gagal(400, 'Format harus JPG atau PNG')
      const w = cariWadah(d, body.get('idWadah'))
      const pakai = pemakaianHariIni(d)
      const batas = paketAktif(d).foto
      if (pakai.foto >= batas) gagal(403, 'Kuota analisis foto hari ini sudah habis', { terpakai: pakai.foto, batas })
      await jeda(1200) // efek proses analisis
      // Foto tidak disimpan (tanpa server), jadi di riwayat diganti gambar contoh
      const analisis = {
        id_analisis: d.idBerikut++, id_wadah: w.id_wadah, path_foto: '/img/contoh-lele.svg',
        hasil_analisis: HASIL_ANALISIS_CONTOH, waktu_analisis: new Date().toISOString(),
      }
      d.analisis.push(analisis)
      pakai.foto++
      simpan(d)
      return { analisis: { ...analisis, path_foto: URL.createObjectURL(foto) }, sisaKuota: batas - pakai.foto }
    }
    if (metode === 'DELETE' && bagian[1] === 'item') {
      d.analisis = d.analisis.filter((a) => a.id_analisis !== Number(bagian[2]))
      simpan(d)
      return { pesan: 'Riwayat analisis berhasil dihapus' }
    }
    const w = cariWadah(d, bagian[1])
    return {
      analisis: d.analisis.filter((a) => a.id_wadah === w.id_wadah)
        .sort((a, b) => b.waktu_analisis.localeCompare(a.waktu_analisis)),
    }
  }

  // ---------- Langganan (pembayaran disimulasikan) ----------
  if (path === '/langganan/kuota') {
    const p = paketAktif(d)
    const pakai = pemakaianHariIni(d)
    const aktif = d.langganan.find((l) => l.status_pembayaran === 'SUKSES')
    return {
      paket: p.kode, namaPaket: p.nama, berakhir: aktif?.tanggal_berakhir || null,
      kuota: {
        wadah: { terpakai: d.wadah.length, batas: p.wadah },
        chat: { terpakai: pakai.chat, batas: p.chat },
        foto: { terpakai: pakai.foto, batas: p.foto },
      },
      daftarPaket: Object.values(PAKET),
    }
  }
  if (path === '/langganan/riwayat') {
    return { riwayat: [...d.langganan].reverse() }
  }
  if (path === '/langganan/upgrade') {
    const p = PAKET[body.paket]
    if (!p || p.harga === 0) gagal(400, 'Paket tidak valid')
    const orderId = `SAGARA-${Date.now()}`
    d.langganan.push({
      order_id: orderId, paket: p.kode, nominal: p.harga, status_pembayaran: 'MENUNGGU',
      tanggal_mulai: null, tanggal_berakhir: null, dibuat_pada: new Date().toISOString(),
    })
    simpan(d)
    return { orderId, paket: p }
  }
  if (path === '/langganan/konfirmasi') {
    const l = d.langganan.find((x) => x.order_id === body.orderId)
    if (!l) gagal(404, 'Transaksi tidak ditemukan')
    // body.batal = true berarti pengguna menekan "Batal" di simulasi pembayaran
    if (l.status_pembayaran === 'MENUNGGU') {
      if (body.batal) {
        l.status_pembayaran = 'GAGAL'
      } else {
        const mulai = new Date()
        l.status_pembayaran = 'SUKSES'
        l.tanggal_mulai = mulai.toISOString()
        l.tanggal_berakhir = new Date(mulai.getTime() + 30 * 86400000).toISOString()
        d.akun.status_akun = 'PREMIUM'
        d.akun.paket = l.paket
      }
      simpan(d)
    }
    return { status: l.status_pembayaran }
  }

  // ---------- Admin (view-only) ----------
  if (path === '/admin/pengguna') {
    const jenis = q.get('jenis')
    const semua = DATA_ADMIN.pengguna
    return {
      pengguna: jenis ? semua.filter((p) => p.status_akun === jenis) : semua,
      total: semua.length,
      totalPremium: semua.filter((p) => p.status_akun === 'PREMIUM').length,
    }
  }
  if (path === '/admin/statistik') {
    const periode = ['harian', 'mingguan', 'bulanan'].includes(q.get('periode')) ? q.get('periode') : 'mingguan'
    const jumlahHari = { harian: 1, mingguan: 7, bulanan: 30 }[periode]
    const perHari = Array.from({ length: jumlahHari }, (_, i) => {
      const t = new Date(Date.now() - (jumlahHari - 1 - i) * 86400000)
      const chat = 5 + ((i * 7) % 11)
      const foto = 1 + ((i * 3) % 4)
      return { tanggal: t.toISOString().slice(0, 10), chat, foto, token: chat * 420 + foto * 900 }
    })
    const jumlah = (k) => perHari.reduce((s, r) => s + r[k], 0)
    return {
      periode,
      ringkasan: {
        jumlahChat: jumlah('chat'), jumlahFoto: jumlah('foto'), jumlahGagal: Math.floor(jumlahHari / 3),
        totalToken: jumlah('token'), tokenChat: jumlah('chat') * 420, tokenFoto: jumlah('foto') * 900,
        penggunaAktif: Math.min(4, jumlahHari + 1),
      },
      perHari,
    }
  }

  gagal(404, 'Halaman data tidak ditemukan')
}

async function permintaan(metode, url, body) {
  try {
    return await tangani(metode, url, body)
  } catch (err) {
    // Sesi tidak dikenali (misalnya data browser dihapus): keluar dan kembali ke halaman login
    if (err?.status === 401 && !url.startsWith('/auth') && localStorage.getItem('token')) {
      localStorage.removeItem('token')
      localStorage.removeItem('pengguna')
      localStorage.removeItem('idWadahAktif')
      window.location.href = '/login'
    }
    // Error yang bukan buatan kita (bug di kode) tetap ditampilkan dengan pesan umum
    if (err && err.pesan) throw err
    console.error(err)
    throw { status: 500, pesan: 'Terjadi kesalahan, silakan coba lagi' }
  }
}

export const api = {
  get: (url) => permintaan('GET', url),
  post: (url, body) => permintaan('POST', url, body),
  put: (url, body) => permintaan('PUT', url, body),
  delete: (url) => permintaan('DELETE', url),
}