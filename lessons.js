// Ders içeriği: kelime havuzu, cümleler ve ders planı.
(function (root) {
  const words = (s) => [...new Set(s.trim().split(/\s+/))];

  const WORDS = words(`
al dal kal sal şal fal kas kaş aş aşk ada kafa kasa saka şaka sakal kalas dadı alaş laf saf halk hal hala haşlak gaga saha şahsi
iş kişi iki dil fil ilk diş dikiş adil sahil silgi ilgi bilgi gidiş kalk kaldı sil dilek kiraz hafif
el ele elli gel git gider ses eski sekiz deli deniz ders dede ekşi eşik eşek şeker leke ekle elde sade kale gece geç hedef
kış kız kısa sıkı ışık ıslak ısı ılık akıl asıl aşı dışı dışarı kadın kapı kalın yazı yarın yakın altı sarı kırk kırmızı sınıf sınav sıra sabır hızlı ayrı arı balık açık
ara araba arkadaş kar karar kara karşı ders dar er er erik eser fark fikir gerek güzel her herkes haber kere kere rahat resim radyo renk
su şu uğur uyku uzun kuş okul okur konu kutu kuru kuzu duş duru duvar dur durak dolu dost buz bulut bugün burun sıcak soğuk soru sonuç suç
at ata et tat taş tatil tarih tatlı taze tek tekrar telefon temiz tren tuz tuş yat yatak yeşil yer yemek yeni yıl yıldız yaş yaz yol yolcu yorgun yeter hayat hayal hayır ay ayak ayı ayna
o on ot oda oku orada orta otel otobüs olay oldu olarak son sokak salon sol spor para parça park pasta patates pazar peki pembe peynir pil pilav plan polis posta proje toprak kitap hesap cevap
dağ bağ yağ ağ ağaç ağız ağır ağrı ağustos eğer eğitim eğlence değer değil değişik değişiklik diğer doğa doğru doğum düğme düğün göğüs iğne ığdır kağıt kağan öğle öğrenci öğrenmek öğretmen yağmur yoğurt yoğun yiğit sağlık sağ sığ buğday beğen bağlantı boğaz çağ çoğu koğuş oğlan soğan tuğla uğraş
ün ülke ümit üç üst ütü üzüm üzgün gül gün güneş gürültü güç güçlü güven kül küçük kültür kürk mümkün müzik müdür müşteri mühendis türk türkçe tüm tür bütün büyük bülbül düz dün dünya düşük düşünce düşünmek süre süt sürpriz sürücü yüz yüzük yürek yürümek yüksek
var ver ev evet evli hava mavi sevgi sevinç seviye servis vakit vatan ve veya veri vişne kavun masa mor mutlu mutfak mektup mahalle makas makine marul merhaba mercimek meslek meyve misafir model
ne neden nerede nasıl nasip nane narin nefes nehir niye nokta not numara ben sen biz siz bir bin bina bisiklet bitki bilgisayar banka baba bahar bahçe bardak baş başka başarı başlangıç bavul bebek belki beyaz beş ben
can cam cami ceket cep cesur cevap ceviz ciddi cins cuma cumartesi gece hoca kocaman ocak pencere sadece tecrübe yüce amca acı acil acele
ön önce önemli önünde öneri örnek örtü ödev ödül özel özgür özür özet öykü ölçü ölçmek ömür dön döner dönüş dört göl göz gözlük gölge görev görmek görüntü görüş kök köy köprü köşe köpek söz sözlük sözcük bölüm bölge böyle böcek şöyle çözüm çözmek çöl
çay çam çanta çabuk çalışkan çalışma çalışıyorum çarşamba çarşı çatal çek çekiç çerçeve çeşme çevre çiçek çift çiftçi çikolata çilek çizgi çizmek çocuk çorba çorap çok çünkü için içmek geçmiş gerçek ağaç açmak açıklama saç seçim seçenek sonuç geçiş ilaç kaç koç maç parça süreç
zaman zar zarf zayıf zengin zeytin zil zincir ziyaret zor zemin az biraz beyaz havuz temiz domuz hazır hazırlık hazine kazak lezzet mezun
şarkı şans şehir şemsiye şeftali şimdi şimşek şirket şişe şoför şüphe şapka işlem işaret işçi yaşam yavaş kaşık kardeş barış alışveriş akşam aşağı değişim gelişme görüşme güneşli başlamak kuruluş paylaşmak
faks taksi boks aks saksı eksi matematik iksir sıfır fırın fırça fındık futbol fiyat fazla fener ifade jaluzi jeton jest japon jilet garaj bagaj ajan ajanda pijama
`);

  const COMMON = words(`bir ve bu için çok gibi daha kadar sonra ne ama olarak var ben sen değil şey zaman en iki her olan ile mi nasıl neden çünkü şimdi iyi yeni büyük küçük gün yıl insan iş ev yer söz göz el yol su hiç biraz önce böyle öyle şöyle hem ya da veya bile sadece bütün kendi başka aynı ilk son doğru güzel gerek lazım evet hayır belki bugün yarın dün akşam sabah lütfen teşekkür tamam peki olur gelir gider yapıyor geliyor gidiyor istiyorum biliyorum düşünüyorum görüyorum`);

  const LONG = words(`çalışıyorum değişiklik görüşmek güçlükle öğretmenlik düşünüyorum alışkanlık kütüphane müşterilerimiz ulaştırma özgürlük çözümleme yağmurluk gözlükçü arkadaşlık bilgisayarım güneşlenmek başlangıçta karşılaştırma öğrenciler şaşırtıcı büyükşehir üçüncü dördüncü sürdürülebilir ağırlık sığınmak çoğunlukla değerlendirme gerçekleştirmek yükseköğretim çağrışım`);

  const SENTENCES = [
    'Bugün hava çok güzel, biraz yürüyelim.',
    'Akşam yemeğinden sonra çay içtik.',
    'Yarın sabah erken kalkmam gerekiyor.',
    'Çocuklar bahçede top oynuyor.',
    'Işığı kapatmayı unutma lütfen.',
    'İşten çıkınca seni ararım.',
    'Kütüphane saat kaçta açılıyor?',
    'Öğretmenimiz bize yeni bir öykü okudu.',
    'Yağmur yağınca şemsiyemi evde unuttum.',
    'Ağaçların gölgesinde oturup dinlendik.',
    'Üç gündür aynı kitabı okuyorum.',
    'Şehrin gürültüsünden uzaklaşmak istiyorum.',
    'Çözümü bulmak için biraz düşünmeliyiz.',
    'Kardeşim İzmir\'de, ablam Iğdır\'da yaşıyor.',
    'Güneş doğmadan önce yola çıktık.',
    'Bu şarkıyı ilk kez duyuyorum!'
  ];

  const MESSAGES = [
    'Selam, nasılsın? Akşam müsait misin?',
    'Beş dakikaya oradayım, bekle lütfen.',
    'Tamamdır, yarın görüşürüz!',
    'Doğum günün kutlu olsun!',
    'Eve gelirken ekmek ve süt alır mısın?',
    'Şu an toplantıdayım, seni sonra arayacağım.',
    'Fotoğrafları gönderdim, ulaştı mı?',
    'Çok teşekkür ederim, eline sağlık.'
  ];

  const MAIL = [
    'Merhaba Ayşe Hanım, toplantı notlarını ekte gönderiyorum.',
    'Görüşlerinizi cuma gününe kadar paylaşabilir misiniz?',
    'Değişiklikleri yaptım, dosyanın son sürümünü kontrol edebilirsiniz.',
    'İlginiz için teşekkür eder, iyi çalışmalar dilerim.'
  ];

  const PARAGRAPHS = [
    ['Sabah pencereyi açtığımda sokak çok sessizdi.', 'Fırından gelen sıcak ekmek kokusu içeri doldu.', 'Çayı demledim, defterimi açtım ve günü planladım.', 'Küçük bir liste, büyük bir karmaşayı önlüyordu.'],
    ['Klavyede hızlanmanın sırrı acele etmemektir.', 'Parmaklar önce doğru yolu öğrenir, hız arkadan gelir.', 'Yanlış bastığın tuşa kızma, yalnızca yavaşla.', 'Her gün on dakika, haftada bir saatten daha değerlidir.'],
    ['Vapur iskeleden ayrılınca martılar peşimize takıldı.', 'Yaşlı bir adam simidini bölüp gökyüzüne doğru uzattı.', 'Çocuklar gülüştü, poyraz şapkaları uçurdu.', 'Karşı kıyıya vardığımızda kimse inmek istemedi.'],
    ['Köydeki evin arkasında yaşlı bir ceviz ağacı vardı.', 'Dedem gölgesine oturur, bize eski günleri anlatırdı.', 'Işıklar sönünce yıldızları tek tek sayardık.', 'Şimdi ne zaman ceviz görsem o bahçeye dönüyorum.']
  ];

  // Her ders aynı metni versin diye tohumlu rastgele üreteç.
  function rng(seed) {
    let a = seed * 2654435761 >>> 0;
    return () => {
      a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const BAD = /sik|am[ck]|göt|piç|yar[ar]k|^am$|meme|bok|orosp/;
  const only = (letters) => (w) => [...w].every((c) => letters.includes(c));

  function drill(fresh, pool, r, len = 34) {
    const out = [];
    let n = 0;
    while (n < len) {
      const size = 2 + Math.floor(r() * 3);
      let g = '';
      for (let i = 0; i < size; i++) {
        const src = r() < 0.6 ? fresh : pool;
        g += src[Math.floor(r() * src.length)];
      }
      if (BAD.test(g)) continue;
      out.push(g);
      n += size + 1;
    }
    return out.join(' ');
  }

  function shuffle(list, r) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function wordPages(list, r, pages = 4, len = 42) {
    const out = [];
    let bag = [];
    for (let p = 0; p < pages; p++) {
      let line = '';
      while (line.length < len) {
        if (!bag.length) bag = shuffle(list, r);
        line += (line ? ' ' : '') + bag.pop();
      }
      out.push({ text: line });
    }
    return out;
  }

  const units = [];
  const lessons = [];
  let unit;
  // pace: bölümün hız hedefi, ayarlardaki hedefin katı olarak (30 için 0.5 -> 15 kelime/dk)
  const startUnit = (title, note, pace) => units.push(unit = { title, note, pace, lessons: [] });
  function push(lesson) {
    const p = lesson.pages || [];
    lesson.id = lessons.length + 1;
    lesson.pace = unit.pace;
    // Yalnızca kutulu ve bilgi dersleri yıldız yerine onay alır.
    lesson.check = !!lesson.info || (p.length > 0 && p.every((x) => x.key || x.box));
    lessons.push(lesson);
    unit.lessons.push(lesson);
  }

  // add: ilk sürümden kalan dersler. Kayıt anahtarı eski ders numarasıdır; sıraları değişirse yıldızlar karışır.
  let legacy = 0;
  function add(title, art, letters, build) {
    const n = ++legacy;
    push({ key: String(n), title, art, letters, pages: build(rng(n)) });
  }
  // more: sonradan eklenen dersler. Anahtar bölüm ve başlıktan gelir.
  const names = {};
  function more(title, art, letters, build, extra = {}) {
    const base = units.length + '/' + title;
    names[base] = (names[base] || 0) + 1;
    const key = base + (names[base] > 1 ? '/' + names[base] : '');
    let seed = 7;
    for (const c of key) seed = (seed * 31 + c.charCodeAt(0)) % 1000003;
    push({ key, title, art, letters, pages: build ? build(rng(seed)) : null, ...extra });
  }

  const LEFT = 'qwertasdfgzxcvb';
  const RIGHT = 'yuıopğühjklşinmöç';
  const pair = (s) => [...s].join(s.length > 2 ? ' ' : ' ve ');
  let known = '';

  const info = (title, slides) => more(title, 'info', '', null, { info: slides });
  // Süreli pratik: süre dolana kadar yazılır, metin bilerek uzundur.
  function timed(title, list, fresh, extra) {
    const pool = known;
    more(title, 'watch', '', (r) => (list.length >= 8 ? wordPages(list, r, 14, 50) : Array.from({ length: 14 }, () => ({ text: drill(fresh, pool, r, 50) }))), { timed: 60, ...extra });
  }
  const NAMES = { balon: 'balloon', yagmur: 'rain', canavar: 'monster', yaris: 'race' };
  function game(title, type, letters = known, list) {
    const pool = known;
    const words = (list || WORDS.filter(only(pool))).filter((w) => w.length > 2 && w.length < 9);
    more('Oyun: ' + title, NAMES[type], '', (r) => [{ text: words.length >= 14 ? shuffle(words, r).slice(0, 80).join(' ') : drill(letters, letters, r, 160) }], { game: type, chars: letters });
  }
  function hands(where) {
    const pool = known;
    for (const [name, art, side] of [['Sol el', 'left', LEFT], ['Sağ el', 'right', RIGHT]]) {
      const mine = [...pool].filter((c) => side.includes(c)).join('');
      const list = WORDS.filter(only(mine)).filter((w) => w.length > 1);
      more(`${where}: ${name}`, art, '', (r) => (list.length >= 8 ? wordPages(list, r, 4) : [1, 2, 3, 4].map(() => ({ text: drill(mine, mine, r) }))));
    }
  }

  function teach(fresh, practice = true) {
    const keys = [...fresh];
    known += fresh;
    const pool = known;
    add((keys.length > 1 ? 'Tuşlar: ' : 'Tuş: ') + pair(fresh), 'box', fresh, (r) => [
      ...keys.map((k) => ({ key: k })),
      // Boşluk tuşu ilk derste tanıtılır.
      ...(fresh === 'fj' ? [{ key: ' ' }] : []),
      { box: true, text: drill(fresh, fresh, r, 24) },
      { box: true, text: drill(fresh, pool, r) },
      { box: true, text: drill(fresh, pool, r) }
    ]);
    const list = WORDS.filter(only(pool)).filter((w) => keys.some((k) => w.includes(k)));
    add('Tekrar: ' + pair(fresh), 'lens', '', (r) => [
      { text: drill(fresh, pool, r) },
      ...(list.length >= 5 ? wordPages(list, r, 3) : [1, 2, 3].map(() => ({ text: drill(fresh, pool, r) })))
    ]);
    if (practice) timed('Pratik: ' + pair(fresh), list, fresh);
  }
  function review(title) {
    const pool = known;
    const list = WORDS.filter(only(pool));
    add(title, 'lens', '', (r) => wordPages(list, r, 5));
  }
  const text = (title, art, letters, lines) => add(title, art, letters, () => lines.map((t) => ({ text: t })));
  const read = (title, level, line) => more(title, 'level', level, () => [{ text: line }]);
  const personal = () => more('Kişisel alıştırma', 'mix', '', null, { personal: true });

  startUnit('Temel Sıra', 'Parmakların ev konumu', 0.5);
  info('Klavyeyle tanışma', [
    ['video', 'Tuşla nedir, nasıl kullanılır?', 'Bir dakikalık tanıtımı izle, sonra derse başla.'],
    ['hands', 'On parmak, on görev', 'Her parmağın kendi tuşları var. Parmakların yerini öğrenince klavyeye bakmadan yazarsın.'],
    ['home', 'Parmakların evi', 'Sol elini a s d f, sağ elini j k l ş tuşlarının üstüne koy. Her tuştan sonra parmağın evine döner.'],
    ['bump', 'F ve J çıkıntısı', 'F ve J tuşlarında küçük birer çıkıntı var. Bakmadan evini bulmak için işaret parmaklarınla onları ara.']
  ]);
  teach('fj', false);
  teach('dk');
  game('fjdk', 'balon');
  teach('sl');
  teach('aş');
  timed('İlk 8 tuş', WORDS.filter(only(known)), known);
  game('İlk 8 tuş', 'balon');
  info('Doğru oturuş', [
    ['sit', 'Dik otur', 'Sırtın dik, omuzların gevşek, ayakların yerde olsun.'],
    ['wrist', 'Bilekler düz', 'Bileklerini masaya bastırma. Ellerin klavyenin üstünde hafifçe dursun.'],
    ['screen', 'Ekrana bak', 'Ekranın üst kenarı göz hizanda olsun. Gözün parmaklarda değil, yazıda kalsın.']
  ]);
  hands('Temel sıra');
  teach('gh');
  teach('i');
  review('Temel sıra tekrarı');
  game('Temel sıra', 'yagmur');

  startUnit('Üst Sıra', 'Ünlüler, ğ ve ü burada', 0.6);
  teach('eı');
  teach('ru');
  game('eıru', 'balon', 'eıru');
  teach('ty');
  hands('Üst sıra');
  info('Yavaş başla', [
    ['slow', 'Önce doğruluk', 'Hızlı yazıp geri silmek, yavaş ve doğru yazmaktan daha çok zaman alır.'],
    ['rhythm', 'Ritim tut', 'Tuşlara eşit aralıklarla bas. Kolay harfte hızlanıp zor harfte durma.'],
    ['break', 'Kısa çalış', 'Her gün 10 dakika, haftada bir saatten iyidir. Yorulunca mola ver.']
  ]);
  teach('op');
  game('Canavarla ilk karşılaşma', 'canavar');
  teach('ğü');
  review('Üst sıra tekrarı');
  timed('Üst sıra yarışı', WORDS.filter(only(known)), known);
  game('Üst sıra', 'yaris');

  startUnit('Alt Sıra', 'ö, ç ve noktalama tarafı', 0.7);
  teach('vm');
  teach('bn');
  game('vmbn', 'balon', 'vmbn');
  teach('cö');
  hands('Alt sıra');
  teach('zç');
  game('Alt sıra', 'yagmur');
  review('Bütün Türkçe harfler');
  add('Tuşlar: q w x', 'box', 'qwx', (r) => [
    ...[...'qwx'].map((k) => ({ key: k })),
    { box: true, text: drill('qwx', 'qwxase', r) },
    { box: true, text: 'web wifi show box taxi quiz relax windows' }
  ]);
  add('Tuşlar: nokta ve virgül', 'box', '.,', () => [
    { key: '.' },
    { key: ',' },
    { box: true, text: 'ev, okul, sokak, park, deniz, dağ.' },
    { box: true, text: 'geldim. gördüm. sevdim. döndüm.' },
    { box: true, text: 'elma, çilek, üzüm, kiraz aldım.' }
  ]);
  for (const [name, keys] of [['sol işaret', 'frtgvb'], ['sağ işaret', 'juyhnm'], ['sol orta', 'dec'], ['sağ orta', 'kıö'], ['sol yüzük', 'swx'], ['sağ yüzük', 'loç'], ['sol serçe', 'aqz'], ['sağ serçe', 'şpğüi']]) {
    // Parmak evinden çıkıp her tuşuna gider ve eve döner.
    more('Gezinti: ' + name, 'travel', '', (r) => [
      { box: true, text: [...keys.slice(1)].map((k) => keys[0] + k + keys[0]).join(' ') },
      { box: true, text: drill(keys, keys, r, 40) }
    ]);
  }
  game('Bütün harfler', 'canavar');
  personal();

  startUnit('Seviye 1', 'Kısa ve kolay metinler', 0.7);
  const L1 = [
    ['On parmak', 'on parmakla yazmak bir alışkanlıktır. ilk günlerde yavaş gelir, sonra parmakların yolu kendisi bulur.'],
    ['Aşağı bakma', 'gözün klavyeye kayarsa acele etme. ellerini temel sıraya koy, ekrana bak ve yeniden başla.'],
    ['Hata normaldir', 'herkes yanlış tuşa basar. önemli olan hangi harfte zorlandığını görmek ve ona biraz daha çalışmaktır.'],
    ['Mola ver', 'uzun süre yazınca ellerin yorulur. ayağa kalk, omuzlarını gevşet, parmaklarını yavaşça aç ve kapat.'],
    ['Kas hafızası', 'bisiklete binmek gibi, yazmak da tekrar ile öğrenilir. bir süre sonra harfleri düşünmeden bulursun.'],
    ['Dik otur', 'sırtını dik tut, ayaklarını yere bas. iyi bir oturuş hem seni yormaz hem de yazını hızlandırır.'],
    ['Ekran ayarı', 'ekran sana çok yakın olmasın. yazıları rahat okuyorsan ve boynun düz duruyorsa doğru yerdesin.'],
    ['Kendine güven', 'ilk derste iki harf biliyordun. şimdi bütün harfleri yazıyorsun. küçük adımlar büyük yol aldırır.'],
    ['Acele etme', 'hız bir hedef değil, sonuçtur. doğru yazmaya devam et, hız zamanla arkadan gelecek.'],
    ['Her gün biraz', 'her gün aynı saatte on dakika çalış. kısa ama düzenli çalışma en iyi sonucu verir.'],
    ['F ve J çıkıntısı', 'işaret parmaklarının altındaki küçük çizgiyi hisset. evini bulmak için klavyeye bakman gerekmez.'],
    ['Ritim tut', 'yağmur damlaları gibi eşit aralıklarla yaz. düzenli bir ritim, ani hızlanmalardan daha iyidir.']
  ];
  L1.forEach(([t, line], i) => {
    read(t, '1', line);
    if (i === 3) game('Kelime yağmuru', 'yagmur');
    if (i === 5) hands('Seviye 1');
    if (i === 7) game('Kelime yarışı', 'yaris');
  });
  timed('Bir dakika', COMMON, known);
  game('Kelime canavarı', 'canavar', known, COMMON);
  personal();

  startUnit('Türkçe Harf Atölyesi', 'İngilizce sitelerde çalışamadığın harfler', 0.8);
  for (const c of 'şğüöçıi') {
    const list = WORDS.filter((w) => w.includes(c));
    add(c + ' harfi', 'box', c, (r) => [
      { key: c },
      { box: true, text: drill(c, 'aeıioöuükltrsnmdy', r) },
      ...wordPages(list, r, 4)
    ]);
    if (c === 'ü') game('ş ğ ü', 'yagmur', 'şğü', WORDS.filter((w) => /[şğü]/.test(w)));
  }
  game('Türkçe harfler', 'balon', 'şğüöçıi');
  text('ı mı, i mi?', 'puzzle', '', ['kır kir sınır sinir kıl kil dış diş', 'ısı isim ılık ilik kış kişi ışık işlek', 'yakın yeni kısır kiriş sıkı sicil', 'ılık ilaç ısırık istek ıssız ikiz']);
  text('s mi, ş mi?', 'puzzle', '', ['as aş sal şal kas kaş bas baş tas taş', 'yas yaş kus kuş is iş ses şeş sen şen', 'sık şık sis şiş masa maşa asık aşık', 'savaş yavaş sıcak şapka sessiz şimşek']);
  text('c mi, ç mi?', 'puzzle', '', ['acı açı uç üç gece geç hac haç', 'can çan cam çam ucu uçu cay çay', 'koca koç gücü güçlü cilt çift', 'cuma çorba ceviz çevre ocak uçak']);
  text('o mu, ö mü?', 'puzzle', '', ['on ön ol öl bol böl kor kör', 'don dön sol söz kok kök ov öv', 'orman örnek oyun öykü koyu köy', 'son sönük çok çöl dokuz döküm']);
  text('u mu, ü mü?', 'puzzle', '', ['un ün uç üç kul kül tur tür', 'dun dün uzun üzüm kuru kürk sur sür', 'kurk kürek bulut bütün duruş düğün', 'uyku ülke yuva yüzük sucu sürücü']);
  text('g mi, ğ mi?', 'puzzle', '', ['gaz ağız dal dağ gel değil gir iğne', 'ağ ağa gaga dağ bagaj bağ gece eğer', 'göz göğüs gün düğün gol oğul', 'yangın yağmur bölge böğür gerek öğren']);
  add('Hepsi bir arada', 'lens', '', (r) => wordPages(WORDS.filter((w) => (w.match(/[şğüöçı]/g) || []).length > 1), r, 5));
  add('Uzun kelimeler', 'lens', '', (r) => wordPages(LONG, r, 5, 40));
  game('Uzun kelime canavarı', 'canavar', known, WORDS.filter((w) => w.length > 5 && /[şğüöçı]/.test(w)));
  personal();

  startUnit('Büyük Harfler', 'Shift tuşunu karşı elinle tut', 0.8);
  info('Shift nasıl tutulur?', [
    ['shift', 'Karşı eli kullan', 'Harfi hangi el yazıyorsa Shift’i öteki elin serçe parmağıyla tut.'],
    ['rhythm', 'Önce Shift', 'Shift’i basılı tut, harfe bas, sonra ikisini birden bırak.']
  ]);
  text('Sağ Shift', 'box', 'AS', ['Ali Ada Ece Efe Sera Defne Tuna', 'Ankara Edirne Sivas Tokat Rize', 'Bursa Van Denizli Zonguldak Giresun']);
  text('Sol Shift', 'box', 'KL', ['Nil Mert Ozan Jale Kaan Lale Umut', 'Ordu Muğla Konya Uşak Hatay Niğde', 'Yalova Kars Hakkari Malatya Kilis']);
  text('Büyük I ve İ', 'box', 'Iİ', ['Işık Isparta Irmak Iğdır Ilgaz', 'İzmir İstanbul İpek İnci İlker', 'Iğdır İzmir Isparta İstanbul', 'Irmak İpek Işık İnci Ilgaz İlker']);
  text('Büyük Ç Ğ Ö Ş Ü', 'box', 'ÇÖŞ', ['Çanakkale Çorum Çağla Çetin Çiçek', 'Ömer Özlem Özge Ödemiş Ören', 'Şule Şırnak Şanlıurfa Ümit Ünye Ülkü', 'DAĞ YAĞMUR ÇÖZÜM GÜNEŞ IŞIK İŞÇİ']);
  const CITIES = words('Ankara İzmir Bursa Adana Konya Samsun Trabzon Erzurum Van Muğla Aydın Rize Ordu Sinop Çorum Iğdır Isparta Uşak Kars Mersin Antalya Edirne Şırnak Ünye Ödemiş Kütahya Yalova Bolu');
  more('Pratik: Şehirler', 'watch', '', (r) => wordPages(CITIES, r, 14, 50), { timed: 60 });
  game('Şehir yarışı', 'yaris', known, CITIES);
  text('İlk cümleler', 'level', 'Aa', SENTENCES.slice(0, 6));

  startUnit('Sık Kalıplar', 'Türkçede en çok yazacağın ekler', 0.9);
  const ENDINGS = {
    'lar / ler': 'evler kitaplar günler yollar çocuklar kediler sözler ağaçlar insanlar işler dağlar gözler',
    'mak / mek': 'yazmak okumak gelmek gitmek bakmak görmek almak vermek sormak bilmek koşmak gülmek',
    'yor': 'geliyor gidiyor yazıyor okuyor bakıyor gülüyor soruyor biliyor koşuyor çalışıyor görüyor alıyor',
    'dı / di': 'geldi gitti yazdı okudu baktı gördü aldı verdi sordu bildi koştu güldü',
    'da / de': 'evde okulda yolda işte masada bahçede şehirde denizde kapıda elinde burada nerede',
    'dan / den': 'evden okuldan yoldan işten masadan bahçeden şehirden denizden kapıdan elinden buradan neden',
    'lık / lik': 'güzellik iyilik arkadaşlık kitaplık gözlük tuzluk çocukluk sağlık günlük başlık zorluk kolaylık',
    'cı / ci': 'kapıcı balıkçı yolcu sürücü gözlükçü öğrenci çiçekçi satıcı izleyici yazıcı simitçi okuyucu',
    'sız / siz': 'evsiz sessiz susuz tuzsuz sütsüz habersiz sınırsız güçsüz renksiz kusursuz hatasız sonsuz',
    'mış / miş': 'gelmiş gitmiş yazmış okumuş bakmış görmüş almış vermiş sormuş bilmiş koşmuş gülmüş'
  };
  Object.entries(ENDINGS).forEach(([t, w], i) => {
    more('Ek: ' + t, 'drum', '', (r) => wordPages(words(w), r, 4));
    if (i === 4) game('Ek yağmuru', 'yagmur', known, words(Object.values(ENDINGS).slice(0, 5).join(' ')));
  });
  game('Ek yarışı', 'yaris', known, words(Object.values(ENDINGS).join(' ')));
  personal();

  startUnit('Seviye 2', 'Okurken öğreten metinler', 1);
  const L2 = [
    ['Arılar', 'Arılar, buldukları çiçeklerin yerini öteki arılara dans ederek anlatır. Bal, kovanın kış yiyeceğidir.'],
    ['Güneş Sistemi', 'Güneş Sistemi\'nde sekiz gezegen vardır. En büyüğü Jüpiter, Güneş\'e en yakın olanı ise Merkür\'dür.'],
    ['Penguenler', 'Penguenler uçamaz ama çok iyi yüzer. İmparator penguenlerde yumurtayı kış boyunca baba ısıtır.'],
    ['Türk çayı', 'Türkiye\'de çay en çok Rize ve çevresinde yetişir. İnce belli bardak, çayın rengini güzel gösterir.'],
    ['Daktilo', 'Bilgisayardan önce mektuplar daktiloyla yazılırdı. Yanlış basılan bir harfi silmek hiç kolay değildi.'],
    ['Mavi balina', 'Mavi balina, dünyanın en büyük hayvanıdır. Buna karşın çoğunlukla çok küçük deniz canlılarıyla beslenir.'],
    ['Kapadokya', 'Kapadokya\'daki peri bacalarını rüzgar ve su biçimlendirdi. Sabahları gökyüzü balonlarla dolar.'],
    ['Kediler', 'Kediler günün büyük bölümünü uyuyarak geçirir. Bıyıkları, dar bir yerden geçip geçemeyeceklerini anlamalarına yardım eder.'],
    ['Astronotlar', 'Uzay istasyonundaki astronotlar bir günde yaklaşık on altı kez gün doğumu görür.'],
    ['Fotosentez', 'Bitkiler güneş ışığı, su ve karbondioksit kullanarak besin üretir. Bu sırada havaya oksijen verirler.'],
    ['Klavye düzeni', 'Türkçe F klavye, Türkçedeki harf sıklığına göre hazırlandı. Q klavye ise İngilizce düzenden uyarlandı.'],
    ['Kakao ağacı', 'Çikolatanın hammaddesi kakao, sıcak ve nemli ülkelerde yetişir. Meyveleri doğrudan ağacın gövdesinde büyür.']
  ];
  L2.forEach(([t, line], i) => {
    read(t, '2', line);
    if (i === 3) game('Hızlı yağmur', 'yagmur');
    if (i === 7) game('Büyük yarış', 'yaris');
  });
  game('Canavarın dönüşü', 'canavar');
  personal();

  startUnit('Rakamlar ve İşaretler', 'Türkçe Q yerleşimiyle', 0.7);
  text('Rakamlar 1 – 5', 'box', '15', ['1 2 3 4 5 11 22 33 44 55', '12 34 51 23 45 14 25 31', '1453 2154 3215 5341 4123']);
  text('Rakamlar 6 – 0', 'box', '60', ['6 7 8 9 0 66 77 88 99 00', '67 89 70 96 80 78 69 90', '6789 9078 8607 7960 6098']);
  game('Rakam balonları', 'balon', '1234567890');
  text('Tarih, saat, fiyat', 'lens', '', ['29 Ekim 1923, 23 Nisan 1920', 'Saat 09:45 ile 18:30 arası', 'Toplam 1.250 lira, 3 taksit', '14 Mart, 7. kat, 26 numara']);
  text('Soru, ünlem, kesme', 'box', '?!', ['Nasılsın? Neredesin? Geldin mi?', 'Harika! Yaşasın! Dikkat et!', 'Ankara\'da, İzmir\'den, Ayşe\'nin', 'Türkiye\'nin en uzun nehri hangisi?']);
  text('Diğer işaretler', 'box', '":', ['"Gel," dedi. "Seni bekliyorum."', 'Liste: elma; armut; kiraz.', 'Son gün (cuma) saat 17:00.', 'Ankara - İzmir / 2 kişi (gidiş)']);

  startUnit('Günlük Yazı', 'Gerçek hayatta yazdıkların', 1);
  text('Mesajlar', 'card', '', MESSAGES);
  text('Kısa e-posta', 'card', '', MAIL);
  text('Günlük cümleler', 'card', '', SENTENCES.slice(6));
  ['Sabah', 'Klavye', 'Vapur', 'Ceviz ağacı'].forEach((t, i) => text(t, 'level', '¶', PARAGRAPHS[i]));
  game('Günlük yarış', 'yaris', known, COMMON);

  startUnit('Seviye 3', 'En sık kullanılan kelimelerle hız', 1.3);
  for (let i = 1; i <= 5; i++) {
    add('Hız turu ' + i, 'level', '3', (r) => wordPages(i < 4 ? COMMON : [...COMMON, ...WORDS], r, 4 + i, 46));
    if (i === 2) game('Fırtına', 'yagmur', known, COMMON);
    if (i === 4) game('Son canavar', 'canavar');
  }
  more('Bir dakika: final', 'watch', '', (r) => wordPages([...COMMON, ...WORDS], r, 18, 50), { timed: 60 });
  game('Şampiyonluk yarışı', 'yaris', known, [...COMMON, ...WORDS]);
  personal();

  function weakLesson(chars) {
    const r = rng(Math.floor(Math.random() * 1e9) + 1);
    const letters = chars.filter((c) => /\p{L}/u.test(c));
    const scored = WORDS.map((w) => [w, letters.filter((c) => w.includes(c)).length]).filter((x) => x[1]);
    const best = shuffle(scored, r).sort((a, b) => b[1] - a[1]).slice(0, 45).map((x) => x[0]);
    const pages = [{ text: drill(chars.join(''), 'aeıiklrnt', r) }];
    if (best.length) pages.push(...wordPages(best, r, 4));
    else pages.push({ text: drill(chars.join(''), 'aeıiklrnt', r) });
    return { id: 'zayif', title: 'Zayıf harflerin: ' + chars.map((c) => c.toLocaleUpperCase('tr')).join(' '), icon: '◎', kind: 'kişisel', pages };
  }

  root.Dersler = { units, lessons, weakLesson };
})(typeof window === 'undefined' ? globalThis : window);
