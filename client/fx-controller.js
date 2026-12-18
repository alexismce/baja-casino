(() => {
  const TAU = Math.PI * 2;

  function create({ getEffectScale, isSoundEnabled, getAudioGraph, isReducedMotion }) {
    const canvas = document.createElement("canvas");
    canvas.id = "takeover-fx";
    canvas.className = "takeover-fx";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    const context = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    const particles = [];
    let events = [];
    let frameId;
    let startedAt = 0;
    let duration = 0;
    let active = false;
    let seed = 1;
    let audioBus;
    let analyser;
    let spectrum;
    let activeVoices = 0;
    let lastFrame = 0;
    let lastPaint = 0;
    let detailScale = 1;
    let slowFrames = 0;

    function random() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    function resize() {
      detailScale = Math.max(0.2, Math.min(1, getEffectScale()));
      // Cap full-screen overlay DPR at 1.25 to avoid fill-rate stalls on HiDPI/Retina
      dpr = Math.min(window.devicePixelRatio || 1, detailScale < 0.5 ? 1 : 1.25);
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function getAudioBus() {
      if (!isSoundEnabled()) return null;
      const graph = getAudioGraph();
      if (!graph?.context || !graph.destination) return null;
      if (audioBus?.context !== graph.context || audioBus?.destination !== graph.destination) {
        const bus = graph.context.createGain();
        analyser = graph.context.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.72;
        spectrum = new Uint8Array(analyser.frequencyBinCount);
        bus.connect(analyser);
        analyser.connect(graph.destination);
        audioBus = { context: graph.context, destination: graph.destination, bus };
      }
      return audioBus;
    }

    function playRocket() {
      const graph = getAudioBus();
      if (!graph || activeVoices >= 5) return;
      const { context: audioContext, bus } = graph;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(180, now);
      oscillator.frequency.exponentialRampToValueAtTime(1800, now + 0.65);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);
      oscillator.connect(gain);
      gain.connect(bus);
      activeVoices += 1;
      oscillator.onended = () => {
        activeVoices = Math.max(0, activeVoices - 1);
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start(now);
      oscillator.stop(now + 0.7);
    }

    function playExplosion(power = 1) {
      const graph = getAudioBus();
      if (!graph || activeVoices >= 7) return;
      const { context: audioContext, bus } = graph;
      const now = audioContext.currentTime;
      const length = Math.ceil(audioContext.sampleRate * 0.45);
      const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < length; index += 1) {
        samples[index] = (random() * 2 - 1) * (1 - index / length);
      }
      const source = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const gain = audioContext.createGain();
      const bass = audioContext.createOscillator();
      const bassGain = audioContext.createGain();
      source.buffer = buffer;
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2800, now);
      filter.frequency.exponentialRampToValueAtTime(170, now + 0.42);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.16 * power, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      bass.type = "sine";
      bass.frequency.setValueAtTime(82, now);
      bass.frequency.exponentialRampToValueAtTime(34, now + 0.24);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.exponentialRampToValueAtTime(0.18 * power, now + 0.004);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      bass.connect(bassGain);
      bassGain.connect(bus);
      activeVoices += 1;
      source.onended = () => {
        activeVoices = Math.max(0, activeVoices - 1);
        source.disconnect();
        filter.disconnect();
        gain.disconnect();
        bass.disconnect();
        bassGain.disconnect();
      };
      source.start(now);
      source.stop(now + 0.46);
      bass.start(now);
      bass.stop(now + 0.28);
    }

    function addParticle(particle) {
      const cap = Math.round(110 + 170 * Math.max(0.2, Math.min(1, detailScale)));
      if (particles.length < cap) {
        particles.push(particle);
      }
    }

    function colors() {
      return ["#6ffff0", "#ffd978", "#ff67b7", "#8fa9ff", "#fff5d3"];
    }

    function burst(x, y, amount, palette = colors(), power = 1) {
      const scaledAmount = Math.max(8, Math.round(amount * (0.55 + 0.45 * detailScale)));
      for (let index = 0; index < scaledAmount; index += 1) {
        const angle = random() * TAU;
        const velocity = (70 + random() * 290) * power;
        addParticle({
          kind: "spark",
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity,
          gravity: 190,
          drag: 0.985,
          life: 0.65 + random() * 0.9,
          maxLife: 1.55,
          size: 1.4 + random() * 2.5,
          color: palette[Math.floor(random() * palette.length)],
        });
      }
      addParticle({
        kind: "ring",
        x,
        y,
        prevX: x,
        prevY: y,
        vx: 0,
        vy: 0,
        gravity: 0,
        drag: 1,
        life: 0.58,
        maxLife: 0.58,
        size: 10,
        color: "#fff1a8",
        radius: 6,
        growth: 480,
      });
    }

    function comet(fromLeft = true, meteor = false) {
      const x = fromLeft ? -50 : width + 50;
      const y = height * (0.06 + random() * 0.3);
      const velocity = meteor ? 720 : 560;
      addParticle({
        kind: meteor ? "meteor" : "comet",
        x,
        y,
        prevX: x,
        prevY: y,
        vx: (fromLeft ? 1 : -1) * velocity * (0.75 + random() * 0.25),
        vy: velocity * (0.42 + random() * 0.28),
        gravity: meteor ? 95 : 20,
        drag: 1,
        life: meteor ? 1.55 : 1.2,
        maxLife: meteor ? 1.55 : 1.2,
        size: meteor ? 7 : 4.5,
        color: meteor ? "#ff9b3d" : "#a9fff4",
        impact: 0,
      });
      playRocket();
    }

    function firework() {
      burst(
        width * (0.14 + random() * 0.72),
        height * (0.16 + random() * 0.42),
        Math.round(28 + random() * 18),
        colors(),
        0.8 + random() * 0.35,
      );
      playExplosion(0.72);
    }

    function schedule(time, callback) {
      events.push({ time, callback, fired: false });
    }

    function triggerTakeover({ preset = "win", intensity = 1, durationMs, seed: requestedSeed } = {}) {
      const scale = Math.max(0, Math.min(1, getEffectScale())) * Math.max(0.2, Math.min(1.5, intensity));
      if (scale <= 0 || isReducedMotion()) return false;
      stop();
      seed = Number.isFinite(requestedSeed)
        ? requestedSeed >>> 0
        : (Date.now() ^ Math.floor(performance.now() * 1000)) >>> 0;
      resize();
      slowFrames = 0;
      duration = Math.max(
        1800,
        Math.min(
          5400,
          durationMs ??
            (preset === "bonus"
              ? 4400
              : preset === "ambient"
                ? 2400
                : preset === "jackpot"
                  ? 3400
                  : 3000),
        ),
      );
      startedAt = performance.now();
      lastFrame = startedAt;
      lastPaint = 0;
      active = true;
      canvas.classList.remove("ending");
      canvas.classList.add("active");
      canvas.dataset.preset = preset;

      if (preset === "bonus") {
        schedule(80, () => comet(true, false));
        schedule(420, () => comet(false, true));
        schedule(880, () => firework());
        schedule(1340, () => comet(true, true));
        schedule(1880, () => firework());
        schedule(2420, () => firework());
        schedule(2960, () => {
          firework();
          burst(width / 2, height * 0.66, 58, ["#ffef9b", "#ffffff", "#ff5fbc"], 1.2);
          playExplosion(1);
        });
      } else if (preset === "ambient") {
        schedule(60, () => comet(random() > 0.5));
        schedule(480, () =>
          burst(width / 2, height * 0.5, Math.round(12 + random() * 12), ["#fff1a8", "#ffffff", "#a9fff4"], 0.5),
        );
        schedule(980, () => comet(random() > 0.5));
        schedule(1460, () =>
          burst(width * (0.3 + random() * 0.4), height * 0.5, Math.round(10 + random() * 10), colors(), 0.45),
        );
      } else {
        schedule(80, () => comet(random() > 0.5));
        schedule(640, () => firework());
        schedule(1320, () => firework());
        if (preset === "jackpot") {
          schedule(1980, () => {
            firework();
            burst(width / 2, height * 0.4, 68, colors(), 1.3);
          });
        }
      }
      frameId = requestAnimationFrame(frame);
      return true;
    }

    function audioEnergy() {
      if (!analyser || !spectrum) return 0;
      analyser.getByteFrequencyData(spectrum);
      let total = 0;
      for (let i = 0; i < spectrum.length; i += 1) total += spectrum[i];
      return total / spectrum.length / 255;
    }

    function frame(now) {
      if (!active) return;
      if (typeof document !== "undefined" && document.hidden) {
        lastFrame = now;
        frameId = requestAnimationFrame(frame);
        return;
      }

      const minimumFrameTime = detailScale < 0.5 ? 28 : 0;
      if (minimumFrameTime && now - lastPaint < minimumFrameTime) {
        frameId = requestAnimationFrame(frame);
        return;
      }
      const rawDt = now - lastFrame;
      if (rawDt > 34) {
        slowFrames += 1;
        if (slowFrames >= 6 && detailScale > 0.45) {
          detailScale = 0.45;
          slowFrames = 0;
        }
      } else {
        slowFrames = Math.max(0, slowFrames - 1);
      }

      lastPaint = now;
      const elapsed = now - startedAt;
      const dt = Math.min(0.035, Math.max(0, rawDt / 1000));
      lastFrame = now;

      for (let i = 0; i < events.length; i += 1) {
        const event = events[i];
        if (!event.fired && elapsed >= event.time) {
          event.fired = true;
          event.callback();
        }
      }

      context.clearRect(0, 0, width, height);
      context.save();
      context.globalCompositeOperation = "lighter";
      const energy = audioEnergy();
      const dragPow = dt * 60;

      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        particle.life -= dt;
        if (particle.life <= 0) {
          // O(1) swap-and-pop removal instead of O(n) splice
          particles[index] = particles[particles.length - 1];
          particles.pop();
          continue;
        }

        if (particle.kind === "ring") {
          particle.radius += particle.growth * dt;
          const alpha = Math.min(1, particle.life / Math.min(particle.maxLife, 0.45));
          context.globalAlpha = alpha;
          context.strokeStyle = particle.color;
          context.lineWidth = 2.6 * (1 - energy * 0.25);
          context.beginPath();
          context.arc(particle.x, particle.y, particle.radius, 0, TAU);
          context.stroke();
          continue;
        }

        const stepDrag = particle.drag === 1 ? 1 : Math.pow(particle.drag, dragPow);
        particle.vx *= stepDrag;
        particle.vy = particle.vy * stepDrag + (particle.gravity || 0) * dt;
        particle.prevX = particle.x;
        particle.prevY = particle.y;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;

        if (particle.kind === "meteor" && !particle.impact && particle.y > height * 0.82) {
          particle.impact = 1;
          burst(particle.x, height * 0.84, 24, ["#ffb34f", "#ff5f39", "#fff0ac"], 0.95);
          playExplosion(0.82);
        }

        const alpha = Math.min(1, particle.life / Math.min(particle.maxLife, 0.45));
        const trailScale = particle.kind === "meteor" ? 3.4 : particle.kind === "comet" ? 2.6 : 1.75;
        const tailX = particle.x - (particle.x - particle.prevX) * trailScale;
        const tailY = particle.y - (particle.y - particle.prevY) * trailScale;

        // Motion-blur streak tail without heap allocations
        context.strokeStyle = particle.color;
        context.lineWidth = Math.max(1, particle.size * (particle.kind === "meteor" ? 1.85 : 1.05));
        context.globalAlpha = alpha * 0.65;
        context.beginPath();
        context.moveTo(tailX, tailY);
        context.lineTo(particle.x, particle.y);
        context.stroke();

        // Fast two-pass additive glow (no expensive per-particle shadowBlur)
        const coreRadius = particle.size * (1 + energy * 0.35);
        context.fillStyle = particle.color;
        if (detailScale >= 0.45) {
          context.globalAlpha = alpha * 0.24;
          context.beginPath();
          context.arc(particle.x, particle.y, coreRadius * (2.4 + energy * 0.7), 0, TAU);
          context.fill();
        }
        context.globalAlpha = alpha;
        context.beginPath();
        context.arc(particle.x, particle.y, coreRadius, 0, TAU);
        context.fill();
      }

      context.restore();
      if (elapsed >= duration && particles.length === 0) {
        stop();
        return;
      }
      if (elapsed >= duration) canvas.classList.add("ending");
      frameId = requestAnimationFrame(frame);
    }

    function stop() {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = undefined;
      active = false;
      particles.length = 0;
      events = [];
      context.clearRect(0, 0, width, height);
      canvas.classList.remove("active", "ending");
      canvas.dataset.preset = "";
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") stop();
    });
    window.addEventListener(
      "pointermove",
      () => {
        if (active) stop();
      },
      { passive: true },
    );
    resize();

    return {
      triggerTakeover,
      stop,
      isActive: () => active,
    };
  }

  window.LuckyTakeoverFX = { create };
})();
