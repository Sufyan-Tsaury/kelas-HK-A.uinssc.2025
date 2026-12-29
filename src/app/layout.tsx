import type { Metadata, Viewport } from 'next';
import { Archivo, Bitter, Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import SmoothScrollProvider from '@/components/common/SmoothScroll';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-outfit',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['800'],
  variable: '--font-archivo',
  display: 'swap',
});

const bitter = Bitter({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-bitter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://kelas-hk-a-uinssc-2025.vercel.app'),
  title: {
    default: 'Portal Kelas HK A 2025 | UIN Siber Syekh Nurjati Cirebon',
    template: '%s | HK A 2025 UIN Siber Syekh Nurjati Cirebon',
  },
  description:
    'Portal Resmi Kelas Hukum Keluarga A 2025, Fakultas Syariah, UIN Siber Syekh Nurjati Cirebon (Cyber Islamic University). Presensi digital, jadwal perkuliahan, repositori materi, dan ruang interaktif 3D.',
  keywords: [
    'Hukum Keluarga A 2025',
    'HK A 2025',
    'UIN Siber Syekh Nurjati Cirebon',
    'UINSSC',
    'Cyber Islamic University',
    'Fakultas Syariah UIN Cirebon',
    'Presensi Kelas HK A',
    'Portal HK A 2025',
    'Kelompok Presentasi HK A',
  ],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    title: 'HK A 2025',
    statusBarStyle: 'black-translucent',
  },
  authors: [{ name: 'Pengurus Kelas HK A 2025' }],
  creator: 'Kelas Hukum Keluarga A 2025',
  publisher: 'UIN Siber Syekh Nurjati Cirebon',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Portal Kelas HK A 2025 | UIN Siber Syekh Nurjati Cirebon',
    description:
      'Sistem Informasi Akademik, Presensi Digital & Repositori 11 Mata Kuliah Kelas Hukum Keluarga A 2025, Fakultas Syariah, UIN Siber Syekh Nurjati Cirebon.',
    url: 'https://kelas-hk-a-uinssc-2025.vercel.app',
    siteName: 'Portal Kelas HK A 2025',
    locale: 'id_ID',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 512,
        height: 512,
        alt: 'Logo Resmi Kelas HK A 2025',
      },
    ],
  },
  icons: {
    icon: '/logo.png',
    apple: '/apple-touch-icon.png',
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
      'cUPEHbfq_JqOjvcE0H_NeWWkGZz4QtY2WUrnHYE7DEQ',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#2B1609',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Portal Kelas HK A 2025',
  alternateName: [
    'Kelas HK A 2025',
    'Kelas HK A 2025 UIN Siber Syekh Nurjati Cirebon',
    'Hukum Keluarga A 2025',
    'Portal Akademik HK A 2025',
  ],
  url: 'https://kelas-hk-a-uinssc-2025.vercel.app',
  description:
    'Portal Resmi Kelas Hukum Keluarga A 2025, Fakultas Syariah, UIN Siber Syekh Nurjati Cirebon.',
  publisher: {
    '@type': 'EducationalOrganization',
    name: 'UIN Siber Syekh Nurjati Cirebon',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`w-full ${outfit.variable} ${jakarta.variable} ${archivo.variable} ${bitter.variable}`}
    >
      <head>
        <meta
          name="google-site-verification"
          content="cUPEHbfq_JqOjvcE0H_NeWWkGZz4QtY2WUrnHYE7DEQ"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${jakarta.className} min-h-screen w-full overflow-x-clip flex flex-col bg-[#FAF7F3] text-[#2C1A0E] antialiased selection:bg-[#9A5B13]/15 selection:text-[#5C320E] font-sans`}
      >
        <SmoothScrollProvider>
          <Navbar />
          <main className="flex-1 w-full flex flex-col">{children}</main>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
