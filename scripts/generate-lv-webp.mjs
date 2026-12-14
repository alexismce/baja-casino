import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, "../public/assets/aistudio/lv");

function buildSymbolFrame(bgColor, borderColor, innerMarkup) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <rect x="12" y="12" width="232" height="232" rx="34" fill="${bgColor}" stroke="${borderColor}" stroke-width="6"/>
    ${innerMarkup}
  </svg>`;
}

function buildRoyalSvg(rank, fillColor, rimColor) {
  const fontSize = rank === "10" ? 132 : 154;
  return buildSymbolFrame(
    "#141928",
    rimColor,
    `<text x="128" y="182" text-anchor="middle" fill="${fillColor}" stroke="#f5c869" stroke-width="6" font-family="Inter, system-ui, sans-serif" font-size="${fontSize}" font-weight="900">${rank}</text>`,
  );
}

function buildHostSvg(mode) {
  const isBigWin = mode === "bigwin";
  const isWin = mode === "win" || isBigWin;
  const rim = isBigWin ? "#f5c869" : isWin ? "#ff3b7f" : "#2ee6ff";
  const label = isBigWin
    ? "JACKPOT 777!"
    : isWin
      ? "BIG WIN!"
      : "VIP LOUNGE HOST";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 420">
    <rect x="12" y="12" width="336" height="396" rx="28" fill="#141928" stroke="${rim}" stroke-width="6"/>
    <ellipse cx="180" cy="96" rx="92" ry="20" fill="#090b12" stroke="#2ee6ff" stroke-width="3"/>
    <path d="M116 94 C124 40, 236 40, 244 94 Z" fill="#1e293b" stroke="#f5c869" stroke-width="4"/>
    <path d="M130 104 H230 L220 176 C208 196, 152 196, 140 176 Z" fill="#eab696"/>
    <rect x="134" y="120" width="40" height="24" rx="8" fill="#090b12" stroke="#f5c869" stroke-width="3.5"/>
    <rect x="186" y="120" width="40" height="24" rx="8" fill="#090b12" stroke="#f5c869" stroke-width="3.5"/>
    <line x1="174" y1="128" x2="186" y2="128" stroke="#f5c869" stroke-width="4"/>
    <path d="M68 376 L92 224 L148 204 L180 256 L212 204 L268 224 L292 376 Z" fill="#090b12" stroke="#f5c869" stroke-width="5"/>
    <polygon points="148,204 180,288 212,204" fill="#f7f9fc"/>
    <rect x="64" y="346" width="232" height="38" rx="19" fill="#f5c869"/>
    <text x="180" y="371" text-anchor="middle" fill="#090b12" font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="900" letter-spacing="1.5">${label}</text>
  </svg>`;
}

