/**
 * Google Haritalar'dan elle aktarılan yorumlar ile API'den gelen yorumları birleştirir.
 * Aynı kişinin yorumu hem elle aktarılmış hem de API'den gelmişse API sürümü kalır
 * (Google hesabı başına bir işletmeye tek yorum yazılabilir).
 */
import data from '@/data/google-reviews.json';
import type { Review } from './types';

export const manualReviews = data.reviews as Review[];
export const manualSummary = data.summary as { rating: number; total: number };

const key = (name: string) => name.toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ').trim();

const byDateDesc = (a: Review, b: Review) =>
  (b.published_at ? Date.parse(b.published_at) : 0) - (a.published_at ? Date.parse(a.published_at) : 0);

export function mergeReviews(primary: Review[], fallback: Review[] = manualReviews): Review[] {
  const seen = new Set(primary.filter((r) => r.source !== 'google_manual').map((r) => key(r.author_name)));
  const fromApi = primary.filter((r) => r.source !== 'google_manual');
  const manual = [...primary.filter((r) => r.source === 'google_manual'), ...fallback].filter((r) => {
    const k = key(r.author_name);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return [...fromApi, ...manual].sort(byDateDesc);
}
