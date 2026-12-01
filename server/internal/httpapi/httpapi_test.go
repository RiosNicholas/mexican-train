package httpapi_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"

	"mexican-train/server/internal/game"
	"mexican-train/server/internal/httpapi"
)

func newServer(t *testing.T) *httptest.Server {
	t.Helper()
	srv := httptest.NewServer(httpapi.New(game.NewRegistry(), []string{"allowed.example"}))
	t.Cleanup(srv.Close)
	return srv
}

func wsURL(srv *httptest.Server, code string) string {
	return "ws" + strings.TrimPrefix(srv.URL, "http") + "/games/" + code + "/ws"
}

func createGame(t *testing.T, srv *httptest.Server) string {
	t.Helper()
	resp, err := http.Post(srv.URL+"/games", "application/json", nil)
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusCreated {
		t.Fatalf("POST /games status = %d, want 201", resp.StatusCode)
	}
	var body struct{ Code string }
	if err := json.NewDecoder(resp.Body).Decode(&body); err != nil {
		t.Fatal(err)
	}
	return body.Code
}

func dialWithOrigin(srv *httptest.Server, code, origin string) (*websocket.Conn, *http.Response, error) {
	opts := &websocket.DialOptions{}
	if origin != "" {
		opts.HTTPHeader = http.Header{"Origin": {origin}}
	}
	return websocket.Dial(context.Background(), wsURL(srv, code), opts)
}

func TestHealthz(t *testing.T) {
	srv := newServer(t)
	resp, err := http.Get(srv.URL + "/healthz")
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("status = %d, want 200", resp.StatusCode)
	}
	var buf [8]byte
	n, _ := resp.Body.Read(buf[:])
	if got := string(buf[:n]); got != "ok" {
		t.Fatalf("body = %q, want %q", got, "ok")
	}
}

func TestCreateGameReturnsCode(t *testing.T) {
	srv := newServer(t)
	if code := createGame(t, srv); code == "" {
		t.Fatal("code is empty")
	}
}

func TestWebSocketDial(t *testing.T) {
	srv := newServer(t)
	code := createGame(t, srv)
	tests := []struct {
		name, code, origin string
		wantStatus         int
	}{
		{"unknown game", "NOPE1", "", http.StatusNotFound},
		{"no origin", code, "", http.StatusSwitchingProtocols},
		{"same host", code, srv.URL, http.StatusSwitchingProtocols},
		{"allowlisted origin", code, "http://allowed.example", http.StatusSwitchingProtocols},
		{"disallowed origin", code, "http://evil.example", http.StatusForbidden},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			c, resp, err := dialWithOrigin(srv, tt.code, tt.origin)
			if err == nil {
				defer c.Close(websocket.StatusNormalClosure, "")
			}
			if resp == nil || resp.StatusCode != tt.wantStatus {
				t.Fatalf("response = %v, err = %v, want status %d", resp, err, tt.wantStatus)
			}
		})
	}
}

func TestPlayersSeeEachOther(t *testing.T) {
	srv := newServer(t)
	code := createGame(t, srv)
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	read := func(c *websocket.Conn) []string {
		t.Helper()
		var msg struct {
			Type    string
			Players []string
		}
		if err := wsjson.Read(ctx, c, &msg); err != nil {
			t.Fatal(err)
		}
		if msg.Type != "players" {
			t.Fatalf("type = %q, want players", msg.Type)
		}
		return msg.Players
	}

	a, _, err := dialWithOrigin(srv, code, "")
	if err != nil {
		t.Fatal(err)
	}
	defer a.CloseNow()
	if got := read(a); len(got) != 1 {
		t.Fatalf("a sees %v, want only itself", got)
	}

	b, _, err := dialWithOrigin(srv, code, "")
	if err != nil {
		t.Fatal(err)
	}
	if got := read(a); len(got) != 2 {
		t.Fatalf("a sees %v after b joined, want 2 players", got)
	}
	read(b)

	b.Close(websocket.StatusNormalClosure, "")
	if got := read(a); len(got) != 1 {
		t.Fatalf("a sees %v after b left, want 1 player", got)
	}
}
