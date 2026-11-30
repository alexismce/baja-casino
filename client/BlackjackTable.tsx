import React, { useEffect, useState } from "react";

export type HandPhase = "betting" | "player-turn" | "dealer-turn" | "settled";

export interface TablePulseItem {
  id: string;
  label: string;
  metric: string;
  tag: string;
  highlighted?: boolean;
}

export interface SplitHandSummary {
  total: number;
  bet: number;
  status: "playing" | "stood" | "bust" | "finished";
  outcome?: string | null;
}

export interface BlackjackTableProps {
  balance: number;
  bet: number;
  maxBet?: number;
  phase: HandPhase;
  playerTotal: number;
  dealerTotal: number | null;
  hands?: SplitHandSummary[];
  activeHandIndex?: number;
  canDouble: boolean;
  canSplit: boolean;
  statusMessage?: string;
  pulses: TablePulseItem[];
  onDeal: () => void;
  onHit: () => void;
  onStand: () => void;
  onDoubleDown: () => void;
  onSplit: () => void;
  onChangeBet: (nextBet: number) => void;
  onMaxBet: () => void;
  onToggleMute?: (muted: boolean) => void;
  children: React.ReactNode;
}

const QUICK_BETS = [5, 10, 25, 50, 100] as const;

export const BlackjackTable: React.FC<BlackjackTableProps> = ({
  balance,
  bet,
  maxBet = 100,
  phase,
  playerTotal,
  dealerTotal,
  hands,
  activeHandIndex = 0,
  canDouble,
  canSplit,
  statusMessage,
  pulses,
  onDeal,
  onHit,
  onStand,
  onDoubleDown,
  onSplit,
  onChangeBet,
  onMaxBet,
  onToggleMute,
  children,
}) => {
  const [muted, setMuted] = useState(false);

  const isBusy = phase === "player-turn" || phase === "dealer-turn";
  const effectiveMaxBet = Math.max(1, Math.min(maxBet, balance));
  const clampedBet = Math.min(Math.max(1, Math.floor(bet)), effectiveMaxBet);
  const canAffordDeal = !isBusy && balance >= 1 && clampedBet <= balance;
  const canAffordExtraStake = balance >= clampedBet;

  const setSafeBet = (next: number) => {
    const normalized = Math.min(Math.max(1, Math.floor(next)), effectiveMaxBet);
    onChangeBet(normalized);
  };

  const handleToggleAudio = () => {
    setMuted((prev) => {
      const next = !prev;
      onToggleMute?.(next);
      return next;
    });
  };

  // Keyboard shortcuts (ignored when typing in inputs/selects)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      if (phase === "player-turn") {
        if (key === "h") {
          event.preventDefault();
          onHit();
        } else if (key === "s") {
          event.preventDefault();
          onStand();
        } else if (key === "d" && canDouble && canAffordExtraStake) {
          event.preventDefault();
          onDoubleDown();
        } else if (key === "p" && canSplit && canAffordExtraStake) {
          event.preventDefault();
          onSplit();
        }
      } else if (!isBusy && canAffordDeal && (key === " " || key === "enter")) {
        if (document.activeElement?.tagName !== "BUTTON") {
          event.preventDefault();
          onDeal();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    phase,
    isBusy,
    canDouble,
    canSplit,
    canAffordDeal,
    canAffordExtraStake,
    onHit,
    onStand,
    onDoubleDown,
    onSplit,
    onDeal,
  ]);

  const phaseLabel: Record<HandPhase, string> = {
    betting: "Place Wager",
    "player-turn": "Your Turn",
    "dealer-turn": "Dealer Drawing",
    settled: "Round Complete",
  };

  return (
    <main
      className="mx-auto flex w-full max-w-5xl flex-col gap-3 rounded-2xl border border-[#34443E] bg-[#0C1211] p-3 text-[#F4F1E8] shadow-2xl sm:gap-4 sm:p-5"
      aria-label="Blackjack table interface"
    >
      {/* Top Status & Totals Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#34443E] bg-[#151F1D] px-4 py-3">
        <div className="flex flex-col">
          <span className="text-xs font-medium uppercase tracking-wider text-[#D8B66D]">
            Blackjack · {phaseLabel[phase]}
          </span>
          <div className="text-lg font-semibold tabular-nums sm:text-xl">
            {balance.toLocaleString()}{" "}
            <span className="text-xs font-normal text-[#B7C5BD]">credits</span>
          </div>
        </div>

        {/* Multi-hand / Single-hand Totals */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 tabular-nums">
          {hands && hands.length > 1 ? (
            hands.map((hand, idx) => {
              const isActive = phase === "player-turn" && idx === activeHandIndex;
              return (
                <div
                  key={idx}
                  className={`rounded-lg border px-2.5 py-1 text-xs sm:text-sm ${
                    isActive
                      ? "border-[#D8B66D] bg-[#1B2926] text-[#F4F1E8]"
                      : "border-[#34443E] bg-[#0C1211]/60 text-[#B7C5BD]"
                  }`}
                >
                  Hand {idx + 1}: <strong>{hand.total}</strong>
                </div>
              );
            })
          ) : (
            <div className="rounded-lg border border-[#34443E] bg-[#1B2926] px-3 py-1.5 text-sm">
              <span className="text-[#B7C5BD]">Player: </span>
              <strong className="text-[#F4F1E8]">{playerTotal}</strong>
            </div>
          )}

          <div className="rounded-lg border border-[#34443E] bg-[#1B2926] px-3 py-1.5 text-sm">
            <span className="text-[#B7C5BD]">Dealer: </span>
            <strong className="text-[#F4F1E8]">
              {dealerTotal !== null ? dealerTotal : "—"}
            </strong>
          </div>
        </div>
      </header>

      {/* Main Felt Stage + Live Status Banner */}
      <section className="flex flex-col gap-3">
        <div className="relative min-h-[240px] overflow-hidden rounded-2xl border border-[#34443E] bg-gradient-to-b from-[#17352C] to-[#10261F] p-3 shadow-inner sm:min-h-[300px] sm:p-5">
          {children}
        </div>

        {/* Accessible Live Announcement Region */}
        <div
          role="status"
          aria-live="polite"
          className="min-h-[2.25rem] rounded-xl border border-[#34443E] bg-[#151F1D] px-3.5 py-2 text-center text-sm text-[#F4F1E8]"
        >
          {statusMessage ||
            (phase === "player-turn"
              ? "Choose Hit (H), Stand (S), Double (D), or Split (P)."
              : "Select your virtual-credit wager (1–100) and deal.")}
        </div>

        {/* Adaptive Pulse Strip (1 col mobile -> 2 col tablet -> 4 col desktop) */}
        {pulses.length > 0 && (
          <div
            className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
            aria-label="Table activity metrics"
          >
            {pulses.map((item) => (
              <article
                key={item.id}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition-colors duration-200 ${
                  item.highlighted
                    ? "border-[#D8B66D] bg-[#1B2926]"
                    : "border-[#34443E] bg-[#151F1D]"
                }`}
              >
                <div>
                  <div className="text-xs text-[#B7C5BD]">{item.label}</div>
                  <div className="font-semibold tabular-nums text-[#F4F1E8]">
                    {item.metric}
                  </div>
                </div>
                <span className="rounded-md bg-[#0C1211]/70 px-2 py-0.5 text-xs text-[#B7C5BD]">
                  {item.tag}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Responsive Action Dock (44px+ Touch Targets) */}
      <section
        className="flex flex-col gap-3 rounded-2xl border border-[#34443E] bg-[#151F1D] p-3 sm:p-4"
        aria-label="Blackjack controls"
      >
        {phase === "player-turn" ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <button
              type="button"
              onClick={onHit}
              className="min-h-[46px] rounded-xl bg-[#D8B66D] px-4 py-2.5 text-sm font-bold text-[#0C1211] transition-colors duration-200 hover:bg-[#F3D996] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B66D]"
            >
              HIT <span className="hidden text-xs font-normal opacity-75 sm:inline">(H)</span>
            </button>

            <button
              type="button"
              onClick={onStand}
              className="min-h-[46px] rounded-xl border border-[#D8B66D] bg-[#1B2926] px-4 py-2.5 text-sm font-bold text-[#F4F1E8] transition-colors duration-200 hover:bg-[#243632] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B66D]"
            >
              STAND <span className="hidden text-xs font-normal opacity-75 sm:inline">(S)</span>
            </button>

            <button
              type="button"
              disabled={!canDouble || !canAffordExtraStake}
              onClick={onDoubleDown}
              className="min-h-[46px] rounded-xl border border-[#34443E] bg-[#1B2926] px-4 py-2.5 text-sm font-semibold text-[#F4F1E8] transition-colors duration-200 hover:border-[#D8B66D] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B66D]"
            >
              DOUBLE <span className="hidden text-xs font-normal opacity-75 sm:inline">(D)</span>
            </button>

            <button
              type="button"
              disabled={!canSplit || !canAffordExtraStake}
              onClick={onSplit}
              className="min-h-[46px] rounded-xl border border-[#34443E] bg-[#1B2926] px-4 py-2.5 text-sm font-semibold text-[#F4F1E8] transition-colors duration-200 hover:border-[#D8B66D] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B66D]"
            >
              SPLIT <span className="hidden text-xs font-normal opacity-75 sm:inline">(P)</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Stepper + Quick-Bet Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-xl border border-[#34443E] bg-[#0C1211] p-1">
                <button
                  type="button"
                  disabled={isBusy || clampedBet <= 1}
                  onClick={() => setSafeBet(clampedBet - 1)}
                  className="min-h-[40px] min-w-[40px] rounded-lg bg-[#1B2926] text-base font-bold text-[#F4F1E8] transition-colors hover:bg-[#263834] disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B66D]"
                  aria-label="Decrease wager by 1 credit"
                >
                  −
                </button>

                <label className="sr-only" htmlFor="blackjack-wager-input">
                  Wager in virtual credits
                </label>
                <input
                  id="blackjack-wager-input"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={effectiveMaxBet}
                  disabled={isBusy}
                  value={clampedBet}
                  onChange={(e) => setSafeBet(Number(e.target.value) || 1)}
                  className="w-20 bg-transparent text-center text-sm font-semibold tabular-nums text-[#F4F1E8] focus:outline-none"
                />

                <button
                  type="button"
                  disabled={isBusy || clampedBet >= effectiveMaxBet}
                  onClick={() => setSafeBet(clampedBet + 1)}
                  className="min-h-[40px] min-w-[40px] rounded-lg bg-[#1B2926] text-base font-bold text-[#F4F1E8] transition-colors hover:bg-[#263834] disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B66D]"
                  aria-label="Increase wager by 1 credit"
                >
                  +
                </button>
              </div>

              {/* Quick-select chips */}
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Quick wager presets">
                {QUICK_BETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={isBusy || balance < preset || preset > maxBet}
                    onClick={() => setSafeBet(preset)}
                    className={`min-h-[40px] rounded-lg border px-2.5 text-xs font-semibold tabular-nums transition-colors disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B66D] ${
                      clampedBet === preset
                        ? "border-[#D8B66D] bg-[#D8B66D]/20 text-[#F3D996]"
                        : "border-[#34443E] bg-[#1B2926] text-[#B7C5BD] hover:border-[#D8B66D]"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={isBusy || balance < 1}
                  onClick={onMaxBet}
                  className="min-h-[40px] rounded-lg border border-[#34443E] bg-[#1B2926] px-3 text-xs font-bold text-[#D8B66D] transition-colors hover:border-[#D8B66D] disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B66D]"
                >
                  MAX
                </button>
              </div>
            </div>

            {/* Primary Deal Action */}
            <button
              type="button"
              disabled={!canAffordDeal}
              onClick={onDeal}
              className="min-h-[48px] w-full rounded-xl bg-[#D8B66D] px-6 py-3 text-sm font-bold tracking-wide text-[#0C1211] transition-colors duration-200 hover:bg-[#F3D996] disabled:cursor-not-allowed disabled:opacity-40 lg:w-auto lg:min-w-[180px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B66D]"
            >
              {phase === "dealer-turn"
                ? "DEALER DRAWING..."
                : `DEAL HAND (${clampedBet} CR)`}
            </button>
          </div>
        )}
      </section>

      {/* Footer: Virtual Credit Disclaimer & Audio Toggle */}
      <footer className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#B7C5BD]">
        <span>Virtual credits only · No cash value · Dealer stands on all 17s</span>
        <button
          type="button"
          onClick={handleToggleAudio}
          className="min-h-[38px] rounded-lg border border-[#34443E] bg-[#151F1D] px-3 py-1.5 text-[#F4F1E8] transition-colors hover:border-[#D8B66D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B66D]"
          aria-pressed={muted}
        >
          {muted ? "Unmute Audio" : "Mute Audio"}
        </button>
      </footer>
    </main>
  );
};
