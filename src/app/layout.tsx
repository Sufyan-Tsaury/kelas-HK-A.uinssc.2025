import type { Metadata } from 'next';
import { Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-outfit',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});


export const metadata: Metadata = {
  title: 'Portal Kelas HK A 2025 | Fakultas Syariah UIN SSC',
  description:
    'Sistem Informasi Akademik, Jadwal Perkuliahan, dan Repositori Materi Hukum Keluarga A 2025 Fakultas Syariah UIN Siber Syekh Nurjati Cirebon.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${outfit.variable} ${plusJakartaSans.variable}`}>
      <body className="font-sans antialiased bg-[#F4F7FA] text-[#0F2942] selection:bg-[#1D70B8] selection:text-white min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