const ASSET_SPECS = {
  "crest.webp": {
    width: 420,
    height: 160,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 160">
      <rect x="6" y="6" width="408" height="148" rx="22" fill="#090b12" stroke="#f5c869" stroke-width="4"/>
      <rect x="14" y="14" width="392" height="132" rx="16" fill="none" stroke="#2ee6ff" stroke-width="2" opacity="0.85"/>
      <text x="210" y="64" text-anchor="middle" fill="#f5c869" font-family="Inter, system-ui, sans-serif" font-size="30" font-weight="900" letter-spacing="4">LOUNGE VAULT</text>
      <text x="210" y="118" text-anchor="middle" fill="#ff3b7f" stroke="#2ee6ff" stroke-width="1.5" font-family="Inter, system-ui, sans-serif" font-size="48" font-weight="900" letter-spacing="8">777</text>
    </svg>`,
  },
  "cover.webp": {
    width: 600,
    height: 800,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
      <rect width="600" height="800" fill="#090b12"/>
      <rect x="18" y="18" width="564" height="764" rx="28" fill="#141928" stroke="#f5c869" stroke-width="4"/>
      <circle cx="300" cy="340" r="175" fill="#c8963e" stroke="#fde68a" stroke-width="8"/>
      <circle cx="300" cy="340" r="138" fill="#141928" stroke="#2ee6ff" stroke-width="5"/>
      <circle cx="300" cy="340" r="58" fill="none" stroke="#f5c869" stroke-width="10"/>
      <line x1="300" y1="220" x2="300" y2="460" stroke="#f5c869" stroke-width="9"/>
      <line x1="180" y1="340" x2="420" y2="340" stroke="#f5c869" stroke-width="9"/>
      <circle cx="300" cy="340" r="24" fill="#2ee6ff" stroke="#ffffff" stroke-width="4"/>
      <text x="300" y="625" text-anchor="middle" fill="#f5c869" font-family="Inter, system-ui, sans-serif" font-size="44" font-weight="900" letter-spacing="3">LOUNGE VAULT 777</text>
      <text x="300" y="675" text-anchor="middle" fill="#2ee6ff" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="800" letter-spacing="4">5×4 DARK NEON LOUNGE</text>
    </svg>`,
  },
  "host-idle.webp": { width: 360, height: 420, svg: buildHostSvg("idle") },
  "host-win.webp": { width: 360, height: 420, svg: buildHostSvg("win") },
  "host-bigwin.webp": { width: 360, height: 420, svg: buildHostSvg("bigwin") },
  "banner-megawin.webp": {
    width: 720,
    height: 240,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 240">
      <path d="M72 86 Q360 44 648 86 L628 168 Q360 126 92 168 Z" fill="#be123c" stroke="#f5c869" stroke-width="7" stroke-linejoin="round"/>
      <text x="360" y="138" text-anchor="middle" fill="#ffffff" stroke="#ff3b7f" stroke-width="2" font-family="Inter, system-ui, sans-serif" font-size="56" font-weight="900" letter-spacing="4">MEGA WIN</text>
    </svg>`,
  },
  "banner-freespins.webp": {
    width: 720,
    height: 240,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 240">
      <path d="M72 86 Q360 44 648 86 L628 168 Q360 126 92 168 Z" fill="#0369a1" stroke="#f5c869" stroke-width="7" stroke-linejoin="round"/>
      <text x="360" y="138" text-anchor="middle" fill="#fde68a" stroke="#090b12" stroke-width="2" font-family="Inter, system-ui, sans-serif" font-size="54" font-weight="900" letter-spacing="4">FREE SPINS</text>
    </svg>`,
  },
  "sym-vault.webp": {
    width: 256,
    height: 256,
    svg: buildSymbolFrame(
      "#0f2236",
      "#2ee6ff",
      `<circle cx="128" cy="128" r="76" fill="#c8963e" stroke="#f5c869" stroke-width="6"/>
       <circle cx="128" cy="128" r="58" fill="#141928" stroke="#2ee6ff" stroke-width="4"/>
       <circle cx="128" cy="128" r="24" fill="none" stroke="#f5c869" stroke-width="6"/>
       <line x1="128" y1="82" x2="128" y2="174" stroke="#f5c869" stroke-width="5"/>
       <line x1="82" y1="128" x2="174" y2="128" stroke="#f5c869" stroke-width="5"/>
       <circle cx="128" cy="128" r="11" fill="#2ee6ff" stroke="#ffffff" stroke-width="3"/>`,
    ),
  },
  "sym-crown.webp": {
    width: 256,
    height: 256,
    svg: buildSymbolFrame(
      "#241c14",
      "#f5c869",
      `<path d="M56 168 L44 88 L88 124 L128 68 L168 124 L212 88 L200 168 Z" fill="#f5c869" stroke="#fef08a" stroke-width="4" stroke-linejoin="round"/>
       <rect x="56" y="168" width="144" height="22" rx="7" fill="#c8963e" stroke="#fef08a" stroke-width="3"/>
       <polygon points="128,122 140,138 128,154 116,138" fill="#ff3b7f" stroke="#ffffff" stroke-width="2"/>`,
    ),
  },
  "sym-777.webp": {
    width: 256,
    height: 256,
    svg: buildSymbolFrame(
      "#291122",
      "#ff3b7f",
      `<text x="128" y="158" text-anchor="middle" fill="#e11d48" stroke="#f5c869" stroke-width="5" font-family="Inter, system-ui, sans-serif" font-size="94" font-weight="900">777</text>`,
    ),
  },
  "sym-cocktail.webp": {
    width: 256,
    height: 256,
    svg: buildSymbolFrame(
      "#102036",
      "#2ee6ff",
      `<circle cx="174" cy="78" r="22" fill="#f59e0b" stroke="#fef08a" stroke-width="4"/>
       <polygon points="64,84 192,84 128,148" fill="#ff3b7f" fill-opacity="0.85" stroke="#2ee6ff" stroke-width="5" stroke-linejoin="round"/>
       <line x1="128" y1="148" x2="128" y2="196" stroke="#2ee6ff" stroke-width="6"/>
       <ellipse cx="128" cy="198" rx="38" ry="9" fill="none" stroke="#2ee6ff" stroke-width="5"/>`,
    ),
  },
  "sym-dice.webp": {
    width: 256,
    height: 256,
    svg: buildSymbolFrame(
      "#1b142c",
      "#c084fc",
      `<g transform="rotate(-14 100 110)">
         <rect x="52" y="62" width="84" height="84" rx="16" fill="#e11d48" stroke="#fef08a" stroke-width="5"/>
         <circle cx="74" cy="84" r="6" fill="#fff"/>
         <circle cx="114" cy="84" r="6" fill="#fff"/>
         <circle cx="94" cy="104" r="6" fill="#fff"/>
         <circle cx="74" cy="124" r="6" fill="#fff"/>
         <circle cx="114" cy="124" r="6" fill="#fff"/>
       </g>
       <g transform="rotate(15 162 142)">
         <rect x="118" y="98" width="84" height="84" rx="16" fill="#0284c7" stroke="#2ee6ff" stroke-width="5"/>
         <circle cx="142" cy="122" r="6" fill="#fff"/>
         <circle cx="178" cy="158" r="6" fill="#fff"/>
       </g>`,
    ),
  },
  "sym-wild.webp": {
    width: 256,
    height: 256,
    svg: buildSymbolFrame(
      "#261028",
      "#ff3b7f",
      `<path d="M128 28 L168 52 L224 68 L224 188 L168 204 L128 228 L88 204 L32 188 L32 68 L88 52 Z" fill="#121626" stroke="#f5c869" stroke-width="7"/>
       <text x="128" y="146" text-anchor="middle" fill="#ff3b7f" stroke="#fff1f5" stroke-width="2" font-family="Inter, system-ui, sans-serif" font-size="52" font-weight="900" letter-spacing="3">WILD</text>`,
    ),
  },
  "sym-scatter.webp": {
    width: 256,
    height: 256,
    svg: buildSymbolFrame(
      "#261e12",
      "#f5c869",
      `<polygon points="128,34 152,92 214,98 166,138 180,198 128,166 76,198 90,138 42,98 104,92" fill="#f5c869" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"/>
       <rect x="44" y="182" width="168" height="36" rx="18" fill="#090b12" stroke="#f5c869" stroke-width="3"/>
       <text x="128" y="206" text-anchor="middle" fill="#f5c869" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="900" letter-spacing="2">SCATTER</text>`,
    ),
  },
  "sym-a.webp": {
    width: 256,
    height: 256,
    svg: buildRoyalSvg("A", "#e11d48", "#ff3b7f"),
  },
  "sym-k.webp": {
    width: 256,
    height: 256,
    svg: buildRoyalSvg("K", "#c8963e", "#f5c869"),
  },
  "sym-q.webp": {
    width: 256,
    height: 256,
    svg: buildRoyalSvg("Q", "#0284c7", "#2ee6ff"),
  },
  "sym-j.webp": {
    width: 256,
    height: 256,
    svg: buildRoyalSvg("J", "#7e22ce", "#c084fc"),
  },
  "sym-10.webp": {
    width: 256,
    height: 256,
    svg: buildRoyalSvg("10", "#059669", "#34d399"),
  },
};

async function generateAssets() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  let Resvg;
  let sharp;
  try {
    ({ Resvg } = await import("@resvg/resvg-js"));
    sharp = (await import("sharp")).default;
  } catch (err) {
    console.error(
      "Missing SVG->WebP encoders. Install them with:\n  npm install --save-dev @resvg/resvg-js sharp",
      err,
    );
    process.exit(1);
  }

  for (const [filename, spec] of Object.entries(ASSET_SPECS)) {
    const resvg = new Resvg(spec.svg, {
      fitTo: { mode: "width", value: spec.width },
    });
    const pngBuffer = resvg.render().asPng();
    const webpBuffer = await sharp(pngBuffer)
      .resize(spec.width, spec.height)
      .webp({ quality: 92, effort: 5 })
      .toBuffer();

    fs.writeFileSync(path.join(OUT_DIR, filename), webpBuffer);
    console.log(`Created ${filename} (${spec.width}x${spec.height})`);
  }
}

generateAssets().catch((err) => {
  console.error("Asset generation failed:", err);
  process.exit(1);
});
