# Tuşla

Türkçe Q klavyede on parmak yazmayı öğreten web uygulaması. 11 bölümde 177 ders, dört oyun, rozetler ve günlük hedef.

Kurulum gerekmez: `index.html` dosyasını tarayıcıda aç.

| Dosya | İçerik |
|---|---|
| `lessons.js` | Bölümler, dersler, kelime havuzları |
| `app.js` | Harita, ders akışı, sonuç ekranı, kayıt, ayarlar |
| `keyboard.js` | Klavye ve el çizimi |
| `oyun.js` | Balon Avı, Kelime Yağmuru, Canavar Savaşı, Kelime Yarışı |
| `art.js` | Ders kartı ve anlatım çizimleri |
| `analiz.js` | İzinli kullanım ölçümü (PostHog), bkz. [olcum-rehberi.md](olcum-rehberi.md) |
| `tanitim-*.mp4` | Tanıtım videosu, dört ayrı sesle |

İlerleme tarayıcıda (`localStorage`) saklanır. İlk 72 dersin kayıt anahtarı oluşturulma sırasına bağlıdır: `lessons.js` içindeki `add()` çağrılarının sırası değişirse eski yıldızlar yanlış derse geçer. Yeni dersler `more()` ile eklenir.
