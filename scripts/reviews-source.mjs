// Google Haritalar'dan elle kopyalanan yorumlar (4 Aralık 2026).
// `node scripts/reviews-source.mjs` → src/data/google-reviews.json üretir.
// Tarihler Google'ın göreli etiketinden ("7 ay önce") yaklaşık hesaplanır; yıldızlar
// kopyalanan metinde yoktu, işletmenin ortalaması 5,0 olduğu için 5 kabul edildi.
import { writeFileSync } from 'node:fs';

const CAPTURED = '2026-12-04T12:00:00.000Z';
const approx = {
  '7 ay önce': '2026-05-04',
  '11 ay önce': '2026-01-04',
  'bir yıl önce': '2025-11-04',
  'bir yıl önce düzenlendi': '2025-11-04',
  '2 yıl önce': '2024-11-04',
};

// [yazar, göreli zaman, metin, çeviri dili?]
const raw = [
  ['Tuğba Özcan', '7 ay önce', 'İrem hocamın uzmanlığı sevgisi ve samimiyeti sayesinde oğlum çok severek devam ediyor ve faydasını da görüyoruz.Keşke daha da önceden tanışmış olsaydık. Tavsiye üzerine başladığımız çoklu zeka akademiyi bende gönül rahatlığıyla herkese tavsiye ederim. Emeklerinizden dolayı çok teşekkür ederim'],
  ['Ayşegül Çivik', 'bir yıl önce', 'Oğlum Emir ve kızım Miray ile birlikte eğitim aldığımız Çoklu Zeka Kurumları Merkezinde görev yapan tüm değerli öğretmenlerimize,\nBizlere sunduğunuz ilgi, emek ve desteğiniz için en içten teşekkürlerimizi …'],
  ['emel argunhan arık', '11 ay önce', 'Çoklu Zeka Akademi’ye gönül rahatlığıyla teşekkür ederim. İrem Hoca’nın ilgisi, her öğrenciyle tek tek ilgilenmesi ve süreci yakından takip etmesi gerçekten çok kıymetli. Öğretmen kadrosu son derece özverili, sabırlı ve motive edici. Kızım …'],
  ['H Kirazcı', '11 ay önce', 'İlkokul 2.sınıfta eğitim açısından yaşadığımız zorlu günlerde karşımıza çıkan harika bir kurum Çoklu Zeka Akademi, keşke daha erken kendilerini tanımış olsaydık .Başta İrem hoca ve diğer bütün öğretmenlerin ilgili, sıcak ve güleryüzlü tavırları ilk günden beri hiç değişmedi. İyi ki yollarımız kesişmiş, iyi ki tanımışız kendilerini.'],
  ['Tuğba Topmulu', 'bir yıl önce', 'Çoklu zeka akademi etüt merkezi irem hocamla bu yıl tanıştık. İrem hocamızın ilgisi, sevgisi ve mesleğindeki profesyonelliği sayesinde yarım dönem gibi kısa bir sürede aile gibi olduk. Çocuğumuz ilk günden beri severek etut merkezine …'],
  ['OMRUYE ALTINSOY GOKCE', 'bir yıl önce', 'Eğitimde fark yaratan, öğrencilerin potansiyelini en iyi şekilde ortaya çıkaran Çoklu Zeka Akademi Etüt Merkezi’ne teşekkürler! İrem hanımın çocuklarimiza böle bir imkan sunduğu için ayrıca teşekkür ederim.Emeklerinize sağlık. 💫 …'],
  ['Selen Hoşaf', 'bir yıl önce', 'Kayıt sürecinde de kayıt sonrası eğitim planlama da aynı ilgiyi ve alakalı tavrı koruyan bir eğitim kurumu yeğenlerime hem dersleri hem öz gelişimleri anlamında katkıları yadsınamaz.Tereddütsüz tavsiyemdir.'],
  ['hazar akademi', 'bir yıl önce', "Yeğenim henüz İran'dayken, İrem Hoca'dan online olarak Türkçe dersleri aldı ve şu Türkiye'de üniversite okuyor. O, bir Türk öğrenci kadar başarılı. Teşekkür ederiz hocam."],
  ['Semiha', '2 yıl önce', 'Hem okulu hem İrem hanımı çok seviyoruz. İlgili ve güler yüzlü bir öğretmen. Ve en önemlisi pozitif. Ki bu bence eğitim için 1 numarada geliyor. Eğitimden de memnunuz. Ödevlerimiz düzenli yapılıyor. İngilizce dersimiz verimli.'],
  ['İsmail Alpay', 'bir yıl önce', 'Kaliteli özverili ve ilgili öğretmenler nedeniyle çok memnun kaldık kurucusu İrem hoca öğretmen olması nedeniyle eğitimin önceliği ile ilgileniyor keşke diğer özel eğitim kurumları da bu anlayışla yaklaşsa başarılarının devamını diliyorum'],
  ['Ferhat Cabar', 'bir yıl önce', 'Bilgi almak için geldiğimiz yerden kayıt olarak gidiyoruz🍀 Yapmış olduğum kayıt görüşmesindeki donanım ve samimiyet ile kızımı, İrem Hanım ve çalışma arkadaşlarına gönül rahatlığıyla teslim ediyorum. Güzel bir yıl olması dileğiyle.... …'],
  ['Merve Arıcı', 'bir yıl önce', 'Yaz okulu için İrem hocayla görüşmüştüm kendisi çok cana yakın çok içten ve güven veren bir eğitimci iki ay boyunca çocuklarım gitti başlarda acaba sıkılırlar mı diye endişe etmiştim fakat o kadar sevdilerki her öğretmeni ayrı değerli ve …'],
  ['mustafa gungor', 'bir yıl önce', 'Güvenilir eğlenceli akademik olarak çocuklara çok şey katabileceğiniz tertemiz miss gibi bir kurum 4. Sınıfa geçen çocuğum çok severek gidiyor bizim referansımız evladımız onca kurstan sonra gözleri pırıl pırıl gittiği eğitim yuvası tüm öğretmenlerinize ve çalışanlara teşekkür ederiz'],
  ['Sevinc Cenik', '2 yıl önce', 'İrem hocamla tanıştığımız için çok şanslıyız.\nÇok ilgili ve en önemlisi takip ediyor. Ders dışındada kızıma çok katkıları oldu. …'],
  ['Sultan Zeyrek', 'bir yıl önce', 'Sevgi dolu güvenilir harika bir kurum çocuğumuz çok severek gidiyor eğitim ve öğrenim konusunda da hassaslar bu da çocuğa yansıyor sağolun iyi ki varsınız🌼 …'],
  ['Ali Topmulu', 'bir yıl önce', 'Gayet menmun olduğumuz bir eğitim kurumu. Çocuğumuz hem ders anlamında, hem beslenme anlamında hem eğitim anlamında mutlu. Ve gayet kaliteli bir kurum.'],
  ['Pelin Şilan KAPAR', 'bir yıl önce', 'Kardeşim çoklu zeka akademiye gidiyo, biz baya memnunuz. Hocaları iyi, ortamı güzel, derslere severek gidiyo'],
  ['Melek Ebiri', 'bir yıl önce', 'Kesinlikle tercih ettiğimiz için çok memnun olduğumuz nadir kurumlardandır, yorum yazmadan geçmek istemedim , İrem hanım ve ekibine çok teşekkür ediyorum .'],
  ['Mani Moosavi', '2 yıl önce', "Ben İranlıyım ve İrem Öğretmen'imden Türkçe dersleri alıyorum. Şu an B1 seviyesindeyiz ve derslerimiz çok keyifli geçiyor."],
  ['Şengül Koç', '2 yıl önce', 'Kendinizi geliştirmek için harika bir kurum hızlı okuma için sınav senemde tercih etmiştim ve çok memnun kaldım İrem hocam ile iyi bir ilerleme katettim herkese öneririm😇 …'],
  ['Sebahat Soyoral', '2 yıl önce', '10 yasindaki oglumu bir arkadasin tavsiyesi uzerine hizli okuma kursuna gonderdim vede irem hanim cok guzel ilgilendi cok memnun kaldim oglumda sevdi irem hanimi tesekkur ediyoruz kendisine'],
  ['Fadime Fadime', 'bir yıl önce düzenlendi', 'İrem hanım ve diğer bütün öğretmenlerimizden çok memnun kaldık bu yaz hersey için teşekkürler 🌸 …'],
  ['İhs Tml', 'bir yıl önce', 'Deneyimli ilgili arkadaşların olduğu bir kurum gerçekten çocuklarım da çok faydasını gördüm.'],
  ['Betül Yılmaz', 'bir yıl önce', 'Çok memnun olduğumuz bir akademi . Güvenebilirsiniz.'],
  ['ilkay duran', 'bir yıl önce', 'Katkilarinizdan dolayi tesekkur ederiz'],
  ['Meltem Üstündağ', 'bir yıl önce', 'Katlilarindan dolayi cok tesekkur ederiz🙏🏻 …'],
  ['Aygül Sümer', '2 yıl önce', 'Tavsiye ediyorum herkese.'],
  ['Назифе Зерали', '2 yıl önce', "Çok Zeka Akademi'deki Türkçe dil kurslarından çok memnun kaldım. Bu kurs sayesinde sadece bir derste başlangıç seviyesinden C1 seviyesine ulaştım!!! …", 'Rusça'],
  ['zahida osmanova', '2 yıl önce', 'Kızlarım için bu merkezi bulduğuma çok sevindim. Büyük kızımı LGS sınavlarına hazırladılar ve herkes başarılı oldu. İkinci kızıma da Türkçe öğrettiler. Tüm öğretmenlere teşekkür ederim.', 'Rusça'],
];

const reviews = raw.map(([author, rel, text, lang], i) => {
  const day = approx[rel];
  if (!day) throw new Error(`Bilinmeyen tarih etiketi: ${rel}`);
  // Aynı etiketli yorumlarda Google'daki sırayı korumak için dakika farkı
  const published = new Date(`${day}T12:00:00.000Z`);
  published.setUTCMinutes(published.getUTCMinutes() - i);
  return {
    id: `manual-${String(i + 1).padStart(2, '0')}`,
    author_name: author,
    author_photo_url: null,
    author_url: null,
    rating: 5,
    text,
    relative_time: rel,
    published_at: published.toISOString(),
    source: 'google_manual',
    translated_from: lang ?? null,
  };
});

const out = {
  captured_at: CAPTURED,
  // Google Haritalar işletme kartında görünen değerler (4 Aralık 2026)
  summary: { rating: 5, total: 31 },
  reviews,
};
writeFileSync(new URL('../src/data/google-reviews.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(`src/data/google-reviews.json yazıldı: ${reviews.length} yorum`);
