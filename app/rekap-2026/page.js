import Link from 'next/link'
import Footer from '@/components/Footer'
import { Hitung, Tangga } from '@/components/RekapGerak'
import { angka2026, langkah2026 } from '@/lib/rekap2026'

const judul = 'Rekap 2026: Setahun Melangkah'
const deskripsi = 'Perjalanan Langkah Inovasi Indonesia sepanjang 2026 dalam video, foto, dan angka.'

export const metadata = {
  title: judul,
  description: deskripsi,
  alternates: { canonical: '/rekap-2026' },
  openGraph: { title: judul, description: deskripsi, url: '/rekap-2026', type: 'website', images: [{ url: '/rekap-2026/og.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: judul, description: deskripsi, images: ['/rekap-2026/og.jpg'] },
}

function Undakan({ warna }) {
  return (
    <div className="rk-undakan" aria-hidden="true" style={{ color: warna }}>
      {langkah2026.map((l, i) => <i key={l.id} style={{ height: `${((i + 1) / langkah2026.length) * 100}%` }} />)}
    </div>
  )
}

export default function Rekap2026() {
  return (
    <div className="page rk">
      <header className="rk-awal">
        <div className="rk-awal-isi">
          <div>
            <h1><span className="rk-tahun">2026</span> <span className="rk-serif">Setahun melangkah</span></h1>
            <p>Dari berbagi takjil di jalan sampai kajian kebijakan. Inilah sembilan langkah Langkah Inovasi Indonesia sepanjang tahun.</p>
            <a href="#takjil" className="btn-primary">Mulai dari Maret</a>
          </div>
          <video controls playsInline preload="none" poster="/rekap-2026/poster.jpg" width="720" height="1280" aria-label="Video rekap LII 2026">
            <source src="/rekap-2026/rekap.mp4" type="video/mp4" />
          </video>
        </div>
        <Undakan warna="#F5C500" />
      </header>

      {langkah2026.map((l, i) => (
        <section key={l.id} id={l.id} className={`rk-langkah ${i % 2 ? 'gelap' : 'emas'}`}>
          <div className={`rk-foto ${l.foto.length > 1 ? 'dua' : l.poster ? 'poster' : ''}`}>
            {l.foto.map(([src, alt]) => <img key={src} src={src} alt={alt} loading="lazy" decoding="async" />)}
          </div>
          <div className="rk-teks">
            <p className="rk-waktu">{l.waktu}</p>
            <h2>
              <span className={`rk-angka ${l.kata ? 'kata' : l.angka > 99 ? 'panjang' : ''}`}>{l.kata || <Hitung n={l.angka} />}</span>{' '}
              <span className="rk-judul">{l.judul}</span>
            </h2>
            <p className="rk-isi">{l.isi}</p>
            <p className="rk-tautan">{l.tautan.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}</p>
          </div>
        </section>
      ))}

      <section className="rk-ringkas">
        <h2 className="rk-serif">2026 dalam angka</h2>
        <dl>
          {angka2026.map(([n, t]) => <div key={t}><dt>{t}</dt><dd><Hitung n={n} /></dd></div>)}
        </dl>
      </section>

      <section className="rk-akhir">
        <div className="rk-akhir-isi">
          <h2 className="rk-serif">Terima kasih sudah melangkah bersama.</h2>
          <p>2027, kita lanjutkan.</p>
          <div>
            <Link href="/kontak" className="rk-tombol">Ajak LII berkolaborasi</Link>
            <a href="https://www.instagram.com/langkahinovasiindonesia/" target="_blank" rel="noopener noreferrer" className="btn-outline">Ikuti di Instagram</a>
          </div>
        </div>
        <Undakan warna="#111111" />
      </section>

      <Tangga langkah={langkah2026.map((l) => ({ id: l.id, waktu: l.waktu, nama: `${l.kata || l.angka} ${l.judul}` }))} />
      <Footer />
    </div>
  )
}
