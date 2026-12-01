# Mexican Train

A virtual, multiplayer version of the Mexican Train dominoes game.

## Sessions

**Game**:
One full play-through, from the first round to final scores, shared by a fixed set of players.
_Avoid_: Match, session, room

**Round**:
One deal of the tiles within a game, started from a single engine and ended when a player goes out or play is blocked.
_Avoid_: Hand (a hand is a player's tiles)

**Game code**:
The short code a player enters to join a game.
_Avoid_: Setup code, room code, join code

**Lobby**:
The state of a game before it starts, while players are joining.
_Avoid_: Waiting room

**Host**:
The player who created the game and decides when it starts.
_Avoid_: Owner, admin

## Modes

**Remote mode**:
A way of playing where each player's own device shows both the board and their hand. (Working name.)

**Presenter mode**:
A way of playing where a shared screen shows the board and each player holds their hand on their phone.
