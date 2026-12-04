export type AnnouncementCategory = 'duyuru' | 'kurs' | 'sinav' | 'etkinlik';

export interface Announcement {
  id: string;
  title: string;
  summary: string;
  body: string;
  category: AnnouncementCategory;
  image_url: string | null;
  /** Kartta gösterilecek kısa tarih etiketi, ör. "6 Temmuz – 28 Ağustos" */
  date_label: string | null;
  /** Bu tarihten sonra sitede gösterilmez (boşsa süresiz) */
  expires_at: string | null;
  is_pinned: boolean;
  is_published: boolean;
  created_at: string;
}

export interface Teacher {
  id: string;
  name: string;
  branch: string;
  bio: string;
  photo_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Review {
  id: string;
  author_name: string;
  author_photo_url: string | null;
  author_url: string | null;
  rating: number;
  text: string;
  relative_time: string | null;
  published_at: string | null;
  /** google_manual: Google Haritalar'dan elle aktarılan yorum (src/data/google-reviews.json) */
  source: 'google_business' | 'google_places' | 'google_manual';
  /** Google'ın çevirdiği yorumlarda özgün dil, ör. "Rusça" */
  translated_from?: string | null;
  is_hidden?: boolean;
}

export interface ReviewsPayload {
  rating: number | null;
  total: number | null;
  place_url: string | null;
  write_review_url: string | null;
  reviews: Review[];
  source: 'google_business' | 'google_places' | 'none';
  updated_at: string | null;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  grade: string | null;
  program: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export const categoryLabels: Record<AnnouncementCategory, string> = {
  duyuru: 'Duyuru',
  kurs: 'Kurs',
  sinav: 'Sınav',
  etkinlik: 'Etkinlik',
};
