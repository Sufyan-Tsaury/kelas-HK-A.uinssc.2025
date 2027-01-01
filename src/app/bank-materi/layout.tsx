import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Bank Materi & Studi Kasus',
  description:
    'Kumpulan materi hukum terstruktur yang dilengkapi ilustrasi video studi kasus (Kopi Pasal & Pojok Fasya) Kelas Hukum Keluarga A 2025, Fakultas Syariah UIN Siber Syekh Nurjati Cirebon.',
};

export default function BankMateriLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
