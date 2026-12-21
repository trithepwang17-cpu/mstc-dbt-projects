function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export interface CoverOptions {
  code: string;
  title: string;
  category: string;
  palette: 'navy' | 'teal' | 'indigo' | 'amber' | 'emerald' | 'rose';
  variant?: number;
}

const PALETTES: Record<CoverOptions['palette'], { bg1: string; bg2: string; accent: string; pill: string }> = {
  navy: { bg1: '#0f294a', bg2: '#1e40af', accent: '#38bdf8', pill: '#0284c7' },
  teal: { bg1: '#0f2f38', bg2: '#0d9488', accent: '#5eead4', pill: '#0f766e' },
  indigo: { bg1: '#1e1b4b', bg2: '#4338ca', accent: '#a5b4fc', pill: '#4f46e5' },
  amber: { bg1: '#3b1d0a', bg2: '#b45309', accent: '#fcd34d', pill: '#d97706' },
  emerald: { bg1: '#062c22', bg2: '#059669', accent: '#6ee7b7', pill: '#047857' },
  rose: { bg1: '#3b0a20', bg2: '#be123c', accent: '#fda4af', pill: '#e11d48' },
};

export function createProjectCoverSvg({ code, title, category, palette, variant = 0 }: CoverOptions): string {
  const p = PALETTES[palette];
  const shortTitle = title.length > 42 ? `${title.slice(0, 42)}...` : title;
  const cx = 640 + (variant % 3) * 45;
  const cy = 140 + (variant % 2) * 50;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${p.bg1}"/>
        <stop offset="100%" stop-color="${p.bg2}"/>
      </linearGradient>
      <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="800" height="450" fill="url(#g)"/>
    <rect width="800" height="450" fill="url(#grid)"/>
    <circle cx="${cx}" cy="${cy}" r="180" fill="${p.accent}" fill-opacity="0.12"/>
    <circle cx="${cx - 80}" cy="${cy + 120}" r="110" fill="#ffffff" fill-opacity="0.06"/>
    <rect x="44" y="42" width="160" height="32" rx="16" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.22)"/>
    <text x="124" y="63" font-family="sans-serif" font-size="13" font-weight="700" fill="#ffffff" text-anchor="middle">${escapeXml(code)}</text>
    <rect x="218" y="42" width="220" height="32" rx="16" fill="${p.pill}" fill-opacity="0.85"/>
    <text x="328" y="63" font-family="sans-serif" font-size="13" font-weight="600" fill="#ffffff" text-anchor="middle">${escapeXml(category)}</text>
    <g transform="translate(520, 125)">
      <rect x="0" y="0" width="224" height="165" rx="18" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.22)"/>
      <rect x="18" y="20" width="90" height="10" rx="5" fill="${p.accent}" fill-opacity="0.85"/>
      <rect x="18" y="44" width="188" height="48" rx="10" fill="rgba(255,255,255,0.12)"/>
      <rect x="18" y="106" width="88" height="38" rx="8" fill="rgba(255,255,255,0.16)"/>
      <rect x="118" y="106" width="88" height="38" rx="8" fill="${p.accent}" fill-opacity="0.35"/>
    </g>
    <text x="44" y="295" font-family="sans-serif" font-size="14" font-weight="600" fill="${p.accent}">MSTC · DIGITAL BUSINESS TECHNOLOGY</text>
    <text x="44" y="338" font-family="sans-serif" font-size="26" font-weight="700" fill="#ffffff">${escapeXml(shortTitle)}</text>
    <rect x="44" y="366" width="110" height="5" rx="2.5" fill="${p.accent}"/>
    <text x="44" y="405" font-family="sans-serif" font-size="14" fill="rgba(255,255,255,0.78)">วิทยาลัยเทคนิคแม่สอด · คลังนวัตกรรมและโครงงานวิชาชีพ</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createGallerySlideSvg(title: string, slideLabel: string, palette: CoverOptions['palette']): string {
  const p = PALETTES[palette];
  const shortTitle = title.length > 36 ? `${title.slice(0, 36)}...` : title;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="sg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${p.bg2}"/>
        <stop offset="100%" stop-color="${p.bg1}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#sg)"/>
    <rect x="40" y="36" width="720" height="378" rx="20" fill="rgba(15,23,42,0.45)" stroke="rgba(255,255,255,0.2)"/>
    <rect x="64" y="60" width="14" height="14" rx="7" fill="#fb7185"/>
    <rect x="86" y="60" width="14" height="14" rx="7" fill="#fbbf24"/>
    <rect x="108" y="60" width="14" height="14" rx="7" fill="#34d399"/>
    <text x="400" y="72" font-family="sans-serif" font-size="14" font-weight="600" fill="rgba(255,255,255,0.8)" text-anchor="middle">${escapeXml(slideLabel)}</text>
    <rect x="64" y="100" width="420" height="280" rx="14" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.14)"/>
    <rect x="506" y="100" width="230" height="130" rx="14" fill="rgba(255,255,255,0.10)"/>
    <rect x="506" y="250" width="230" height="130" rx="14" fill="${p.accent}" fill-opacity="0.22"/>
    <text x="274" y="232" font-family="sans-serif" font-size="20" font-weight="700" fill="#ffffff" text-anchor="middle">${escapeXml(shortTitle)}</text>
    <text x="274" y="264" font-family="sans-serif" font-size="14" fill="${p.accent}" text-anchor="middle">${escapeXml(slideLabel)}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
