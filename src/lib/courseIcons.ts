import { Course } from './types';

export interface CourseIconPreset {
  id: string;
  label: string;
  src: string;
}

export const COURSE_ICON_PRESETS: CourseIconPreset[] = [
  { id: 'logo', label: 'Logo Kelas HK A', src: '/logo.png' },
  { id: 'icon-1', label: 'Praktik Ibadah (1)', src: '/icons/icon (1).webp' },
  { id: 'icon-2', label: 'Hukum Kewarisan (2)', src: '/icons/icon (2).webp' },
  { id: 'icon-3', label: 'Perdata Islam (3)', src: '/icons/icon (3).webp' },
  { id: 'icon-4', label: 'Hukum Bisnis Islam (4)', src: '/icons/icon (4).webp' },
  { id: 'icon-5', label: 'Hadis Hukum Keluarga (5)', src: '/icons/icon (5).webp' },
  { id: 'icon-6', label: 'Perdata Internasional (6)', src: '/icons/icon (6).webp' },
  { id: 'icon-7', label: 'Hukum Siber / Umum (7)', src: '/icons/icon (7).webp' },
  { id: 'icon-8', label: 'Hukum Perkawinan (8)', src: '/icons/icon (8).webp' },
  { id: 'icon-9', label: 'Hukum Agraria (9)', src: '/icons/icon (9).webp' },
  { id: 'icon-10', label: 'Ilmu Tafsir (10)', src: '/icons/icon (10).webp' },
  { id: 'icon-11', label: 'Qowaid Fiqhiyyah (11)', src: '/icons/icon (11).webp' },
  { id: 'icon-12', label: 'Tarikh Tasyri (12)', src: '/icons/icon (12).webp' },
];

const LEGACY_ICON_PATH_MAP: Record<string, string> = {
  '/icons/praktik ibadah.webp': '/icons/icon (1).webp',
  '/icons/hukum kewarisan.webp': '/icons/icon (2).webp',
  '/icons/hukum perdata islam indonesia.webp': '/icons/icon (3).webp',
  '/icons/hukum bisnis islam.webp': '/icons/icon (4).webp',
  '/icons/hadis hukum keluarga.webp': '/icons/icon (5).webp',
  '/icons/hukum perdata internasional.webp': '/icons/icon (6).webp',
  '/icons/hukum perkawinan islam.webp': '/icons/icon (8).webp',
  '/icons/hukum agraria.webp': '/icons/icon (9).webp',
  '/icons/ilmu tafsir.webp': '/icons/icon (10).webp',
  '/icons/qowaid fiqhiyyah.webp': '/icons/icon (11).webp',
  '/icons/tarikh tasyri.webp': '/icons/icon (12).webp',
};

export function getLegacyCourseIconByName(courseName: string): string {
  const normalized = (courseName || '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .trim();

  if (normalized.includes('praktik ibadah')) return '/icons/icon (1).webp';
  if (normalized.includes('kewarisan')) return '/icons/icon (2).webp';
  if (normalized.includes('perdata islam')) return '/icons/icon (3).webp';
  if (normalized.includes('bisnis islam')) return '/icons/icon (4).webp';
  if (normalized.includes('hadits') || normalized.includes('hadis')) {
    return '/icons/icon (5).webp';
  }
  if (normalized.includes('perdata internasional')) return '/icons/icon (6).webp';
  if (normalized.includes('siber') || normalized.includes('digital')) {
    return '/icons/icon (7).webp';
  }
  if (normalized.includes('perkawinan')) return '/icons/icon (8).webp';
  if (normalized.includes('agraria')) return '/icons/icon (9).webp';
  if (normalized.includes('ilmu tafsir')) return '/icons/icon (10).webp';
  if (normalized.includes('qowaid')) return '/icons/icon (11).webp';
  if (normalized.includes('tarikh')) return '/icons/icon (12).webp';
  return '/logo.png';
}

export function resolveCourseIcon(course?: Pick<Course, 'name' | 'iconUrl'> | null): string {
  if (course?.iconUrl && course.iconUrl.trim()) {
    const raw = course.iconUrl.trim();
    const mapped = LEGACY_ICON_PATH_MAP[raw.toLowerCase()];
    if (mapped) return mapped;
    return raw;
  }
  return getLegacyCourseIconByName(course?.name || '');
}

/**
 * Resize & compress an uploaded image file to a lightweight Data URL
 * suitable for storing in localStorage and Supabase text metadata.
 */
export function compressImageToDataUrl(
  file: File,
  maxSize: number = 256,
  format: 'image/webp' | 'image/jpeg' = 'image/webp',
  quality: number = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.onload = () => {
        const ratio = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia.'));
          return;
        }
        if (format === 'image/jpeg') {
          ctx.fillStyle = '#FAF7F3';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0, w, h);
        let dataUrl = canvas.toDataURL(format, quality);
        // Fallback if browser doesn't support webp encoding
        if (format === 'image/webp' && !dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL(format === 'image/webp' ? 'image/png' : format);
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
