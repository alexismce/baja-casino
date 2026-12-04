(() => {
  const container = document.querySelector(".baja-dynamic-bg");
  const img = document.getElementById("baja-dynamic-bg-img");
  if (!container || !img) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lowPower =
    reducedMotion ||
    navigator.connection?.saveData === true ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);

  if (lowPower) return;

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = null;

  const maxShiftPx = 22;
  const maxTiltDeg = 1.6;

  function updateTargetsFromNormalized(nx, ny) {
    const clampedX = Math.max(-1, Math.min(1, nx));
    const clampedY = Math.max(-1, Math.min(1, ny));
    targetX = -clampedX * maxShiftPx;
    targetY = -clampedY * maxShiftPx;

    container.style.setProperty("--bg-tilt-y", `${(clampedX * maxTiltDeg).toFixed(2)}deg`);
    container.style.setProperty("--bg-tilt-x", `${(-clampedY * maxTiltDeg).toFixed(2)}deg`);

    if (!rafId) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function tick() {
    currentX += (targetX - currentX) * 0.1;
    currentY += (targetY - currentY) * 0.1;

    container.style.setProperty("--bg-x", `${currentX.toFixed(2)}px`);
    container.style.setProperty("--bg-y", `${currentY.toFixed(2)}px`);

    if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "mouse") {
        const nx = (event.clientX / window.innerWidth) * 2 - 1;
        const ny = (event.clientY / window.innerHeight) * 2 - 1;
        updateTargetsFromNormalized(nx, ny);
      }
    },
    { passive: true },
  );

  window.addEventListener(
    "deviceorientation",
    (event) => {
      if (typeof event.gamma !== "number" || typeof event.beta !== "number") return;
      const nx = event.gamma / 30;
      const ny = (event.beta - 45) / 30;
      updateTargetsFromNormalized(nx, ny);
    },
    { passive: true },
  );

  window.addEventListener(
    "scroll",
    () => {
      const scrollRatio = Math.min(1, window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight));
      updateTargetsFromNormalized(0, scrollRatio * 0.7 - 0.35);
    },
    { passive: true },
  );
})();