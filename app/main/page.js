import GameSayap from '@/components/GameSayap'
import Footer from '@/components/Footer'

export const metadata = {
  title: 'Main Sambil Menunggu',
  description: 'Sayap Kalteng, game ringan dari Langkah Inovasi Indonesia. Terbangkan sayap emas keliling 14 kabupaten dan kota di Kalimantan Tengah.',
}

export default function MainPage() {
  return (
    <div className="page">
      <GameSayap />
      <Footer />
    </div>
  )
}
