import type { MetadataRoute } from 'next';
import { BANK_MATERI_EPISODES } from '@/lib/bankMateriData';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://kelas-hk-a-uinssc-2025.vercel.app';
  const episodeRoutes: MetadataRoute.Sitemap = BANK_MATERI_EPISODES.map((ep) => ({
    url: `${baseUrl}/bank-materi/${ep.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: baseUrl + '/portal',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: baseUrl + '/bank-materi',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    ...episodeRoutes,
    {
      url: baseUrl + '/pengumuman',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: baseUrl + '/struktur-kelas',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: baseUrl + '/mahasiswa',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: baseUrl + '/pj',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: baseUrl + '/login',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];
}
