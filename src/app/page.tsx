'use client';

import dynamic from 'next/dynamic';

const ThemisLanding = dynamic(
  () => import('@/components/landing3d/ThemisLanding'),
  {
    ssr: false,
    loading: () => (
      <div
        className="fixed inset-0 flex flex-col items-center justify-center gap-3.5 text-[#d6c3b4]"
        style={{ background: '#0f0908' }}
        role="status"
      >
        <img
          src="/logo.png"
          alt="Logo HK A 2025"
          className="w-16 h-16 object-contain"
        />
        <span className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#f2d479]">
          HK A ⚖
        </span>
        <p className="text-xs sm:text-sm text-[#bba89d]">
          Membuka ruang keadilan · Chapter of Us.
        </p>
      </div>
    ),
  },
);

export default function HomePage() {
  return <ThemisLanding />;
}
