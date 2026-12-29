import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pengumuman Kelas',
  description:
    'Papan informasi dan pengumuman resmi Kelas Hukum Keluarga A 2025, Fakultas Syariah UIN Siber Syekh Nurjati Cirebon.',
};

export default function PengumumanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
