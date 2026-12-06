import React, { useState } from "react";
import "./slots-layout.css";

export interface PulseItem {
  id: string;
  label: string;
  metric: string;
  tag: string;
  highlighted?: boolean;
}

export interface SlotsScreenProps {
  balance: number;
  bet: number;
  isSpinning: boolean;
  paylinesCount: number;
  multiplier: number;
  pulses: PulseItem[];
  onSpin: () => void;
  onChangeBet: (nextBet: number) => void;
  onMaxBet: () => void;
  onToggleMute?: (muted: boolean) => void;
  children: React.ReactNode;
}

export const SlotsScreen: React.FC<SlotsScreenProps> = ({
  balance,
  bet,
  isSpinning,
  paylinesCount,
  multiplier,
  pulses,
  onSpin,
  onChangeBet,
  onMaxBet,
  onToggleMute,
  children,
}) => {
  const [muted, setMuted] = useState(false);

  const handleToggleAudio = () => {
    setMuted((prev) => {
      const next = !prev;
      onToggleMute?.(next);
      return next;
    });
  };

  return (
    <main className="slots-shell" aria-label="Slot machine interface">
      {/* Reel Bar */}
      <header className="reel-bar">
        <div>
          <span className="text-xs uppercase tracking-wider text-slate-400">
            Paylines · {paylinesCount}
          </span>
          <div className="font-semibold tabular-figures">
            Balance: ${balance.toFixed(2)}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {multiplier > 1 && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 tabular-figures">
              {multiplier}x Active
            </span>
          )}
          <span className="text-sm text-slate-300 tabular-figures">
            Bet: ${bet.toFixed(2)}
          </span>
        </div>
      </header>

      {/* Main Stage: Recessed Reels + Compact Pulse Strip */}
      <section className="flex flex-col gap-3">
        <div className="reel-stage">{children}</div>

        <div className="pulse-grid" aria-label="Live game activity">
          {pulses.map((item) => (
            <article
              key={item.id}
              className={`pulse-card ${item.highlighted ? "pulse-card--active" : ""}`}
            >
              <div>
                <div className="text-xs text-slate-400">{item.label}</div>
                <div className="font-semibold tabular-figures">{item.metric}</div>
              </div>
              <span className="text-xs text-slate-400">{item.tag}</span>
            </article>
          ))}
        </div>
      </section>

      {/* Action Dock */}
      <section className="action-dock" aria-label="Spin and bet controls">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isSpinning || bet <= 0.25}
            onClick={() => onChangeBet(Math.max(0.25, Number((bet - 0.25).toFixed(2))))}
            className="focus-ring px-3 py-2 rounded-lg bg-slate-800 disabled:opacity-40"
            aria-label="Decrease bet"
          >
            −
          </button>
          <span className="min-w-[72px] text-center font-medium tabular-figures">
            ${bet.toFixed(2)}
          </span>
          <button
            type="button"
            disabled={isSpinning}
            onClick={() => onChangeBet(Number((bet + 0.25).toFixed(2)))}
            className="focus-ring px-3 py-2 rounded-lg bg-slate-800 disabled:opacity-40"
            aria-label="Increase bet"
          >
            +
          </button>
          <button
            type="button"
            disabled={isSpinning}
            onClick={onMaxBet}
            className="focus-ring px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 disabled:opacity-40"
          >
            MAX
          </button>
        </div>

        <button
          type="button"
          disabled={isSpinning || balance < bet}
          onClick={onSpin}
          className="spin-btn focus-ring"
        >
          {isSpinning ? "SPINNING..." : "SPIN"}
        </button>

        <div className="flex justify-end text-xs text-slate-400 tabular-figures">
          Total Wager: ${bet.toFixed(2)}
        </div>
      </section>

      {/* Audio Footer */}
      <footer className="audio-footer">
        <span>{muted ? "Sound muted" : "Sound effects active"}</span>
        <button
          type="button"
          onClick={handleToggleAudio}
          className="focus-ring px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200"
          aria-pressed={muted}
        >
          {muted ? "Unmute Audio" : "Mute Audio"}
        </button>
      </footer>
    </main>
  );
};
