# VoyHaven kart ödemeleri geçiş ve geri dönüş planı

## Canlıya çıkış öncesi

1. Railway production değişkenlerinin değerlerini dışarı çıkarmadan isimleri kontrol et. Mevcut `NUITEE_API_KEY`, `NUITEE_STRIPE_PUBLISHABLE_KEY` ve `MONGODB_URI` değerlerini koru. Yeni zorunlu sağlayıcı anahtarı yok. `NUITEE_STRIPE_READ_KEY` isteğe bağlıdır. Yalnızca Nuitée doğrularsa ilgili Stripe hesabında PaymentIntent ve Refund nesneleri için salt okunur yetkili, ortama uygun restricted key kullan.
2. İzole MongoDB kopyasında açık oturum ve ödeme incelemesi sayısını çıkar. `travelbookings.cardCheckoutKey` için sparse unique indeksin ve `cardcheckouts` koleksiyonunun oluşturulabildiğini, veritabanı rolünün izinlerini ve açılış sağlık kontrolünü doğrula. Gerekirse indeksi ve koleksiyonu yetkili DBA önceden oluştursun. Var olan rezervasyon, kripto işlem ve referans indekslerini silme. Mevcut açık kayıtları veya checkout kilitlerini topluca silme.
3. Aynı etkin şifreleme anahtarını tüm örneklerde kullan. `NUITEE_PAYMENT_STORAGE_KEY` yoksa mevcut Nuitée API anahtarı hem şifreleme hem checkout kimliği için kullanılır. Açık ödeme, inceleme veya korunması gereken checkout kimliği varken bu değeri ekleme ya da değiştirme. Rotasyon gerekiyorsa mevcut kayıt ve kilitlerin aynı kimlikte kalacağı sürümlü geçişi önce izole ortamda doğrula.
4. Gerçek sağlayıcı sandbox'ında otel ve uçuş için başarı, ret, tarayıcı kapanması, aynı checkout tekrarları, iki örnekli eşzamanlılık, MongoDB'ye kayıt sonrası yeniden başlatma, sağlayıcı yanıtı kaybolması ve provizyon/tahsilat sonrası rezervasyon reddini doğrula. İade ve provizyon kaldırma sonuçlarını Stripe/Nuitée kaydıyla admin ekranına karşılaştır.
5. Onaydan sonra önce backend'i al. Eski frontend'in retryKey içermeyen ilk isteği desteklenir. Anahtarsız tekrar mevcut gizli oturumu geri vermez. Ardından güncel frontend'i al. Rezervasyon ve Ödemeler bölümünde Ödeme incelemesi filtresini kontrol et. Yeni `processing`, `failed` ve doğrulanamayan ödeme sayısını izle.

## Geri dönüş

Yeni kart oturumu açılışını trafik yönlendirmesiyle durdururken durum uç noktalarını ve mevcut ödeme görevini çalışır tut. Açık kayıtları incelerken provider ID, VoyHaven referansı ve prebook ID üzerinden eşleştir. Zaman aşımı tek başına yeni tahsilat veya iade gerekçesi değildir. Uygulamanın sadece rollback'e uyumlu sürümünü al ve frontend/backend sözleşmelerini eşleştir. Önceki production sürümü yeni takip alanlarını işlemiyorsa, açık oturumlar ve uyuşmazlıklar sonuçlanana kadar rollback'i durdur veya güncel salt-okuma uzlaştırmasını ayakta tut. MongoDB alanlarını ve indekslerini koru. Eski sır değerine dönmeden önce hangi kayıtların hangi etkin anahtarla yazıldığını doğrula. Önceki sürümü geri yüklemek için veritabanı snapshot'ını canlıya körlemesine restore etme.

## Nuitée ile teyit edilecekler

- VoyHaven otel SDK ve uçuş production prebook yanıtlarındaki Stripe intent kimliği, client secret, publishable key hesabı ve tutar/para birimi. Publishable-key GET yanıtındaki gerçek alanları sandbox ve production hesap yetkileriyle doğrula.
- Eski otel prebook kayıtlarının GET yanıtından PaymentIntent bilgisi alınabiliyor mu? Belgede bu alanların döneceği garantisi yok. Eşleşen bilgi çıkmazsa oturum doğrulanmamış olarak kalır.
- Uçuş prebook sorgusunda dönen rezervasyon kimliği ve aynı prebook için tekrar çağrı davranışı. Kullanılmış, süresi dolmuş veya taşıyıcı tarafından reddedilmiş prebook sonuçları.
- Otel ve uçuş için sonuca bağlanmamış rezervasyonlarda provizyonun kim tarafından ve ne zaman kaldırıldığı, tahsilattan sonra iadeyi kimin başlattığı, iade durumunu hangi hesap veya sağlayıcı uç noktasının gösterdiği. Nuitée izin vermeden Stripe yazma yetkisi, webhook kaydı veya otomatik iade ekleme.
- Hotel book çağrısı belirsiz ve clientReference sorgusu boşsa hangi operatör/sağlayıcı kaydı kesin sonuç verir? Üretimde bir çağrının başarılı olduğu varsayılmamalı.

[Otel rezervasyon dokümanı](https://docs.nuitee.com/docs/step-4-booking-a-room) · [Uçuş kesinleştirme dokümanı](https://docs.nuitee.com/reference/post_flights-bookings) · [Stripe iade listesi](https://docs.stripe.com/api/refunds/list)
