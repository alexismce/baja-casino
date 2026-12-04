import React, { useEffect, useId, useState } from "react";
import "./slots-layout.css";

export type HandPhase = "betting" | "player-turn" | "dealer-turn" | "settled";

export interface TablePulseItem {
  id: string;
  label: string;
  metric: string;
  tag: string;
  highlighted?: boolean;
}

export interface PlayerHandSummary {
  total: number;
  bet: number;
  status: "playing" | "stood" | "bust" | "finished";
  outcome?: "win" | "lose" | "push" | "bust" | "blackjack" | null;
}

export interface BlackjackTableProps {
  balance: number;
  bet: number;
  maxBet?: number;
  phase: HandPhase;
  playerTotal: number;
  hands?: PlayerHandSummary[];
  activeHandIndex?: number;
  dealerTotal: number | null;
  statusMessage?: string;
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

const QUICK_CHIPS = [5, 10, 25, 50, 100];

export const BlackjackTable: React.FC<BlackjackTableProps> = ({
  balance,
  bet,
  maxBet = 100,
  phase,
  playerTotal,
  hands = [],
  activeHandIndex = 0,
  dealerTotal,
  statusMessage,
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
  const wagerInputId = useId();

  const isPlayerTurn = phase === "player-turn";
  const isBusy = isPlayerTurn || phase === "dealer-turn";
  const effectiveMaxBet = Math.max(1, Math.min(maxBet, Math.floor(balance)));
  const totalActiveWager =
    hands.length > 0
      ? hands.reduce((sum, hand) => sum + hand.bet, 0)
      : bet;

  const clampBet = (raw: number) => {
    if (!Number.isFinite(raw)) return 1;
    return Math.min(effectiveMaxBet, Math.max(1, Math.round(raw)));
  };

  const handleToggleAudio = () => {
    setMuted((prev) => {
      const next = !prev;
      onToggleMute?.(next);
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      if (isPlayerTurn) {
        if (key === "h") {
          event.preventDefault();
          onHit();
        } else if (key === "s") {
          event.preventDefault();
          onStand();
        } else if (key === "d" && canDouble && balance >= bet) {
          event.preventDefault();
          onDoubleDown();
        } else if (key === "p" && canSplit && balance >= bet) {
          event.preventDefault();
          onSplit();
        }
      } else if (!isBusy && key === "enter" && balance >= bet) {
        event.preventDefault();
        onDeal();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isPlayerTurn,
    isBusy,
    canDouble,
    canSplit,
    balance,
    bet,
    onHit,
    onStand,
    onDoubleDown,
    onSplit,
    onDeal,
  ]);

  return (
    <main
      className="slots-shell bj-shell"
      aria-label="Blackjack virtual-credit table"
    >
      {/* Top Status & Totals Bar */}
      <header className="reel-bar bj-header">
        <div className="bj-header__meta">
          <span className="bj-phase-badge">
            Blackjack · {phase.replace("-", " ")}
          </span>
          <div className="bj-balance tabular-figures">
            Balance: <strong>{Math.floor(balance).toLocaleString()}</strong>{" "}
            <span className="bj-unit">credits</span>
          </div>
        </div>

        <div className="bj-scores tabular-figures" aria-label="Current hand totals">
          {hands.length > 1 ? (
            hands.map((hand, idx) => (
              <span
                key={idx}
                className={`bj-score-pill ${
                  idx === activeHandIndex && isPlayerTurn
                    ? "bj-score-pill--active"
                    : ""
                }`}
              >
                Hand {idx + 1}: <strong>{hand.total}</strong>
                {hand.outcome ? ` (${hand.outcome})` : ""}
              </span>
            ))
          ) : (
            <span className="bj-score-pill">
              Player: <strong>{playerTotal}</strong>
            </span>
          )}

          <span className="bj-score-pill">
            Dealer:{" "}
            <strong>{dealerTotal !== null ? dealerTotal : "Hidden"}</strong>
          </span>
        </div>
      </header>

      {/* Main Felt Stage + Compact Pulse Strip */}
      <section className="bj-stage-wrap">
        <div className="reel-stage bj-felt-stage">{children}</div>

        {statusMessage && (
          <p className="bj-status-banner" role="status" aria-live="polite">
            {statusMessage}
          </p>
        )}

        {pulses.length > 0 && (
          <div className="pulse-grid" aria-label="Table activity pulses">
            {pulses.map((item) => (
              <article
                key={item.id}
                className={`pulse-card ${
                  item.highlighted ? "pulse-card--active" : ""
                }`}
              >
                <div>
                  <div className="bj-pulse-label">{item.label}</div>
                  <div className="bj-pulse-metric tabular-figures">
                    {item.metric}
                  </div>
                </div>
                <span className="bj-pulse-tag">{item.tag}</span>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Adaptive Action Dock */}
      <section className="action-dock bj-dock" aria-label="Blackjack actions">
        {isPlayerTurn ? (
          <div className="bj-turn-controls">
            <button
              type="button"
              onClick={onHit}
              className="bj-btn bj-btn--primary focus-ring"
              aria-keyshortcuts="h"
            >
              Hit <kbd className="bj-kbd">H</kbd>
            </button>
            <button
              type="button"
              onClick={onStand}
              className="bj-btn bj-btn--secondary focus-ring"
              aria-keyshortcuts="s"
            >
              Stand <kbd className="bj-kbd">S</kbd>
            </button>
            <button
              type="button"
              disabled={!canDouble || balance < bet}
              onClick={onDoubleDown}
              className="bj-btn bj-btn--secondary focus-ring"
              aria-keyshortcuts="d"
            >
              Double <kbd className="bj-kbd">D</kbd>
            </button>
            <button
              type="button"
              disabled={!canSplit || balance < bet}
              onClick={onSplit}
              className="bj-btn bj-btn--secondary focus-ring"
              aria-keyshortcuts="p"
            >
              Split <kbd className="bj-kbd">P</kbd>
            </button>
          </div>
        ) : (
          <div className="bj-bet-controls">
            <div className="bj-wager-group">
              <div className="bj-stepper" role="group" aria-label="Adjust wager">
                <button
                  type="button"
                  disabled={isBusy || bet <= 1}
                  onClick={() => onChangeBet(clampBet(bet - 1))}
                  className="bj-btn bj-btn--icon focus-ring"
                  aria-label="Decrease wager by 1 credit"
                >
                  −
                </button>

                <label htmlFor={wagerInputId} className="sr-only">
                  Wager in virtual credits
                </label>
                <input
                  id={wagerInputId}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={effectiveMaxBet}
                  step={1}
                  disabled={isBusy}
                  value={bet}
                  onChange={(e) => onChangeBet(clampBet(Number(e.target.value)))}
                  className="bj-wager-input tabular-figures focus-ring"
                />

                <button
                  type="button"
                  disabled={isBusy || bet >= effectiveMaxBet}
                  onClick={() => onChangeBet(clampBet(bet + 1))}
                  className="bj-btn bj-btn--icon focus-ring"
                  aria-label="Increase wager by 1 credit"
                >
                  +
                </button>
              </div>

              <div className="bj-chips" role="group" aria-label="Quick bet presets">
                {QUICK_CHIPS.filter((chip) => chip <= maxBet).map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={isBusy || balance < chip}
                    onClick={() => onChangeBet(clampBet(chip))}
                    className={`bj-chip focus-ring ${
                      bet === chip ? "bj-chip--selected" : ""
                    }`}
                  >
                    {chip}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={isBusy || balance < 1}
                  onClick={onMaxBet}
                  className="bj-chip bj-chip--max focus-ring"
                >
                  Max
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={isBusy || balance < bet || bet < 1}
              onClick={onDeal}
              className="bj-btn bj-btn--primary bj-btn--deal focus-ring"
            >
              {phase === "dealer-turn" ? "Dealer Turn…" : "Deal Hand"}
            </button>
          </div>
        )}
      </section>

      {/* Footer with Virtual-Credit Notice & Audio Toggle */}
      <footer className="audio-footer bj-footer">
        <span className="bj-disclaimer">
          Active Wager: <strong>{totalActiveWager}</strong> credits · Virtual
          credits only (no cash value)
        </span>
        <button
          type="button"
          onClick={handleToggleAudio}
          className="bj-btn bj-btn--secondary bj-btn--sm focus-ring"
          aria-pressed={muted}
        >
          {muted ? "Unmute Audio" : "Mute Audio"}
        </button>
      </footer>
    </main>
  );
};