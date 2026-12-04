# Çoklu Zeka Akademi — Tasarım Sistemi

Kaynak: ui-ux-pro-max `--design-system` çıktısı ("children education tutoring center", Claymorphism önerisi) + kurumun Instagram görsellerindeki renkler (koyu mavi zemin, sarı güneş, logodaki kırmızı/sarı/mavi yapboz parçaları).

## Yön

- Kitle iki katmanlı: kararı veren **veli** (güven, net bilgi, tek tuşla iletişim) ve siteye bakan **öğrenci** (renk, oyunsu detay).
- Stil: "çıkartma / defter" hissi. Beyaz kartlar, 2px koyu lacivert kontur, sert ofset gölge (`4px 4px 0`), 20–28px köşe yarıçapı. Hero'da kareli defter dokusu. Logodaki yapboz parçası ana motif.
- Koyu tema yok (ürün tipine uygun değil).

## Renkler

| Token | Hex | Kullanım |
|---|---|---|
| `--color-brand` | `#1F4FD1` | Ana mavi (Instagram afişleri), butonlar, linkler |
| `--color-brand-deep` | `#163A9E` | Hover, koyu bloklar |
| `--color-ink` | `#14213D` | Metin, kontur, ofset gölge |
| `--color-muted` | `#4A5672` | İkincil metin (krem üzerinde 7:1) |
| `--color-sun` | `#FFC83D` | Vurgu, çıkartma, yıldız |
| `--color-coral` | `#E8483A` | Yapboz parçası, uyarı değil dekor |
| `--color-leaf` | `#1E9E68` | WhatsApp dışı olumlu vurgu |
| `--color-sky` | `#55B8E8` | Dekor noktalar |
| `--color-cream` | `#FFF8EC` | Sayfa zemini |
| `--color-paper` | `#FFFFFF` | Kartlar |
| WhatsApp | `#25D366` | Yalnızca WhatsApp butonu, lacivert metinle (8:1) |

## Tipografi

- Başlık: **Baloo 2 Variable** (600–800), Türkçe karakter desteği var.
- Gövde: **Nunito Variable** (400–700), 16px taban, 1.6 satır aralığı.
- Fontlar `@fontsource-variable` ile siteden sunulur (Google Fonts'a istek yok; KVKK açısından da temiz).

## Hareket

- 150–300ms geçişler, butonlarda "basılma" (ofset gölge sıfırlanır).
- Yorum şeridi: CSS marquee, hover/focus'ta durur, ayrıca Durdur/Oynat butonu var. `prefers-reduced-motion` açıkken kaymaz, yatay kaydırılabilir liste olur.
- Bölüm girişlerinde hafif yukarı kayma (IntersectionObserver), reduced-motion'da kapalı.

## Kurallar (ui-ux-pro-max kontrol listesi)

- İkon olarak emoji yok, Lucide SVG ikonları.
- Tüm tıklanabilir öğelerde `cursor-pointer`, görünür focus halkası.
- Dokunma hedefleri ≥ 44×44px; mobilde altta sabit "Ara / WhatsApp" çubuğu.
- Metin kontrastı ≥ 4.5:1.
- 375 / 768 / 1024 / 1440px kırılımlarında kontrol.
