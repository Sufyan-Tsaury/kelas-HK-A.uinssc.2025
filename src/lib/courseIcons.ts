import { Course } from './types';

export interface CourseIconPreset {
  id: string;
  label: string;
  src: string;
}

export const COURSE_ICON_PRESETS: CourseIconPreset[] = [
  { id: 'logo', label: 'Logo Kelas HK A', src: '/logo.png' },
  { id: 'perkawinan', label: 'Hukum Perkawinan', src: '/icons/Hukum Perkawinan Islam.webp' },
  { id: 'kewarisan', label: 'Hukum Kewarisan', src: '/icons/Hukum Kewarisan.webp' },
  { id: 'perdata-islam', label: 'Perdata Islam', src: '/icons/Hukum Perdata islam Indonesia.webp' },
  { id: 'ilmu-tafsir', label: 'Ilmu Tafsir', src: '/icons/Ilmu Tafsir.webp' },
  { id: 'tarikh-tasyri', label: 'Tarikh Tasyri', src: '/icons/Tarikh Tasyri.webp' },
  { id: 'qowaid', label: 'Qowaid Fiqhiyyah', src: '/icons/Qowaid Fiqhiyyah.webp' },
  { id: 'praktik-ibadah', label: 'Praktik Ibadah', src: '/icons/Praktik Ibadah.webp' },
  { id: 'agraria', label: 'Hukum Agraria', src: '/icons/Hukum Agraria.webp' },
  { id: 'perdata-int', label: 'Perdata Internasional', src: '/icons/Hukum Perdata Internasional.webp' },
  { id: 'bisnis-islam', label: 'Hukum Bisnis Islam', src: '/icons/Hukum Bisnis Islam.webp' },
  { id: 'hadis-hk', label: 'Hadis Hukum Keluarga', src: '/icons/Hadis Hukum Keluarga.webp' },
];

export function getLegacyCourseIconByName(courseName: string): string {
  const normalized = (courseName || '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .trim();

  if (normalized.includes('praktik ibadah')) return '/icons/Praktik Ibadah.webp';
  if (normalized.includes('ilmu tafsir')) return '/icons/Ilmu Tafsir.webp';
  if (normalized.includes('bisnis islam')) return '/icons/Hukum Bisnis Islam.webp';
  if (normalized.includes('qowaid')) return '/icons/Qowaid Fiqhiyyah.webp';
  if (normalized.includes('perkawinan')) return '/icons/Hukum Perkawinan Islam.webp';
  if (normalized.includes('perdata islam')) return '/icons/Hukum Perdata islam Indonesia.webp';
  if (normalized.includes('kewarisan')) return '/icons/Hukum Kewarisan.webp';
  if (normalized.includes('perdata internasional')) return '/icons/Hukum Perdata Internasional.webp';
  if (normalized.includes('tarikh')) return '/icons/Tarikh Tasyri.webp';
  if (normalized.includes('agraria')) return '/icons/Hukum Agraria.webp';
  if (normalized.includes('hadits') || normalized.includes('hadis')) {
    return '/icons/Hadis Hukum Keluarga.webp';
  }
  return '/logo.png';
}

export function resolveCourseIcon(course?: Pick<Course, 'name' | 'iconUrl'> | null): string {
  if (course?.iconUrl && course.iconUrl.trim()) {
    return course.iconUrl.trim();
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
          dataUrl = canvas.toDataURL('image/png');
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
