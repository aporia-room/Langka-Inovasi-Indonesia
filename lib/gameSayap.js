// Aturan permainan "Sayap Kalteng" (tanpa tampilan). Tampilan ada di components/GameSayap.jsx.
// Semua ukuran memakai satuan dunia: tinggi layar selalu 600.

export const TINGGI = 600
export const TANAH = 520 // permukaan sungai
export const PANJANG_DAERAH = 2300
export const NYAWA_AWAL = 3
const R_SAYAP = 15
const R_GAGASAN = 13

// Urutan perjalanan mengikuti daerah yang bertetangga
export const DAERAH = [
  { nama: 'Palangka Raya', ket: 'Ibu kota Kalimantan Tengah' },
  { nama: 'Pulang Pisau', ket: 'Ibu kota: Pulang Pisau' },
  { nama: 'Kapuas', ket: 'Ibu kota: Kuala Kapuas' },
  { nama: 'Barito Selatan', ket: 'Ibu kota: Buntok' },
  { nama: 'Barito Timur', ket: 'Ibu kota: Tamiang Layang' },
  { nama: 'Barito Utara', ket: 'Ibu kota: Muara Teweh' },
  { nama: 'Murung Raya', ket: 'Ibu kota: Puruk Cahu' },
  { nama: 'Gunung Mas', ket: 'Ibu kota: Kuala Kurun' },
  { nama: 'Katingan', ket: 'Ibu kota: Kasongan' },
  { nama: 'Kotawaringin Timur', ket: 'Ibu kota: Sampit' },
  { nama: 'Seruyan', ket: 'Ibu kota: Kuala Pembuang' },
  { nama: 'Kotawaringin Barat', ket: 'Ibu kota: Pangkalan Bun' },
  { nama: 'Sukamara', ket: 'Ibu kota: Sukamara' },
  { nama: 'Lamandau', ket: 'Ibu kota: Nanga Bulik' },
]
export const JARAK_AKHIR = DAERAH.length * PANJANG_DAERAH

const jepit = (v, a, b) => Math.max(a, Math.min(b, v))

export function mulai(lebar, acak = Math.random) {
  return {
    lebar, acak,
    x: 0, y: 260, vy: 0, waktu: 0,
    pemainX: jepit(lebar * 0.24, 84, 260),
    nyawa: NYAWA_AWAL, kebal: 0, hujan: 0, skor: 0, daerah: 0,
    asap: [], gagasan: [], air: [],
    asapBerikut: 760, celahLalu: 260, airBerikut: 3,
    status: 'main', kejadian: [],
  }
}

export function kecepatan(s) {
  const maju = jepit(s.x / JARAK_AKHIR, 0, 1)
  return (205 + 95 * maju) * (s.lebar < 620 ? 0.86 : 1)
}

// Satu kolom asap: tumpukan gumpalan dari bawah (arah 1) atau dari atas (arah -1)
function kolom(s, x, ujung, arah) {
  const gumpal = []
  const dasar = arah === 1 ? TANAH + 6 : -14
  const panjang = Math.abs(dasar - ujung)
  let naik = 0
  while (naik < panjang - 20) {
    const t = naik / panjang
    const r = 30 + 14 * (arah === 1 ? t : 1 - t) + s.acak() * 8
    const y = arah === 1 ? Math.max(dasar - naik, ujung + r) : Math.min(dasar + naik, ujung - r)
    gumpal.push({ dx: (s.acak() - 0.5) * 26 + (arah === 1 ? t * 14 : 0), y, r, f: s.acak() * 6.28 })
    naik += r * 0.85
  }
  gumpal.push({ dx: 8, y: arah === 1 ? ujung + 36 : ujung - 36, r: 36, f: s.acak() * 6.28 })
  return { x, arah, gumpal, pudar: 1 }
}

