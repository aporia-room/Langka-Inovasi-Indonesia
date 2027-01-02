import Link from 'next/link'
import Footer from '@/components/Footer'
import ArtikelCard, { ArtikelLink } from '@/components/ArtikelCard'
import { getArtikel, getBerita, getSiteStats } from '@/lib/sanity'
import { formatTanggal } from '@/lib/format'
import SejarahLII from '@/components/SejarahLII'
import EventLII from '@/components/EventLII'

const pilar = [
  { n: '1', judul: 'Pengembangan & Pemberdayaan Pemuda', desc: 'Menjadi ruang bagi pemuda untuk menumbuhkan potensi diri, mengasah kepemimpinan, dan memperluas jejaring melalui pelatihan, mentoring, pendampingan, lokakarya, seminar, dan kegiatan literasi.' },
  { n: '2', judul: 'Inovasi & Kreativitas Sosial', desc: 'Mengembangkan gagasan dan solusi inovatif untuk tantangan sosial, pendidikan, ekonomi, dan lingkungan lewat riset, proyek percontohan, dan kegiatan berbasis inovasi lokal.' },
  { n: '3', judul: 'Kemitraan & Kesejahteraan', desc: 'Menjadi jembatan antara pemuda dengan pemerintah, sektor swasta, akademisi, dan masyarakat sipil untuk mendukung peningkatan IPP dan IPM serta kesejahteraan sosial dan ekonomi masyarakat.' },
]

export const revalidate = 60

export default async function Home() {
  let posts = []
  let berita = []
  let stats = { risetSelesai: '0', eventTerlaksana: '0', programAktif: '0', tahunBerdiri: '2025' }

  try { posts = await getArtikel() } catch (e) { console.error(e) }
  try { berita = await getBerita(3) } catch (e) { console.error(e) }

  // Publikasi selain berita (Opini, Policy Brief, Riset)
  const publikasi = posts.filter((p) => p.cat !== 'Berita')
  try {
    const s = await getSiteStats()
    if (s) stats = { ...stats, ...Object.fromEntries(Object.entries(s).filter(([, v]) => v != null)) }
  } catch (e) { console.error(e) }

  return (
    <div className="page">

      <section className="hero">
        <div className="hero-inner">
          <div className="hero-top">
            <div className="hero-main">
              <div className="label-outline">Perkumpulan Pemuda · Kalimantan Tengah</div>
              <h1 className="display">
                Inovasi Dimulai dari<br />
                <em>Pikiran yang Berani</em>
              </h1>
              <p className="lead">
                LII adalah perkumpulan yang menghimpun dan memberdayakan pemuda
                Indonesia untuk berperan aktif dalam pembangunan melalui
                pendekatan inovatif dan kolaboratif.
              </p>
              <div className="hero-btns">
                <Link href="/program" className="btn-primary">Lihat Program Kami</Link>
                <Link href="/blog" className="btn-outline" style={{ color: '#CCCCCC', borderColor: '#444444' }}>
                  Baca Publikasi
                </Link>
              </div>
            </div>
            <div className="hero-samping">
              <EventLII />
              <SejarahLII tahunBerdiri={stats.tahunBerdiri} />
            </div>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-num">{stats.risetSelesai}</div>
              <div className="stat-label">Riset Selesai</div>
            </div>
            <div className="stat-item" style={{ paddingLeft: '32px' }}>
              <div className="stat-num">{stats.eventTerlaksana}</div>
              <div className="stat-label">Event Terlaksana</div>
              <div className="stat-sub">selama 3 tahun</div>
            </div>
            <div className="stat-item" style={{ paddingLeft: '32px' }}>
              <div className="stat-num">{stats.programAktif}</div>
              <div className="stat-label">Program Unggulan</div>
            </div>
            <div className="stat-item" style={{ paddingLeft: '32px' }}>
              <div className="stat-num">{stats.tahunBerdiri}</div>
              <div className="stat-label">Tahun Berdiri</div>
            </div>
          </div>
        </div>
      </section>

      <Link href="/rekap-2026" className="rekap-ajakan">
        <div className="rekap-ajakan-isi">
          <b>2026</b>
          <span><strong>Setahun melangkah</strong><small>Rekap perjalanan LII dalam video, foto, dan angka</small></span>
          <u>Lihat rekapnya</u>
        </div>
      </Link>

      <section className="home-focus">
        <div className="section">
          <div className="label">Fokus Utama</div>
          <h2 className="section-title">Tiga Pilar Kerja LII</h2>
          <div className="focus-grid" style={{ marginTop: '40px' }}>
            {pilar.map((f) => (
              <div className="focus-card" key={f.n}>
                <div className="focus-num">{f.n}</div>
                <h3 className="card-title">{f.judul}</h3>
                <p className="body-text">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── KOLOM BERITA ── */}
      <section className="home-berita">
        <div className="home-berita-inner">
          <div className="home-berita-head">
            <div>
              <div className="label">Kabar LII</div>
              <h2 className="section-title">Berita Terkini</h2>
            </div>
            <Link href="/blog?kategori=Berita" className="btn-outline">Semua Berita →</Link>
          </div>
          {berita.length === 0 ? (
            <p className="body-text" style={{ marginTop: '24px', color: 'var(--abu)' }}>
              Belum ada berita.
            </p>
          ) : (
            <div className="blog-grid" style={{ marginTop: '40px' }}>
              {berita.map((b) => (
                <ArtikelCard artikel={b} key={b._id} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── PUBLIKASI TERBARU ── */}
      <div className="home-latest">
        <div className="label">Terbaru</div>
        <h2 className="section-title">Publikasi</h2>
        {publikasi.length === 0 ? (
          <p className="body-text" style={{ marginTop: '24px', color: 'var(--abu)' }}>
            Belum ada publikasi.
          </p>
        ) : (
          <div className="latest-grid">
            {publikasi.slice(0, 4).map((b) => (
              <ArtikelLink artikel={b} key={b._id} className="latest-card">
                <div className="latest-tag">{b.cat}</div>
                <h3 className="card-title">{b.judul}</h3>
                <p className="body-text" style={{ fontSize: '14px' }}>{b.desc}</p>
                <div className="latest-date">{formatTanggal(b.tanggal)} · {b.penulis}</div>
              </ArtikelLink>
            ))}
          </div>
        )}
        <div style={{ marginTop: '32px' }}>
          <Link href="/blog" className="btn-outline">Lihat Semua Publikasi →</Link>
        </div>
      </div>

      <section style={{ background: 'var(--kuning)', padding: '64px 48px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px' }}>
          <div>
            <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: '32px', color: 'var(--hitam)', marginBottom: '8px' }}>
              Bergabung & Berkolaborasi
            </h2>
            <p style={{ color: 'var(--hitam-lunak)', fontSize: '15px' }}>
              Kami terbuka untuk kemitraan dengan pemerintah, sektor swasta, akademisi, dan organisasi masyarakat sipil, serta pemuda yang ingin ikut bergerak.
            </p>
          </div>
          <Link href="/kontak" className="btn-outline">Hubungi Kami</Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}
