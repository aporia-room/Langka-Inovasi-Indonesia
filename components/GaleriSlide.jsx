'use client'

import { useRef, useState } from 'react'

// Galeri geser di dalam artikel. Di HP digeser dengan jari, di laptop dengan tombol atau panah keyboard.
export default function GaleriSlide({ slides, caption }) {
  const rel = useRef(null)
  const [aktif, setAktif] = useState(0)

  const saatGeser = () => {
    const el = rel.current
    setAktif(Math.max(0, Math.min(slides.length - 1, Math.round(el.scrollLeft / el.clientWidth))))
  }
  const ke = (i) => {
    const el = rel.current
    const tujuan = Math.max(0, Math.min(slides.length - 1, i))
    const tenang = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: tujuan * el.clientWidth, behavior: tenang ? 'auto' : 'smooth' })
  }
  const tombol = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); ke(aktif + 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); ke(aktif - 1) }
  }

  return (
    <figure className="artikel-figure galeri-slide">
      <div
        className="galeri-slide-rel"
        ref={rel}
        onScroll={saatGeser}
        onKeyDown={tombol}
        tabIndex={0}
        role="region"
        aria-label={caption || 'Galeri slide'}
      >
        {slides.map((s, i) => (
          <img key={s.url} src={s.url} alt={s.alt} width="1080" height="1350" loading={i === 0 ? 'eager' : 'lazy'} />
        ))}
      </div>
      <div className="galeri-slide-kendali">
        <button type="button" onClick={() => ke(aktif - 1)} disabled={aktif === 0}>← Sebelumnya</button>
        <span aria-live="polite">{aktif + 1} / {slides.length}</span>
        <button type="button" onClick={() => ke(aktif + 1)} disabled={aktif === slides.length - 1}>Berikutnya →</button>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
