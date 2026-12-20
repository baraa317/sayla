/* رسومات قطع الملابس (تظهر للمنتج إذا ما إله صورة) */
window.ART = (() => {
  let uid = 0;
  const shapes = {
    tshirt: { d: 'M62 40 L86 28 Q100 46 114 28 L138 40 L176 76 L154 100 L140 88 L140 212 L60 212 L60 88 L46 100 L24 76 Z',
      extra: c => `<path d="M86 28 Q100 50 114 28" fill="none" stroke="${shade(c,-.25)}" stroke-width="4"/>` },
    shirt: { d: 'M62 38 L86 26 L100 40 L114 26 L138 38 L170 70 L180 192 L158 195 L146 92 L144 214 L56 214 L54 92 L42 195 L20 192 L30 70 Z',
      extra: c => `<path d="M86 26 L100 40 L92 58 Z M114 26 L100 40 L108 58 Z" fill="${shade(c,.18)}" stroke="${shade(c,-.25)}" stroke-width="1.5"/><line x1="100" y1="44" x2="100" y2="214" stroke="${shade(c,-.25)}" stroke-width="2"/>${[70,100,130,160,190].map(y=>`<circle cx="104" cy="${y}" r="2.6" fill="${shade(c,-.35)}"/>`).join('')}` },
    hoodie: { d: 'M60 46 L80 34 Q100 20 120 34 L140 46 L170 76 L180 196 L158 199 L146 96 L146 214 L54 214 L54 96 L42 199 L20 196 L30 76 Z',
      extra: c => `<path d="M76 40 Q100 4 124 40 Q118 66 100 68 Q82 66 76 40 Z" fill="${shade(c,-.12)}"/><path d="M84 44 Q100 26 116 44 Q110 58 100 59 Q90 58 84 44Z" fill="${shade(c,-.4)}"/><path d="M70 150 H130 L138 190 H62 Z" fill="${shade(c,-.1)}" stroke="${shade(c,-.25)}" stroke-width="1.5"/><path d="M94 66 v28 M106 66 v28" stroke="${shade(c,.4)}" stroke-width="2.5"/>` },
    jacket: { d: 'M60 36 L84 26 L100 30 L116 26 L140 36 L172 70 L182 196 L160 199 L148 94 L148 216 L52 216 L52 94 L40 199 L18 196 L28 70 Z',
      extra: c => `<path d="M84 26 L100 92 L100 216 M116 26 L100 92" fill="none" stroke="${shade(c,-.3)}" stroke-width="2.5"/><path d="M84 26 L74 66 L96 86 Z M116 26 L126 66 L104 86 Z" fill="${shade(c,.15)}" stroke="${shade(c,-.3)}" stroke-width="1.5"/><path d="M62 150 h24 M114 150 h24" stroke="${shade(c,-.3)}" stroke-width="2.5"/>` },
    pants: { d: 'M62 28 L138 28 L150 216 L112 216 L100 92 L88 216 L50 216 Z',
      extra: c => `<rect x="62" y="28" width="76" height="14" fill="${shade(c,-.15)}"/><path d="M100 42 V92" stroke="${shade(c,-.3)}" stroke-width="2"/><path d="M70 50 Q80 64 92 52 M130 50 Q120 64 108 52" fill="none" stroke="${shade(c,-.3)}" stroke-width="2"/>` },
    dress: { d: 'M82 30 L118 30 L124 72 Q116 92 128 102 L168 216 Q100 228 32 216 L72 102 Q84 92 76 72 Z',
      extra: c => `<path d="M82 30 L84 14 M118 30 L116 14" stroke="${shade(c,-.3)}" stroke-width="3"/><path d="M74 100 Q100 110 126 100" fill="none" stroke="${shade(c,-.3)}" stroke-width="3"/>` },
    skirt: { d: 'M66 56 L134 56 L168 206 Q100 218 32 206 Z',
      extra: c => `<rect x="66" y="48" width="68" height="14" rx="3" fill="${shade(c,-.15)}"/>${[0,1,2,3,4].map(i=>`<path d="M${80+i*10} 62 L${56+i*22} 210" stroke="${shade(c,-.18)}" stroke-width="1.5"/>`).join('')}` },
    abaya: { d: 'M80 22 L120 22 L150 58 L188 150 L164 162 L146 112 L162 226 L38 226 L54 112 L36 162 L12 150 L50 58 Z',
      extra: c => `<path d="M88 22 Q100 40 112 22" fill="none" stroke="${shade(c,.35)}" stroke-width="2.5"/><path d="M100 36 V226" stroke="${shade(c,.2)}" stroke-width="1.5"/>` },
    shoes: { d: 'M22 150 Q24 118 46 112 L86 104 Q104 96 118 112 L150 134 Q182 140 182 162 L182 172 L22 172 Z',
      extra: c => `<path d="M22 166 H182 V178 Q180 186 172 186 H30 Q22 186 22 178 Z" fill="#fafafa" stroke="#0002"/><path d="M80 110 L92 132 M94 104 L106 128 M108 108 L118 126" stroke="${shade(c,-.3)}" stroke-width="2.5"/><path d="M130 140 Q150 150 176 152" fill="none" stroke="${shade(c,-.2)}" stroke-width="2"/>` },
    bag: { d: 'M40 96 L160 96 L170 210 Q170 216 164 216 L36 216 Q30 216 30 210 Z',
      extra: c => `<path d="M70 96 Q70 40 100 40 Q130 40 130 96" fill="none" stroke="${shade(c,-.25)}" stroke-width="7"/><path d="M40 96 L160 96 L156 132 Q100 146 44 132 Z" fill="${shade(c,-.12)}"/><rect x="92" y="124" width="16" height="14" rx="3" fill="#d9b25a"/>` }
  };

  function shade(hex, p) {
    let h = String(hex || '#999').replace('#', '');
    if (h.length === 3) h = h.split('').map(x => x + x).join('');
    const n = parseInt(h, 16); if (isNaN(n)) return hex;
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = p < 0 ? 0 : 255, a = Math.abs(p);
    r = Math.round(r + (t - r) * a); g = Math.round(g + (t - g) * a); b = Math.round(b + (t - b) * a);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function inner(type, color) {
    const s = shapes[type] || shapes.tshirt, c = /^#[0-9a-f]{3,6}$/i.test(color) ? color : '#8c8d91', id = 'cl' + (++uid);
    return `<defs><clipPath id="${id}"><path d="${s.d}"/></clipPath></defs>
      <ellipse cx="100" cy="226" rx="70" ry="7" fill="#0000001c"/>
      <path d="${s.d}" fill="${c}" stroke="${shade(c,-.3)}" stroke-width="1.5" stroke-linejoin="round"/>
      <g clip-path="url(#${id})"><rect x="100" y="0" width="120" height="240" fill="#000" opacity=".09"/><rect x="0" y="0" width="34" height="240" fill="#fff" opacity=".12"/></g>
      ${s.extra(c)}`;
  }
  const svg = (type, color) => `<svg viewBox="0 0 200 240" role="img" aria-hidden="true">${inner(type, color)}</svg>`;

  // رف ملابس للواجهة
  function rack() {
    const items = [['jacket','#b88a56'],['dress','#f2b33d'],['shirt','#f4f1ec'],['hoodie','#2b3b5e']];
    const w = 520, gap = 118;
    const hangers = items.map(([t, c], i) => {
      const x = 44 + i * gap;
      return `<g transform="translate(${x} 70)"><path d="M58 0 q0 -14 10 -14 q10 0 10 10 M68 4 L28 26 H108 Z" fill="none" stroke="#f3d9e0" stroke-width="3" stroke-linejoin="round"/><g transform="translate(-4 18) scale(.72)">${inner(t, c)}</g></g>`;
    }).join('');
    return `<svg viewBox="0 0 ${w} 400" aria-hidden="true">
      <circle cx="400" cy="120" r="150" fill="#ffffff10"/><circle cx="120" cy="330" r="110" fill="#ffffff0a"/>
      <rect x="20" y="46" width="${w-40}" height="9" rx="4.5" fill="#f3d9e0"/>
      <rect x="28" y="50" width="8" height="350" fill="#d9b6c0"/><rect x="${w-36}" y="50" width="8" height="350" fill="#d9b6c0"/>
      ${hangers}
      <rect x="0" y="388" width="${w}" height="12" fill="#4f0b21"/>
    </svg>`;
  }
  return { svg, rack, types: Object.keys(shapes), paths: Object.fromEntries(Object.entries(shapes).map(([k, v]) => [k, v.d])) };
})();
