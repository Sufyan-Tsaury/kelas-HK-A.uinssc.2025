import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Struktur Kelas',
  description:
    'Struktur kepengurusan resmi Kelas Hukum Keluarga A 2025, Fakultas Syariah UIN Siber Syekh Nurjati Cirebon.',
};

export default function StrukturKelasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
