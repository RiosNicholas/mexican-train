package game

import (
	"math/rand/v2"
	"sync"
)

type Registry struct {
	mu    sync.Mutex
	games map[string]*Game
}

func NewRegistry() *Registry {
	return &Registry{games: map[string]*Game{}}
}

// Create starts a new game under an unused code. The game removes itself
// from the registry when it ends.
func (r *Registry) Create() *Game {
	r.mu.Lock()
	defer r.mu.Unlock()
	code := newCode()
	for r.games[code] != nil {
		code = newCode()
	}
	g := &Game{Code: code, cmds: make(chan any), done: make(chan struct{})}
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

// newCode is provisional until the lobby flow settles the game code format.
// math/rand is fine while a code grants no more than a way in.
func newCode() string {
	const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" // no 0/O or 1/I
	b := make([]byte, 5)
	for i := range b {
		b[i] = alphabet[rand.IntN(len(alphabet))]
	}
	return string(b)
}
