# Candy Brush

![Candy Brush](public/play-feature-graphic.png)

5000 bölümlü, hareketli 3 boyutlu fırçalı logoya, canlı meyve şekerlerine, 12 aylık otomatik gündüz/gece temalarına ve çevrimdışı desteğe sahip Match-3 bulmaca oyunu.

**Culab stüdyolarında Öğretim Görevlisi Bora ÖZ tarafından oluşturulmuştur.**

---

## Özellikler

- **5000 Bölüm / 50 Bölge:** Her seviyede değişen pano tasarımı ve deterministik seviye üretimi.
- **Canlı 3D Meyve Şekerleri:** Titremesiz, akıcı patlama ve düşüş animasyonları, özel şeker komboları (Çizgili, Paketli, Gökkuşağı Fırçası).
- **12 Aylık Gündüz & Gece Temaları:** Her ayın 7’sinde otomatik tema değişimi ve hava karardığında her gün otomatik koyu/akşam moduna geçiş (manuel Açık / Koyu / Otomatik seçimi dahil).
- **Oyun İçi Altın Mağazası:** Kazanılan altınlarla doğrudan Çekiç, Satır Fırça, Karıştır, Gökkuşağı ve indirimli paket satın alma.
- **12 Dil Desteği:** Türkçe dahil 12 dil ve Arapça (RTL) uyumu.
- **PWA & Google Play TWA Hazır:** Çevrimdışı çalışma, kurulabilir uygulama ikonu, gizlilik politikası sayfası (`public/privacy.html`) ve Play Store yayın kiti (`docs/GOOGLE_PLAY_KIT.md`).

## Geliştirme

```bash
npm install
npm run dev      # Yerel geliştirme (port 3000)
npm run lint     # TypeScript kontrolü
npm run build    # Üretim derlemesi (dist/)
```

## Ücretsiz Yayınlama (HTTPS)

Bu repo kök dizin (`/`) üzerinden HTTPS olarak yayınlanmalıdır (böylece `/.well-known/assetlinks.json` ve `/privacy.html` doğrudan çalışır):

1. **Cloudflare Pages** veya **Netlify** hesabında bu GitHub reposunu bağla.
2. Build komutu: `npm run build` · Yayın klasörü: `dist`
3. Yayına girdikten sonra `docs/GOOGLE_PLAY_KIT.md` dosyasındaki adımları takip ederek [PWABuilder](https://www.pwabuilder.com) ile `.aab` paketini oluşturup Google Play Console'a yükle.

## Güvenlik Notu

Google Play imzalama anahtarlarını (`.keystore`, `.jks`) veya `.aab` / `.apk` dosyalarını **asla** GitHub reposuna yükleme. `.gitignore` dosyası bu dosyaları otomatik olarak hariç tutar.

## Lisans / Haklar

© Culab Studios — Öğretim Görevlisi Bora ÖZ. Tüm hakları saklıdır.
