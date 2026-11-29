import React, { useState } from "react";
import "./slots-layout.css";

export type HandPhase = "betting" | "player-turn" | "dealer-turn" | "settled";

export interface TablePulseItem {
  id: string;
  label: string;
  metric: string;
  tag: string;
  highlighted?: boolean;
}

export interface BlackjackTableProps {
  balance: number;
  bet: number;
  phase: HandPhase;
  playerTotal: number;
  dealerTotal: number | null;
  canDouble: boolean;
  canSplit: boolean;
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

export const BlackjackTable: React.FC<BlackjackTableProps> = ({
  balance,
  bet,
  phase,
  playerTotal,
  dealerTotal,
  canDouble,
  canSplit,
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

  const handleToggleAudio = () => {
    setMuted((prev) => {
      const next = !prev;
      onToggleMute?.(next);
      return next;
    });
  };

  return (
    <main className="slots-shell" aria-label="Blackjack table interface">
      {/* Top Status & Totals Bar */}
      <header className="reel-bar">
        <div>
          <span className="text-xs uppercase tracking-wider text-slate-400">
            Blackjack · {phase.replace("-", " ")}
          </span>
          <div className="font-semibold tabular-figures">
            Balance: ${balance.toFixed(2)}
          </div>
        </div>

        <div className="flex items-center gap-3 tabular-figures">
          <span className="text-sm text-slate-300">
            Player: <strong>{playerTotal}</strong>
          </span>
          <span className="text-sm text-slate-300">
            Dealer: <strong>{dealerTotal !== null ? dealerTotal : "--"}</strong>
          </span>
        </div>
      </header>

      {/* Main Felt Stage + Compact Pulse Strip */}
      <section className="flex flex-col gap-3">
        <div className="reel-stage">{children}</div>

        <div className="pulse-grid" aria-label="Table activity pulses">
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
      <section className="action-dock" aria-label="Blackjack actions">
        {phase === "player-turn" ? (
          <>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onHit}
                className="focus-ring px-4 py-2.5 rounded-lg bg-slate-800 font-semibold"
              >
                HIT
              </button>
              <button
                type="button"
                onClick={onStand}
                className="focus-ring px-4 py-2.5 rounded-lg bg-slate-800 font-semibold"
              >
                STAND
              </button>
            </div>

            <button
              type="button"
              disabled={!canDouble || balance < bet}
              onClick={onDoubleDown}
              className="spin-btn focus-ring"
            >
              DOUBLE
            </button>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={!canSplit || balance < bet}
                onClick={onSplit}
                className="focus-ring px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 disabled:opacity-40"
              >
                SPLIT
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isBusy || bet <= 1}
                onClick={() => onChangeBet(Math.max(1, Number((bet - 1).toFixed(2))))}
                className="focus-ring px-3 py-2 rounded-lg bg-slate-800 disabled:opacity-40"
                aria-label="Decrease wager"
              >
                −
              </button>
              <span className="min-w-[72px] text-center font-medium tabular-figures">
                ${bet.toFixed(2)}
              </span>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onChangeBet(Number((bet + 1).toFixed(2)))}
                className="focus-ring px-3 py-2 rounded-lg bg-slate-800 disabled:opacity-40"
                aria-label="Increase wager"
              >
                +
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={onMaxBet}
                className="focus-ring px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 disabled:opacity-40"
              >
                MAX
              </button>
            </div>

            <button
              type="button"
              disabled={isBusy || balance < bet}
              onClick={onDeal}
              className="spin-btn focus-ring"
            >
              {phase === "dealer-turn" ? "DEALER..." : "DEAL HAND"}
            </button>

            <div className="flex justify-end text-xs text-slate-400 tabular-figures">
              Hand Wager: ${bet.toFixed(2)}
            </div>
          </>
        )}
      </section>

      {/* Audio Footer */}
      <footer className="audio-footer">
        <span>{muted ? "Table audio muted" : "Table audio active"}</span>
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
