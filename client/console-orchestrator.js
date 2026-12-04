(() => {
  const GAME_CATALOG = Object.freeze([
    { id: "slots",         title: "Lucky Slots",   category: "Reels",  renderer: "hybrid", hotkey: "1" },
    { id: "fortune-slots", title: "Fortune Wheel", category: "Reels",  renderer: "hybrid", hotkey: "2" },
    { id: "blackjack",     title: "Blackjack",     category: "Tables", renderer: "phaser", hotkey: "3" },
    { id: "video-poker",   title: "Video Poker",   category: "Tables", renderer: "phaser", hotkey: "4" },
    { id: "roulette",      title: "Roulette",      category: "Wheel",  renderer: "phaser", hotkey: "5" },
    { id: "plinko",        title: "Plinko",        category: "Arcade", renderer: "phaser", hotkey: "6" },
    { id: "crash",         title: "Crash",         category: "Arcade", renderer: "phaser", hotkey: "7" },
    { id: "coin",          title: "Coin Toss",     category: "Quick",  renderer: "phaser", hotkey: "8" },
    { id: "dice",          title: "Dice Roll",     category: "Quick",  renderer: "phaser", hotkey: "9" },
  ]);

  class ConsoleOrchestrator {
    constructor({ onSwitchGame, onPrimaryAction, onAdjustBet }) {
      this.activeGame = "slots";
      this.busy = false;
      this.generation = 0;
      this.lastRequestId = null;
      this.onSwitchGame = onSwitchGame;
      this.onPrimaryAction = onPrimaryAction;
      this.onAdjustBet = onAdjustBet;
      this._bindGlobalControls();
    }

    nextGeneration() {
      this.generation += 1;
      return this.generation;
    }

    isCurrentGeneration(token) {
      return token === this.generation;
    }

    setBusy(isBusy) {
      this.busy = Boolean(isBusy);
      const chassis = document.querySelector(".console-chassis");
      if (chassis) chassis.dataset.busy = String(this.busy);
      document.querySelectorAll("[data-lock-on-spin='true']").forEach((el) => {
        el.disabled = this.busy;
      });
    }

    createRequestId(prefix = this.activeGame) {
      const id = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      this.lastRequestId = id;
      return id;
    }

    async switchGame(gameId) {
      if (this.busy) return false;
      const spec = GAME_CATALOG.find((g) => g.id === gameId);
      if (!spec) return false;

      const token = this.nextGeneration();
      const ok = await this.onSwitchGame?.(spec, token);
      if (!ok || !this.isCurrentGeneration(token)) return false;

      this.activeGame = spec.id;
      const url = new URL(window.location.href);
      url.searchParams.set("game", spec.id);
      window.history.replaceState({}, "", url);
      return true;
    }

    _bindGlobalControls() {
      window.addEventListener("keydown", (event) => {
        if (event.repeat) return;
        const tag = document.activeElement?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

        if (event.code === "Space" && !this.busy) {
          event.preventDefault();
          this.onPrimaryAction?.(this.activeGame);
          return;
        }
        if ((event.key === "[" || event.key === "-") && !this.busy) {
          this.onAdjustBet?.(-1);
          return;
        }
        if ((event.key === "]" || event.key === "+" || event.key === "=") && !this.busy) {
          this.onAdjustBet?.(1);
          return;
        }
        const byHotkey = GAME_CATALOG.find((g) => g.hotkey === event.key);
        if (byHotkey && !this.busy) {
          this.switchGame(byHotkey.id);
        }
      });

      window.addEventListener("resize", () => {
        window.LuckyGraphicsPipeline?.configurePhaserScale(window.__luckyPhaserGame);
      });
    }
  }

  window.LuckyConsole = { GAME_CATALOG, ConsoleOrchestrator };
})();