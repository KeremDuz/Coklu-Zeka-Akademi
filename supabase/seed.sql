-- Otomatik üretildi: node scripts/seed-sql.mjs
-- Migration'dan SONRA SQL Editor'de çalıştırın. Mevcut kayıtların üzerine yazmaz.

insert into public.announcements (id, title, summary, body, category, image_url, date_label, expires_at, is_pinned, is_published, created_at) values
  ('8b0a6f0e-3f3e-4c1a-9a51-0d7f1e2a0001', 'Yaz Kursu', 'Yaz tatili boyunca keşfet, öğren, eğlen! Akademik dersler, İngilizce konuşma pratiği, akıl ve zeka oyunları, resim ve yüzme bir arada.', 'Yaz kursumuzda çocuklarımız:

• Türkçe, matematik, fen bilimleri, sosyal bilgiler ve İngilizce dersleriyle akademik olarak güçlenecek,
• Speaking çalışmalarıyla İngilizceyi aktif kullanacak,
• Akıl ve zeka oyunlarıyla düşünme becerilerini geliştirecek,
• Dikkat, algılama ve odaklama çalışmalarıyla zihinsel becerilerini destekleyecek,
• Resim çalışmalarıyla hayal güçlerini özgürce yansıtacak,
• Yüzme etkinlikleriyle enerjilerini doğru şekilde kullanacak.

Tüm gün: 09.00–17.00
Yarım gün: 09.00–13.00 ya da 13.30–17.00
Öğle yemeği ve ara öğün dahildir.', 'kurs', '/images/duyurular/yaz-kursu.webp', '6 Temmuz – 28 Ağustos', null, true, true, '2026-05-12T09:00:00.000Z'),
  ('8b0a6f0e-3f3e-4c1a-9a51-0d7f1e2a0002', 'LGS Deneme Kulübü', '50 deneme sınavı, Türkiye geneli sınavlar ve kurum bazlı değerlendirmelerle LGS''ye sınav heyecanını prova ederek hazırlan.', 'LGS yolculuğu sadece çalışmak değil, aynı zamanda düzenli olarak kendini test etmek ile mümkün.

• 50 deneme sınavı
• Nitelikli deneme sınavları
• Türkiye geneli sınavlar
• Kurum bazlı sınavlar
• Gelişim takibi
• Veli bilgilendirme sistemi

Öğrencimizin gelişimini sınav sınav takip ediyor, velilerimizi düzenli bilgilendirme sistemimizle sürecin bir parçası yapıyoruz.', 'sinav', '/images/duyurular/lgs-deneme-kulubu.webp', '8. sınıflar', null, false, true, '2025-08-21T09:00:00.000Z'),
  ('8b0a6f0e-3f3e-4c1a-9a51-0d7f1e2a0003', '5, 6, 7 ve 8. Sınıflar İçin Tam Öğrenme Modelli Eğitim', 'Grup dersleri ve bireysel derslerle her öğrencinin ihtiyacına uygun bir eğitim süreci; konular eksiksiz öğrenilmeden geçilmiyor.', 'Grup dersleri ve bireysel derslerle her öğrencinin öğrenme ihtiyaçlarına uygun bir eğitim süreci yürütüyor, konuları eksiksiz öğrenmelerini sağlayarak akademik gelişimlerini adım adım destekliyoruz.

• Uzman ve deneyimli öğretmen kadrosu
• Kişiye özel öğrenme programları
• Birebir rehberlik ve takip
• Düzenli deneme sınavları ve performans analizi
• Eksik öğrenmelerde özel ders desteği', 'kurs', '/images/duyurular/tam-ogrenme.webp', 'Kayıtlar açık', null, false, true, '2026-09-01T09:00:00.000Z'),
  ('8b0a6f0e-3f3e-4c1a-9a51-0d7f1e2a0004', '5, 6 ve 7. Sınıflar İçin VIP Sınıflar', '6, 8 ya da 10 kişilik sınıflar, haftalık deneme sınavları ve gelişim raporları. Kontenjan sınırlıdır.', '5, 6 ve 7. sınıf öğrencileri için özel olarak hazırlanan eğitim programlarımızla çocuklarınızı geleceğe birlikte hazırlayalım.

• 6, 8 ya da 10 kişilik VIP sınıflar
• Eksik konularda özel ders desteği
• Alanında uzman öğretmenler
• Haftalık deneme sınavları
• Soru çözüm kampları
• Rehberlik ve motivasyon
• Gelişim raporları ve bireysel takip', 'kurs', '/images/duyurular/vip-siniflar.webp', 'Sınırlı kontenjan', null, false, true, '2025-08-07T09:00:00.000Z'),
  ('8b0a6f0e-3f3e-4c1a-9a51-0d7f1e2a0005', '5, 6 ve 7. Sınıflarda Okula Destek', 'Akademik destek, zihinsel gelişim ve bireysel takip: her öğrencinin öğrenme biçimine göre okul derslerine destek.', 'Her öğrencinin farklı öğrenme biçimine ve farklı ihtiyaçlara sahip olduğuna inanıyor, çocuklarımızı bireysel özelliklerini dikkate alarak destekliyoruz.

• Uzman ve deneyimli eğitim kadrosu
• Kişiye özel öğrenme programları
• Birebir rehberlik
• Düzenli deneme sınavları ve performans analizi
• Zengin kaynak ve özel ders desteği
• Akademik başarı odaklı eğitim modeli', 'kurs', '/images/duyurular/okula-destek.webp', null, null, false, false, '2026-08-23T09:00:00.000Z')
on conflict (id) do nothing;

insert into public.teachers (id, name, branch, bio, photo_url, sort_order, is_active) values
  ('3c1d2e4f-5a6b-4c7d-8e9f-00000000a001', 'Ayşe Demir', 'Matematik', 'Ortaokul matematiği, LGS yeni nesil sorular ve eksik konu tamamlama.', '/images/kadro/ornek-1.webp', 1, true),
  ('3c1d2e4f-5a6b-4c7d-8e9f-00000000a002', 'Mehmet Kaya', 'Fen Bilimleri', 'Deney ve modellerle fen konuları, LGS fen soru çözüm kampları.', '/images/kadro/ornek-2.webp', 2, true),
  ('3c1d2e4f-5a6b-4c7d-8e9f-00000000a003', 'Zeynep Yılmaz', 'Türkçe', 'Okuduğunu anlama, paragraf ve sözel mantık çalışmaları.', '/images/kadro/ornek-3.webp', 3, true),
  ('3c1d2e4f-5a6b-4c7d-8e9f-00000000a004', 'Emre Şahin', 'İngilizce', 'Speaking pratiği, kelime ve LGS İngilizce testleri.', '/images/kadro/ornek-4.webp', 4, true),
  ('3c1d2e4f-5a6b-4c7d-8e9f-00000000a005', 'Elif Arslan', 'Sosyal Bilgiler · İnkılap Tarihi', 'Harita, zaman çizelgesi ve konu özetleriyle sosyal bilgiler.', '/images/kadro/ornek-5.webp', 5, true),
  ('3c1d2e4f-5a6b-4c7d-8e9f-00000000a006', 'Burak Çelik', 'Rehberlik (PDR)', 'Birebir rehberlik, çalışma planı, motivasyon ve veli görüşmeleri.', '/images/kadro/ornek-6.webp', 6, true),
  ('3c1d2e4f-5a6b-4c7d-8e9f-00000000a007', 'Selin Aydın', 'Sınıf Öğretmeni (İlkokul)', 'İlkokul öğrencileri için etüt, ödev takibi, akıl ve zeka oyunları.', '/images/kadro/ornek-7.webp', 7, true)
on conflict (id) do nothing;

-- Yönetici hesabı: önce Supabase > Authentication > Users'ta kullanıcıyı oluşturun,
-- sonra e-postasını (küçük harfle) buraya yazıp çalıştırın:
-- insert into public.admins (email) values ('yonetici@ornek.com');
