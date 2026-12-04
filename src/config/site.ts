// Kurumun iletişim ve konum bilgileri. Değişiklik gerekirse yalnızca bu dosyayı düzenleyin.

const phoneDigits = '905453930730';

export const site = {
  name: 'Çoklu Zeka Akademi',
  url: 'https://cokluzekaakademi.com.tr',
  legalName: 'Özel Çoklu Zeka Akademi Kurs Merkezi',
  tagline: 'Konyaaltı · İlkokul ve Ortaokul',
  description:
    "Konyaaltı Toros Mahallesi'nde ilkokul ve ortaokul öğrencileri için etüt, okula destek, LGS hazırlık ve yaz okulu. 6–10 kişilik sınıflar, düzenli denemeler.",

  phoneDisplay: '0545 393 07 30',
  phoneHref: `tel:+${phoneDigits}`,
  whatsappHref: (text = 'Merhaba, Çoklu Zeka Akademi hakkında bilgi almak istiyorum.') =>
    `https://wa.me/${phoneDigits}?text=${encodeURIComponent(text)}`,

  instagramHandle: '@cokluzekakademi',
  instagramUrl: 'https://www.instagram.com/cokluzekakademi/',

  // Google İşletme Profili'ndeki adresle birebir aynı tutulmalı (yerel SEO için)
  address: {
    line1: 'Toros Mah. Atatürk Blv. No: 52 Başak Apt. Kat: 3 D: 4',
    line2: '(Ülkü Fırın üstü) 07070 Konyaaltı / Antalya',
    street: 'Toros Mah. Atatürk Blv. No: 52 Başak Apt. Kat: 3 Daire: 4',
    postalCode: '07070',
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

// Program sayfaları: ana sayfa kartları, alt menü ve sayfalar arası bağlantılar buradan beslenir
export const programPages = [
  { href: '/lgs-hazirlik/', label: 'LGS Hazırlık', short: '8. sınıf ve LGS Deneme Kulübü' },
  { href: '/okula-destek/', label: 'Okula Destek', short: '5, 6 ve 7. sınıf VIP sınıflar' },
  { href: '/ilkokul-etut/', label: 'İlkokul Etüt', short: '1–4. sınıf etüt ve ödev takibi' },
  { href: '/yaz-okulu/', label: 'Yaz Okulu', short: 'Temmuz–Ağustos, tam ve yarım gün' },
] as const;

export const nav = [
  { href: '/#duyurular', label: 'Duyurular' },
  { href: '/#programlar', label: 'Programlar' },
  { href: '/#yontem', label: 'Yöntemimiz' },
  { href: '/#kadro', label: 'Eğitim Kadrosu' },
  { href: '/#yorumlar', label: 'Yorumlar' },
  { href: '/#iletisim', label: 'İletişim' },
] as const;
