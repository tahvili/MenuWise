// Generated SVG dish illustrations. Used whenever a dish has no photo files
// listed in dishes.json ("photos": []). Drawings are seeded by dish id, so the
// same dish always looks the same.

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n1 = (v) => Math.round(v * 10) / 10;

const TABLES = [
  { bg: '#E8D9C0', grain: '#D9C7A9' },
  { bg: '#6E4A30', grain: '#5E3E27' },
  { bg: '#2E3B3B', grain: '#263232' },
];

function makeCtx(seed, cx, cy, r) {
  const rand = rng(seed);
  const pt = (radius = r) => {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * radius;
    return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
  };
  const between = (a, b) => a + rand() * (b - a);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  return { rand, pt, between, pick, cx, cy, r };
}

/* ---------- Ingredient painters: each returns SVG markup ---------- */

const P = {
  noodles(c, color = '#EBC77E', wide = false) {
    let s = '';
    const count = wide ? 9 : 16;
    const w = wide ? 13 : 6;
    for (let i = 0; i < count; i++) {
      const [x, y] = c.pt(c.r * 0.85);
      const a = c.between(0, Math.PI * 2);
      const len = c.between(40, 80);
      const x2 = x + Math.cos(a) * len;
      const y2 = y + Math.sin(a) * len;
      const mx = (x + x2) / 2 + c.between(-25, 25);
      const my = (y + y2) / 2 + c.between(-25, 25);
      const d = `M${n1(x)} ${n1(y)} Q${n1(mx)} ${n1(my)} ${n1(x2)} ${n1(y2)}`;
      s += `<path d="${d}" stroke="${shade(color, -18)}" stroke-width="${w + 2}" fill="none" stroke-linecap="round"/>`;
      s += `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
      s += `<path d="${d}" stroke="${shade(color, 22)}" stroke-width="${wide ? 3 : 1.5}" fill="none" stroke-linecap="round" opacity=".7"/>`;
    }
    return s;
  },
  widenoodles(c, color) {
    return P.noodles(c, color || '#8B5A2E', true);
  },
  tofu(c, count = 6, fill = '#F2D49B', edge = '#D6A859') {
    let s = '';
    for (let i = 0; i < count; i++) {
      const [x, y] = c.pt(c.r * 0.75);
      const sz = c.between(18, 24);
      s += `<rect x="${n1(x - sz / 2)}" y="${n1(y - sz / 2)}" width="${n1(sz)}" height="${n1(sz)}" rx="4" fill="${fill}" stroke="${edge}" stroke-width="2.5" transform="rotate(${n1(c.between(0, 90))} ${n1(x)} ${n1(y)})"/>`;
    }
    return s;
  },
  tofufried(c) {
    return P.tofu(c, 10, '#DDA24B', '#B97A2C');
  },
  egg(c) {
    let s = '';
    for (let i = 0; i < 8; i++) {
      const [x, y] = c.pt(c.r * 0.8);
      s += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(c.between(6, 10))}" ry="${n1(c.between(4, 7))}" fill="#F8D85E" transform="rotate(${n1(c.between(0, 180))} ${n1(x)} ${n1(y)})"/>`;
      s += `<ellipse cx="${n1(x + 4)}" cy="${n1(y + 2)}" rx="4" ry="3" fill="#FFF6D8"/>`;
    }
    return s;
  },
  sprouts(c) {
    let s = '';
    for (let i = 0; i < 12; i++) {
      const [x, y] = c.pt(c.r * 0.8);
      const a = c.between(0, Math.PI * 2);
      s += `<path d="M${n1(x)} ${n1(y)} q${n1(Math.cos(a) * 10)} ${n1(Math.sin(a) * 10 - 6)} ${n1(Math.cos(a) * 22)} ${n1(Math.sin(a) * 22)}" stroke="#F5F2E2" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="3" fill="#E7E29A"/>`;
    }
    return s;
  },
  peanuts(c) {
    let s = '';
    for (let i = 0; i < 16; i++) {
      const [x, y] = c.pt(c.r * 0.8);
      s += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="4" ry="3" fill="${c.pick(['#C9955A', '#D8A86A', '#B9824A'])}"/>`;
    }
    return s;
  },
  cashews(c) {
    let s = '';
    for (let i = 0; i < 8; i++) {
      const [x, y] = c.pt(c.r * 0.75);
      s += `<path d="M${n1(x - 7)} ${n1(y)} a8 8 0 1 0 14 0" stroke="#E6C68C" stroke-width="7" fill="none" stroke-linecap="round" transform="rotate(${n1(c.between(0, 360))} ${n1(x)} ${n1(y)})"/>`;
    }
    return s;
  },
  lime(c) {
    const a = c.between(0, Math.PI * 2);
    const x = c.cx + Math.cos(a) * c.r * 0.82;
    const y = c.cy + Math.sin(a) * c.r * 0.82;
    const rot = n1((a * 180) / Math.PI + 90);
    return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot})"><path d="M-22 0 A22 22 0 0 0 22 0 Z" fill="#6DA83C"/><path d="M-18 0 A18 18 0 0 0 18 0 Z" fill="#D6EAA0"/><path d="M0 0 L-10 13 M0 0 L0 18 M0 0 L10 13" stroke="#B8D77A" stroke-width="1.5"/></g>`;
  },
  herbs(c, count = 10) {
    let s = '';
    for (let i = 0; i < count; i++) {
      const [x, y] = c.pt(c.r * 0.85);
      s += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="7" ry="3.5" fill="${c.pick(['#3E8E3E', '#5DAA4A', '#2F7A35'])}" transform="rotate(${n1(c.between(0, 180))} ${n1(x)} ${n1(y)})"/>`;
    }
    return s;
  },
  basil(c) {
    let s = '';
    for (let i = 0; i < 9; i++) {
      const [x, y] = c.pt(c.r * 0.8);
      const rot = n1(c.between(0, 360));
      s += `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot})"><path d="M-13 0 Q0 -10 13 0 Q0 10 -13 0Z" fill="${c.pick(['#2C6E31', '#367F3A'])}"/><path d="M-11 0 L11 0" stroke="#5EA35A" stroke-width="1.2"/></g>`;
    }
    return s;
  },
  chili(c, count = 3) {
    let s = '';
    for (let i = 0; i < count; i++) {
      const [x, y] = c.pt(c.r * 0.8);
      s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="5.5" fill="#F6E3C8" stroke="#D93A2B" stroke-width="3"/>`;
      s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="1.4" fill="#E9B44C"/>`;
    }
    return s;
  },
  greens(c) {
    let s = '';
    for (let i = 0; i < 6; i++) {
      const [x, y] = c.pt(c.r * 0.75);
      const rot = n1(c.between(0, 360));
      s += `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot})"><ellipse rx="15" ry="9" fill="#2F6B2F"/><ellipse rx="12" ry="6" fill="#3F8040"/><path d="M-14 0 L14 0" stroke="#9FC77E" stroke-width="3" stroke-linecap="round"/></g>`;
    }
    return s;
  },
  crispy(c) {
    let s = '';
    for (let i = 0; i < 26; i++) {
      const x = c.cx + c.between(-28, 28);
      const y = c.cy + c.between(-22, 22);
      const a = c.between(0, Math.PI);
      s += `<path d="M${n1(x)} ${n1(y)} q${n1(Math.cos(a) * 9)} ${n1(-6)} ${n1(Math.cos(a) * 18)} ${n1(Math.sin(a) * 6)}" stroke="${c.pick(['#D9A24E', '#C68D3A', '#E8BA62'])}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    }
    return s;
  },
  mushroom(c) {
    let s = '';
    for (let i = 0; i < 6; i++) {
      const [x, y] = c.pt(c.r * 0.75);
      const rot = n1(c.between(-40, 40));
      s += `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot})"><path d="M-12 0 A12 10 0 0 1 12 0 Z" fill="#9C7B58"/><rect x="-4" y="-1" width="8" height="12" rx="3" fill="#E2D2B8"/><path d="M-12 0 L12 0" stroke="#E2D2B8" stroke-width="2"/></g>`;
    }
    return s;
  },
  shrimp(c) {
    let s = '';
    for (let i = 0; i < 5; i++) {
      const [x, y] = c.pt(c.r * 0.72);
      const rot = n1(c.between(0, 360));
      s += `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot})"><path d="M-12 -4 A13 13 0 1 0 8 -10" stroke="#EE8556" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-12 -4 A13 13 0 1 0 8 -10" stroke="#F9C3A2" stroke-width="2" stroke-dasharray="3 5" fill="none"/><path d="M8 -10 l7 -5 l-1 8 z" fill="#E0663A"/></g>`;
    }
    return s;
  },
  springrolls(c) {
    let s = '';
    const rot = n1(c.between(-35, -20));
    for (let i = 0; i < 4; i++) {
      const y = c.cy - 48 + i * 30;
      const x = c.cx - 62 + (i % 2) * 8;
      s += `<g transform="rotate(${rot} ${c.cx} ${c.cy})"><rect x="${x}" y="${y}" width="112" height="28" rx="14" fill="#F4EFE4" stroke="#DCD3C2" stroke-width="2"/><path d="M${x + 12} ${y + 10} h88" stroke="#7DB55A" stroke-width="5" opacity=".55" stroke-linecap="round"/><path d="M${x + 16} ${y + 18} h80" stroke="#E98A3B" stroke-width="3" opacity=".5" stroke-linecap="round"/><path d="M${x + 20} ${y + 14} h70" stroke="#8C6A4E" stroke-width="3" opacity=".35" stroke-linecap="round"/></g>`;
    }
    return s;
  },
  sauce(c, color = '#B97A3A') {
    const x = c.cx + c.r * 0.62;
    const y = c.cy - c.r * 0.55;
    return `<circle cx="${n1(x + 3)}" cy="${n1(y + 4)}" r="31" fill="rgba(0,0,0,.12)"/><circle cx="${n1(x)}" cy="${n1(y)}" r="30" fill="#FBFAF6" stroke="#E5DED0" stroke-width="2"/><circle cx="${n1(x)}" cy="${n1(y)}" r="22" fill="${color}"/><ellipse cx="${n1(x - 7)}" cy="${n1(y - 7)}" rx="7" ry="4" fill="#fff" opacity=".25"/>`;
  },
  papaya(c) {
    let s = '';
    for (let i = 0; i < 50; i++) {
      const [x, y] = c.pt(c.r * 0.85);
      const a = c.between(0, Math.PI * 2);
      s += `<path d="M${n1(x)} ${n1(y)} q${n1(Math.cos(a) * 8)} ${n1(Math.sin(a) * 8 + 4)} ${n1(Math.cos(a) * 20)} ${n1(Math.sin(a) * 20)}" stroke="${c.pick(['#D3E7A4', '#C3DC8E', '#E2EFC0'])}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    }
    return s;
  },
  tomato(c) {
    let s = '';
    for (let i = 0; i < 6; i++) {
      const [x, y] = c.pt(c.r * 0.7);
      const rot = n1(c.between(0, 360));
      s += `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot})"><path d="M-13 0 A13 13 0 0 1 13 0 Z" fill="#E2553D"/><path d="M-9 -1 A9 9 0 0 1 9 -1 Z" fill="#F08A6E"/></g>`;
    }
    return s;
  },
  beans(c) {
    let s = '';
    for (let i = 0; i < 8; i++) {
      const [x, y] = c.pt(c.r * 0.7);
      s += `<rect x="${n1(x - 20)}" y="${n1(y - 4)}" width="40" height="8" rx="4" fill="${c.pick(['#5E9A3C', '#4E8A32'])}" transform="rotate(${n1(c.between(0, 180))} ${n1(x)} ${n1(y)})"/>`;
    }
    return s;
  },
  lettuce(c) {
    let s = '';
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + c.between(0, 1);
      const x = c.cx + Math.cos(a) * 40;
      const y = c.cy + Math.sin(a) * 40;
      s += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="50" ry="34" fill="#AFD274" stroke="#8DBB55" stroke-width="3" transform="rotate(${n1((a * 180) / Math.PI)} ${n1(x)} ${n1(y)})"/>`;
    }
    return s;
  },
  mince(c) {
    let s = '';
    for (let i = 0; i < 80; i++) {
      const [x, y] = c.pt(c.r * 0.6);
      s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(c.between(2.5, 5))}" fill="${c.pick(['#B78456', '#9C6B42', '#C99668'])}"/>`;
    }
    return s;
  },
  rice(c) {
    const x = c.cx - c.r * 0.35;
    const y = c.cy + c.r * 0.25;
    let s = `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="46" ry="40" fill="#FBF8F0" stroke="#ECE6D8" stroke-width="2"/>`;
    for (let i = 0; i < 30; i++) {
      s += `<ellipse cx="${n1(x + c.between(-36, 36))}" cy="${n1(y + c.between(-30, 30))}" rx="3.5" ry="1.6" fill="#EDE7D9" transform="rotate(${n1(c.between(0, 180))} ${n1(x)} ${n1(y)})"/>`;
    }
    return s;
  },
  potato(c) {
    return P.tofu(c, 7, '#EDCF74', '#CFA94A');
  },
  carrot(c) {
    let s = '';
    for (let i = 0; i < 8; i++) {
      const [x, y] = c.pt(c.r * 0.75);
      s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="8" fill="#E8803A" stroke="#D06A28" stroke-width="2"/>`;
    }
    return s;
  },
  chicken(c) {
    let s = '';
    for (let i = 0; i < 8; i++) {
      const [x, y] = c.pt(c.r * 0.7);
      s += `<path d="M${n1(x - 10)} ${n1(y - 6)} q10 -8 20 0 q4 10 -6 14 q-12 2 -14 -14z" fill="#E7C18D" stroke="#C99D62" stroke-width="2"/>`;
    }
    return s;
  },
  beef(c) {
    let s = '';
    for (let i = 0; i < 9; i++) {
      const [x, y] = c.pt(c.r * 0.72);
      s += `<rect x="${n1(x - 14)}" y="${n1(y - 5)}" width="28" height="10" rx="5" fill="#6B3A22" stroke="#4F2A17" stroke-width="1.5" transform="rotate(${n1(c.between(0, 180))} ${n1(x)} ${n1(y)})"/>`;
    }
    return s;
  },
  eggplant(c) {
    let s = '';
    for (let i = 0; i < 7; i++) {
      const [x, y] = c.pt(c.r * 0.7);
      s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="10" fill="#E4EBC4" stroke="#5F8F3A" stroke-width="3"/><circle cx="${n1(x)}" cy="${n1(y)}" r="3" fill="#C9D39A"/>`;
    }
    return s;
  },
  peppers(c) {
    let s = '';
    for (let i = 0; i < 8; i++) {
      const [x, y] = c.pt(c.r * 0.75);
      s += `<rect x="${n1(x - 12)}" y="${n1(y - 3)}" width="24" height="6" rx="3" fill="${c.pick(['#D8452F', '#4E8F37', '#E9A23B'])}" transform="rotate(${n1(c.between(0, 180))} ${n1(x)} ${n1(y)})"/>`;
    }
    return s;
  },
  friedrice(c, color = '#E5BF55') {
    let s = '';
    for (let i = 0; i < 260; i++) {
      const [x, y] = c.pt(c.r * 0.92);
      s += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="3.6" ry="1.8" fill="${c.pick([color, shade(color, 14), shade(color, -10)])}" transform="rotate(${n1(c.between(0, 180))} ${n1(x)} ${n1(y)})"/>`;
    }
    return s;
  },
  pineapple(c) {
    let s = '';
    for (let i = 0; i < 9; i++) {
      const [x, y] = c.pt(c.r * 0.75);
      s += `<path d="M${n1(x - 8)} ${n1(y + 6)} L${n1(x)} ${n1(y - 9)} L${n1(x + 8)} ${n1(y + 6)} Z" fill="#F7D24A" stroke="#E2B02C" stroke-width="2" stroke-linejoin="round" transform="rotate(${n1(c.between(0, 360))} ${n1(x)} ${n1(y)})"/>`;
    }
    return s;
  },
  fish(c) {
    const { cx, cy } = c;
    return `<g transform="rotate(-8 ${cx} ${cy})"><path d="M${cx + 95} ${cy} l38 -32 l-6 32 l6 32 z" fill="#B66A24"/><ellipse cx="${cx}" cy="${cy}" rx="105" ry="48" fill="#C9802F"/><ellipse cx="${cx - 8}" cy="${cy - 6}" rx="88" ry="34" fill="#D9963F"/>${[...Array(7)].map((_, i) => `<path d="M${cx - 50 + i * 18} ${cy - 30} q8 30 0 60" stroke="#B66A24" stroke-width="3" fill="none"/>`).join('')}<circle cx="${cx - 78}" cy="${cy - 10}" r="6" fill="#3A2A1C"/><path d="M${cx - 70} ${cy - 25} q60 20 140 -4" stroke="#D9462B" stroke-width="9" fill="none" stroke-linecap="round" opacity=".85"/><path d="M${cx - 60} ${cy + 8} q50 18 120 -2" stroke="#E2683A" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
  },
  stickyrice(c) {
    const x = c.cx - 22;
    const y = c.cy + 8;
    let s = `<ellipse cx="${x}" cy="${y}" rx="52" ry="46" fill="#FAF6EA" stroke="#EAE2CF" stroke-width="2"/>`;
    for (let i = 0; i < 40; i++) {
      s += `<ellipse cx="${n1(x + c.between(-42, 42))}" cy="${n1(y + c.between(-36, 36))}" rx="3.5" ry="1.6" fill="#ECE4D0" transform="rotate(${n1(c.between(0, 180))} ${n1(x)} ${n1(y)})"/>`;
    }
    return s;
  },
  mango(c) {
    let s = '';
    for (let i = 0; i < 6; i++) {
      const x = c.cx + 46 + i * 5;
      const y = c.cy - 40 + i * 16;
      s += `<path d="M${x - 30} ${y} q30 -16 60 0 q-30 14 -60 0z" fill="#F7B733" stroke="#E79A1A" stroke-width="2" transform="rotate(${-20 + i * 6} ${x} ${y})"/>`;
    }
    return s;
  },
  drizzle(c) {
    const x = c.cx - 22;
    const y = c.cy + 8;
    let s = `<path d="M${x - 40} ${y - 10} q20 -18 40 0 t40 0" stroke="#FFFBF0" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 18; i++) {
      s += `<ellipse cx="${n1(x + c.between(-40, 40))}" cy="${n1(y + c.between(-30, 30))}" rx="1.6" ry="1" fill="#3B2F25"/>`;
    }
    return s;
  },
  siderice() {
    return '';
  },
};

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt);
  const g = clamp(((n >> 8) & 255) + amt);
  const b = clamp((n & 255) + amt);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function vessel(type, base, cx, cy) {
  if (type === 'bowl') {
    return {
      under: `<circle cx="${cx + 8}" cy="${cy + 12}" r="116" fill="rgba(0,0,0,.22)"/><circle cx="${cx}" cy="${cy}" r="114" fill="#F1EBE0"/><circle cx="${cx}" cy="${cy}" r="114" fill="none" stroke="#D9CFBF" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="98" fill="${base || '#E39B3A'}"/><ellipse cx="${cx - 30}" cy="${cy - 40}" rx="40" ry="18" fill="#fff" opacity=".12"/>`,
      r: 92,
      clip: `<circle cx="${cx}" cy="${cy}" r="98"/>`,
    };
  }
  if (type === 'platter') {
    return {
      under: `<ellipse cx="${cx + 8}" cy="${cy + 12}" rx="172" ry="112" fill="rgba(0,0,0,.22)"/><ellipse cx="${cx}" cy="${cy}" rx="170" ry="110" fill="#F7F4EE" stroke="#DCD4C6" stroke-width="3"/><ellipse cx="${cx}" cy="${cy}" rx="146" ry="90" fill="#FFFFFF" opacity=".7"/>`,
      r: 90,
      clip: `<ellipse cx="${cx}" cy="${cy}" rx="160" ry="100"/>`,
    };
  }
  return {
    under: `<circle cx="${cx + 8}" cy="${cy + 12}" r="122" fill="rgba(0,0,0,.22)"/><circle cx="${cx}" cy="${cy}" r="120" fill="#F7F4EE" stroke="#DCD4C6" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="96" fill="#FFFFFF" opacity=".75"/>`,
    r: 92,
    clip: `<circle cx="${cx}" cy="${cy}" r="116"/>`,
  };
}

function sideRice(cx, cy, rand) {
  let s = `<circle cx="${cx + 5}" cy="${cy + 7}" r="50" fill="rgba(0,0,0,.2)"/><circle cx="${cx}" cy="${cy}" r="48" fill="#F1EBE0" stroke="#D9CFBF" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="38" fill="#FBF8F0"/>`;
  for (let i = 0; i < 24; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * 32;
    s += `<ellipse cx="${n1(cx + Math.cos(a) * d)}" cy="${n1(cy + Math.sin(a) * d)}" rx="3.4" ry="1.6" fill="#E9E2D2" transform="rotate(${n1(rand() * 180)} ${n1(cx + Math.cos(a) * d)} ${n1(cy + Math.sin(a) * d)})"/>`;
  }
  return s;
}

/**
 * Render a dish illustration as an SVG string.
 * variant 0..2 changes the table, angle and zoom, standing in for different diners' photos.
 */
export function dishArt(dish, variant = 0) {
  const art = dish.art || { vessel: 'plate', items: ['herbs'] };
  const table = TABLES[variant % TABLES.length];
  const seed = hash(`${dish.id}:${variant}`);
  const zoom = [1, 1.18, 1.08][variant % 3];
  const rot = [0, 28, -20][variant % 3];
  const cx = 200;
  const cy = 150;
  const v = vessel(art.vessel, art.base, cx, cy);
  const ctx = makeCtx(seed, cx, cy, v.r);
  const clipId = `clip-${dish.id}-${variant}`;

  let items = '';
  for (const item of art.items) {
    const [name, arg] = item.split(':');
    const fn = P[name];
    if (!fn) continue;
    const num = arg && /^\d+$/.test(arg) ? Number(arg) : undefined;
    items += fn(ctx, num !== undefined ? num : arg);
  }

  let grain = '';
  const r2 = rng(seed + 7);
  for (let i = 0; i < 9; i++) {
    const y = n1(r2() * 300);
    grain += `<path d="M0 ${y} Q200 ${n1(y + (r2() - 0.5) * 30)} 400 ${y}" stroke="${table.grain}" stroke-width="${n1(2 + r2() * 4)}" fill="none" opacity=".6"/>`;
  }
  const side = art.items.includes('siderice') ? sideRice(cx - 150, cy + 95, rng(seed + 3)) : '';

  return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs><clipPath id="${clipId}">${v.clip}</clipPath></defs><rect width="400" height="300" fill="${table.bg}"/>${grain}<g transform="translate(${cx} ${cy}) scale(${zoom}) rotate(${rot}) translate(${-cx} ${-cy})">${side}${v.under}<g clip-path="url(#${clipId})">${items}</g></g></svg>`;
}

/** A small paper-menu thumbnail for the "Reading menu" screen. */
export function menuThumb() {
  const lines = [];
  for (let i = 0; i < 9; i++) {
    const y = 58 + i * 16;
    lines.push(`<rect x="24" y="${y}" width="${70 + ((i * 37) % 50)}" height="6" rx="1" fill="#CBBDA5"/><rect x="146" y="${y}" width="18" height="6" rx="1" fill="#CBBDA5"/>`);
  }
  return `<svg viewBox="0 0 190 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><rect x="8" y="8" width="178" height="206" rx="2" fill="rgba(30,25,18,.18)"/><rect x="2" y="2" width="178" height="206" rx="2" fill="#FBF7EF" stroke="#1E1912" stroke-width="1.5"/><text x="91" y="34" text-anchor="middle" font-family="'Young Serif', Georgia, serif" font-size="17" fill="#1E1912">Baan Thai</text><rect x="58" y="42" width="66" height="1.5" fill="#1E1912"/>${lines.join('')}</svg>`;
}

export function logoMark(size = 56) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect x="2" y="2" width="60" height="60" rx="8" fill="#A3341B"/><path d="M12 32h40a20 18 0 0 1-40 0z" fill="#FBF7EF"/><rect x="22" y="50" width="20" height="4" rx="1" fill="#FBF7EF"/><path d="M30 26c-2-6 1-12 8-15 2-1 4 1 3 3-5 2-7 6-6 11z" fill="#FBF7EF"/><path d="M40 12c1-3 3-4 5-4" stroke="#FBF7EF" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`;
}
