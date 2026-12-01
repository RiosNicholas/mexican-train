// Package httpapi serves the game registry over HTTP and WebSocket.
package httpapi

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"net/http"
	"time"

	"github.com/coder/websocket"

	"mexican-train/server/internal/game"
)

func New(reg *game.Registry, originPatterns []string) http.Handler {
	mux := http.NewServeMux()

	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("ok"))
	})

	// Provisional until the lobby flow is designed.
	mux.HandleFunc("POST /games", func(w http.ResponseWriter, r *http.Request) {
		g := reg.Create()
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)
		json.NewEncoder(w).Encode(map[string]string{"code": g.Code})
	})

	mux.HandleFunc("GET /games/{code}/ws", func(w http.ResponseWriter, r *http.Request) {
		g := reg.Get(r.PathValue("code"))
		if g == nil {
			http.NotFound(w, r)
			return
		}
		c, err := websocket.Accept(w, r, &websocket.AcceptOptions{OriginPatterns: originPatterns})
		if err != nil {
			return
		}
		defer c.CloseNow()

		ctx, cancel := context.WithCancel(r.Context())
		defer cancel()

		// A random id per connection is provisional until the lobby flow settles reconnects.
		p := &game.Player{ID: rand.Text(), Send: make(chan []byte, 16)}
		if !g.Send(game.Join{Player: p}) {
			c.Close(websocket.StatusGoingAway, "game ended")
			return
		}
		defer g.Send(game.Leave{Player: p})

		// The writer is the only goroutine that writes or pings. Pings need a
		// concurrent reader to receive the pong, which the loop below provides.
		go func() {
			defer cancel()
			ping := time.NewTicker(30 * time.Second)
			defer ping.Stop()
			for {
				select {
				case msg, ok := <-p.Send:
					if !ok {
						c.Close(websocket.StatusPolicyViolation, "removed from game")
						return
					}
					wctx, wcancel := context.WithTimeout(ctx, 5*time.Second)
					err := c.Write(wctx, websocket.MessageText, msg)
					wcancel()
					if err != nil {
						return
					}
				case <-ping.C:
					pctx, pcancel := context.WithTimeout(ctx, 10*time.Second)
					err := c.Ping(pctx)
					pcancel()
					if err != nil {
						return
					}
				case <-ctx.Done():
					return
				}
			}
		}()

		// No read timeout: a player may think for a long time, and a timed-out
		// read would close the connection. Dead peers are caught by the pings.
		for {
			if _, _, err := c.Read(ctx); err != nil {
				return
			}
		}
	})

	return mux
}
