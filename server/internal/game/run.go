package game

// run is the game goroutine. Placeholder until the actor loop lands.
func (g *Game) run(onExit func()) {
	defer close(g.done)
	defer onExit()
	for range g.cmds {
	}
}
