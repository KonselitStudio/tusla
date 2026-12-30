// Ders kartlarının ve bilgi sayfalarının çizimleri. Renkler style.css'teki .art sınıflarından gelir.
(function () {
  const CLOUD = '<path class="dash" d="M8 22h14M60 14h16M4 34h12M66 30h14M12 46h10M62 44h16"/><path class="thin1" d="M14 12l3 3M17 12l-3 3"/><circle class="thin1" cx="70" cy="52" r="1.6"/>';
  const PALM = 'M30 38V17a3.5 3.5 0 0 1 7 0v13V12a3.5 3.5 0 0 1 7 0v18V15a3.5 3.5 0 0 1 7 0v17V22a3.5 3.5 0 0 1 7 0v20c0 10-6 17-15 17-7 0-11-3-14-9l-7-12c-2-4 3-6 5-3z';
  const PLAY = '<circle class="blank" cx="58" cy="50" r="8"/><path class="dark" d="M55.5 46v8l6.5-4z"/>';
  const label = (t, x, y, size, cls = 'word1') => `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${t.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
  const D = {
    box: (t) => `${label(t, 42, 25, t.length > 2 ? 18 : 21)}<path class="blank" d="M22 36h40v21l-20 5-20-5z"/><path class="fill" d="M42 41l20-5v21l-20 5z"/><path class="blank" d="M22 36l-8 7 20 5 8-7zM62 36l8 7-20 5-8-7z"/><path class="thin1" d="M22 36l20-6 20 6"/>`,
    lens: () => '<path class="thick" d="M36 42L22 56"/><circle class="blank thickline" cx="46" cy="30" r="16"/><path class="thin1" d="M37 27a10 10 0 0 1 8-7"/>',
    watch: () => '<path class="thin1" d="M42 14V8M36 7h12M60 19l4-4"/><circle class="blank thickline" cx="42" cy="37" r="22"/><path class="thin1" d="M42 19v3M42 52v3M24 37h3M57 37h3"/><path class="dark" d="M40 39l2-15 2 15a2 2 0 0 1-4 0z"/>',
    balloon: () => '<path class="fill" d="M42 6c13 0 20 9 20 19 0 9-8 17-13 25H35C30 42 22 34 22 25 22 15 29 6 42 6z"/><path class="deep" d="M42 6c5 0 8 9 8 19s-3 19-5 25h-6c-2-6-5-15-5-25S37 6 42 6z"/><path class="thin1" d="M42 6v44M36 50l1 5M48 50l-1 5"/><rect class="dark" x="36" y="55" width="12" height="7" rx="2"/>',
    rain: () => `<path class="blank" d="M20 28a10 10 0 0 1 4-19 14 14 0 0 1 27-1 10 10 0 0 1 11 19z"/>${label('a', 26, 42, 12)}${label('b', 42, 50, 12)}${label('c', 57, 41, 12)}<path class="dash" d="M26 28v4M42 28v10M57 28v3"/><path class="fill" d="M12 62v-6h8v-4h7v6h9v-5h8v4h10v-7h8v8h10v4z"/>`,
    monster: () => '<path class="deep" d="M25 22l-5-13 12 6zM59 22l5-13-12 6z"/><path class="fill" d="M42 12c15 0 21 11 21 25s-7 23-21 23-21-9-21-23 6-25 21-25z"/><circle class="blank" cx="34" cy="30" r="5.5"/><circle class="blank" cx="50" cy="30" r="5.5"/><circle class="dark" cx="35" cy="31" r="2.5"/><circle class="dark" cx="49" cy="31" r="2.5"/><path class="blank" d="M32 43q10 7 20 0l-2 5q-8 5-16 0z"/>',
    race: () => '<path class="dash" d="M4 30h14M8 38h10M2 46h12"/><path class="fill" d="M18 46c0-6 4-8 10-9l9-9c2-2 5-3 8-3h9c4 0 6 1 9 4l6 7c7 1 10 4 10 10z"/><path class="blank" d="M39 35l6-6h7v6zM56 29h2c2 0 4 1 5 2l3 4H56z"/><circle class="dark" cx="32" cy="47" r="6"/><circle class="dark" cx="65" cy="47" r="6"/><path class="thin1" d="M12 54h64"/>',
    left: () => `<g transform="matrix(-1 0 0 1 84 0)"><path class="blank thickline" d="${PALM}"/></g>`,
    right: () => `<path class="blank thickline" d="${PALM}"/>`,
    travel: () => '<rect class="blank thickline" x="21" y="14" width="42" height="42" rx="4"/><path class="bold1" d="M31 24l22 22M53 24L31 46M31 30v-6h6M53 30v-6h-6M31 40v6h6M53 40v6h-6"/>',
    info: () => `<path class="blank thickline" d="M42 18c-6-5-14-6-22-5v36c8-1 16 0 22 5 6-5 14-6 22-5V13c-8-1-16 0-22 5z"/><path class="thin1" d="M42 18v36M26 22c4 0 7 0 10 2M26 30c4 0 7 0 10 2M48 24c3-2 6-2 10-2"/>${PLAY}`,
    level: (t) => `<path class="dash" d="M4 24h18M10 34h12M2 44h16"/><path class="bold1" d="M26 18h16c12 0 21 8 21 19 0 6-2 10-5 13"/><path class="thick" d="M20 54h28"/>${label(t, 43, 45, 22)}<path class="deep" d="M64 40l-6 11h5l-2 9 8-12h-5l3-8z"/>`,
    puzzle: () => '<path class="blank" d="M22 14h17v5a4 4 0 1 1 0 8v8h-6a4 4 0 1 0-6 0h-5z"/><path class="dark" d="M43 12h19v18h-6a4 4 0 1 1-8 0h-5v-5a4 4 0 1 0 0-6z"/><path class="fill" d="M22 40h5a4 4 0 1 0 6 0h6v5a4 4 0 1 1 0 7v8H22z"/><path class="deep" d="M43 36h7a4 4 0 1 0 6 0h6v24H43v-7a4 4 0 1 0 0-9z"/>',
    drum: () => '<path class="bold1" d="M26 8l16 16M60 8L44 24"/><path class="fill" d="M20 28v20c0 6 10 11 22 11s22-5 22-11V28z"/><path class="deep" d="M27 34v21l6 2V37zM39 38v21h6V38zM51 37v20l6-2V34z"/><ellipse class="blank" cx="42" cy="28" rx="22" ry="9"/>',
    mix: () => '<rect class="blank thickline" x="24" y="10" width="34" height="44" rx="3"/><path class="thin1" d="M31 20h20M31 27h20M31 34h20M31 41h10"/><circle class="blank" cx="58" cy="50" r="10"/><path class="thin1" d="M52 47h3l6 7h3M52 54h3l6-7h3M62 45l2 2-2 2M62 52l2 2-2 2"/>',
    card: () => `<rect class="fill" x="22" y="10" width="42" height="34" rx="3"/><rect class="blank thickline" x="18" y="16" width="46" height="36" rx="3"/>${label('abç', 41, 40, 17)}`
  };
  const card = (kind, t = '') => `<svg class="art" viewBox="0 0 84 66" aria-hidden="true">${kind === 'level' || kind === 'race' ? '' : CLOUD}${D[kind](t)}</svg>`;

  // Bilgi sayfaları (home, hands, bump, shift gerçek klavye çizimiyle gösterilir)
  const SCENES = {
    sit: '<path class="bold1" d="M150 60h70M210 60v90M138 34h42v26h-42zM70 78v44h40v30M62 60v62h12"/><circle class="fill" cx="82" cy="34" r="14"/><path class="thick" d="M82 50v46M82 62l30 6 34-10M82 96h30v44"/>',
    wrist: '<path class="bold1" d="M20 122h220M130 104h96v18h-96z"/><path class="fill" d="M20 74c40-4 70-4 96 2 20-6 40 0 56 20l-6 6c-16-10-30-10-46-4-34 2-66 2-100 0z"/><path class="dash" d="M20 86h180"/>',
    screen: '<rect class="blank thickline" x="130" y="30" width="100" height="70" rx="5"/><path class="bold1" d="M180 100v24M156 124h48M146 50h66M146 64h50M146 78h60"/><circle class="fill" cx="50" cy="52" r="20"/><circle class="dark" cx="60" cy="50" r="3"/><path class="dash" d="M72 50h54"/>',
    slow: '<path class="fill" d="M70 104c0-36 28-54 60-54s60 18 60 54z"/><path class="bold1" d="M100 104l10-30h40l10 30M110 74l-14-14M150 74l14-14"/><path class="deep" d="M190 96c4-20 32-20 34-2 0 8-6 12-14 12h-20zM86 104h20v14H86zM154 104h20v14h-20z"/><circle class="dark" cx="212" cy="90" r="2.5"/><path class="bold1" d="M40 120h190"/>',
    rhythm: '<path class="thick" d="M50 100V60M80 100V60M110 100V60M140 100V60M170 100V60M200 100V60"/><path class="dash" d="M30 46h190M30 114h190"/>',
    break: '<path class="blank thickline" d="M84 60h70v36c0 16-10 24-24 24h-22c-14 0-24-8-24-24z"/><path class="bold1" d="M154 70h12c14 0 14 28 0 28h-12M70 128h98M102 46c-6-8 6-12 0-22M122 46c-6-8 6-12 0-22"/>'
  };
  const scene = (id) => (SCENES[id] ? `<svg class="art scene" viewBox="0 0 250 150" aria-hidden="true">${SCENES[id]}</svg>` : null);

  // Haritanın arkasındaki manzara
  const LAND = `<svg class="land" viewBox="0 0 1600 760" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle class="h1" cx="1130" cy="470" r="270"/><path class="h2" d="M0 620c160-90 300-70 430 0 120-120 330-130 470-10 160-120 420-150 700 20v130H0z"/>
    <path class="h3" d="M0 700c220-70 420-40 600 10 260-80 620-90 1000-20v70H0z"/>
    <path class="puff" d="M1180 640c10-40 60-50 80-20 30-50 110-40 116 14 30-6 54 10 60 26h-290c4-14 18-22 34-20zM260 300c8-26 40-30 54-12 20-30 70-24 74 10 20-4 36 6 40 18H236c2-10 12-18 24-16z"/></svg>`;
  window.Cizim = { card, scene, LAND };
})();
