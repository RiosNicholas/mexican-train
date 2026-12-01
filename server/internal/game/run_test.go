package game

import (
	"testing"
	"time"
)

func newPlayer(id string, buf int) *Player {
	return &Player{ID: id, Send: make(chan []byte, buf)}
}

func recv(t *testing.T, p *Player) string {
	t.Helper()
	select {
	case msg := <-p.Send:
		return string(msg)
	case <-time.After(time.Second):
		t.Fatalf("player %s: no message", p.ID)
		return ""
	}
}

func waitClosed(t *testing.T, p *Player) {
	t.Helper()
	for {
		select {
		case _, ok := <-p.Send:
			if !ok {
				return
			}
		case <-time.After(time.Second):
			t.Fatalf("player %s: Send not closed", p.ID)
		}
	}
}

func TestJoinBroadcastsSortedIDs(t *testing.T) {
	g := NewRegistry().Create()
	b := newPlayer("b", 8)
	a := newPlayer("a", 8)

	g.Send(Join{b})
	if got, want := recv(t, b), `{"type":"players","players":["b"]}`; got != want {
		t.Fatalf("got %s, want %s", got, want)
	}

	g.Send(Join{a})
	want := `{"type":"players","players":["a","b"]}`
	if got := recv(t, a); got != want {
		t.Fatalf("a got %s, want %s", got, want)
	}
	if got := recv(t, b); got != want {
		t.Fatalf("b got %s, want %s", got, want)
	}
}

func TestLeaveClosesSendAndRebroadcasts(t *testing.T) {
	g := NewRegistry().Create()
	a := newPlayer("a", 8)
	b := newPlayer("b", 8)
	g.Send(Join{a})
	g.Send(Join{b})
	recv(t, b)

	g.Send(Leave{a})
	if got, want := recv(t, b), `{"type":"players","players":["b"]}`; got != want {
		t.Fatalf("b got %s, want %s", got, want)
	}
	waitClosed(t, a)
}

func TestSlowPlayerIsDroppedWithoutBlocking(t *testing.T) {
	g := NewRegistry().Create()
	fast := newPlayer("fast", 8)
	slow := newPlayer("slow", 1)
	slow.Send <- []byte("stuck") // queue full and never read
	g.Send(Join{fast})
	recv(t, fast)

	g.Send(Join{slow})
	g.Send(Join{newPlayer("late", 8)}) // returns only after the slow drop has run
	waitClosed(t, slow)
	recv(t, fast) // the broadcast still reached the remaining player
}

func TestGameEndsAfterIdleTimeout(t *testing.T) {
	old := idleTimeout
	idleTimeout = 10 * time.Millisecond
	t.Cleanup(func() { idleTimeout = old })

	reg := NewRegistry()
	g := reg.Create()
	select {
	case <-g.done:
	case <-time.After(time.Second):
		t.Fatal("game did not end after idle timeout")
	}
	if reg.Get(g.Code) != nil {
		t.Fatal("ended game still in registry")
	}
	if g.Send(Join{newPlayer("a", 8)}) {
		t.Fatal("Send reported success after game ended")
	}
}

func TestGameEndsAfterLastPlayerDroppedAsSlow(t *testing.T) {
	old := idleTimeout
	idleTimeout = 50 * time.Millisecond
	t.Cleanup(func() { idleTimeout = old })

	g := NewRegistry().Create()
	slow := newPlayer("slow", 1)
	slow.Send <- []byte("stuck")
	g.Send(Join{slow})
	select {
	case <-g.done:
	case <-time.After(time.Second):
		t.Fatal("game did not end after its only player was dropped")
	}
}
