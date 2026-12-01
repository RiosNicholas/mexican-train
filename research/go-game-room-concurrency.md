# Go concurrency pattern for per-game rooms

Research for [#6](https://github.com/RiosNicholas/mexican-train/issues/6). Question: what is the idiomatic way to structure a Go server, using `github.com/coder/websocket` v1.8.15, where each game is a room of 2–8 connections sharing authoritative state with hidden hands?

**Short answer:** run one goroutine per game that owns all game state and receives commands over a channel. Give each connection a reader goroutine and a writer goroutine. The game sends each player their own filtered view through a small buffered channel and never blocks on it. If a player's queue is full, that player is dropped and can reconnect. A mutex-guarded `map[code]*Game` is the registry. Details and sketches follow.

Sources are cited inline. "Source:" links to `coder/websocket` point at the v1.8.15 tag, which is the version in `server/go.mod`.

---

## 1. What coder/websocket guarantees

### Concurrent use

- **"All methods may be called concurrently except for Reader and Read."** This is the doc comment on `Conn` ([conn.go#L29-L30](https://github.com/coder/websocket/blob/v1.8.15/conn.go#L29-L30), [pkg.go.dev](https://pkg.go.dev/github.com/coder/websocket@v1.8.15#Conn)).
  - Many goroutines may call `Write` at the same time, because it locks internally. That is still a bad design here (see §3), but it will not corrupt frames.
  - Only **one** goroutine may read. "Only one Reader may be open at a time" ([read.go#L29](https://github.com/coder/websocket/blob/v1.8.15/read.go#L29)).
- `Writer` also serializes: "Only one writer can be open at a time, multiple calls will block until the previous writer is closed" ([write.go#L27-L28](https://github.com/coder/websocket/blob/v1.8.15/write.go#L27-L28)).

### You must always be reading

- "You must always read from the connection. Otherwise control frames will not be handled. See Reader and CloseRead." ([conn.go#L32-L33](https://github.com/coder/websocket/blob/v1.8.15/conn.go#L32-L33))
- Ping, pong and close frames are processed **inside** `Reader`/`Read` ([read.go#L20-L21](https://github.com/coder/websocket/blob/v1.8.15/read.go#L20-L21)). With no read in progress, the connection cannot answer pings or finish a close.
- For a connection that only receives, `CloseRead(ctx)` starts a goroutine that keeps reading control frames and returns a context that is cancelled when the connection closes ([read.go#L51-L63](https://github.com/coder/websocket/blob/v1.8.15/read.go#L51-L63)). Our players also *send* moves, so we will run our own read loop instead.

### Context usage, and one trap

- Every `Read`, `Write` and `Ping` takes a `context.Context` that bounds that call.
- **Trap:** "On any error from any method, the connection is closed with an appropriate reason. This applies to context expirations as well unfortunately." ([conn.go#L38-L42](https://github.com/coder/websocket/blob/v1.8.15/conn.go#L38-L42)). In code, an expiring context calls `c.close()` through `context.AfterFunc` ([conn.go#L171-L198](https://github.com/coder/websocket/blob/v1.8.15/conn.go#L171-L198)). The maintainer explains why: "The only way we can block an in progress Read or Write is by closing the connection" ([nhooyr/websocket#242](https://github.com/nhooyr/websocket/issues/242)).
  - **Consequence:** do **not** put a short timeout on the long-lived read loop. A player who thinks for 60 seconds would be disconnected. Read with the request or connection context, and only put timeouts on writes and pings. Timing out a write is what you want: a stuck write means a dead or slow client.
- The default read limit is 32768 bytes per message. Going over it closes the connection with `StatusMessageTooBig`. `SetReadLimit` changes it ([read.go#L88-L107](https://github.com/coder/websocket/blob/v1.8.15/read.go#L88-L107)). Game commands are tiny, so the default is fine.

### Heartbeats (ping/pong)

- `Ping(ctx)` "sends a ping to the peer and waits for a pong… Ping must be called concurrently with Reader as it does not read from the connection but instead waits for a Reader call to read the pong." ([conn.go#L216-L222](https://github.com/coder/websocket/blob/v1.8.15/conn.go#L216-L222))
  - So you call `Ping` from a goroutine **other than** the reader, for example the writer goroutine on a ticker. If the pong doesn't arrive before the context expires, the connection is closed (see the trap above). That is the heartbeat behaviour we want.
- The library adds: "TCP Keepalives should suffice for most use cases." ([conn.go#L222](https://github.com/coder/websocket/blob/v1.8.15/conn.go#L222)). An app-level ping still helps here. It detects dead mobile and Wi-Fi clients faster than OS keepalive defaults, and it keeps idle proxies from cutting a quiet game.
- The library answers the browser's pings for us automatically while a read is active. `AcceptOptions.OnPingReceived`/`OnPongReceived` are optional hooks and we don't need them ([accept.go#L67-L81](https://github.com/coder/websocket/blob/v1.8.15/accept.go#L67-L81)).

### Close handshake

- `Close(code, reason)` "will write a WebSocket close frame with a timeout of 5s and then wait 5s for the peer to send a close frame… Additional calls to Close are no-ops… Close will unblock all goroutines interacting with the connection once complete." ([close.go#L86-L98](https://github.com/coder/websocket/blob/v1.8.15/close.go#L86-L98))
  - Because it unblocks every goroutine, the writer goroutine can call `Close` and the reader's blocked `Read` will return an error. That is how one goroutine shuts down the other.
- `CloseNow()` skips the handshake ([close.go#L130-L131](https://github.com/coder/websocket/blob/v1.8.15/close.go#L130-L131)). The idiom in the official examples is `defer c.CloseNow()` right after `Accept`, plus an explicit `c.Close(StatusNormalClosure, "")` on the happy path ([example_test.go](https://github.com/coder/websocket/blob/v1.8.15/example_test.go)). The second call is a no-op, so both are safe.
- The close reason must be ≤125 bytes; "Avoid sending a dynamic reason" ([close.go#L95](https://github.com/coder/websocket/blob/v1.8.15/close.go#L95)).
- `websocket.CloseStatus(err)` tells a normal client close (`StatusNormalClosure`, `StatusGoingAway`) apart from real errors, so the server only logs real errors. The chat example does this ([chat.go](https://github.com/coder/websocket/blob/v1.8.15/internal/examples/chat/chat.go)).

### Cross-origin

- By default `Accept` rejects cross-origin requests. Vite's dev server runs on a different port from the Go server, so either proxy `/ws` through Vite or set `AcceptOptions.OriginPatterns`. Don't use `InsecureSkipVerify` ([accept.go#L30-L53](https://github.com/coder/websocket/blob/v1.8.15/accept.go#L30-L53)).

---

## 2. Actor (goroutine per game) vs mutex-guarded state

Go's guidance:

- Effective Go and the Go blog: "Do not communicate by sharing memory; instead, share memory by communicating", which "ensures that only one goroutine has access to the data at a given time" ([Effective Go: Share by communicating](https://go.dev/doc/effective_go#sharing), [Go blog codewalk](https://go.dev/blog/codelab-share)).
- The Go wiki is explicitly pragmatic about it: "Use whichever is most expressive and/or most simple." Channels suit "passing ownership of data, distributing units of work, communicating async results". Mutexes suit "caches, state". And: "If you ever find your sync.Mutex locking rules are getting too complex, ask yourself whether using channel(s) might be simpler." ([Go wiki: MutexOrChannel](https://go.dev/wiki/MutexOrChannel))

Both work for a 2–8 player turn-based game. The trade-off for this project:

| | Actor: one goroutine owns the game | Mutex: `sync.Mutex` on a `Game` struct |
|---|---|---|
| Race safety | Correct by construction: only one goroutine ever touches state | Correct only if *every* access remembers to lock |
| Multiple event sources (moves, join, leave, disconnect, turn timer, idle timeout) | Natural: one `select` loop | Each source is a separate goroutine that must lock. Timers fire on their own goroutines. |
| Returning an error to the caller | Needs a reply channel, or send the error into the player's own outbound queue | Plain `return err` |
| Amount of code | More: command types and a loop | Less |
| Ordering | Total order of events for free, which helps with logs, replays and tests | Order depends on lock acquisition |
| Testing | Feed commands, read outputs. The game logic can be a pure `Apply(state, cmd)` function. | Also testable, but the locking is part of what you test |
| Typical bug | Blocking inside the loop (for example a blocking send to a slow player) freezes that one game | Doing I/O or blocking while holding the lock, deadlocks, forgetting a lock |

For this codebase, the game has several event sources and timers, and the state is "authoritative" and must not get torn. That fits the actor model. The registry is a map that is read now and then and changed rarely. That is the wiki's "caches, state" case, so use a mutex there. Either way, run tests with `go test -race` ([Go race detector](https://go.dev/doc/articles/race_detector)).

---

## 3. Fanning out per-player views without a slow client blocking the game

The official chat example shows the pattern ([chat.go](https://github.com/coder/websocket/blob/v1.8.15/internal/examples/chat/chat.go)):

- Each subscriber has a **buffered** `msgs chan []byte` (16 by default), and "if the client cannot keep up with the messages, closeSlow is called."
- `publish` "never blocks and so messages to slow subscribers are dropped". It uses `select { case s.msgs <- msg: default: go s.closeSlow() }`.
- Each connection's own goroutine drains its channel and writes with a 5 s timeout (`writeTimeout`), using `CloseRead` to keep control frames flowing.
- `closeSlow` closes the connection with `StatusPolicyViolation, "connection too slow to keep up with messages"`.

Applied to Mexican Train:

1. **The game never touches the socket.** It builds `state.ViewFor(playerID)`, which holds that player's hand plus public info only, marshals it, and does a **non-blocking** send to that player's queue. Filtering happens in the game goroutine, so hidden hands never reach the wrong player's queue. Security depends on `ViewFor` alone, and it can be unit-tested.
2. **One writer goroutine per connection** is the only code that calls `Write` and `Ping` on that `Conn`. A slow network then delays only that player's writer.
3. **When a queue is full, drop the client** (close the connection). They reconnect with their seat token and receive a fresh full view. Because each message is a *full snapshot* of that player's view, nothing has to be replayed.
4. **Variant: "latest view wins".** Since snapshots replace each other, an alternative to dropping is a queue of size 1 where the game swaps the stale view for the new one. This is safe because the game goroutine is the only sender:
   ```go
   select { case <-p.send: default: } // discard stale view if present
   p.send <- msg                       // can't block: we're the only sender and just made room
   ```
   This never disconnects anyone for being slow. The trade-off is that a client stuck forever is never detected by the queue, so you rely on the write timeout and ping instead. Use this if per-event messages (like "X played a tile" animations) are not part of the protocol. Use the drop policy if they are.
5. **Closing the queue**: only the sender should close a channel. The game goroutine is the only sender, so it closes `p.send` when it removes a player. The writer sees the closed channel and closes the connection.

---

## 4. Game registry keyed by game code

- A `sync.Mutex` with `map[string]*Game`. Create, look up, remove.
- Short random codes, retrying on collision while holding the lock. `math/rand/v2` is fine for join codes. Use `crypto/rand` only if knowing a code grants access to a seat.
- The game removes itself from the registry when its goroutine exits (for example after an idle timeout with no players). Use an idle *grace period* instead of exiting the moment the last player leaves, so a refresh or reconnect doesn't destroy the game.
- **Race to handle:** a handler can look up a `*Game` just before that game exits. All sends to the game therefore `select` on the game's `done` channel, so they can never block forever.

---

## 5. Code sketches

These are idiomatic sketches, not drop-in code. `State`, `Move`, `ViewFor` and `Apply` stand in for the real game logic. Requires Go ≥1.22 for `r.PathValue`.

### The game actor

```go
package game

type player struct {
	id   string
	send chan []byte // buffered; only the game goroutine sends on or closes it
}

// Commands the game goroutine accepts.
type joinCmd struct{ p *player }
type leaveCmd struct{ p *player }
type moveCmd struct {
	playerID string
	move     Move
}

type Game struct {
	code string
	cmds chan any
	done chan struct{} // closed when run returns
}

// Send delivers a command, or reports false if the game has ended.
func (g *Game) Send(cmd any) bool {
	select {
	case g.cmds <- cmd:
		return true
	case <-g.done:
		return false
	}
}

func (g *Game) run(onExit func()) {
	defer close(g.done)
	defer onExit()

	var state State
	players := map[string]*player{}
	idle := time.NewTimer(10 * time.Minute) // no one has joined yet

	for {
		select {
		case cmd := <-g.cmds:
			switch c := cmd.(type) {
			case joinCmd:
				if old := players[c.p.id]; old != nil {
					close(old.send) // reconnect replaces the old connection
				}
				players[c.p.id] = c.p
				idle.Stop()
			case leaveCmd:
				if players[c.p.id] == c.p { // may already be removed as slow
					delete(players, c.p.id)
					close(c.p.send)
				}
				if len(players) == 0 {
					idle.Reset(2 * time.Minute)
				}
			case moveCmd:
				if err := state.Apply(c.playerID, c.move); err != nil {
					sendTo(players, c.playerID, errorMsg(err))
					continue
				}
			}
			broadcast(players, &state)
		case <-idle.C:
			return
		}
	}
}

// broadcast gives each player their own view and never blocks.
func broadcast(players map[string]*player, s *State) {
	for id, p := range players {
		msg, _ := json.Marshal(s.ViewFor(id)) // only this player's hand
		select {
		case p.send <- msg:
		default: // too slow: drop them; they can reconnect
			delete(players, id) // deleting during range is allowed in Go
			close(p.send)
		}
	}
}
```

### The registry

```go
type Registry struct {
	mu    sync.Mutex
	games map[string]*Game
}

func (r *Registry) Create() *Game {
	r.mu.Lock()
	defer r.mu.Unlock()
	code := newCode()
	for r.games[code] != nil {
		code = newCode()
	}
	g := &Game{code: code, cmds: make(chan any), done: make(chan struct{})}
	r.games[code] = g
	go g.run(func() {
		r.mu.Lock()
		delete(r.games, code)
		r.mu.Unlock()
	})
	return g
}

func (r *Registry) Get(code string) *Game {
	r.mu.Lock()
	defer r.mu.Unlock()
	return r.games[code]
}

func newCode() string {
	const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" // no 0/O, 1/I
	b := make([]byte, 5)
	for i := range b {
		b[i] = alphabet[rand.IntN(len(alphabet))] // math/rand/v2 is fine for non-secret codes;
	}                                             // use crypto/rand if codes double as auth
	return string(b)
}
```

### The connection: one reader, one writer

```go
func (s *Server) handleWS(w http.ResponseWriter, r *http.Request) {
	g := s.registry.Get(r.PathValue("code"))
	if g == nil {
		http.NotFound(w, r)
		return
	}
	c, err := websocket.Accept(w, r, nil)
	if err != nil {
		return // Accept already wrote the HTTP error
	}
	defer c.CloseNow()

	ctx, cancel := context.WithCancel(r.Context())
	defer cancel()

	p := &player{id: seatFromToken(r), send: make(chan []byte, 16)}
	if !g.Send(joinCmd{p}) {
		c.Close(websocket.StatusGoingAway, "game ended")
		return
	}
	defer g.Send(leaveCmd{p})

	go func() {
		defer cancel() // writer stopping ends the reader too
		writeLoop(ctx, c, p.send)
	}()

	// Reader: the only goroutine calling Read. No timeout here (see §1).
	for {
		var m Move
		if err := wsjson.Read(ctx, c, &m); err != nil {
			return
		}
		if !g.Send(moveCmd{playerID: p.id, move: m}) {
			return
		}
	}
}

// writeLoop is the only goroutine that writes to or pings c.
func writeLoop(ctx context.Context, c *websocket.Conn, send <-chan []byte) {
	ping := time.NewTicker(30 * time.Second)
	defer ping.Stop()
	for {
		select {
		case msg, ok := <-send:
			if !ok { // game removed us (slow, replaced, or left)
				c.Close(websocket.StatusPolicyViolation, "removed from game")
				return
			}
			wctx, cancel := context.WithTimeout(ctx, 5*time.Second)
			err := c.Write(wctx, websocket.MessageText, msg)
			cancel()
			if err != nil {
				return
			}
		case <-ping.C:
			pctx, cancel := context.WithTimeout(ctx, 10*time.Second)
			err := c.Ping(pctx) // pong is read by the reader loop above
			cancel()
			if err != nil {
				return
			}
		case <-ctx.Done():
			return
		}
	}
}
```

How it shuts down:

- **Client disconnects.** `Read` errors, the handler returns, and its deferred calls run: `leaveCmd` makes the game close `p.send`, `cancel()` stops the writer, and `CloseNow` releases the socket.
- **Client is slow.** The game closes `p.send`, the writer calls `Close`, `Close` unblocks the reader's `Read`, and the handler returns.
- **Game ends.** `g.Send` returns false, so the handler returns.

---

## 6. Recommendation

1. **Use a goroutine per game (actor)** that owns `State` and the player map and takes commands on one unbuffered `chan any`, with a `done` channel so senders never hang. It handles moves, joins, leaves, reconnects and timers in a single `select` loop. Keep the rules as a pure `state.Apply(playerID, move) error` with no concurrency inside, so they can be unit-tested without goroutines.
2. **Use two goroutines per connection.** The handler goroutine is the sole reader: no read timeout, it forwards decoded moves to the game. A writer goroutine is the sole writer and pinger: 5 s write timeout, 30 s ping ticker. This follows coder/websocket's rules exactly: one reader, an always-active reader so control frames and pongs are processed, and `Ping` called concurrently with the reader.
3. **Fan out with `state.ViewFor(id)` built in the game goroutine** and a non-blocking send into a buffered per-player queue (16). Drop slow players, as the official chat example does, and rely on reconnect plus full-snapshot messages to recover. If the protocol stays snapshot-only, the size-1 "latest view wins" queue is a simpler option.
4. **Use a mutex-guarded `map[string]*Game` registry.** Games delete themselves after an idle grace period so reconnects survive refreshes.
5. **Test with `go test -race`.** Check `websocket.CloseStatus(err)` before logging so normal client closes don't fill the logs.

Minor note: `server/go.mod` marks `github.com/coder/websocket` as `// indirect`. Running `go mod tidy` will drop that marker once the server imports it.
