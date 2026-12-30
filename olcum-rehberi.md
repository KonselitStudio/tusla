# Kullanım ölçümü

## Açmak için

1. [eu.posthog.com](https://eu.posthog.com) adresinde, Avrupa bölgesinde bir proje aç.
2. Proje ayarlarında istemci IP adreslerini saklamamayı seç ("Discard client IP data").
3. `analiz.js` dosyasının başındaki iki satırı doldur:
   - `ANAHTAR`: "Project token", `phc_` ile başlar. `phx_` ile başlayan kişisel anahtarı buraya yazma.
   - `SORUMLU`: izin metninde görünecek ad ve iletişim adresi.

İkisi de dolmadan izin sorulmaz ve veri toplanmaz. Bilgisayardan açılan dosyada ve `localhost` adresinde ölçüm hep kapalıdır; yayındaki sitede denemen gerekir.

## Olaylar

| Olay | Ne zaman | Başlıca bilgiler |
|---|---|---|
| `uygulama_acildi` | Sayfa açılınca | `yeni`, `biten_ders`, `seviye`, `seri`, `ekran` |
| `video_basladi`, `video_ilerledi`, `video_bitti` | Tanıtım videosu | `ses`, `yuzde` (25, 50, 75) |
| `video_sesi_secildi` | Ses değişince | `ses` |
| `ders_basladi` | Ders açılınca | `ders`, `ders_adi`, `bolum`, `tur` |
| `ders_bitti` | Sonuç ekranında | `yildiz`, `dogruluk`, `hiz`, `hedef_hiz`, `deneme`, `zor_harfler` |
| `ders_birakildi` | Ders bitmeden çıkınca | `gecen_sn`, `sekme_kapandi` |
| `sonraki_derse_gecti` | Sıradaki derse geçince | `yol`: `sayac`, `dugme`, `enter`, `tus` |
| `sayac_durduruldu` | Geri sayım durdurulunca | `neden` |
| `gunluk_hedef_tamam`, `rozet_kazanildi`, `seviye_atlandi` | Ödüllerde | `seri`, `rozet_adi`, `seviye` |

## Kurulacak grafikler

| Soru | PostHog grafiği |
|---|---|
| DAU / MAU | Trends: `uygulama_acildi`, benzersiz kullanıcı; günlük ve aylık. Oran için ikisini formülle böl |
| Geri dönenler | Retention: ilk kez `uygulama_acildi`, sonra `ders_bitti`; 1, 7, 30. gün |
| Nerede bırakıyorlar | Funnel: `uygulama_acildi` → `video_bitti` → `ders_bitti` (`ders` = 2) → `ders_bitti` (`ders` = 5) |
| En çok bırakılan ders | Trends: `ders_birakildi`, `ders_adi` kırılımı |
| Geçiş işe yarıyor mu | Trends: `sonraki_derse_gecti`, `yol` kırılımı; yanında `sayac_durduruldu` |

Rakamlar yalnızca izin verenleri kapsar, gerçek kullanıcı sayısı daha yüksektir.
