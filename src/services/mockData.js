// Data dummy SAGARA (versi DESWEB, tanpa backend).
// Bentuk datanya mengikuti ERD supaya nanti mudah diganti ke API sungguhan.

// Akun contoh untuk login (dicek dengan if-else di api.js)
export const AKUN_DEMO = {
  pengguna: { email: 'demo@sagara.id', kataSandi: 'sagara123', nama: 'Alisha' },
  admin: { email: 'admin@sagara.id', kataSandi: 'admin123', nama: 'Admin SAGARA' },
}

// Paket langganan (SRS Tabel 2.1)
export const PAKET = {
  GRATIS: { kode: 'GRATIS', nama: 'Gratis', harga: 0, wadah: 3, chat: 10, foto: 5 },
  HOBI: { kode: 'HOBI', nama: 'Hobi', harga: 29999, wadah: 5, chat: 30, foto: 10 },
  PEMBUDIDAYA: { kode: 'PEMBUDIDAYA', nama: 'Pembudidaya', harga: 79999, wadah: 20, chat: 100, foto: 30 },
}

const jamLalu = (jam) => new Date(Date.now() - jam * 3600 * 1000).toISOString()

// Data awal. Disalin ke localStorage saat pertama kali dipakai.
export function dataAwal() {
  return {
    akun: { nama: 'Alisha', email: 'demo@sagara.id', status_akun: 'GRATIS', paket: 'GRATIS', tanggal_daftar: jamLalu(24 * 30) },
    terdaftar: [], // akun hasil registrasi
    idBerikut: 100,
    wadah: [
      { id_wadah: 1, nama_wadah: 'Kolam 1', jenis_wadah: 'KOLAM', volume: 2000, tanggal_dibuat: jamLalu(24 * 20) },
      { id_wadah: 2, nama_wadah: 'Akuarium Cupang', jenis_wadah: 'AKUARIUM', volume: 30, tanggal_dibuat: jamLalu(24 * 10) },
    ],
    hewan: [
      { id_hewan: 1, id_wadah: 1, jenis_hewan: 'Lele', jumlah: 150, tujuan: 'PEMELIHARAAN' },
      { id_hewan: 2, id_wadah: 2, jenis_hewan: 'Cupang', jumlah: 2, tujuan: 'BREEDING' },
    ],
    parameter: [
      { id_parameter: 1, id_wadah: 1, suhu: 28, ph: 7, tanggal_catat: jamLalu(5) },
      { id_parameter: 2, id_wadah: 2, suhu: 27, ph: 6.8, tanggal_catat: jamLalu(30) },
    ],
    chat: [
      { id_pesan: 1, id_wadah: 1, pengirim: 'PENGGUNA', isi_pesan: 'Kenapa lele saya kurang nafsu makan?', waktu_kirim: jamLalu(3) },
      {
        id_pesan: 2, id_wadah: 1, pengirim: 'AI', waktu_kirim: jamLalu(3),
        isi_pesan: 'Untuk Kolam 1 (2.000 liter, 150 ekor lele), suhu 28°C dan pH 7 masih normal. Nafsu makan turun biasanya karena kualitas air menurun atau sisa pakan menumpuk.\n• Kurangi pakan 20-30% selama 2-3 hari\n• Ganti sebagian air (sekitar 20%)\n• Perhatikan apakah ada lele yang menyendiri atau luka',
      },
    ],
    analisis: [
      {
        id_analisis: 1, id_wadah: 1, path_foto: '/img/contoh-lele.svg', waktu_analisis: jamLalu(26),
        hasil_analisis: 'Kondisi: perlu perhatian.\nAir terlihat agak keruh kehijauan, kemungkinan karena sisa pakan dan pertumbuhan alga.\nSaran:\n• Kurangi pakan sementara\n• Ganti sebagian air\n• Pantau perilaku ikan 2-3 hari ke depan',
      },
    ],
    langganan: [],
    pemakaian: { tanggal: new Date().toDateString(), chat: 1, foto: 1 },
  }
}

// Data untuk panel admin (view-only)
export const DATA_ADMIN = {
  pengguna: [
    { id_pengguna: 1, nama: 'Alisha', email: 'demo@sagara.id', status_akun: 'GRATIS', paket: 'GRATIS', tanggal_daftar: jamLalu(24 * 30), jumlah_wadah: 2 },
    { id_pengguna: 2, nama: 'Budi Santoso', email: 'budi@contoh.id', status_akun: 'PREMIUM', paket: 'PEMBUDIDAYA', tanggal_daftar: jamLalu(24 * 25), jumlah_wadah: 8 },
    { id_pengguna: 3, nama: 'Citra Lestari', email: 'citra@contoh.id', status_akun: 'PREMIUM', paket: 'HOBI', tanggal_daftar: jamLalu(24 * 12), jumlah_wadah: 4 },
    { id_pengguna: 4, nama: 'Dimas Pratama', email: 'dimas@contoh.id', status_akun: 'GRATIS', paket: 'GRATIS', tanggal_daftar: jamLalu(24 * 3), jumlah_wadah: 1 },
  ],
}

// Jawaban chatbot berupa skrip sederhana berdasarkan kata kunci + data wadah
export function jawabanChat(pertanyaan, wadah, hewan, param) {
  const p = pertanyaan.toLowerCase()
  const namaHewan = hewan.map((h) => h.jenis_hewan).join(', ') || 'hewan'
  const konteks = `Untuk ${wadah.nama_wadah} (${Number(wadah.volume).toLocaleString('id-ID')} liter, ${namaHewan})`
  if (p.includes('makan') || p.includes('pakan')) {
    return `${konteks}, berikan pakan 2-3 kali sehari secukupnya, habis dalam 5 menit.\n• Kurangi pakan jika air mulai keruh\n• Angkat sisa pakan yang tidak termakan`
  }
  if (p.includes('suhu') || p.includes('ph') || p.includes('air')) {
    const s = param ? `suhu ${param.suhu}°C dan pH ${param.ph}` : 'parameter air belum dicatat'
    return `${konteks}, data terakhir menunjukkan ${s}.\n• Suhu ideal umumnya 26-30°C\n• pH ideal umumnya 6,5-8\n• Ganti sebagian air jika air berbau atau keruh`
  }
  if (p.includes('breeding') || p.includes('kawin') || p.includes('telur')) {
    return `${konteks}, siapkan wadah pemijahan terpisah, beri pakan bergizi beberapa hari sebelumnya, dan jaga suhu tetap stabil.`
  }
  return `${konteks}, kondisi wadah terlihat stabil berdasarkan data yang tersimpan. Ceritakan gejala yang kamu lihat (perilaku, warna, atau kondisi air) supaya saran lebih tepat.\n\n(Catatan: ini jawaban contoh/mock untuk tugas Desain Web.)`
}

// Hasil analisis foto contoh
export const HASIL_ANALISIS_CONTOH =
  'Kondisi: perlu perhatian.\nTerlihat bercak putih kecil pada sirip, kemungkinan indikasi stres atau jamur ringan.\nSaran:\n• Pisahkan ikan yang bergejala\n• Ganti sebagian air\n• Pantau 2-3 hari, konsultasikan ke ahli jika memburuk\n\nHasil bersifat indikatif, bukan diagnosis profesional.'
