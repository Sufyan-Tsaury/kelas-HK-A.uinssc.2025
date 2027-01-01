import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  BANK_MATERI_EPISODES,
  getEpisodeBySlug,
} from '@/lib/bankMateriData';
import BankMateriDetailView from '@/components/bank-materi/BankMateriDetailView';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BANK_MATERI_EPISODES.map((ep) => ({ slug: ep.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const episode = getEpisodeBySlug(slug);
  if (!episode) {
    return { title: 'Materi Tidak Ditemukan' };
  }

  return {
    title: `Ep ${episode.episodeNumber}: ${episode.title}`,
    description: episode.summary,
    openGraph: {
      title: `Ep ${episode.episodeNumber}: ${episode.title} | Bank Materi HK A 2025`,
      description: episode.summary,
      images: [{ url: episode.video.posterUrl, alt: episode.title }],
    },
  };
}

export default async function BankMateriDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const currentIndex = BANK_MATERI_EPISODES.findIndex(
    (ep) => ep.slug === slug
  );

  if (currentIndex === -1) {
    notFound();
  }

  const episode = BANK_MATERI_EPISODES[currentIndex];
  const prevEpisode =
    currentIndex > 0 ? BANK_MATERI_EPISODES[currentIndex - 1] : undefined;
  const nextEpisode =
    currentIndex < BANK_MATERI_EPISODES.length - 1
      ? BANK_MATERI_EPISODES[currentIndex + 1]
      : undefined;

  return (
    <BankMateriDetailView
      episode={episode}
      prevEpisode={prevEpisode}
      nextEpisode={nextEpisode}
    />
  );
}
