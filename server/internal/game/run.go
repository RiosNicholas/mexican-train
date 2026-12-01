package game

import (
	"encoding/json"
	"slices"
	"time"
)

// idleTimeout is a var so tests can shorten it.
var idleTimeout = 5 * time.Minute

// presence is provisional until the wire protocol is designed.
type presence struct {
	Type    string   `json:"type"`
	Players []string `json:"players"`
}

// run is the game goroutine. It is the only code that touches players.
func (g *Game) run(onExit func()) {
	defer close(g.done)
	defer onExit()

	players := map[string]*Player{}
	idle := time.After(idleTimeout)
	for {
		select {
		case cmd := <-g.cmds:
			switch c := cmd.(type) {
			case Join:
				players[c.Player.ID] = c.Player
			case Leave:
				if players[c.Player.ID] == c.Player { // may already be dropped as slow
					delete(players, c.Player.ID)
					close(c.Player.Send)
				}
			default:
				continue
			}
			broadcastPlayers(players)
			// Checked after the broadcast, which can drop the last player as slow.
			if len(players) == 0 {
				idle = time.After(idleTimeout)
			} else {
				idle = nil
			}
		case <-idle:
			return
		}
	}
}

// broadcastPlayers never blocks: a player whose queue is full is dropped.
func broadcastPlayers(players map[string]*Player) {
	ids := make([]string, 0, len(players))
	for id := range players {
		ids = append(ids, id)
	}
	slices.Sort(ids)
	msg, _ := json.Marshal(presence{Type: "players", Players: ids})
	for id, p := range players {
		select {
		case p.Send <- msg:
		default:
			delete(players, id)
			close(p.Send)
		}
	}
}
