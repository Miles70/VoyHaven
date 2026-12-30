# VoyHaven otel envanteri

[İlerleme tablosu](../seo/inventory/README.md) her çalışma başında okunur. İlk etap on bölgede toplam 400 benzersiz profil. Üç mevcut Antalya profili bu hedefe dahildir. Git geçmişi önceki kararları ve parti sınırlarını saklar.

## Kaldığın yerden devam et

1. Güncel master üzerinde `node scripts/hotel-progress.mjs --check` çalıştır. Raporun en üstündeki beş oteli incele. Önceden başlanmış işi `seo/inventory/decisions.json` içinde kimliğiyle işaretle. Örnek kayıt `{"lp8d12a":{"state":"inceleme","reason":"Konum ve alternatif adlar kontrol ediliyor"}}`. Durumlar `inceleme`, `bekle` ve `ele`. Gerekçeyi güncelle. Engel çözülünce kaydı incelemeye al veya kaldır. İş yarıda kalırsa son adımı gerekçeye yaz.
2. Kimliği ve varsa ana tesis kimliğini, aktiflik ve silinme durumunu, gerçek konumu, adresi, görseli ve içerik kullanım koşullarını güncel üretim verisinden kontrol et. Aynı tesis farklı kimlikle çıkabilir. Antalya etiketiyle gelen Belek gibi alt bölgeleri ayrıca incele. Yıldız sıralaması yalnızca önceliktir. Phuket sorgusu ada genelini kapsamayabilir.
3. Onaylanan üretim kaydını mevcut `seo/hotels/<id>.json` şemasında hazırla. Sağlayıcı metnini halka açık açıklama olarak kopyalama. Her dilde doğrulanmış özgün özet ve inceleme tarihi ekle. Eski kayıtlar için mevcut `seo:refresh` yalnızca 25 kimliğe kadar güncelleme yapar. Değişmiş veya silinmiş otelleri yeniden incele.
4. Şehir sayfası için `seo/destinations.js` içinde tüm dillerde adlar ve en az üç uygun profil gerekir. `seo/model.js` yayın koşulu ve kalıcı URL düzenini koru. Tarihli sonuç veya ödeme bağlantısını indekslenebilir profil sayma.
5. `npm run seo:progress` ile raporu güncelle. Aynı değişiklikte kayıtları ve raporu birlikte gönder. `npm run build && npm run test:seo` ile manifest, dil bağlantıları ve site haritasını kontrol et. Katalog uygunluğu, canlı URL kontrolü ve arama motoru indekslenmesi farklı aşamalardır. Canlı ve indeks sonuçlarını kanıtıyla ayrıca raporla.

## Aday havuzunu genişletme

