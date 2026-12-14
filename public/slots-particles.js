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
      colors: ["#e6f4ff", "#22d3ee", "#7dd3fc", "#3b82f6"],
      shape: "bubble",
      mode: "rise",
      vx: [-0.15, 0.15],
      vy: [-0.85, -0.3],
      size: [1.8, 4.2],
      twinkle: true,
    },
    aztec: {
      count: 44,
      colors: ["#22d3ee", "#38bdf8", "#7dd3fc", "#e6f4ff"],
      shape: "orb",
      mode: "firefly",
      vx: [-0.35, 0.35],
      vy: [-0.35, 0.35],
      size: [1.8, 3.8],
      twinkle: true,
    },
    cybervault: {
      count: 42,
      colors: ["#38bdf8", "#22d3ee", "#7dd3fc", "#e6f4ff"],
      shape: "shard",
      mode: "drift",
      vx: [-0.3, 0.3],
      vy: [-0.3, 0.3],
      size: [2.0, 4.0],
      twinkle: true,
    },
    lucky: {
      count: 46,
      colors: ["#67e8f9", "#22d3ee", "#3b82f6", "#e6f4ff"],
      shape: "star",
      mode: "rise",
      vx: [-0.24, 0.24],
      vy: [-0.6, -0.2],
      size: [1.8, 3.8],
      twinkle: true,
    },
    jungle: {
      count: 48,
      colors: ["#67e8f9", "#0ea5e9", "#22d3ee", "#bae6fd"],
      shape: "orb",
      mode: "firefly",
      vx: [-0.36, 0.36],
      vy: [-0.36, 0.36],
      size: [1.8, 4.0],
      twinkle: true,
    },
    norse: {
      count: 46,
      colors: ["#93c5fd", "#3b82f6", "#22d3ee", "#e6f4ff"],
      shape: "shard",
      mode: "drift",
      vx: [-0.28, 0.28],
      vy: [-0.45, -0.1],
      size: [1.8, 4.0],
      twinkle: true,
    },
    neon: {
      count: 54,
      colors: ["#22d3ee", "#3b82f6", "#7dd3fc", "#e6f4ff"],
      shape: "streak",
      mode: "rain",
      vx: [0, 0],
      vy: [1.5, 3.4],
      size: [1.6, 3.0],
      twinkle: true,
    },
    loungevault: {
      count: 56,
      colors: ["#2ee6ff", "#ff3b7f", "#f5c869", "#e6f4ff"],
      shape: "diamond",
      mode: "rise",
      vx: [-0.25, 0.25],
      vy: [-0.72, -0.2],
      size: [1.8, 4.2],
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
      this._resizeObserver = null;
    }

    get config() {
      return THEME_CONFIGS[this.theme] || THEME_CONFIGS.cosmic;
    }

    resize() {
      if (!this.canvas || !this.ctx) return;
      const rect = this.canvas.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (rect.width >= 2 && rect.height >= 2) {
        this.width = Math.floor(rect.width);
        this.height = Math.floor(rect.height);
      } else if (this.width < 2 || this.height < 2) {
        this.width = 640;
        this.height = 360;
      } else {
        return;
      }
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
      if (typeof window.ResizeObserver === "function" && !this._resizeObserver) {
        this._resizeObserver = new window.ResizeObserver(() => this.resize());
        this._resizeObserver.observe(this.canvas.parentElement || this.canvas);
      }
      this.rafId = window.requestAnimationFrame(this._tick);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
        this._resizeObserver = null;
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
