// Package game runs each game in one goroutine that owns all of its state.
package game

// Player is a connection's seat in a game. Send is buffered; only the game
// goroutine sends on or closes it, and closing it means "you've been removed".
type Player struct {
	ID   string
	Send chan []byte
}

// Commands accepted by Game.Send.
type (
	Join  struct{ Player *Player }
	Leave struct{ Player *Player }
)

type Game struct {
	Code string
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
