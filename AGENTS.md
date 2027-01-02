# Browser analytics tests

Before an agent navigates a browser to Rotavoy for testing, seed an analytics test context using `scripts/analytics-test-context.mjs` as documented in `docs/analytics-v2.md`. Real server tests must obtain a server-signed proof using an authorized admin session. Fully intercepted fixture tests use the fixture marker. Never infer test traffic from IP/country, print authentication tokens, or send unmarked browser tests to production analytics.

# VoyHaven çalışma düzeni

## İşin kapsamı

- Önce isteği ve mevcut uygulamayı incele. Yalnızca araştırma veya görüş isteniyorsa dosya değiştirme, yayın yapma.
- Aynı işi yapan bir sayfa, bileşen, veri kaynağı veya SEO kuralı varsa onu kullan. İstenen sonuca ulaşmak için gereken en küçük değişikliği yap. İlgisiz temizlik, yeniden tasarım ve toplu biçimlendirmeyi ayrı tut.
- Blog işi sırasında rezervasyon, ödeme, otel envanteri, uçuş ve yönetim paneli akışlarını değiştirme. Başka bir alanda sorun fark edersen ayrı bir bulgu olarak bildir.
- Başlamadan ve teslimden önce değişiklikleri incele. Başkasının çalışmasını koru. Her değişen dosyanın istekle bağlantısını açıklayabil.

## Blog ve SEO

- Her içeriğin bir ana amacı olsun. Bilgilendirici yazılar blogda, şehir ve otel aramaları destinasyon sayfalarında, tesis bilgileri kalıcı otel profillerinde, ödeme ve rezervasyon işlemleri kendi sayfalarında kalsın. Uygun yerlerde mevcut sayfalara doğrudan bağlantı ver.
- Yeni içerikten önce aynı konuyu karşılayan sayfayı ara. Mevcut yazıyı güncellemek yeterliyse ikinci bir adres açma. Mevcut URL’leri koru. Kategori filtrelerinden ayrı indekslenebilir kopyalar üretme.
- Yazıya tek ana kategori seç. Örneğin otel karşılaştırması Oteller ve Tatil Köyleri, kripto ödeme rehberi Kripto ile Seyahat, kahvaltı maliyeti hesabı Seyahat İpuçları altında yer alır. Boş kategorileri gösterme.
- Yazı adresleri için `shared/blog.js`, kategoriler, kartlar ve içerik eşlemesi için `shared/journal.js` dosyasından başla. Yeni yazının hem `src/App.jsx` hem `scripts/information-render-entry.jsx` üzerinden açıldığını kontrol et. Mevcut `seo/app-policy.js` ve `seo/information-locales.js` kurallarını kullan.
- Dil listesini `shared/languages.js` üzerinden al. Başlık, özet, gövde, kategori, görsel açıklaması ve bağlantıları desteklenen tüm dillerde kontrol et. Fiyat, müsaitlik ve ödeme seçeneklerini doğrulamadan kesin bilgi olarak yazma.

## Görsel ve yayın kontrolü

- Blog kartlarının boyutlarını tutarlı tut. Yeni görselleri 1440 × 810 piksel, 16:9 WebP hazırla. Her görselin sağ alt köşesine küçük, okunaklı VoyHaven logosu yerleştir. Mobilde logo ve ana konu kırpılmasın.
- Konuya uygun sahneler seç. Çiftlerin yanında ailelere, neşeli çocuklara ve destinasyon görüntülerine de yer ver. Temsili görselleri belirli bir otelin gerçek fotoğrafı gibi sunma.
- Blog değişikliklerinde kategori filtrelerini, eski ve yeni yazı adreslerini, ilgili iç bağlantıları ve mobil görünümü kontrol et. SEO etkisi varsa canonical, hreflang, JSON-LD ve site haritası tutarlılığını doğrula.
- Teslimde neyin değiştiğini, hangi kontrollerin geçtiğini ve nelerin doğrulanamadığını açıkça belirt. Yayın durumunu ve canlı sayfanın görsel kontrolünü ayrı raporla.

## Otel SEO envanteri

- Önce [ilerleme tablosunu](seo/inventory/README.md) ve [iş akışını](docs/hotel-inventory.md) oku. Günlük otomasyonun oluşturduğu sırayı izle. Arama sonucunu yayımlanmış profil sayma.
- Bekleyen veya elenen kimlikleri gerekçesiyle kaydet. Mevcut otel kimliklerini yeniden oluşturma. Blogdan, tarihli aramadan ve ödeme akışından ayrı çalış.
- Katalog veya parti değişince `node scripts/hotel-progress.mjs` çalıştır ve güncel raporu aynı commit'e ekle. Dağıtım ve indeks doğrulamasını ayrı bildir.
- Kullanıcı bu çalışma sırasında “dur” dediğinde yeni tarama, yayın veya inceleme başlatma. Mevcut ilerlemeyi güvenle kaydet, yarım kalan otelin kimliğini, tamamlanan adımı, bekleyen kontrolü ve sıradaki işi belirt. Yarım profili yayımlama. Son kontrol noktasını kullanıcıya bildir ve dur. “Devam” denince önce güncel rapor ve Git geçmişini kontrol et, tamamlanmış partileri baştan tarama.

## Yayın kontrolü

- Her değişiklikte gönderilen commit için GitHub Actions Build Validation sonucunu ve dağıtım durumunu ayrı izle. Güvenlik denetimi dahil tüm zorunlu adımlar bitmeden kullanıcıya tüm kontrollerin geçtiğini söyleme.
- Bir kontrol başarısız olduğunda ilk hatayı incele, kullanıcıyı bekletmeden etkiyi ve belirsizlikleri bildir. Kontrolleri kapatma veya önem eşiğini düşürme. Düzeltmeden sonra son commit üzerinde tekrar doğrula.

## Günlük katalog önceliği

Daily hotel inventory aktifken elle ikinci bir otel grubu başlatma. Önce son çalışma, günlük kayıt ve bekleyen nedenleri incele. Günlük üst sınır 20 adaydır. Kullanıcı onaylamadan artırma. Planlı işin kapsamı ve duraklatma yöntemi docs/hotel-inventory.md içindedir.

Antalya’da yalnızca konumu doğrulanmış kıyı resortları otomatik seçime girer. Eski profilleri koru. scripts/hotel-rotation.mjs ile seçilen günlük grupta en fazla beş destinasyondan dörder aday işlenir. Aynı bölgeyle kotayı doldurma.
