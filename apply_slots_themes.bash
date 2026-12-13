#!/usr/bin/env bash
set -euo pipefail

if [[ ! -f "src/app.js" || ! -f "public/slots-club.html" ]]; then
  echo "Error: Run this script from the root of your baja-casino repository (where src/app.js and public/slots-club.html live)." >&2
  exit 1
fi

echo "==> Writing public/slots-themes.css"
cat <<'EOF' > public/slots-themes.css
/* ==========================================================================
   Slots Club — Per-Cabinet Theme Palettes & Visual Treatments
   Drop-in CSS custom properties for all 10 slot cabinets.
   Activate by setting `data-realm="<key>"` (or `data-machine="<key>"`)
   on <body> or the Slots Club stage container.
   ========================================================================== */

:root {
  --slot-bg-deep: #090b16;
  --slot-bg-mid: #12172d;
  --slot-surface: #171e38;
  --slot-surface-raised: #1e2747;
  --slot-primary: #7c5cff;
  --slot-secondary: #38bdf8;
  --slot-accent: #f4d06f;
  --slot-glow: rgba(124, 92, 255, 0.42);
  --slot-border: rgba(124, 92, 255, 0.36);
  --slot-text: #f3f6ff;
  --slot-text-muted: #a6b2d4;
  --slot-reel-bg: rgba(8, 11, 24, 0.88);
  --slot-reel-frame: rgba(244, 208, 111, 0.45);
  --slot-win-flash: #fde047;
  --slot-marquee-grad: linear-gradient(135deg, #38bdf8 0%, #818cf8 50%, #f472b6 100%);
}

/* 1. Cosmic Odyssey */
[data-realm="cosmic"],
[data-machine="cosmic"] {
  --slot-bg-deep: #060714;
  --slot-bg-mid: #111433;
  --slot-surface: #171b42;
  --slot-surface-raised: #202659;
  --slot-primary: #8b5cf6;
  --slot-secondary: #38bdf8;
  --slot-accent: #f472b6;
  --slot-glow: rgba(139, 92, 246, 0.48);
  --slot-border: rgba(56, 189, 248, 0.38);
  --slot-text: #f1f5ff;
  --slot-text-muted: #a5b4fc;
  --slot-reel-bg: rgba(7, 9, 26, 0.9);
  --slot-reel-frame: rgba(56, 189, 248, 0.55);
  --slot-win-flash: #67e8f9;
  --slot-marquee-grad: linear-gradient(135deg, #38bdf8 0%, #a855f7 52%, #f472b6 100%);
}

/* 2. Pharaoh's Gold */
[data-realm="pharaoh"],
[data-machine="pharaoh"] {
  --slot-bg-deep: #140d04;
  --slot-bg-mid: #261808;
  --slot-surface: #30200b;
  --slot-surface-raised: #3e2a10;
  --slot-primary: #eab308;
  --slot-secondary: #2dd4bf;
  --slot-accent: #fde047;
  --slot-glow: rgba(234, 179, 8, 0.44);
  --slot-border: rgba(250, 204, 21, 0.42);
  --slot-text: #fef9c3;
  --slot-text-muted: #d6bc82;
  --slot-reel-bg: rgba(20, 13, 4, 0.92);
  --slot-reel-frame: rgba(250, 204, 21, 0.62);
  --slot-win-flash: #2dd4bf;
  --slot-marquee-grad: linear-gradient(135deg, #fde047 0%, #d97706 55%, #2dd4bf 100%);
}

/* 3. Dragon's Fortune */
[data-realm="dragon"],
[data-machine="dragon"] {
  --slot-bg-deep: #160506;
  --slot-bg-mid: #2a0a0d;
  --slot-surface: #380e12;
  --slot-surface-raised: #4a1419;
  --slot-primary: #ef4444;
  --slot-secondary: #f59e0b;
  --slot-accent: #fde047;
  --slot-glow: rgba(239, 68, 68, 0.48);
  --slot-border: rgba(245, 158, 11, 0.45);
  --slot-text: #fff5f5;
  --slot-text-muted: #f2b4aa;
  --slot-reel-bg: rgba(20, 5, 6, 0.92);
  --slot-reel-frame: rgba(245, 158, 11, 0.6);
  --slot-win-flash: #fbbf24;
  --slot-marquee-grad: linear-gradient(135deg, #fde047 0%, #ef4444 55%, #f97316 100%);
}

/* 4. Cyber Neon */
[data-realm="cyber"],
[data-machine="cyber"] {
  --slot-bg-deep: #050811;
  --slot-bg-mid: #0a1428;
  --slot-surface: #0f1d38;
  --slot-surface-raised: #16294d;
  --slot-primary: #06b6d4;
  --slot-secondary: #ec4899;
  --slot-accent: #22d3ee;
  --slot-glow: rgba(6, 182, 212, 0.5);
  --slot-border: rgba(236, 72, 153, 0.44);
  --slot-text: #ecfeff;
  --slot-text-muted: #8be0f0;
  --slot-reel-bg: rgba(4, 8, 18, 0.92);
  --slot-reel-frame: rgba(34, 211, 238, 0.62);
  --slot-win-flash: #f472b6;
  --slot-marquee-grad: linear-gradient(135deg, #22d3ee 0%, #3b82f6 50%, #ec4899 100%);
}

/* 5. Pirate's Bounty */
[data-realm="pirate"],
[data-machine="pirate"] {
  --slot-bg-deep: #041118;
  --slot-bg-mid: #09212e;
  --slot-surface: #0e2c3d;
  --slot-surface-raised: #143a4f;
  --slot-primary: #14b8a6;
  --slot-secondary: #f59e0b;
  --slot-accent: #fcd34d;
  --slot-glow: rgba(20, 184, 166, 0.42);
  --slot-border: rgba(245, 158, 11, 0.42);
  --slot-text: #f0fdfa;
  --slot-text-muted: #99d5cc;
  --slot-reel-bg: rgba(4, 15, 22, 0.91);
  --slot-reel-frame: rgba(245, 158, 11, 0.55);
  --slot-win-flash: #fde047;
  --slot-marquee-grad: linear-gradient(135deg, #fcd34d 0%, #14b8a6 60%, #38bdf8 100%);
}

/* 6. Wild Western */
[data-realm="western"],
[data-machine="western"] {
  --slot-bg-deep: #140b06;
  --slot-bg-mid: #26160c;
  --slot-surface: #331e11;
  --slot-surface-raised: #422817;
  --slot-primary: #d97706;
  --slot-secondary: #ef4444;
  --slot-accent: #fbbf24;
  --slot-glow: rgba(217, 119, 6, 0.44);
  --slot-border: rgba(251, 191, 36, 0.38);
  --slot-text: #fef3c7;
  --slot-text-muted: #d6b692;
  --slot-reel-bg: rgba(18, 10, 5, 0.92);
  --slot-reel-frame: rgba(217, 119, 6, 0.58);
  --slot-win-flash: #fde047;
  --slot-marquee-grad: linear-gradient(135deg, #fbbf24 0%, #b45309 55%, #dc2626 100%);
}

/* 7. Roaring Forties (Art Deco) */
[data-realm="roaring"],
[data-machine="roaring"] {
  --slot-bg-deep: #0d0b09;
  --slot-bg-mid: #1c1812;
  --slot-surface: #252017;
  --slot-surface-raised: #322b1e;
  --slot-primary: #e6c77e;
  --slot-secondary: #f5f0e1;
  --slot-accent: #fde68a;
  --slot-glow: rgba(230, 199, 126, 0.42);
  --slot-border: rgba(230, 199, 126, 0.48);
  --slot-text: #faf6eb;
  --slot-text-muted: #cbc0a6;
  --slot-reel-bg: rgba(12, 10, 8, 0.93);
  --slot-reel-frame: rgba(230, 199, 126, 0.65);
  --slot-win-flash: #fef08a;
  --slot-marquee-grad: linear-gradient(135deg, #fef3c7 0%, #e6c77e 50%, #b48a3e 100%);
}

/* 8. Aztec Temple */
[data-realm="aztec"],
[data-machine="aztec"] {
  --slot-bg-deep: #06140d;
  --slot-bg-mid: #0c2618;
  --slot-surface: #123321;
  --slot-surface-raised: #18442c;
  --slot-primary: #10b981;
  --slot-secondary: #f59e0b;
  --slot-accent: #fcd34d;
  --slot-glow: rgba(16, 185, 129, 0.45);
  --slot-border: rgba(245, 158, 11, 0.42);
  --slot-text: #ecfdf5;
  --slot-text-muted: #98d4b7;
  --slot-reel-bg: rgba(5, 18, 11, 0.92);
  --slot-reel-frame: rgba(245, 158, 11, 0.56);
  --slot-win-flash: #6ee7b7;
  --slot-marquee-grad: linear-gradient(135deg, #34d399 0%, #10b981 45%, #fbbf24 100%);
}

/* 9. Cyber Vault */
[data-realm="cybervault"],
[data-machine="cybervault"] {
  --slot-bg-deep: #060a10;
  --slot-bg-mid: #0d1624;
  --slot-surface: #122034;
  --slot-surface-raised: #192b45;
  --slot-primary: #38bdf8;
  --slot-secondary: #a3e635;
  --slot-accent: #7dd3fc;
  --slot-glow: rgba(56, 189, 248, 0.46);
  --slot-border: rgba(163, 230, 53, 0.38);
  --slot-text: #f0f9ff;
  --slot-text-muted: #9bc4df;
  --slot-reel-bg: rgba(6, 10, 18, 0.93);
  --slot-reel-frame: rgba(56, 189, 248, 0.58);
  --slot-win-flash: #a3e635;
  --slot-marquee-grad: linear-gradient(135deg, #a3e635 0%, #38bdf8 52%, #818cf8 100%);
}

/* 10. Lucky Classic */
[data-realm="lucky"],
[data-machine="lucky"] {
  --slot-bg-deep: #06150c;
  --slot-bg-mid: #0c2918;
  --slot-surface: #123821;
  --slot-surface-raised: #194a2c;
  --slot-primary: #22c55e;
  --slot-secondary: #eab308;
  --slot-accent: #fde047;
  --slot-glow: rgba(34, 197, 94, 0.46);
  --slot-border: rgba(250, 204, 21, 0.46);
  --slot-text: #f0fdf4;
  --slot-text-muted: #9fd9b2;
  --slot-reel-bg: rgba(5, 19, 10, 0.91);
  --slot-reel-frame: rgba(250, 204, 21, 0.62);
  --slot-win-flash: #fde047;
  --slot-marquee-grad: linear-gradient(135deg, #4ade80 0%, #22c55e 45%, #fde047 100%);
}

/* ==========================================================================
   Stage & Cabinet Surface Helpers
   ========================================================================== */

.slots-stage-themed {
  position: relative;
  background:
    radial-gradient(circle at 50% 12%, var(--slot-glow), transparent 58%),
    linear-gradient(180deg, var(--slot-bg-mid) 0%, var(--slot-bg-deep) 100%);
  color: var(--slot-text);
  transition: background 0.45s ease, color 0.3s ease;
}

.slots-particle-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.slots-cabinet-frame {
  position: relative;
  z-index: 1;
  background: var(--slot-surface);
  border: 1px solid var(--slot-border);
  box-shadow:
    0 20px 50px rgba(0, 0, 0, 0.55),
    0 0 36px var(--slot-glow),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  transition: border-color 0.35s ease, box-shadow 0.35s ease, background 0.35s ease;
}

.slots-cabinet-marquee {
  background: var(--slot-marquee-grad);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.slots-reel-window {
  background: var(--slot-reel-bg);
  border: 1px solid var(--slot-reel-frame);
  box-shadow: inset 0 0 24px rgba(0, 0, 0, 0.75);
}

.slots-spin-cta {
  background: linear-gradient(135deg, var(--slot-primary), var(--slot-secondary));
  color: #090b10;
  box-shadow: 0 8px 24px var(--slot-glow);
  transition: transform 0.14s ease, box-shadow 0.2s ease, filter 0.2s ease;
}

.slots-spin-cta:hover:not(:disabled) {
  filter: brightness(1.1);
  transform: translateY(-1px);
}

@media (prefers-reduced-motion: reduce) {
  .slots-particle-canvas {
    display: none;
  }
}
EOF

echo "==> Writing public/slots-particles.js"
cat <<'EOF' > public/slots-particles.js
/* ==========================================================================
   Slots Club — Lightweight Canvas Particle Engine
   Drop-in ambient & win-burst particle effects for all 10 slot cabinets.
   Usage:
     const fx = new window.SlotsParticleEngine(canvasEl, "cosmic");
     fx.start();
     fx.setTheme("dragon");   // switch cabinet theme live
     fx.burst("win");         // "spin" | "win" | "bigwin" | "bonus"
     fx.destroy();
   ========================================================================== */

(() => {
  const THEME_CONFIGS = {
    cosmic: {
      count: 48,
      colors: ["#38bdf8", "#8b5cf6", "#f472b6", "#e0e7ff"],
      shape: "star",
      mode: "drift",
      vx: [-0.22, 0.22],
      vy: [-0.3, -0.05],
      size: [1.4, 3.4],
      twinkle: true,
    },
    pharaoh: {
      count: 42,
      colors: ["#fde047", "#eab308", "#2dd4bf", "#fef08a"],
      shape: "diamond",
      mode: "rise",
      vx: [-0.18, 0.18],
      vy: [-0.45, -0.15],
      size: [1.6, 3.6],
      twinkle: true,
    },
    dragon: {
      count: 54,
      colors: ["#ef4444", "#f97316", "#fbbf24", "#fde047"],
      shape: "ember",
      mode: "rise",
      vx: [-0.35, 0.35],
      vy: [-1.15, -0.4],
      size: [1.8, 4.2],
      twinkle: false,
    },
    cyber: {
      count: 52,
      colors: ["#22d3ee", "#ec4899", "#3b82f6", "#a5f3fc"],
      shape: "streak",
      mode: "rain",
      vx: [0, 0],
      vy: [1.4, 3.2],
      size: [1.5, 2.8],
      twinkle: false,
    },
    pirate: {
      count: 40,
      colors: ["#14b8a6", "#fcd34d", "#38bdf8", "#fef3c7"],
      shape: "bubble",
      mode: "float",
      vx: [-0.28, 0.28],
      vy: [-0.55, -0.18],
      size: [2.0, 4.8],
      twinkle: true,
    },
    western: {
      count: 38,
      colors: ["#fbbf24", "#d97706", "#f59e0b", "#fde68a"],
      shape: "orb",
      mode: "drift",
      vx: [0.1, 0.45],
      vy: [-0.25, 0.12],
      size: [1.4, 3.2],
      twinkle: true,
    },
    roaring: {
      count: 46,
      colors: ["#fde68a", "#e6c77e", "#faf6eb", "#d4af37"],
      shape: "bubble",
      mode: "rise",
      vx: [-0.15, 0.15],
      vy: [-0.85, -0.3],
      size: [1.8, 4.2],
      twinkle: true,
    },
    aztec: {
      count: 44,
      colors: ["#34d399", "#10b981", "#fbbf24", "#a7f3d0"],
      shape: "orb",
      mode: "firefly",
      vx: [-0.35, 0.35],
      vy: [-0.35, 0.35],
      size: [1.8, 3.8],
      twinkle: true,
    },
    cybervault: {
      count: 42,
      colors: ["#38bdf8", "#a3e635", "#7dd3fc", "#e0f2fe"],
      shape: "shard",
      mode: "drift",
      vx: [-0.3, 0.3],
      vy: [-0.3, 0.3],
      size: [2.0, 4.0],
      twinkle: true,
    },
    lucky: {
      count: 46,
      colors: ["#4ade80", "#22c55e", "#fde047", "#bbf7d0"],
      shape: "star",
      mode: "rise",
      vx: [-0.24, 0.24],
      vy: [-0.6, -0.2],
      size: [1.8, 3.8],
      twinkle: true,
    },
  };

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  class SlotsParticleEngine {
    constructor(canvas, initialTheme = "cosmic") {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext("2d") : null;
      this.theme = THEME_CONFIGS[initialTheme] ? initialTheme : "cosmic";
      this.particles = [];
      this.burstParticles = [];
      this.rafId = null;
      this.running = false;
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.reduceMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

      this._onResize = () => this.resize();
      this._tick = (now) => this.frame(now);
    }

    get config() {
      return THEME_CONFIGS[this.theme] || THEME_CONFIGS.cosmic;
    }

    resize() {
      if (!this.canvas || !this.ctx) return;
      const rect = this.canvas.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, Math.floor(rect.width || this.canvas.width || 640));
      this.height = Math.max(1, Math.floor(rect.height || this.canvas.height || 360));
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    spawnAmbient(randomY = true) {
      const cfg = this.config;
      const x = rand(0, this.width);
      const y = randomY
        ? rand(0, this.height)
        : cfg.mode === "rain"
          ? -12
          : this.height + 10;

      return {
        x,
        y,
        vx: rand(cfg.vx[0], cfg.vx[1]),
        vy: rand(cfg.vy[0], cfg.vy[1]),
        size: rand(cfg.size[0], cfg.size[1]),
        color: pick(cfg.colors),
        alpha: rand(0.35, 0.9),
        phase: rand(0, Math.PI * 2),
        spin: rand(-0.04, 0.04),
        angle: rand(0, Math.PI * 2),
      };
    }

    populate() {
      this.particles = Array.from({ length: this.config.count }, () =>
        this.spawnAmbient(true),
      );
    }

    setTheme(themeKey) {
      const next = THEME_CONFIGS[themeKey] ? themeKey : "cosmic";
      if (next === this.theme && this.particles.length) return;
      this.theme = next;
      this.populate();
    }

    burst(type = "win") {
      if (this.reduceMotion || !this.ctx) return;
      const cfg = this.config;
      const counts = { spin: 14, win: 34, bigwin: 64, bonus: 80 };
      const count = counts[type] || 34;
      const cx = this.width * 0.5;
      const cy = this.height * 0.48;

      for (let i = 0; i < count; i += 1) {
        const angle = rand(0, Math.PI * 2);
        const speed = type === "spin" ? rand(1.2, 3.2) : rand(2.0, 6.2);
        this.burstParticles.push({
          x: cx + rand(-40, 40),
          y: cy + rand(-24, 24),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (type === "spin" ? 0.4 : 1.2),
          gravity: cfg.shape === "ember" ? -0.02 : 0.07,
          drag: 0.985,
          size: rand(cfg.size[0] * 1.1, cfg.size[1] * 1.65),
          color: pick(cfg.colors),
          alpha: 1,
          life: 1,
          decay: rand(0.014, 0.028),
          angle: rand(0, Math.PI * 2),
          spin: rand(-0.12, 0.12),
        });
      }
    }

    drawParticle(p, shape, alpha) {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      if (shape === "streak") {
        ctx.lineWidth = Math.max(1, p.size * 0.65);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, p.y + p.size * 6);
        ctx.stroke();
      } else if (shape === "bubble") {
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (shape === "diamond" || shape === "shard") {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.3);
        ctx.lineTo(s * 0.9, 0);
        ctx.lineTo(0, s * 1.3);
        ctx.lineTo(-s * 0.9, 0);
        ctx.closePath();
        ctx.fill();
      } else if (shape === "star") {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        const s = p.size * 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.3, -s * 0.3);
        ctx.lineTo(s, 0);
        ctx.lineTo(s * 0.3, s * 0.3);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.3, s * 0.3);
        ctx.lineTo(-s, 0);
        ctx.lineTo(-s * 0.3, -s * 0.3);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    frame(now) {
      if (!this.running || !this.ctx) return;
      const cfg = this.config;
      const t = now * 0.002;
      this.ctx.clearRect(0, 0, this.width, this.height);

      for (let i = 0; i < this.particles.length; i += 1) {
        const p = this.particles[i];
        if (cfg.mode === "firefly") {
          p.vx += Math.sin(t + p.phase) * 0.015;
          p.vy += Math.cos(t + p.phase) * 0.015;
          p.vx = Math.max(-0.6, Math.min(0.6, p.vx));
          p.vy = Math.max(-0.6, Math.min(0.6, p.vy));
        }

        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;

        if (
          p.x < -20 ||
          p.x > this.width + 20 ||
          p.y < -20 ||
          p.y > this.height + 20
        ) {
          this.particles[i] = this.spawnAmbient(false);
          continue;
        }

        const twinkleAlpha = cfg.twinkle
          ? p.alpha * (0.55 + 0.45 * Math.sin(t * 1.5 + p.phase))
          : p.alpha;
        this.drawParticle(p, cfg.shape, twinkleAlpha);
      }

      for (let i = this.burstParticles.length - 1; i >= 0; i -= 1) {
        const b = this.burstParticles[i];
        b.vx *= b.drag;
        b.vy = b.vy * b.drag + b.gravity;
        b.x += b.vx;
        b.y += b.vy;
        b.angle += b.spin;
        b.life -= b.decay;

        if (b.life <= 0) {
          this.burstParticles.splice(i, 1);
          continue;
        }
        this.drawParticle(b, cfg.shape, b.life);
      }

      this.rafId = window.requestAnimationFrame(this._tick);
    }

    start() {
      if (this.running || this.reduceMotion || !this.canvas || !this.ctx) return;
      this.resize();
      this.populate();
      this.running = true;
      window.addEventListener("resize", this._onResize, { passive: true });
      this.rafId = window.requestAnimationFrame(this._tick);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      window.removeEventListener("resize", this._onResize);
    }

    destroy() {
      this.stop();
      this.particles = [];
      this.burstParticles = [];
      if (this.ctx) {
        this.ctx.clearRect(0, 0, this.width, this.height);
      }
    }
  }

  window.SlotsParticleEngine = SlotsParticleEngine;
})();
EOF

echo "==> Registering /slots-themes.css and /slots-particles.js in src/app.js"
node - <<'NODE'
const fs = require("node:fs");

const appPath = "src/app.js";
let appSrc = fs.readFileSync(appPath, "utf8");
if (!appSrc.includes('"/slots-themes.css"')) {
  const anchor = '["/slots-club.js", ["../public/slots-club.js", "text/javascript; charset=utf-8"]],';
  if (!appSrc.includes(anchor)) {
    console.error("Could not find staticFiles anchor in src/app.js; add /slots-themes.css and /slots-particles.js manually.");
    process.exit(1);
  }
  const addition = `${anchor}\n  ["/slots-themes.css", ["../public/slots-themes.css", "text/css; charset=utf-8"]],\n  ["/slots-particles.js", ["../public/slots-particles.js", "text/javascript; charset=utf-8"]],`;
  appSrc = appSrc.replace(anchor, addition);
  fs.writeFileSync(appPath, appSrc, "utf8");
  console.log("Updated src/app.js");
} else {
  console.log("src/app.js already has /slots-themes.css");
}

const htmlPath = "public/slots-club.html";
let html = fs.readFileSync(htmlPath, "utf8");
if (!html.includes("/slots-themes.css")) {
  html = html.replace(
    "</head>",
    '  <link rel="stylesheet" href="/slots-themes.css" />\n  <script src="/slots-particles.js" defer></script>\n</head>',
  );
  fs.writeFileSync(htmlPath, html, "utf8");
  console.log("Updated public/slots-club.html");
} else {
  console.log("public/slots-club.html already includes /slots-themes.css");
}
NODE

echo "==> Verifying syntax"
node --check src/app.js
node --check public/slots-particles.js

echo ""
echo "Done! Next, in public/slots-club.html add inside your stage container:"
echo '  <canvas id="slots-particle-canvas" class="slots-particle-canvas" aria-hidden="true"></canvas>'
echo "And in public/slots-club.js, initialize & trigger on theme/spin:"
echo '  const fx = new window.SlotsParticleEngine(document.getElementById("slots-particle-canvas"), activeRealm);'
echo '  fx.start();'
echo '  // Inside setRealm(key): fx.setTheme(key);'
echo '  // Inside launchSpin() / finalizeSpin(data): fx.burst("spin"); if (data.payout > 0) fx.burst("win");'