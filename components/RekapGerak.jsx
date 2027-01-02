'use client'

import { useEffect, useRef, useState } from 'react'

const fmt = (n) => Math.round(n).toLocaleString('id-ID')

// Angka yang menghitung naik saat pertama kali terlihat. Tanpa JavaScript, angka akhirnya langsung tampil.
export function Hitung({ n }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || n < 5 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const mulai = performance.now()
      const lama = n > 20 ? 1100 : 600
      const jalan = (t) => {
        const p = Math.min(1, Math.max(0, (t - mulai) / lama))
        el.textContent = fmt(n * (1 - Math.pow(1 - p, 4)))
        if (p < 1) raf = requestAnimationFrame(jalan)
      }
      raf = requestAnimationFrame(jalan)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf); el.textContent = fmt(n) }
  }, [n])
  return (
    <>
      <span ref={ref} aria-hidden="true">{fmt(n)}</span>
      <span className="rk-sr">{fmt(n)}</span>
    </>
  )
}

// Tangga di bawah layar: satu anak tangga untuk tiap kegiatan yang sudah dilewati.
export function Tangga({ langkah }) {
  const [aktif, setAktif] = useState(-1)
  useEffect(() => {
    let raf = 0
    const cek = () => {
      raf = 0
      const garis = window.innerHeight * 0.55
      let n = -1
      langkah.forEach((l, i) => {
        const el = document.getElementById(l.id)
        if (el && el.getBoundingClientRect().top < garis) n = i
      })
      const akhir = document.getElementById(langkah[langkah.length - 1].id)
      if (akhir && akhir.getBoundingClientRect().bottom < garis) n = -1
      setAktif(n)
    }
    const gulir = () => { if (!raf) raf = requestAnimationFrame(cek) }
    cek()
    window.addEventListener('scroll', gulir, { passive: true })
    window.addEventListener('resize', gulir)
    return () => { window.removeEventListener('scroll', gulir); window.removeEventListener('resize', gulir); cancelAnimationFrame(raf) }
  }, [langkah])

  return (
    <nav className={`rk-tangga ${aktif >= 0 ? 'tampil' : ''}`} aria-label="Perjalanan 2026" inert={aktif < 0 ? '' : undefined}>
      {langkah.map((l, i) => (
        <a key={l.id} href={`#${l.id}`} title={`${l.waktu}: ${l.nama}`} aria-label={`${l.waktu}: ${l.nama}`}
          aria-current={i === aktif ? 'step' : undefined} className={i <= aktif ? 'lewat' : ''}>
          <i style={{ height: `${14 + i * 5}px` }} />
        </a>
      ))}
    </nav>
  )
}
