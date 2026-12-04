(() => {
  function getOptimalDpr(lowPower = false) {
    const raw = window.devicePixelRatio || 1;
    return lowPower ? 1 : Math.min(raw, 2);
  }

  function enhanceBabylonScene(instance) {
    const B = window.BABYLON;
    if (!B || !instance || instance.disposed || !instance.scene || !instance.engine) return;

    const dpr = getOptimalDpr(instance.lowPower);
    instance.engine.setHardwareScalingLevel(1 / dpr);

    if (!instance.lowPower && B.DefaultRenderingPipeline && !instance.pipeline) {
      const pipeline = new B.DefaultRenderingPipeline("luckyPipeline", true, instance.scene, instance.scene.cameras);
      pipeline.samples = 4;
      pipeline.fxaaEnabled = true;
      pipeline.bloomEnabled = true;
      pipeline.bloomThreshold = 0.72;
      pipeline.bloomWeight = 0.35;
      pipeline.bloomKernel = 48;
      pipeline.imageProcessingEnabled = true;
      pipeline.imageProcessing.toneMappingEnabled = true;
      pipeline.imageProcessing.toneMappingType = B.ImageProcessingConfiguration.TONEMAPPING_ACES;
      pipeline.imageProcessing.contrast = 1.12;
      pipeline.imageProcessing.exposure = 1.08;
      instance.pipeline = pipeline;
    }

    instance.render();
  }

  function configurePhaserScale(phaserGame) {
    if (!phaserGame?.scale) return;
    phaserGame.scale.scaleMode = window.Phaser?.Scale?.FIT ?? 1;
    phaserGame.scale.autoCenter = window.Phaser?.Scale?.CENTER_BOTH ?? 1;
    phaserGame.scale.refresh();
  }

  window.LuckyGraphicsPipeline = {
    getOptimalDpr,
    enhanceBabylonScene,
    configurePhaserScale,
  };
})();