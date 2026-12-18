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
  onSocketConnect,
  onSocketDisconnect,
  withSessionLock = (_sessionId, fn) => fn(),
}) {
  return function registerGameSocketHandlers(io, targetStore = store) {
    io.on("connection", async (socket) => {
      try {
        if (typeof onSocketConnect === "function") onSocketConnect(socket);
        socket.once("disconnect", () => {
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
