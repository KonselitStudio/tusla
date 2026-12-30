// Kullanım ölçümü (PostHog, Avrupa sunucusu). Yalnızca izin veren kullanıcıdan, yalnızca aşağıda adı geçen olaylar gider.
(function () {
  // ---------- Yayından önce doldurulacaklar ----------
  const ANAHTAR = ''; // PostHog "Project token"; phc_ ile başlar, sayfada görünmesi sorun değildir
  const SORUMLU = ''; // izin metninde görünen kişi/şirket ve iletişim adresi
  // İkisi de dolmadan izin sorulmaz ve hiçbir veri toplanmaz. Bilgisayardan açılan dosyada da ölçüm kapalıdır.

  const ADRES = 'https://eu.i.posthog.com/i/v1/analytics/events';
  const DEPO = 'tusla-olcum';
  const EN_COK = 200; // çevrimdışıyken bekleyebilecek olay sayısı
  const acik = /^https?:$/.test(location.protocol) && !/^(localhost|127\.|\[::1\])/.test(location.hostname);
  const hazir = acik && ANAHTAR.startsWith('phc_') && SORUMLU !== '' && !navigator.globalPrivacyControl;

  let d = {}; // { izin, id, sira }
  const oku = () => { try { d = JSON.parse(localStorage.getItem(DEPO) || '{}') || {}; } catch { d = {}; } };
  const yaz = () => { try { localStorage.setItem(DEPO, JSON.stringify(d)); } catch { /* kayıt kapalı */ } };
  if (hazir) oku();

  // Zaman sıralı rastgele numara (UUIDv7)
  function numara() {
    const b = crypto.getRandomValues(new Uint8Array(16));
    let t = Date.now();
    for (let i = 5; i >= 0; i--) { b[i] = t % 256; t = Math.floor(t / 256); }
    b[6] = (b[6] & 15) | 112;
    b[8] = (b[8] & 63) | 128;
    return [...b].map((x) => x.toString(16).padStart(2, '0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');
  }
  const oturum = numara();

  let zaman = null;
  let giden = false;
  let istek = null; // yanıt alınana kadar aynı paket aynı numarayla yeniden denenir
  function olay(ad, bilgi = {}) {
    if (!hazir || d.izin !== true) return;
    (d.sira ||= []).push({
      event: ad, uuid: numara(), distinct_id: d.id, timestamp: new Date().toISOString(), session_id: oturum,
      options: { process_person_profile: false },
      properties: { ...bilgi, $geoip_disable: true }
    });
    d.sira = d.sira.slice(-EN_COK);
    yaz();
    zaman ||= setTimeout(gonder, 3000);
  }

  async function gonder() {
    clearTimeout(zaman);
    zaman = null;
    if (giden || d.izin !== true || !d.sira?.length) return;
    giden = true;
    istek ||= { no: numara(), deneme: 0, paket: d.sira.slice(0, 50) };
    istek.deneme++;
    const { no, deneme, paket } = istek;
    const simdi = new Date().toISOString();
    let bekle = 0;
    try {
      const r = await fetch(ADRES, {
        method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
        headers: { Authorization: 'Bearer ' + ANAHTAR, 'Content-Type': 'application/json', 'PostHog-Sdk-Info': 'tusla-web/1.0.0', 'PostHog-Request-Id': no, 'PostHog-Attempt': String(deneme), 'PostHog-Request-Timestamp': simdi },
        body: JSON.stringify({ created_at: simdi, batch: paket })
      });
      if (r.status === 408 || r.status === 429 || r.status >= 500) throw new Error(r.status);
      // Kabul edilen ya da kalıcı olarak reddedilen paket sıradan çıkar.
      const sonuc = r.ok ? (await r.json().catch(() => ({}))).results || {} : {};
      const bitti = new Set(paket.map((x) => x.uuid).filter((u) => sonuc[u]?.result !== 'retry'));
      if (d.sira) { d.sira = d.sira.filter((x) => !bitti.has(x.uuid)); yaz(); }
      istek = null;
      bekle = bitti.size ? 3000 : 60000;
    } catch { bekle = Math.min(300000, 5000 * 2 ** deneme); }
    giden = false;
    if (d.sira?.length) zaman ||= setTimeout(gonder, bekle);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) gonder(); });

  function izinVer(evet) {
    if (!hazir) return;
    if (evet && d.izin === true) return;
    // Vazgeçince numara ve bekleyen olaylar silinir.
    istek = null;
    d = evet ? { izin: true, id: numara(), sira: [] } : { izin: false };
    yaz();
    if (evet) window.dispatchEvent(new Event('olcum-acildi'));
  }

  const guvenli = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const AYRINTI = `<h2>Hangi bilgiler paylaşılır?</h2>
    <p><b>Paylaşılan:</b> açtığın, bitirdiğin ve yarım bıraktığın dersler, derste geçen süre, yıldız, hız, doğruluk, en çok zorlandığın üç harf, seviyen, rozetlerin ve günlük serin, izlediğin tanıtım videosu, ekranının geniş mi dar mı olduğu ve bu tarayıcıya verilen rastgele bir numara.</p>
    <p><b>Paylaşılmayan:</b> adın, e-postan, yazdığın metin ve konumun.</p>
    <p><b>Neden:</b> hangi dersin zor geldiğini ve nerede bırakıldığını görüp uygulamayı düzeltmek için. Reklam için kullanılmaz.</p>
    <p><b>Nerede:</b> veriler PostHog’un Avrupa Birliği’ndeki sunucularında işlenir. Bağlantı sırasında IP adresin PostHog’a ulaşır.</p>
    <p><b>Vazgeçmek:</b> Ayarlar’dan istediğin an kapatabilirsin. Kapatınca bu tarayıcıdaki numara silinir.</p>
    <p><b>Sorumlu:</b> ${guvenli(SORUMLU)}</p>`;
  function ayrinti() {
    const p = document.createElement('dialog');
    p.className = 'olcum-ayrinti';
    p.innerHTML = `${AYRINTI}<form method="dialog" class="actions"><button class="primary">Tamam</button></form>`;
    p.onclose = () => p.remove();
    document.body.append(p);
    p.showModal();
  }

  function sor() {
    if (!hazir || d.izin !== undefined) return;
    const e = document.createElement('aside');
    e.className = 'olcum';
    e.setAttribute('aria-label', 'Kullanım verisi izni');
    e.innerHTML = `<p><b>Tuşla’yı geliştirmemize yardım eder misin?</b> Hangi derslerin zor geldiğini görmek için adın olmadan kullanım verisi toplamak istiyoruz. Hayır dersen her şey aynı çalışır. <button class="link">Ayrıntılar</button></p>
      <div><button data-izin="hayir">Hayır</button><button data-izin="evet">Evet, paylaş</button></div>`;
    e.querySelector('.link').onclick = ayrinti;
    e.querySelectorAll('[data-izin]').forEach((b) => { b.onclick = () => { e.remove(); izinVer(b.dataset.izin === 'evet'); }; });
    document.body.append(e);
  }

  window.Olcum = { olay, sor, izinVer, ayrinti, get hazir() { return hazir; }, get izin() { return d.izin === true; } };
})();
