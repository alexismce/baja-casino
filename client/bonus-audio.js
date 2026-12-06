(() => {
  function create({
    synth,
    Utterance,
    playCue,
    isSoundEnabled,
    getVolume,
    onVoiceStatus,
    playVoiceClip,
    stopVoiceClip,
  }) {
    let voiceEnabled = false;
    let activeUtterance;
    let activeClipToken = 0;

    function canPlayVoice() {
      const hasEngine = typeof playVoiceClip === "function" || (synth && Utterance);
      return voiceEnabled && hasEngine && isSoundEnabled() && getVolume() > 0;
    }

    function stopVoice() {
      activeClipToken += 1;
      if (typeof stopVoiceClip === "function") {
        stopVoiceClip();
      }
      if (!activeUtterance) return;
      synth.cancel();
      activeUtterance = undefined;
    }

    function speak(message, { echo, rate = 0.82, pitch = 1.48, clip, echoClip } = {}) {
      if (!canPlayVoice()) return;
      const volume = Math.min(1, Math.max(0, getVolume()));

      if (typeof playVoiceClip === "function" && clip) {
        onVoiceStatus("");
        stopVoice();
        const token = ++activeClipToken;
        const started = playVoiceClip(clip, {
          volume,
          onEnd: () => {
            if (activeClipToken !== token) return;
            if (echoClip && canPlayVoice()) {
              playVoiceClip(echoClip, {
                volume: Math.min(1, Math.max(0, getVolume())) * 0.45,
              });
            }
          },
        });
        if (started) return;
      }

      if (!synth || !Utterance) return;
      try {
        const voice = synth.getVoices().find((item) => item.localService && /^en(?:-|$)/i.test(item.lang));
        if (!voice) {
          console.warn("No on-device English voice is available for bonus announcements.");
          onVoiceStatus("No on-device English voice available.");
          return;
        }
        onVoiceStatus("");
        stopVoice();
        const utterance = new Utterance(message);
        utterance.voice = voice;
        utterance.volume = volume;
        utterance.rate = rate;
        utterance.pitch = pitch;
        utterance.onend = () => {
          if (activeUtterance !== utterance) return;
          activeUtterance = undefined;
          if (echo && canPlayVoice()) {
            try {
              const repeat = new Utterance(echo);
              repeat.voice = voice;
              repeat.volume = Math.min(1, Math.max(0, getVolume())) * 0.35;
              repeat.rate = 0.72;
              repeat.pitch = 0.72;
              repeat.onend = () => { if (activeUtterance === repeat) activeUtterance = undefined; };
              repeat.onerror = (event) => {
                if (activeUtterance === repeat) activeUtterance = undefined;
                if (event.error !== "canceled" && event.error !== "interrupted") {
                  console.warn("Could not repeat the bonus announcement:", event.error);
                  onVoiceStatus("Arcade voice could not play.");
                }
              };
              activeUtterance = repeat;
              synth.speak(repeat);
            } catch (error) {
              activeUtterance = undefined;
              console.warn("Could not repeat the bonus announcement:", error);
              onVoiceStatus("Arcade voice could not play.");
            }
          }
        };
        utterance.onerror = (event) => {
          if (activeUtterance === utterance) activeUtterance = undefined;
          if (event.error !== "canceled" && event.error !== "interrupted") {
            console.warn("Could not announce the bonus:", event.error);
            onVoiceStatus("Arcade voice could not play.");
          }
        };
        activeUtterance = utterance;
        synth.speak(utterance);
      } catch (error) {
        activeUtterance = undefined;
        console.warn("Could not announce the bonus:", error);
        onVoiceStatus("Arcade voice could not play.");
      }
    }

    function announce(result) {
      const puzzle = result.bonusPayout > 0;
      const wheel = result.fortuneWheel?.triggered === true;
      if ((!puzzle && !wheel) || !isSoundEnabled() || getVolume() <= 0) return;
      playCue("bonus");
      speak(
        puzzle && wheel
          ? "Puzzle bonus and fortune wheel bonus!"
          : puzzle
            ? "Puzzle bonus!"
            : "Fortune wheel bonus!",
        {
          clip:
            puzzle && wheel
              ? "bonus-puzzle-and-wheel"
              : puzzle
                ? "bonus-puzzle"
                : "bonus-fortune-wheel",
        }
      );
    }

    function announceAward(wheel) {
      if (!wheel?.triggered || !isSoundEnabled() || getVolume() <= 0) return;
      playCue("bonus");
      if (wheel.multiplier === 2) {
        speak("Dooouble! Two times the line bet!", {
          echo: "Double!",
          rate: 0.72,
          pitch: 1.72,
          clip: "wheel-2x-double",
          echoClip: "wheel-2x-echo",
        });
      } else {
        const knownClip = [3, 4, 5, 8, 10].includes(Number(wheel.multiplier))
          ? `wheel-${wheel.multiplier}x`
          : undefined;
        speak(`${wheel.multiplier} times the line bet!`, {
          rate: wheel.multiplier >= 8 ? 0.74 : 0.82,
          pitch: wheel.multiplier >= 8 ? 1.68 : 1.45,
          clip: knownClip,
        });
      }
    }

    function announceOutcome({ game, outcome, net, payout }) {
      if (!canPlayVoice()) return;
      const won = Number(net) > 0;
      const amount = Number.isFinite(Number(payout)) ? Number(payout).toLocaleString("en-US") : "";
      let message;
      let delivery;

      if (game === "blackjack") {
        if (outcome === "blackjack") {
          message = "Blaaackjack! Dealer defeated!";
          delivery = { rate: 0.72, pitch: 1.75, clip: "blackjack-natural" };
        } else if (outcome === "win") {
          message = "Viiictory! You beat the dealer!";
          delivery = { rate: 0.78, pitch: 1.58, clip: "blackjack-victory" };
        } else if (outcome === "bust") {
          message = "Buuust! Round over!";
          delivery = { rate: 0.68, pitch: 0.82, clip: "blackjack-bust" };
        } else if (outcome === "push") {
          message = "Push! The battle is even!";
          delivery = { rate: 0.9, pitch: 1.3, clip: "blackjack-push" };
        } else {
          message = "Dealer takes the round!";
          delivery = { rate: 0.78, pitch: 0.95, clip: "blackjack-dealer-wins" };
        }
      } else if (game === "poker") {
        const payingHand = Number(payout) > 0;
        message = won
          ? `${outcome}! Power hand! ${amount} credits!`
          : payingHand
            ? `${outcome}! ${amount} credits returned!`
            : "No match! Round complete!";
        delivery = won || payingHand
          ? {
              rate: 0.75,
              pitch: 1.62,
              clip: outcome === "Royal Flush" ? "poker-royal-flush" : "poker-power-hand",
            }
          : { rate: 0.86, pitch: 1.02, clip: "poker-no-match" };
      } else if (game === "roulette") {
        message = won ? `Direct hit! ${amount} credits!` : "Wheel result locked! Try the next spin!";
        delivery = won
          ? { rate: 0.72, pitch: 1.7, clip: "roulette-direct-hit" }
          : { rate: 0.88, pitch: 1.08, clip: "roulette-next-spin" };
      } else if (game === "baccarat") {
        message = won
          ? `Punto Banco win! ${amount} credits!`
          : outcome === "push"
            ? "Tie! Stake returned!"
            : "Banker table settles the hand!";
        delivery = won
          ? { rate: 0.76, pitch: 1.56 }
          : { rate: 0.86, pitch: 1.05 };
      } else if (game === "craps") {
        message = won
          ? `Shooter hits! ${amount} credits!`
          : outcome === "push"
            ? "Shooter pushes! Stake returned!"
            : "Seven out! Next shooter up!";
        delivery = won
          ? { rate: 0.74, pitch: 1.66 }
          : { rate: 0.84, pitch: 1.02 };
      } else if (game === "threecard") {
        message = won
          ? `Three card winner! ${amount} credits!`
          : outcome === "push"
            ? "Tie hand! Ante returned!"
            : "Dealer takes the three card showdown!";
        delivery = won
          ? { rate: 0.75, pitch: 1.6 }
          : { rate: 0.85, pitch: 1.02 };
      } else if (game === "dice") {
        message = won ? `Exact hit! ${amount} credits!` : "The die has spoken! Round over!";
        delivery = won
          ? { rate: 0.7, pitch: 1.72, clip: "dice-exact-hit" }
          : { rate: 0.82, pitch: 1.05, clip: "dice-round-over" };
      } else if (game === "coin") {
        message = won ? `Coin flip victory! ${amount} credits!` : "Other side wins the round!";
        delivery = won
          ? { rate: 0.72, pitch: 1.68, clip: "coin-victory" }
          : { rate: 0.82, pitch: 1.02 };
      } else if (game === "slots" && won) {
        message = `Biiig reel win! ${amount} credit payout!`;
        delivery = { rate: 0.76, pitch: 1.62, clip: "slots-big-reel-win" };
      } else {
        return;
      }

      speak(message, delivery);
    }

    return {
      announce,
      announceAward,
      announceOutcome,
      stopVoice,
      setVoiceEnabled(enabled) {
        voiceEnabled = enabled;
        if (!enabled) {
          stopVoice();
          onVoiceStatus("");
        }
      },
    };
  }

  window.LuckyBonusAudio = { create };
})();
