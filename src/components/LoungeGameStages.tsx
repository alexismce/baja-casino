import React, { useState } from "react";
import "../styles/lounge-tables.css";

interface BlackjackStageProps {
  canAct: boolean;
  statusText: string;
  onDeal: () => void;
  onHit: () => void;
  onStand: () => void;
  onSplit: () => void;
  onDouble: () => void;
  dealerCards?: React.ReactNode;
  playerCards?: React.ReactNode;
}

export const BlackjackStage: React.FC<BlackjackStageProps> = ({
  canAct,
  statusText,
  onDeal,
  onHit,
  onStand,
  onSplit,
  onDouble,
  dealerCards,
  playerCards,
}) => (
  <div className="grid gap-4">
    <div className="bj-table" role="region" aria-label="Blackjack table">
      <div className="bj-zone-label">Dealer</div>
      <div className="flex flex-col items-center gap-3">
        {dealerCards}
        <div className="bj-prompt">{statusText}</div>
        {playerCards}
      </div>
      <div className="bj-zone-label">Player</div>
    </div>

    <div className="bj-actions" role="group" aria-label="Blackjack actions">
      <button type="button" className="bj-btn bj-btn--primary" onClick={onDeal} disabled={canAct}>
        DEAL
      </button>
      <button type="button" className="bj-btn" onClick={onHit} disabled={!canAct}>
        HIT
      </button>
      <button type="button" className="bj-btn" onClick={onStand} disabled={!canAct}>
        STAND
      </button>
      <button type="button" className="bj-btn" onClick={onSplit} disabled={!canAct}>
        SPLIT
      </button>
      <button type="button" className="bj-btn" onClick={onDouble} disabled={!canAct}>
        DOUBLE
      </button>
    </div>
  </div>
);

interface CoinTossStageProps {
  bet: number;
  isFlipping: boolean;
  lastSide: "Heads" | "Tails";
  onToss: (choice: "Heads" | "Tails") => void;
}

export const CoinTossStage: React.FC<CoinTossStageProps> = ({
  bet,
  isFlipping,
  lastSide,
  onToss,
}) => {
  const [choice, setChoice] = useState<"Heads" | "Tails">("Heads");

  return (
    <div className="coin-stage" role="region" aria-label="Coin toss stage">
      <div className={`coin-disc ${isFlipping ? "coin-disc--flipping" : ""}`} aria-live="polite">
        {isFlipping ? "..." : lastSide}
      </div>

      <div className="flex gap-2" role="group" aria-label="Call heads or tails">
        {(["Heads", "Tails"] as const).map((side) => {
          const active = choice === side;
          return (
            <button
              key={side}
              type="button"
              onClick={() => setChoice(side)}
              disabled={isFlipping}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border transition ${
                active
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-slate-800/80 text-slate-200 border-white/10"
              }`}
            >
              {side}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={isFlipping}
        onClick={() => onToss(choice)}
        className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold tracking-wide transition tabular-num"
      >
        {isFlipping ? "Tossing..." : `Toss Coin (${bet} credits)`}
      </button>
    </div>
  );
};
