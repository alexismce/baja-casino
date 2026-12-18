/**
 * Real-time Socket.IO gameplay handlers extracted from src/app.js.
 * Keeps attachRealtime(io, store) as the app entrypoint while isolating
 * place_bet, blackjack_*, and video_poker_* event handling.
 */
export function createGameSocketHandlers({
  store,
  checkRateLimit,
  requestIdFrom,
  assertGamePlayable,
  playForSession,
  blackjackResponse,
  videoPokerResponse,
  publicBlackjackState,
  publicVideoPokerState,
  broadcastLobbyEvent,
  slotHeatByScope = new Map(),
  getSlotHeat,
  withSessionLock = (_sessionId, fn) => fn(),
  onSocketConnect,
  onSocketDisconnect,
}) {
  return function registerGameSocketHandlers(io, targetStore = store) {
    /* ----- Shared live lobby presence & heat tracking ----- */
    const machinePresence = new Map(); // machineId -> Set of socket.ids
    const socketMachine = new Map(); // socket.id -> machineId

    function machinePresenceDelta() {
      const presence = {};
      for (const [machineId, sessions] of machinePresence) {
        presence[machineId] = sessions.size;
      }
      return presence;
    }

    function broadcastMachinePresence() {
      if (!io || typeof io.emit !== "function") return;
      io.emit("machine_presence", machinePresenceDelta());
    }

    function trackMachine(socketId, machineId, add) {
      if (!machineId) return;
      let sessions = machinePresence.get(machineId);
      if (!sessions) {
        if (!add) return;
        sessions = new Set();
        machinePresence.set(machineId, sessions);
      }
      if (add) sessions.add(socketId);
      else sessions.delete(socketId);
      if (sessions.size === 0) machinePresence.delete(machineId);
      broadcastMachinePresence();
    }

    io.on("connection", async (socket) => {
      try {
        if (typeof onSocketConnect === "function") onSocketConnect(socket);
        socket.once("disconnect", () => {
          const machine = socketMachine.get(socket.id);
          if (machine) {
            socketMachine.delete(socket.id);
            trackMachine(socket.id, machine, false);
          }
          if (typeof onSocketDisconnect === "function") onSocketDisconnect(socket);
        });

        const { sessionId } = socket.data;
        const session = await targetStore.get(sessionId);
        if (!session) {
          socket.disconnect(true);
          return;
        }
        socket.emit("balance_update", session.balance);

        const rejectGameRequest = (requestId, failure) => {
          const details = typeof failure === "string" ? { error: failure } : failure;
          socket.emit("game_error", {
            requestId,
            error: details.error,
            ...(details.code ? { code: details.code } : {}),
          });
        };

        const safePayload = (input) => (input && typeof input === "object" && !Array.isArray(input) ? input : null);

        socket.on("video_poker_resume", async () => {
          try {
            const current = await targetStore.get(sessionId);
            if (current?.poker) {
              socket.emit("video_poker_start", {
                requestId: null,
                state: publicVideoPokerState(current.poker),
                balance: current.balance,
                resumed: true,
              });
            }
          } catch (error) {
            console.error("Video poker resume failed:", error);
          }
        });

        socket.on("video_poker_deal", async (input) => {
          const payload = safePayload(input);
          const requestId = requestIdFrom(payload);
          if (!payload) {
            rejectGameRequest(requestId, "Invalid request payload.");
            return;
          }
          const playable = assertGamePlayable("poker");
          if (!playable.ok) {
            rejectGameRequest(requestId, playable.error);
            return;
          }
          if (!checkRateLimit(sessionId)) {
            rejectGameRequest(requestId, "Too many requests. Please wait a moment.");
            return;
          }
          try {
            const response = await withSessionLock(sessionId, () =>
              videoPokerResponse(targetStore, sessionId, "deal", payload),
            );
            if (response.error) {
              rejectGameRequest(requestId, response.error);
              return;
            }
            socket.emit("balance_update", response.payload.balance);
            socket.emit(response.event, { ...response.payload, requestId });
          } catch (error) {
            console.error("Video poker deal failed:", error);
            rejectGameRequest(
              requestId,
              "The video poker hand could not be dealt. No credits were deducted.",
            );
          }
        });

        socket.on("video_poker_draw", async (input) => {
          const payload = safePayload(input);
          const requestId = requestIdFrom(payload);
          if (!payload) {
            rejectGameRequest(requestId, "Invalid request payload.");
            return;
          }
          const playable = assertGamePlayable("poker");
          if (!playable.ok) {
            rejectGameRequest(requestId, playable.error);
            return;
          }
          if (!checkRateLimit(sessionId)) {
            rejectGameRequest(requestId, "Too many requests. Please wait a moment.");
            return;
          }
          try {
            const response = await withSessionLock(sessionId, () =>
              videoPokerResponse(targetStore, sessionId, "draw", payload),
            );
            if (response.error) {
              rejectGameRequest(requestId, response.error);
              return;
            }
            socket.emit("balance_update", response.payload.balance);
            socket.emit(response.event, { ...response.payload, requestId });
          } catch (error) {
            console.error("Video poker draw failed:", error);
            rejectGameRequest(requestId, "The video poker draw could not be completed.");
          }
        });

        socket.on("place_bet", async (input) => {
          const payload = safePayload(input);
          const requestId = requestIdFrom(payload);
          if (!payload) {
            rejectGameRequest(requestId, "Invalid request payload.");
            return;
          }
          const requestedGame = typeof payload.game === "string" ? payload.game : "slots";
          const playable = assertGamePlayable(requestedGame);
          if (!playable.ok) {
            rejectGameRequest(requestId, playable.error);
            return;
          }
          if (!checkRateLimit(sessionId)) {
            rejectGameRequest(requestId, "Too many requests. Please wait a moment.");
            return;
          }

          try {
            const response = await withSessionLock(sessionId, () =>
              playForSession(targetStore, sessionId, payload),
            );
            if (response.error) {
              rejectGameRequest(requestId, response);
              return;
            }

            if (!response.replayed) socket.emit("balance_update", response.balance);
            socket.emit("spin_result", {
              ...response,
              game: payload.game,
              requestId,
            });

            // Track live lobby presence for slot machines.
            const playedGame = typeof payload.game === "string" ? payload.game : "slots";
            const previousGame = socketMachine.get(socket.id);
            if (previousGame && previousGame !== playedGame) {
              trackMachine(socket.id, previousGame, false);
            }
            socketMachine.set(socket.id, playedGame);
            trackMachine(socket.id, playedGame, true);

            // Broadcast significant wins to the live lobby feed.
            if (typeof broadcastLobbyEvent === "function" && response && !response.error && !response.replayed) {
              const totalWin = response.totalWin ?? response.payout ?? 0;
              const bet = response.bet ?? 0;
              const multiplier = bet > 0 ? totalWin / bet : 0;
              const isBigWin = multiplier >= 10 || response.freeSpinsAwarded > 0 || response.jackpot?.tier;
              if (isBigWin) {
                const machineName = response.result?.machineName
                  || response.result?.machine
                  || playedGame;
                broadcastLobbyEvent(
                  "win",
                  `Big win on ${machineName}: ${totalWin} credits (${Math.round(multiplier * 100) / 100}×)`,
                  "info",
                );
              }
            }
          } catch (error) {
            console.error("Realtime game request failed:", error);
            rejectGameRequest(requestId, "An unexpected game error occurred.");
          }
        });

        socket.on("blackjack_resume", async () => {
          try {
            const activeSession = await targetStore.get(sessionId);
            if (!activeSession?.blackjack) return;
            socket.emit("blackjack_start", {
              requestId: null,
              state: publicBlackjackState(activeSession.blackjack, activeSession.balance),
              bet: activeSession.blackjack.bet,
              payout: 0,
              balance: activeSession.balance,
              resumed: true,
            });
          } catch (error) {
            console.error("Blackjack resume failed:", error);
          }
        });

        socket.on("blackjack_deal", async (input) => {
          const payload = safePayload(input);
          const requestId = requestIdFrom(payload);
          if (!payload) {
            rejectGameRequest(requestId, "Invalid request payload.");
            return;
          }
          const playable = assertGamePlayable("blackjack");
          if (!playable.ok) {
            rejectGameRequest(requestId, playable.error);
            return;
          }
          if (!checkRateLimit(sessionId)) {
            rejectGameRequest(requestId, "Too many requests. Please wait a moment.");
            return;
          }

          try {
            const response = await withSessionLock(sessionId, () =>
              blackjackResponse(targetStore, sessionId, "deal", payload),
            );
            if (response.error) {
              rejectGameRequest(requestId, response.error);
              return;
            }
            socket.emit("balance_update", response.payload.balance);
            socket.emit(response.event, { ...response.payload, requestId });
          } catch (error) {
            console.error("Blackjack deal failed:", error);
            rejectGameRequest(requestId, "The hand could not be dealt. No credits were deducted.");
          }
        });

        socket.on("blackjack_action", async (input) => {
          const payload = safePayload(input);
          const requestId = requestIdFrom(payload);
          if (!payload) {
            rejectGameRequest(requestId, "Invalid request payload.");
            return;
          }
          const playable = assertGamePlayable("blackjack");
          if (!playable.ok) {
            rejectGameRequest(requestId, playable.error);
            return;
          }
          if (!checkRateLimit(sessionId)) {
            rejectGameRequest(requestId, "Too many requests. Please wait a moment.");
            return;
          }

          try {
            const response = await withSessionLock(sessionId, () =>
              blackjackResponse(targetStore, sessionId, "action", payload),
            );
            if (response.error) {
              rejectGameRequest(requestId, response.error);
              return;
            }
            socket.emit("balance_update", response.payload.balance);
            socket.emit(response.event, { ...response.payload, requestId });
          } catch (error) {
            console.error("Blackjack action failed:", error);
            rejectGameRequest(requestId, "The blackjack action could not be completed.");
          }
        });
      } catch (error) {
        console.error("Socket connection handler failed:", error);
        try {
          socket.disconnect(true);
        } catch {}
      }
    });
  };
}
