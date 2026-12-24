# Candy Brush – Google Play Yayın Kiti

Bu dosyada Google Play Console'a doğrudan **kopyala-yapıştır** yapabileceğin tüm mağaza metinleri, ürün ID'leri, form yanıtları ve hazır görsel yolları toplanmıştır.

---

## 1. Projede Hazır Olan Mağaza Dosyaları
- **Uygulama İkonu (512×512 PNG):** `public/pwa-512x512.png`
- **Uyarlanabilir Maskable İkon (512×512 PNG):** `public/pwa-maskable-512x512.png`
- **Öne Çıkan Görsel (1024×500 PNG – Google Play Feature Graphic):** `public/play-feature-graphic.png`
- **Gizlilik Politikası (TR & EN HTML):** `public/privacy.html` → yayında `https://SENIN-ALAN-ADIN/privacy.html`
- **Android TWA Yapılandırması:** `public/twa-manifest.json` (`packageId: com.candybrush.game`)
- **Tam Ekran Doğrulama Dosyası:** `public/.well-known/assetlinks.json`

---

## 2. Mağaza Sayfası Metinleri (Türkçe)
- **Uygulama adı (max 30 karakter):** `Candy Brush`
- **Kısa açıklama (max 80 karakter):**
  `5000 bölüm, sihirli fırça komboları ve 12 aylık temalarla Match-3 bulmaca!`
- **Tam açıklama:**
  ```
  Candy Brush ile canlı meyve şekerlerini eşleştir, sihirli fırça komboları oluştur ve 5000 bölümlü renkli bir bulmaca macerasına katıl!

  ÖZELLİKLER
  • 5000 özenle hazırlanmış bölüm ve 50 farklı şeker bölgesi
  • 3 boyutlu parlak meyve şekerleri (çilek, portakal, limon, nane, yaban mersini, üzüm)
  • Çizgili, Paketli ve Gökkuşağı Fırçası özel şeker komboları
  • Her ayın 7'sinde otomatik değişen 12 farklı mevsim teması
  • Koyu tema modu ve her gün hava karardığında otomatik açılan akşam/gece görselleri
  • Oyun içinde kazandığın altınlarla Çekiç, Satır Fırça, Karıştır ve Gökkuşağı güçlendiricileri satın alma
  • Türkçe dahil 12 dil desteği (RTL dahil)
  • Çevrimdışı oynama ve pil tasarrufu modu

  Culab stüdyolarında Öğretim Görevlisi Bora ÖZ tarafından oluşturulmuştur.
  ```
- **Sürüm notu (1.0.0):**
  `Candy Brush ilk sürüm: 5000 bölüm, 12 aylık gündüz/gece temaları, altınla güçlendirici mağazası, hareketli 3D logo ve 12 dil desteği.`

---

## 3. Store Listing Copy (English)
- **App name:** `Candy Brush`
- **Short description (max 80 chars):**
  `Match 3 fruit candies across 5,000 levels with seasonal day & night themes!`
- **Full description:**
  ```
  Match vibrant 3D fruit jelly candies, unleash magical paintbrush combos, and explore 5,000 handcrafted puzzle levels in Candy Brush!

  FEATURES
  • 5,000 levels across 50 candy worlds
  • Glossy 3D fruit candies with ultra-smooth, shake-free explosions
  • Striped, Wrapped & Rainbow Brush combo specials
  • 12 unique monthly themes that auto-switch on the 7th of every month
  • Dark theme mode with automatic daily evening/night visuals at dusk
  • Spend earned in-game coins directly on boosters and discounted bundles
  • 12 languages including Turkish, English, Spanish, Arabic (RTL) & more
  • Full offline support & battery saver mode

  Created by Öğretim Görevlisi Bora ÖZ at Culab Studios.
  ```

---

## 4. Google Play Billing – Uygulama İçi Ürünler (Aynı ID'lerle oluştur)
| Ürün ID (SKU) | Tür | Fiyat (TR / USD) | İçerik |
| --- | --- | --- | --- |
| `candy_brush_holiday_bundle` | Tüketilebilir | ₺89,99 / $2.99 | 1000 Altın + 5x Çekiç + 3x Satır + 3x Gökkuşağı + 24s ∞ Can |
| `candy_brush_starter_pack` | Tüketilebilir | ₺49,99 / $1.99 | 400 Altın + 3x Çekiç + 2x Satır + 1x Gökkuşağı |
| `candy_brush_no_ads` | Tek seferlik | ₺99,99 / $3.49 | Reklamları Kaldır + 200 Altın |
| `candy_brush_unlimited_lives_1d` | Tüketilebilir | ₺39,99 / $1.49 | 24 Saat Sınırsız Can |
| `candy_brush_coins_250` | Tüketilebilir | ₺24,99 / $0.99 | 250 Altın |
| `candy_brush_coins_750` | Tüketilebilir | ₺59,99 / $2.29 | 750 Altın |

> Önemli: Uygulama içi gerçek ödeme almadan önce `src/services/monetization.ts` içindeki önizleme modunun yalnızca gerçek Google Play Billing aktif olduğunda onaylanmasını kontrol et.

---

## 5. Play Console Form Yanıtları (Önerilen)
- **Kategori:** Oyun → Bulmaca (Puzzle)
- **Etiketler:** Match-3, Bulmaca, Çevrimdışı, Gündelik
- **İletişim E-posta:** `boz4694@gmail.com`
- **Gizlilik Politikası URL:** `https://SENIN-ALAN-ADIN/privacy.html`
- **Veri Güvenliği (Data Safety):**
  - Kendi sunucularımıza kullanıcı verisi toplanıyor mu? **Hayır** (tüm kayıt cihazdaki `localStorage` içindedir).
  - İleride AdMob veya Google Play Billing eklersen Play Console'da ilgili SDK beyanını güncelle.
- **İçerik Derecelendirmesi (IARC):** Şiddet yok, korku yok, kumar yok, kullanıcı sohbeti yok → **Herkes / PEGI 3**.
- **Ücretlendirme:** Ücretsiz (Uygulama içi satın alım içerir / Reklam içerir).

---

## 6. Kalan Manuel Adımlar (Hesap/Ödeme Gerektirdiği İçin)
1. **Oyunu yayınla:** Sohbetteki **Publish** (Yayınla) veya **GitHub** butonunu kullanıp `https://...` adresini al.
2. **Play Console hesabı:** [play.google.com/console](https://play.google.com/console) → tek seferlik **25 USD** kayıt ücreti + kimlik doğrulama.
3. **Android `.aab` paketi üret:** [pwabuilder.com](https://www.pwabuilder.com) → yayındaki `https://...` adresini yapıştır → *Package for stores → Android* → `.aab` ve `.keystore` indir. (`.keystore` dosyasını yedekle!)
4. **`assetlinks.json` güncelle:** Play Console → *Kurulum → Uygulama imzalama* → SHA-256 parmak izini `public/.well-known/assetlinks.json` içine yaz ve siteyi yeniden yayınla.
5. **Kapalı Test:** `.aab` dosyasını *Test → Kapalı test* kanalına yükle, **en az 12 testçiyle 14 gün aralıksız** test et (kişisel hesap kuralı). Sonra **Üretim erişimi için başvur**!
