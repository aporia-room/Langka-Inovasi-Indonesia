'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { DAERAH, JARAK_AKHIR, NYAWA_AWAL, PANJANG_DAERAH, TANAH, TINGGI, kecepatan, langkah, mulai } from '@/lib/gameSayap'

const KUNCI = 'lii-sayap-kalteng-terbaik'
const ALAMAT = 'https://www.langkahinovasiindonesia.or.id/main'
const LANGKAH = 1 / 120

// Suasana langit sepanjang perjalanan: fajar, siang, senja, malam
const LANGIT = [
  { t: 0, atas: [18, 44, 46], bawah: [214, 142, 74], jauh: [38, 72, 66], dekat: [13, 32, 29] },
  { t: 0.32, atas: [24, 88, 94], bawah: [150, 196, 176], jauh: [58, 118, 106], dekat: [18, 58, 52] },
  { t: 0.66, atas: [48, 28, 58], bawah: [212, 98, 56], jauh: [84, 46, 62], dekat: [30, 17, 30] },
  { t: 1, atas: [8, 13, 20], bawah: [28, 62, 66], jauh: [20, 42, 46], dekat: [8, 18, 19] },
]
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`
const campur = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
function suasana(t) {
  let i = 0
  while (i < LANGIT.length - 2 && t > LANGIT[i + 1].t) i++
  const a = LANGIT[i], b = LANGIT[i + 1]
  const k = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)))
  return Object.fromEntries(['atas', 'bawah', 'jauh', 'dekat'].map((n) => [n, campur(a[n], b[n], k)]))
}
const acakTetap = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }

function betang(g, x, y, warna, lampu) {
  g.fillStyle = warna
  g.beginPath()
  g.moveTo(x - 92, y - 34); g.lineTo(x - 74, y - 72); g.lineTo(x + 74, y - 72); g.lineTo(x + 92, y - 34)
  g.fill()
  g.fillRect(x - 78, y - 36, 156, 22)
  for (let i = -3; i <= 3; i++) g.fillRect(x + i * 24 - 2, y - 16, 4, 20)
  g.fillStyle = lampu
  for (let i = -2; i <= 2; i++) g.fillRect(x + i * 28 - 4, y - 31, 8, 10)
}

function gambar(g, s, W, sayap, efek, tenang) {
  const sn = suasana(s.x / JARAK_AKHIR)
  const langit = g.createLinearGradient(0, 0, 0, TANAH)
  langit.addColorStop(0, rgb(sn.atas))
  langit.addColorStop(0.5, rgb(campur(sn.atas, sn.bawah, 0.35)))
  langit.addColorStop(1, rgb(sn.bawah))
  g.fillStyle = langit
  g.fillRect(0, 0, W, TINGGI)

  // Bukit jauh
  g.fillStyle = rgb(campur(sn.jauh, sn.bawah, 0.35))
  g.beginPath(); g.moveTo(0, TANAH)
  for (let x = 0; x <= W + 12; x += 12) {
    const wx = x + s.x * 0.08
    g.lineTo(x, 395 + Math.sin(wx * 0.006) * 34 + Math.sin(wx * 0.0137 + 2) * 20)
  }
  g.lineTo(W, TANAH); g.fill()

  // Hutan tengah
  g.fillStyle = rgb(sn.jauh)
  const g1 = s.x * 0.26
  g.fillRect(0, 484, W, TANAH - 484)
  g.beginPath()
  for (let i = Math.floor((g1 - 60) / 34); i * 34 - g1 < W + 60; i++) {
    const x = i * 34 - g1, r = 20 + acakTetap(i) * 16, y = 486 - acakTetap(i + 0.5) * 34
    g.moveTo(x + r, y); g.arc(x, y, r, 0, 7)
    g.rect(x - 3, y, 6, TANAH - y)
  }
  g.fill()

  // Pohon dekat di tepi sungai
  g.fillStyle = rgb(sn.dekat)
  const g2 = s.x * 0.6
  g.beginPath()
  for (let i = Math.floor((g2 - 90) / 74); i * 74 - g2 < W + 90; i++) {
    if (acakTetap(i * 3.3) < 0.3) continue
    const x = i * 74 - g2, h = 34 + acakTetap(i) * 52, r = 17 + acakTetap(i + 9) * 11
    g.rect(x - 2.5, TANAH - h, 5, h)
    for (const [dx, dy, k] of [[0, -4, 1], [-r * 0.8, 8, 0.72], [r * 0.85, 6, 0.76]]) {
      g.moveTo(x + dx + r * k, TANAH - h + dy); g.arc(x + dx, TANAH - h + dy, r * k, 0, 7)
    }
  }
  g.fill()

  // Rumah betang penanda daerah baru
  for (let i = 0; i < DAERAH.length; i++) {
    const x = i * PANJANG_DAERAH + s.pemainX + 40 - s.x
    if (x > -120 && x < W + 120) betang(g, x, TANAH, rgb(campur(sn.dekat, [0, 0, 0], 0.25)), '#F5C500')
  }

  // Sungai
  const air = g.createLinearGradient(0, TANAH, 0, TINGGI)
  air.addColorStop(0, rgb(campur(sn.bawah, sn.dekat, 0.45)))
  air.addColorStop(1, rgb(campur(sn.atas, [0, 0, 0], 0.35)))
  g.fillStyle = air
  g.fillRect(0, TANAH, W, TINGGI - TANAH)
  g.fillStyle = rgb(campur(sn.bawah, [255, 255, 255], 0.35), 0.35)
  for (let i = 0; i < 26; i++) {
    const p = 0.8 + acakTetap(i + 40) * 0.5, L = 26 + acakTetap(i) * 70
    const span = W + 140
    const x = ((((acakTetap(i + 7) * span - s.x * p) % span) + span) % span) - 110
    g.fillRect(x, TANAH + 8 + acakTetap(i + 80) * 64, L, 1.6)
  }

  // Gagasan
  for (const q of s.gagasan) {
    const x = q.x - s.x, y = q.y + (tenang ? 0 : Math.sin(s.waktu * 4 + q.x * 0.02) * 3)
    if (x < -20 || x > W + 20) continue
    g.fillStyle = 'rgba(255,243,176,.22)'; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill()
    g.fillStyle = '#FFFBE6'; g.beginPath(); g.arc(x, y - 2, 7.5, 0, 7); g.fill()
    g.fillRect(x - 3.4, y + 5, 6.8, 3.4)
    g.fillStyle = '#F5C500'; g.fillRect(x - 3.4, y + 9.4, 6.8, 2.2)
  }

  // Tetes hujan
  for (const q of s.air) {
    const x = q.x - s.x, y = q.y
    g.fillStyle = 'rgba(143,214,240,.25)'; g.beginPath(); g.arc(x, y, 32, 0, 7); g.fill()
    g.fillStyle = '#8FD6F0'; g.beginPath(); g.moveTo(x, y - 24)
    g.bezierCurveTo(x + 6, y - 10, x + 17, y - 2, x + 17, y + 7); g.arc(x, y + 7, 17, 0, Math.PI)
    g.bezierCurveTo(x - 17, y - 2, x - 6, y - 10, x, y - 24); g.fill()
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - 6, y + 6, 4, 0, 7); g.fill()
  }

  // Asap: tepi terang dulu, lalu isi gelap, agar terbaca di semua suasana langit
  g.save()
  g.beginPath(); g.rect(0, 0, W, TANAH); g.clip()
  for (const a of s.asap) {
    const x = a.x - s.x
    if (x > W + 90 || x < -90) continue
    g.globalAlpha = a.pudar
    if (a.arah === 1) {
      const api = g.createRadialGradient(x, TANAH, 4, x, TANAH, 70)
      api.addColorStop(0, 'rgba(255,120,40,.95)'); api.addColorStop(1, 'rgba(255,90,20,0)')
      g.fillStyle = api; g.fillRect(x - 70, TANAH - 70, 140, 78)
    }
    for (const [warna, tambah] of [['#B9AFA6', 3], ['#5B5450', 0]]) {
      g.fillStyle = warna; g.beginPath()
      for (const q of a.gumpal) {
        const gx = x + q.dx + (tenang ? 0 : Math.sin(s.waktu * 1.3 + q.f) * 3), r = q.r + tambah
        g.moveTo(gx + r, q.y); g.arc(gx, q.y, r, 0, 7)
      }
      g.fill()
    }
    g.fillStyle = 'rgba(255,255,255,.09)'; g.beginPath()
    for (const q of a.gumpal) {
      g.moveTo(x + q.dx - 8 + q.r * 0.5, q.y - 8); g.arc(x + q.dx - 8, q.y - 8, q.r * 0.5, 0, 7)
    }
    g.fill()
    g.globalAlpha = 1
  }
  g.restore()

  // Hujan
  if (s.hujan > 0) {
    g.strokeStyle = `rgba(190,232,248,${Math.min(0.55, s.hujan)})`; g.lineWidth = 1.6; g.beginPath()
    for (let i = 0; i < 70; i++) {
      const x = ((acakTetap(i) * (W + 200) - s.waktu * 160) % (W + 200) + W + 200) % (W + 200)
      const y = (acakTetap(i + 300) * TINGGI + s.waktu * 900) % TINGGI
      g.moveTo(x, y); g.lineTo(x - 5, y + 24)
    }
    g.stroke()
  }

  // Jejak dan sayap
  for (const j of efek.jejak) {
    g.fillStyle = `rgba(245,197,0,${j.a * 0.5})`
    g.beginPath(); g.arc(s.pemainX - 20 - (s.x - j.x), j.y, 2 + j.a * 3, 0, 7); g.fill()
  }
  if (sayap && (s.kebal === 0 || tenang || Math.floor(s.waktu * 12) % 2 === 0)) {
    g.save()
    g.translate(s.pemainX, s.y)
    g.rotate(Math.max(-0.4, Math.min(0.5, s.vy / 800)))
    g.globalAlpha = s.kebal > 0 && tenang ? 0.55 : 1
    g.scale(1, 1 + Math.sin(efek.kepak) * 0.13)
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 10; g.shadowOffsetY = 3
    g.drawImage(sayap, 0, 0, 190, 172, -37, -33, 74, 67)
    g.restore()
  }
  for (const c of efek.cincin) {
    g.strokeStyle = `rgba(255,243,176,${c.a})`; g.lineWidth = 2.5
    g.beginPath(); g.arc(c.x - s.x, c.y, 10 + (1 - c.a) * 26, 0, 7); g.stroke()
  }
  if (efek.kilat > 0) { g.fillStyle = `rgba(20,10,8,${efek.kilat * 0.5})`; g.fillRect(0, 0, W, TINGGI) }
}

export default function GameSayap() {
  const kanvas = useRef(null)
  const bingkai = useRef(null)
  const inti = useRef({ s: null, tekan: false, fase: 'siap', suara: false })
  const [fase, setFase] = useState('siap') // siap | main | jeda | selesai
  const [hud, setHud] = useState({ skor: 0, nyawa: NYAWA_AWAL, daerah: 0 })
  const [hasil, setHasil] = useState(null)
  const [terbaik, setTerbaik] = useState(0)
  const [suara, setSuara] = useState(false)
  const [disalin, setDisalin] = useState('')

  const ganti = useCallback((f) => { inti.current.fase = f; inti.current.tekan = false; setFase(f) }, [])

  const bunyi = useCallback((nada, lama = 0.12, jenis = 'sine', keras = 0.08) => {
    const c = inti.current
    if (!c.suara || !c.audio) return
    const t = c.audio.currentTime
    nada.forEach((f, i) => {
      const o = c.audio.createOscillator(), v = c.audio.createGain()
      o.type = jenis; o.frequency.value = f
      v.gain.setValueAtTime(keras, t + i * 0.09); v.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + lama)
      o.connect(v).connect(c.audio.destination); o.start(t + i * 0.09); o.stop(t + i * 0.09 + lama)
    })
  }, [])

  const alihSuara = () => {
    const c = inti.current
    c.suara = !c.suara
    if (c.suara) {
      try { c.audio = c.audio || new (window.AudioContext || window.webkitAudioContext)(); c.audio.resume() } catch { c.suara = false }
    }
    setSuara(c.suara)
    bunyi([660, 880])
  }

  const mainkan = useCallback(() => {
    const c = inti.current
    // Abaikan ketukan yang masih terbawa dari permainan sebelumnya
    if (performance.now() - (c.tamat || 0) < 600) return
    c.s = mulai(c.lebar || 800)
    c.efek = { jejak: [], cincin: [], kepak: 0, kilat: 0 }
    c.sisa = 0
    setHud({ skor: 0, nyawa: NYAWA_AWAL, daerah: 0 })
    setHasil(null); setDisalin('')
    ganti('main')
    kanvas.current?.focus({ preventScroll: true })
    bingkai.current?.scrollIntoView({ block: 'end' })
  }, [ganti])

  const lanjut = useCallback(() => { ganti('main'); kanvas.current?.focus({ preventScroll: true }) }, [ganti])

  useEffect(() => {
    try { setTerbaik(Number(localStorage.getItem(KUNCI)) || 0) } catch {}
  }, [])

  // Putaran permainan
  useEffect(() => {
    const c = inti.current
    const el = kanvas.current
    const g = el.getContext('2d')
    const tenang = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sayap = new Image()
    let siapSayap = null
    sayap.onload = () => { siapSayap = sayap }
    sayap.src = '/logo-lii-icon.png'

    const ukur = () => {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      el.width = Math.round(r.width * dpr); el.height = Math.round(r.height * dpr)
      c.lebar = (r.width / r.height) * TINGGI
      if (c.s) c.s.lebar = c.lebar
    }
    ukur()
    const pengamat = new ResizeObserver(ukur)
    pengamat.observe(el)

    c.s = mulai(c.lebar || 800)
    c.efek = { jejak: [], cincin: [], kepak: 0, kilat: 0 }
    c.sisa = 0
    let lalu = performance.now(), id

    const proses = (s) => {
      for (const k of s.kejadian) {
        if (k.jenis === 'gagasan') { c.efek.cincin.push({ x: k.x, y: k.y, a: 1 }); bunyi([880], 0.1) }
        if (k.jenis === 'kena') { c.efek.kilat = 1; bunyi([150, 110], 0.22, 'triangle', 0.16) }
        if (k.jenis === 'hujan') bunyi([523, 659, 784], 0.2)
        if (k.jenis === 'daerah') bunyi([523, 784], 0.22, 'triangle')
        if (k.jenis === 'menang') bunyi([523, 659, 784, 1047], 0.4, 'triangle', 0.12)
      }
      if (!s.kejadian.length) return
      setHud({ skor: s.skor, nyawa: s.nyawa, daerah: s.daerah })
      if (s.status !== 'main') {
        let lama = 0
        try { lama = Number(localStorage.getItem(KUNCI)) || 0 } catch {}
        const rekor = s.skor > lama
        if (rekor) { try { localStorage.setItem(KUNCI, String(s.skor)) } catch {} }
        setTerbaik(Math.max(lama, s.skor))
        setHasil({ menang: s.status === 'menang', skor: s.skor, daerah: s.daerah + 1, nyawa: s.nyawa, rekor })
        c.tamat = performance.now()
        ganti('selesai')
      }
    }

    const putar = (kini) => {
      const dt = Math.min(0.05, (kini - lalu) / 1000)
      lalu = kini
      const s = c.s, e = c.efek
      if (c.fase === 'main') {
        c.sisa += dt
        while (c.sisa >= LANGKAH && c.fase === 'main') { langkah(s, LANGKAH, c.tekan); c.sisa -= LANGKAH; proses(s) }
        e.kepak += dt * (c.tekan ? 24 : 7)
        if (!tenang) {
          e.jejak.push({ x: s.x, y: s.y + 6, a: 1 })
          if (e.jejak.length > 40) e.jejak.shift()
        }
      } else if (c.fase === 'siap') {
        // Layar pembuka: sayap melayang pelan
        s.waktu += dt
        if (!tenang) { s.x = (s.x + kecepatan(s) * 0.3 * dt) % 640; s.y = 210 + Math.sin(s.waktu * 1.4) * 22; e.kepak += dt * 5 }
      }
      if (c.fase !== 'jeda') {
        e.jejak.forEach((j) => { j.a -= dt * 1.6 }); e.jejak = e.jejak.filter((j) => j.a > 0)
        e.cincin.forEach((j) => { j.a -= dt * 2.6 }); e.cincin = e.cincin.filter((j) => j.a > 0)
        e.kilat = Math.max(0, e.kilat - dt * 3)
      }
      const k = el.height / TINGGI
      g.setTransform(k, 0, 0, k, 0, 0)
      gambar(g, s, c.lebar || 800, siapSayap, e, tenang)
      id = requestAnimationFrame(putar)
    }
    id = requestAnimationFrame(putar)

    const jedaOtomatis = () => { if (c.fase === 'main') ganti('jeda') }
    const sembunyi = () => { if (document.hidden) jedaOtomatis() }
    const lepas = () => { c.tekan = false }
    const turun = (ev) => {
      if (ev.code === 'Space' && ev.repeat && c.fase !== 'siap') ev.preventDefault()
      if (c.fase === 'main' && (ev.code === 'Space' || ev.code === 'ArrowUp')) { ev.preventDefault(); c.tekan = true }
      if (ev.code === 'KeyP' || ev.code === 'Escape') {
        if (c.fase === 'main') ganti('jeda')
        else if (c.fase === 'jeda') ganti('main')
      }
    }
    const naik = (ev) => { if (ev.code === 'Space' || ev.code === 'ArrowUp') c.tekan = false }
    window.addEventListener('keydown', turun)
    window.addEventListener('keyup', naik)
    window.addEventListener('pointerup', lepas)
    window.addEventListener('pointercancel', lepas)
    window.addEventListener('blur', jedaOtomatis)
    document.addEventListener('visibilitychange', sembunyi)
    return () => {
      cancelAnimationFrame(id); pengamat.disconnect()
      window.removeEventListener('keydown', turun); window.removeEventListener('keyup', naik)
      window.removeEventListener('pointerup', lepas); window.removeEventListener('pointercancel', lepas)
      window.removeEventListener('blur', jedaOtomatis)
      document.removeEventListener('visibilitychange', sembunyi)
      c.audio?.close?.(); c.audio = null
    }
  }, [bunyi, ganti])

  const bagikan = async () => {
    const teks = hasil.menang
      ? `Aku berhasil keliling 14 daerah Kalimantan Tengah di game Sayap Kalteng dengan ${hasil.skor} poin. Coba kalahkan!`
      : `Aku singgah di ${hasil.daerah} dari 14 daerah Kalimantan Tengah di game Sayap Kalteng dengan ${hasil.skor} poin. Coba kalahkan!`
    try {
      if (navigator.share) { await navigator.share({ title: 'Sayap Kalteng', text: teks, url: ALAMAT }); return }
      await navigator.clipboard.writeText(`${teks} ${ALAMAT}`)
      setDisalin('Teks skor sudah disalin. Tinggal tempel di chat.')
    } catch (e) {
      if (e?.name !== 'AbortError') setDisalin('Skor belum bisa dibagikan dari peramban ini.')
    }
  }

  const d = DAERAH[hud.daerah]
  return (
    <section className="gs" ref={bingkai} aria-label="Game Sayap Kalteng">
      <canvas
        ref={kanvas}
        className={`gs-kanvas${fase === 'main' ? ' aktif' : ''}`}
        tabIndex={-1}
        role="img"
        aria-label="Sayap emas terbang di atas sungai dan hutan Kalimantan Tengah"
        onPointerDown={(e) => { if (inti.current.fase === 'main') { e.preventDefault(); inti.current.tekan = true } }}
        onContextMenu={(e) => e.preventDefault()}
      />

      {fase !== 'siap' && (
        <div className="gs-hud">
          <div className="gs-daerah" key={hud.daerah}>
            <strong>{d.nama}</strong>
            <span>{d.ket}</span>
          </div>
          <div className="gs-angka">
            <span className="gs-skor">{hud.skor}</span>
            <span className="gs-nyawa" role="img" aria-label={`Sisa nyawa ${hud.nyawa}`}>
              {Array.from({ length: NYAWA_AWAL }, (_, i) => <i key={i} className={i < hud.nyawa ? '' : 'habis'} />)}
            </span>
          </div>
        </div>
      )}
      {fase !== 'siap' && (
        <div className="gs-rute" role="img" aria-label={`Daerah ke-${hud.daerah + 1} dari ${DAERAH.length}`}>
          {DAERAH.map((r, i) => <i key={r.nama} className={i <= hud.daerah ? 'lewat' : ''} />)}
        </div>
      )}

      <div className="gs-tombol">
        {fase === 'main' && <button type="button" onClick={() => ganti('jeda')}>Jeda</button>}
        <button type="button" onClick={alihSuara} aria-pressed={suara}>{suara ? 'Suara nyala' : 'Suara mati'}</button>
      </div>

      {fase === 'siap' && (
        <div className="gs-panel">
          <h1>Sayap Kalteng</h1>
          <p>
            Sambil menunggu, terbangkan sayap emas LII keliling 14 kabupaten dan kota di Kalimantan Tengah.
            Kumpulkan gagasan, hindari asap karhutla, dan ambil tetes hujan untuk memadamkannya.
          </p>
          <p className="gs-cara"><b>Tahan</b> layar atau tombol spasi untuk naik, <b>lepas</b> untuk turun.</p>
          <button type="button" className="btn-primary" onClick={mainkan}>Mulai terbang</button>
          {terbaik > 0 && <p className="gs-kecil">Skor terbaikmu: {terbaik}</p>}
        </div>
      )}

      {fase === 'jeda' && (
        <div className="gs-panel">
          <h2>Istirahat sebentar</h2>
          <p>Permainanmu berhenti di {d.nama}.</p>
          <button type="button" className="btn-primary" onClick={lanjut} autoFocus>Lanjut terbang</button>
        </div>
      )}

      {fase === 'selesai' && hasil && (
        <div className="gs-panel" role="status">
          <h2>{hasil.menang ? 'Keliling Kalteng selesai!' : `Mendarat di ${d.nama}`}</h2>
          <p className="gs-hasil"><b>{hasil.skor}</b> poin</p>
          <p>
            {hasil.menang
              ? `Kamu singgah di semua 14 daerah dengan ${hasil.nyawa} nyawa tersisa.`
              : `Kamu singgah di ${hasil.daerah} dari 14 daerah.`}{' '}
            {hasil.rekor ? 'Ini skor terbaikmu.' : `Skor terbaikmu ${terbaik}.`}
          </p>
          <div className="gs-aksi">
            <button type="button" className="btn-primary" onClick={mainkan} autoFocus>Main lagi</button>
            <button type="button" className="gs-garis" onClick={bagikan}>Bagikan skor</button>
          </div>
          {disalin && <p className="gs-kecil">{disalin}</p>}
          <Link href="/program" className="gs-tautan">Lihat program LII untuk pemuda Kalteng</Link>
        </div>
      )}
    </section>
  )
}