- 30 Aralık 2026 tarihli VH-001 çalışmasında ülke kodu harf farkı nedeniyle satırlar alınamadı. İmleç ilerletilmedi. [VH-002](https://github.com/Miles70/VoyHaven/actions/runs/52730173102) aynı başlangıçtan 10 × 100 satır okudu. Üç mevcut profil bu sonuçlara dahildi.
- Yeterli yedek varken yeniden tarama yapma. Gerektiğinde `seo/inventory/request.json` içinde yeni sıra numarası ve yalnızca gerekli bölgelerin rapordaki sonraki offset değerlerini gönder. Örneğin `{"batch":"VH-003","offsets":{"antalya":100}}`. Master üzerinde sadece bu dosya değişince keşif çalışır. Zamanlanmış tarama yoktur.
- Salt okunur iş önce üretim durumunu kontrol eder, en fazla on bölgeyi sırayla sorgular. GitHub Actions içinde hotel-candidates çıktısındaki inventory-result.json dosyasını kontrol et. Başarılı sayfaları `seo/inventory/batches/VH-003.json` biçiminde yeni dosyaya kaydet. Hatalı veya eksik sayfayı aktarma. Sonraki istekte o bölgeyi aynı offset ile yeniden dene. Eski partilerin üstüne yazma.
- Satırlar sırasıyla kimlik, ad, şehir, yıldız, görsel ve adresin birlikte bulunması, ülke kodu içerir. Rapor kimlikleri tekilleştirir. Değişken katalogda offset tam kapsam garantisi vermez. Eksik ve çakışan kayıtları ayrıca incele. Sorgu başına limit 100, mevcut uç noktanın en yüksek offset değeri 5000.
- Rapor ilk etap için tasarlandı. Milyonlarca kaydı Git'e ekleme. Büyük ölçekte benzersiz sağlayıcı kimliği, kalıcı imleç ve değişiklik geçmişi tutan veri tabanına geç. Mevcut statik üretim varsayılan 15.000 sayfa sınırına yaklaşmadan kademeli üretimi planla. Sınırı sessizce yükseltme.

## Tesis ayrıntı kontrolü

Aday taramasından bağımsız olarak aynı istek dosyasında `offsets` yerine `review` alanına en fazla beş farklı otel kimliği yazılabilir. VH-003 bu yöntemle Antalya'daki ilk beş tesisi kontrol etti. Bu işlem tarama imlecini değiştirmez. Çıktılar yayıma kapalı gelir. İncelenen profilde `source.reviewBatch` ile parti numarasını koru. Bir sonraki yeni istek için VH-004 kullan. Ayrıntı isteğiyle aday taramasını aynı isteğe koyma.

## Günlük otomasyon

- 30 Aralık 2026 tarihli VH-005 pilotunda sıradaki 20 Antalya tesisi işlendi. [İlk üretim verisi](https://github.com/Miles70/VoyHaven/actions/runs/52777558240) ve [fotoğraf kontrolü](https://github.com/Miles70/VoyHaven/actions/runs/52777910682) ayrı çalıştı. Semtler elle kontrol edildi. Club Hotel Sera'nın genel adresi tesisin [resmî adresi](https://clubhotelsera.com.tr/) ile tamamlandı. Vesta Rooms eski Vesta Suites adı ve 303. Sokak konumuyla eşleştirildi.
- Daily hotel inventory her gün 03.17 UTC (Türkiye 06.17) için planlanır. Manuel tetikleme aynı günlük kaydı kullanır. Durdurmak için GitHub Actions'ta bu iş akışını devre dışı bırak veya PAUSE_HOTEL_SEO depo değişkenini 1 yap. Devam eden işi ayrıca iptal et. Testler geçmeden ve canlı sayfalar doğrulanmadan kota artırma. Bu otomasyon açıkken aynı adaylar için manuel grup açma.
- Her gün mevcut kuyruğun ilk 20 kimliği işlenir. Aynı gün başarılı bir kayıt varsa yeni sorgu yapılmaz. Yeni aday taraması ayrı kalır. Sıra biterse doğrulama ve yayın aşamaları çalışmaz. Başarısız denemeyi yeniden çalıştırmak için güncel master üzerinden yeni bir manuel çalıştırma başlat. Yayın öncesi hata durumunda kayıt yazılmadığından sorgular tekrarlanabilir.
- Mevcut üretim API'si kullanılır. Fotoğraf erişimi, kimlik, konum, tekrar, en az üç özellik ve dil eşikleri kontrol edilir. Metinler şablonla üretildiğinden günlük örnekleri gözden geçir. Şüpheli kayıtlar decisions.json içinde bekler. Yalnızca bir veya iki profil bulunan yeni destinasyonlar için bekleyenleri elle kontrol et.
- GitHub Actions test edilen veri farkını master dalına normal git push ile ekler. Koruma kuralı veya eşzamanlı değişiklik engellerse zorlamaz. Her çalışmanın özeti Actions'ta, sonuçları seo/inventory/daily dizininde tutulur. Son adım gerçek site haritası ve dil sayfalarını okur. Bu doğrulama başarısız olursa önce dağıtımı kontrol et. Mevcut son partiyi tekrar doğrulamak için node scripts/check-daily-hotels.mjs kullan.
