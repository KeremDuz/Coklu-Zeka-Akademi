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

-- Google Haritalar'dan elle aktarılan yorumlar. API aynı yazarın yorumunu getirince worker bunları siler.
insert into public.google_reviews (id, author_name, author_photo_url, author_url, rating, text, relative_time, published_at, source, translated_from) values
  ('manual-01', 'Tuğba Özcan', null, null, 5, 'İrem hocamın uzmanlığı sevgisi ve samimiyeti sayesinde oğlum çok severek devam ediyor ve faydasını da görüyoruz.Keşke daha da önceden tanışmış olsaydık. Tavsiye üzerine başladığımız çoklu zeka akademiyi bende gönül rahatlığıyla herkese tavsiye ederim. Emeklerinizden dolayı çok teşekkür ederim', '7 ay önce', '2026-05-04T12:00:00.000Z', 'google_manual', null),
  ('manual-02', 'Ayşegül Çivik', null, null, 5, 'Oğlum Emir ve kızım Miray ile birlikte eğitim aldığımız Çoklu Zeka Kurumları Merkezinde görev yapan tüm değerli öğretmenlerimize,
Bizlere sunduğunuz ilgi, emek ve desteğiniz için en içten teşekkürlerimizi …', 'bir yıl önce', '2025-11-04T11:59:00.000Z', 'google_manual', null),
  ('manual-03', 'emel argunhan arık', null, null, 5, 'Çoklu Zeka Akademi’ye gönül rahatlığıyla teşekkür ederim. İrem Hoca’nın ilgisi, her öğrenciyle tek tek ilgilenmesi ve süreci yakından takip etmesi gerçekten çok kıymetli. Öğretmen kadrosu son derece özverili, sabırlı ve motive edici. Kızım …', '11 ay önce', '2026-01-04T11:58:00.000Z', 'google_manual', null),
  ('manual-04', 'H Kirazcı', null, null, 5, 'İlkokul 2.sınıfta eğitim açısından yaşadığımız zorlu günlerde karşımıza çıkan harika bir kurum Çoklu Zeka Akademi, keşke daha erken kendilerini tanımış olsaydık .Başta İrem hoca ve diğer bütün öğretmenlerin ilgili, sıcak ve güleryüzlü tavırları ilk günden beri hiç değişmedi. İyi ki yollarımız kesişmiş, iyi ki tanımışız kendilerini.', '11 ay önce', '2026-01-04T11:57:00.000Z', 'google_manual', null),
  ('manual-05', 'Tuğba Topmulu', null, null, 5, 'Çoklu zeka akademi etüt merkezi irem hocamla bu yıl tanıştık. İrem hocamızın ilgisi, sevgisi ve mesleğindeki profesyonelliği sayesinde yarım dönem gibi kısa bir sürede aile gibi olduk. Çocuğumuz ilk günden beri severek etut merkezine …', 'bir yıl önce', '2025-11-04T11:56:00.000Z', 'google_manual', null),
  ('manual-06', 'OMRUYE ALTINSOY GOKCE', null, null, 5, 'Eğitimde fark yaratan, öğrencilerin potansiyelini en iyi şekilde ortaya çıkaran Çoklu Zeka Akademi Etüt Merkezi’ne teşekkürler! İrem hanımın çocuklarimiza böle bir imkan sunduğu için ayrıca teşekkür ederim.Emeklerinize sağlık. 💫 …', 'bir yıl önce', '2025-11-04T11:55:00.000Z', 'google_manual', null),
  ('manual-07', 'Selen Hoşaf', null, null, 5, 'Kayıt sürecinde de kayıt sonrası eğitim planlama da aynı ilgiyi ve alakalı tavrı koruyan bir eğitim kurumu yeğenlerime hem dersleri hem öz gelişimleri anlamında katkıları yadsınamaz.Tereddütsüz tavsiyemdir.', 'bir yıl önce', '2025-11-04T11:54:00.000Z', 'google_manual', null),
  ('manual-08', 'hazar akademi', null, null, 5, 'Yeğenim henüz İran''dayken, İrem Hoca''dan online olarak Türkçe dersleri aldı ve şu Türkiye''de üniversite okuyor. O, bir Türk öğrenci kadar başarılı. Teşekkür ederiz hocam.', 'bir yıl önce', '2025-11-04T11:53:00.000Z', 'google_manual', null),
  ('manual-09', 'Semiha', null, null, 5, 'Hem okulu hem İrem hanımı çok seviyoruz. İlgili ve güler yüzlü bir öğretmen. Ve en önemlisi pozitif. Ki bu bence eğitim için 1 numarada geliyor. Eğitimden de memnunuz. Ödevlerimiz düzenli yapılıyor. İngilizce dersimiz verimli.', '2 yıl önce', '2024-11-04T11:52:00.000Z', 'google_manual', null),
  ('manual-10', 'İsmail Alpay', null, null, 5, 'Kaliteli özverili ve ilgili öğretmenler nedeniyle çok memnun kaldık kurucusu İrem hoca öğretmen olması nedeniyle eğitimin önceliği ile ilgileniyor keşke diğer özel eğitim kurumları da bu anlayışla yaklaşsa başarılarının devamını diliyorum', 'bir yıl önce', '2025-11-04T11:51:00.000Z', 'google_manual', null),
  ('manual-11', 'Ferhat Cabar', null, null, 5, 'Bilgi almak için geldiğimiz yerden kayıt olarak gidiyoruz🍀 Yapmış olduğum kayıt görüşmesindeki donanım ve samimiyet ile kızımı, İrem Hanım ve çalışma arkadaşlarına gönül rahatlığıyla teslim ediyorum. Güzel bir yıl olması dileğiyle.... …', 'bir yıl önce', '2025-11-04T11:50:00.000Z', 'google_manual', null),
  ('manual-12', 'Merve Arıcı', null, null, 5, 'Yaz okulu için İrem hocayla görüşmüştüm kendisi çok cana yakın çok içten ve güven veren bir eğitimci iki ay boyunca çocuklarım gitti başlarda acaba sıkılırlar mı diye endişe etmiştim fakat o kadar sevdilerki her öğretmeni ayrı değerli ve …', 'bir yıl önce', '2025-11-04T11:49:00.000Z', 'google_manual', null),
  ('manual-13', 'mustafa gungor', null, null, 5, 'Güvenilir eğlenceli akademik olarak çocuklara çok şey katabileceğiniz tertemiz miss gibi bir kurum 4. Sınıfa geçen çocuğum çok severek gidiyor bizim referansımız evladımız onca kurstan sonra gözleri pırıl pırıl gittiği eğitim yuvası tüm öğretmenlerinize ve çalışanlara teşekkür ederiz', 'bir yıl önce', '2025-11-04T11:48:00.000Z', 'google_manual', null),
  ('manual-14', 'Sevinc Cenik', null, null, 5, 'İrem hocamla tanıştığımız için çok şanslıyız.
Çok ilgili ve en önemlisi takip ediyor. Ders dışındada kızıma çok katkıları oldu. …', '2 yıl önce', '2024-11-04T11:47:00.000Z', 'google_manual', null),
  ('manual-15', 'Sultan Zeyrek', null, null, 5, 'Sevgi dolu güvenilir harika bir kurum çocuğumuz çok severek gidiyor eğitim ve öğrenim konusunda da hassaslar bu da çocuğa yansıyor sağolun iyi ki varsınız🌼 …', 'bir yıl önce', '2025-11-04T11:46:00.000Z', 'google_manual', null),
  ('manual-16', 'Ali Topmulu', null, null, 5, 'Gayet menmun olduğumuz bir eğitim kurumu. Çocuğumuz hem ders anlamında, hem beslenme anlamında hem eğitim anlamında mutlu. Ve gayet kaliteli bir kurum.', 'bir yıl önce', '2025-11-04T11:45:00.000Z', 'google_manual', null),
  ('manual-17', 'Pelin Şilan KAPAR', null, null, 5, 'Kardeşim çoklu zeka akademiye gidiyo, biz baya memnunuz. Hocaları iyi, ortamı güzel, derslere severek gidiyo', 'bir yıl önce', '2025-11-04T11:44:00.000Z', 'google_manual', null),
  ('manual-18', 'Melek Ebiri', null, null, 5, 'Kesinlikle tercih ettiğimiz için çok memnun olduğumuz nadir kurumlardandır, yorum yazmadan geçmek istemedim , İrem hanım ve ekibine çok teşekkür ediyorum .', 'bir yıl önce', '2025-11-04T11:43:00.000Z', 'google_manual', null),
  ('manual-19', 'Mani Moosavi', null, null, 5, 'Ben İranlıyım ve İrem Öğretmen''imden Türkçe dersleri alıyorum. Şu an B1 seviyesindeyiz ve derslerimiz çok keyifli geçiyor.', '2 yıl önce', '2024-11-04T11:42:00.000Z', 'google_manual', null),
  ('manual-20', 'Şengül Koç', null, null, 5, 'Kendinizi geliştirmek için harika bir kurum hızlı okuma için sınav senemde tercih etmiştim ve çok memnun kaldım İrem hocam ile iyi bir ilerleme katettim herkese öneririm😇 …', '2 yıl önce', '2024-11-04T11:41:00.000Z', 'google_manual', null),
  ('manual-21', 'Sebahat Soyoral', null, null, 5, '10 yasindaki oglumu bir arkadasin tavsiyesi uzerine hizli okuma kursuna gonderdim vede irem hanim cok guzel ilgilendi cok memnun kaldim oglumda sevdi irem hanimi tesekkur ediyoruz kendisine', '2 yıl önce', '2024-11-04T11:40:00.000Z', 'google_manual', null),
  ('manual-22', 'Fadime Fadime', null, null, 5, 'İrem hanım ve diğer bütün öğretmenlerimizden çok memnun kaldık bu yaz hersey için teşekkürler 🌸 …', 'bir yıl önce düzenlendi', '2025-11-04T11:39:00.000Z', 'google_manual', null),
  ('manual-23', 'İhs Tml', null, null, 5, 'Deneyimli ilgili arkadaşların olduğu bir kurum gerçekten çocuklarım da çok faydasını gördüm.', 'bir yıl önce', '2025-11-04T11:38:00.000Z', 'google_manual', null),
  ('manual-24', 'Betül Yılmaz', null, null, 5, 'Çok memnun olduğumuz bir akademi . Güvenebilirsiniz.', 'bir yıl önce', '2025-11-04T11:37:00.000Z', 'google_manual', null),
  ('manual-25', 'ilkay duran', null, null, 5, 'Katkilarinizdan dolayi tesekkur ederiz', 'bir yıl önce', '2025-11-04T11:36:00.000Z', 'google_manual', null),
  ('manual-26', 'Meltem Üstündağ', null, null, 5, 'Katlilarindan dolayi cok tesekkur ederiz🙏🏻 …', 'bir yıl önce', '2025-11-04T11:35:00.000Z', 'google_manual', null),
  ('manual-27', 'Aygül Sümer', null, null, 5, 'Tavsiye ediyorum herkese.', '2 yıl önce', '2024-11-04T11:34:00.000Z', 'google_manual', null),
  ('manual-28', 'Назифе Зерали', null, null, 5, 'Çok Zeka Akademi''deki Türkçe dil kurslarından çok memnun kaldım. Bu kurs sayesinde sadece bir derste başlangıç seviyesinden C1 seviyesine ulaştım!!! …', '2 yıl önce', '2024-11-04T11:33:00.000Z', 'google_manual', 'Rusça'),
  ('manual-29', 'zahida osmanova', null, null, 5, 'Kızlarım için bu merkezi bulduğuma çok sevindim. Büyük kızımı LGS sınavlarına hazırladılar ve herkes başarılı oldu. İkinci kızıma da Türkçe öğrettiler. Tüm öğretmenlere teşekkür ederim.', '2 yıl önce', '2024-11-04T11:32:00.000Z', 'google_manual', 'Rusça')
on conflict (id) do nothing;

insert into public.site_settings (key, value) values ('google_review_stats', '{"rating":5,"total":31,"place_url":null,"write_review_url":null,"source":"none","updated_at":"2026-12-04T12:00:00.000Z"}'::jsonb)
on conflict (key) do nothing;

-- Yönetici hesabı: önce Supabase > Authentication > Users'ta kullanıcıyı oluşturun,
-- sonra e-postasını (küçük harfle) buraya yazıp çalıştırın:
-- insert into public.admins (email) values ('yonetici@ornek.com');
