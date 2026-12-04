// Kurumun iletişim ve konum bilgileri. Değişiklik gerekirse yalnızca bu dosyayı düzenleyin.

const phoneDigits = '905453930730';

export const site = {
  name: 'Çoklu Zeka Akademi',
  legalName: 'Özel Çoklu Zeka Akademi Kurs Merkezi',
  tagline: 'Konyaaltı · İlkokul ve Ortaokul',
  description:
    "Konyaaltı'nda ilkokul ve ortaokul öğrencileri için okula destek, LGS hazırlık, LGS Deneme Kulübü, 6–10 kişilik VIP sınıflar ve yaz kursu.",

  phoneDisplay: '0545 393 07 30',
  phoneHref: `tel:+${phoneDigits}`,
  whatsappHref: (text = 'Merhaba, Çoklu Zeka Akademi hakkında bilgi almak istiyorum.') =>
    `https://wa.me/${phoneDigits}?text=${encodeURIComponent(text)}`,

  instagramHandle: '@cokluzekakademi',
  instagramUrl: 'https://www.instagram.com/cokluzekakademi/',

  address: {
    line1: 'Toros Mah. Atatürk Blv. Başak Apt. Kat: 3',
    line2: '(Ülkü Fırın üstü) Konyaaltı / Antalya',
    street: 'Toros Mah. Atatürk Blv. Başak Apt. Kat: 3',
    district: 'Konyaaltı',
    city: 'Antalya',
    country: 'TR',
  },

  geo: { lat: 36.8779586, lng: 30.6465588 },
  mapsUrl: 'https://maps.app.goo.gl/LQkRB5JvGPmMnYh18',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=%C3%87oklu%20Zeka%20Akademi%2C%20Atat%C3%BCrk%20Blv.%2C%20Konyaalt%C4%B1%2C%20Antalya&ll=36.8779586,30.6465588&z=17&hl=tr&output=embed',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=36.8779586,30.6465588',
  // Google yorum yazma linki: Place ID belli olunca PUBLIC_GOOGLE_PLACE_ID ile otomatik oluşur
  reviewUrl: (placeId?: string) =>
    placeId
      ? `https://search.google.com/local/writereview?placeid=${placeId}`
      : 'https://maps.app.goo.gl/LQkRB5JvGPmMnYh18',
} as const;

export const nav = [
  { href: '/#duyurular', label: 'Duyurular' },
  { href: '/#programlar', label: 'Programlar' },
  { href: '/#yontem', label: 'Yöntemimiz' },
  { href: '/#kadro', label: 'Eğitim Kadrosu' },
  { href: '/#yorumlar', label: 'Yorumlar' },
  { href: '/#iletisim', label: 'İletişim' },
] as const;
