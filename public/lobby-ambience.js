(() => {
  const reducedMotion = () =>
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function parseRgb(rgbStr) {
    const parts = rgbStr.split(",").map((n) => Number(n.trim()));
    return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
  }

  function formatRgb(rgb) {
    return `${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}`;
  }

  function lerpRgb(current, target, factor) {
    return [
      current[0] + (target[0] - current[0]) * factor,
      current[1] + (target[1] - current[1]) * factor,
      current[2] + (target[2] - current[2]) * factor,
    ];
  }

  function create({ getTrackName, getState, isPlaying } = {}) {
    let canvas = null;
    let ctx = null;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let lastTime = 0;
    let pulseEnergy = 0.28;
    let currentA = parseRgb("232, 201, 129");
    let currentB = parseRgb("105, 196, 154");
    const sparks = [];
    const beams = [
      { pos: 0.22, spread: 0.14, speed: 0.00022, phase: 0.2, useAccentB: false },
      { pos: 0.56, spread: 0.18, speed: -0.00017, phase: 1.7, useAccentB: true },
      { pos: 0.82, spread: 0.12, speed: 0.00026, phase: 3.1, useAccentB: false },
    ];

    let lastCssEnergy = -1;
    let pointerRafId = 0;
    let pendingPointerX = 0;
    let pendingPointerY = 0;

    function seedSparks() {
      sparks.length = 0;
      const count = Math.min(36, Math.max(16, Math.floor((width * height) / 48000)));
      for (let i = 0; i < count; i += 1) {
        sparks.push({
          x: Math.random() * Math.max(1, width),
          y: Math.random() * Math.max(1, height),
          r: 1.1 + Math.random() * 2.4,
          vx: (-0.18 + Math.random() * 0.36) * 20,
          vy: (-0.38 - Math.random() * 0.45) * 24,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(1.25, window.devicePixelRatio || 1);
      const prevWidth = width;
      const prevHeight = height;
      width = window.innerWidth || 1280;
      height = window.innerHeight || 720;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (sparks.length === 0) {
        seedSparks();
      } else if (prevWidth > 0 && prevHeight > 0) {
        const sx = width / prevWidth;
        const sy = height / prevHeight;
        for (const p of sparks) {
          p.x = Math.max(0, Math.min(width, p.x * sx));
          p.y = Math.max(0, Math.min(height, p.y * sy));
        }
      }
    }

    function paletteForTrack(name) {
      if (name === "neon") return { a: "255, 79, 216", b: "56, 232, 255" };
      if (name === "arcade") return { a: "255, 204, 72", b: "92, 225, 230" };
      if (name === "midnight") return { a: "138, 120, 255", b: "255, 178, 92" };
      if (name === "velvet") return { a: "235, 118, 148", b: "255, 206, 130" };
      return { a: "232, 201, 129", b: "105, 196, 154" };
    }

    function drawBeams(now, a, b) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const beam of beams) {
        const sway = Math.sin(now * beam.speed + beam.phase) * 0.09;
        const centerX = width * (beam.pos + sway);
        const halfSpan = Math.max(140, width * beam.spread);
        const colorRgb = beam.useAccentB ? b : a;
        const alphaPeak = (0.045 + pulseEnergy * 0.075).toFixed(3);

        ctx.beginPath();
        ctx.moveTo(centerX - halfSpan * 0.45, 0);
        ctx.lineTo(centerX + halfSpan * 0.45, 0);
        ctx.lineTo(centerX + halfSpan * 1.35, height);
        ctx.lineTo(centerX - halfSpan * 0.85, height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(centerX, 0, centerX + halfSpan * 0.35, height);
        grad.addColorStop(0, `rgba(${colorRgb}, ${alphaPeak})`);
        grad.addColorStop(0.55, `rgba(${colorRgb}, ${(Number(alphaPeak) * 0.45).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${colorRgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.fill();
      }
      ctx.restore();
    }

    function drawFrame(now) {
      if (!canvas || !ctx) return;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      const playing = typeof isPlaying === "function" ? Boolean(isPlaying()) : false;
      const state = typeof getState === "function" ? getState() : "idle";
      const trackName = typeof getTrackName === "function" ? getTrackName() : "lounge";
      const targetEnergy = !playing ? 0.16 : state === "bonus" ? 0.95 : state === "active" ? 0.68 : 0.42;
      pulseEnergy += (targetEnergy - pulseEnergy) * Math.min(1, dt * 4);

      const targetPalette = paletteForTrack(trackName);
      const blend = reducedMotion() ? 1 : Math.min(1, dt * 5);
      currentA = lerpRgb(currentA, parseRgb(targetPalette.a), blend);
      currentB = lerpRgb(currentB, parseRgb(targetPalette.b), blend);
      const a = formatRgb(currentA);
      const b = formatRgb(currentB);

      ctx.clearRect(0, 0, width, height);

      // Sweeping ambient light wash
      const cx = width * (0.5 + Math.cos(now * 0.00035) * 0.14);
      const cy = height * (0.36 + Math.sin(now * 0.00028) * 0.1);
      const radius = Math.max(width, height) * (0.5 + pulseEnergy * 0.12);
      const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, radius);
      grad.addColorStop(0, `rgba(${a}, ${(0.12 + pulseEnergy * 0.12).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(${b}, ${(0.05 + pulseEnergy * 0.06).toFixed(3)})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Layered light beams
      drawBeams(now, a, b);

      // Floating warm sparks
      for (const p of sparks) {
        p.x += p.vx * dt * (0.65 + pulseEnergy);
        p.y += p.vy * dt * (0.65 + pulseEnergy);
        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const twinkle = 0.45 + 0.55 * Math.sin(now * 0.003 + p.phase);
        const alpha = (0.14 + pulseEnergy * 0.28) * twinkle;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${a}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      if (Math.abs(pulseEnergy - lastCssEnergy) >= 0.025) {
        lastCssEnergy = pulseEnergy;
        document.documentElement.style.setProperty("--lobby-glow-boost", pulseEnergy.toFixed(2));
      }
      if (!reducedMotion() && !document.hidden) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        rafId = 0;
      }
    }

    function start() {
      if (canvas) return;
      canvas = document.createElement("canvas");
      canvas.id = "lobby-ambience-canvas";
      canvas.setAttribute("aria-hidden", "true");
      Object.assign(canvas.style, {
        position: "fixed",
        inset: "-16px",
        width: "calc(100% + 32px)",
        height: "calc(100% + 32px)",
        zIndex: "0",
        pointerEvents: "none",
      });
      ctx = canvas.getContext("2d");
      if (!ctx) {
        canvas = null;
        return;
      }
      document.body.prepend(canvas);
      resize();
      if (reducedMotion()) {
        document.documentElement.style.setProperty("--lobby-px", "0px");
        document.documentElement.style.setProperty("--lobby-py", "0px");
      }
      window.addEventListener("resize", resize, { passive: true });
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      if (!reducedMotion()) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        drawFrame(performance.now());
      }
    }

    function onPointerMove(e) {
      if (reducedMotion()) {
        document.documentElement.style.setProperty("--lobby-px", "0px");
        document.documentElement.style.setProperty("--lobby-py", "0px");
        return;
      }
      pendingPointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pendingPointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      if (pointerRafId) return;
      pointerRafId = window.requestAnimationFrame(() => {
        pointerRafId = 0;
        document.documentElement.style.setProperty("--lobby-px", (pendingPointerX * -14).toFixed(1) + "px");
        document.documentElement.style.setProperty("--lobby-py", (pendingPointerY * -10).toFixed(1) + "px");
      });
    }

    function onVisibility() {
      if (!document.hidden && !reducedMotion() && !rafId && canvas) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    function destroy() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (pointerRafId) {
        window.cancelAnimationFrame(pointerRafId);
        pointerRafId = 0;
      }
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      canvas = null;
      ctx = null;
    }

    return {
      start,
      destroy,
      pulse: () => {
        if (reducedMotion()) return;
        pulseEnergy = Math.min(1, pulseEnergy + 0.35);
      },
    };
  }

  window.LuckyLobbyAmbience = { create };
})();