function sebar(s) {
  const batas = s.x + s.lebar + 200
  while (s.asapBerikut < batas && s.asapBerikut < JARAK_AKHIR - 500) {
    const x = s.asapBerikut
    const maju = jepit(x / JARAK_AKHIR, 0, 1)
    const jarak = 390 - 70 * maju + s.acak() * 70
    const celah = 250 - 55 * maju
    const geser = 175
    const tengah = jepit(s.celahLalu + (s.acak() * 2 - 1) * geser, celah / 2 + 45, TANAH - celah / 2 - 35)
    const pilih = s.acak()
    const awal = x < PANJANG_DAERAH
    if (awal ? pilih < 0.65 : pilih < 0.8) s.asap.push(kolom(s, x, tengah + celah / 2, 1))
    if (awal ? pilih >= 0.65 : pilih >= 0.4) s.asap.push(kolom(s, x, tengah - celah / 2, -1))

    // Gagasan membentuk lintasan aman menuju celah
    const n = 4
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n
      const halus = t * t * (3 - 2 * t)
      s.gagasan.push({ x: x - jarak * 0.62 * (1 - t), y: s.celahLalu + (tengah - s.celahLalu) * halus })
    }
    if (Math.floor(x / PANJANG_DAERAH) >= s.airBerikut) {
      s.air.push({ x: x + jarak * 0.5, y: tengah })
      s.airBerikut += 3
    }
    s.celahLalu = tengah
    s.asapBerikut += jarak
  }
}

// Maju satu langkah waktu. `tekan`: apakah pemain sedang menahan tombol.
export function langkah(s, dt, tekan) {
  s.kejadian = []
  if (s.status !== 'main') return s
  s.waktu += dt
  s.vy = jepit(s.vy + (tekan ? -1150 : 900) * dt, -330, 360)
  s.y += s.vy * dt
  if (s.y < 28) { s.y = 28; s.vy = Math.max(0, s.vy) }
  if (s.y > TANAH - 14) { s.y = TANAH - 14; s.vy = Math.min(0, s.vy) }
  s.x += kecepatan(s) * dt
  s.kebal = Math.max(0, s.kebal - dt)
  s.hujan = Math.max(0, s.hujan - dt)
  sebar(s)

  const px = s.x + s.pemainX
  s.gagasan = s.gagasan.filter((g) => {
    if (Math.hypot(g.x - px, g.y - s.y) < R_SAYAP + R_GAGASAN + 9) {
      s.skor += 10
      s.kejadian.push({ jenis: 'gagasan', x: g.x, y: g.y })
      return false
    }
    return g.x > s.x - 40
  })
  s.air = s.air.filter((a) => {
    if (Math.hypot(a.x - px, a.y - s.y) < R_SAYAP + 30) {
      s.hujan = 3.2
      s.kejadian.push({ jenis: 'hujan' })
      return false
    }
    return a.x > s.x - 40
  })
  for (const a of s.asap) {
    if (s.hujan > 0) a.pudar = Math.max(0, a.pudar - dt * 2.4)
    if (a.pudar < 0.6 || s.kebal > 0 || Math.abs(a.x - px) > 90) continue
    if (a.gumpal.some((g) => Math.hypot(a.x + g.dx - px, g.y - s.y) < g.r * 0.8 + R_SAYAP)) {
      s.nyawa -= 1
      s.kebal = 1.8
      s.kejadian.push({ jenis: 'kena' })
      if (s.nyawa <= 0) { s.status = 'kalah'; s.kejadian.push({ jenis: 'kalah' }); return s }
    }
  }
  s.asap = s.asap.filter((a) => a.x > s.x - 120 && a.pudar > 0)

  const daerah = Math.min(DAERAH.length - 1, Math.floor(s.x / PANJANG_DAERAH))
  if (daerah > s.daerah) {
    s.daerah = daerah
    s.skor += 50
    s.kejadian.push({ jenis: 'daerah' })
  }
  if (s.x >= JARAK_AKHIR) {
    s.skor += s.nyawa * 100
    s.status = 'menang'
    s.kejadian.push({ jenis: 'menang' })
  }
  return s
}
