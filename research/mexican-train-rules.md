# Mexican Train rules and tile counts

Research for issue #3 (part of #2, playable v1 in remote mode). Surveyed 2026-11-30.

There is no single official rulebook. Wikipedia's article says the same: it blends three rule sets because "there is no single, definitive rule set" [WP]. The closest thing to "official" is the Parsons rules (1994). Puremco published them, and David Bauguess rewrote them in 2007/2012 [PUR]. Cardinal's 1994 insert, written by David Galt, is the other early manufacturer text [CAR].

## Sources

| Key | Source | Kind |
|---|---|---|
| PUR | Parsons & Parsons / Bauguess, *Mexican Train Rules*, rev. 2012-07-12, based on Puremco's 1994/2005 rules. https://www.mexicantrainrulesandstrategies.com/mexican_train_rules.pdf | Manufacturer rules (rewrite) |
| CAR | David Galt, *16 Domino Game Instructions featuring Cardinal Mexican Train*, Cardinal Industries, 1994 (scan). https://spelarch.vives.be/PDFspelregels/3107.pdf | Manufacturer insert |
| DD | DillyDally Games, *Beginner's guide and rules*. https://mexicantrain.com/blog/large-print-rules.pdf, plus the double-6/15/18 page https://mexicantrain.com/blog/rules-double6-double15.html | Set seller / app maker |
| MTF | MexicanTrainFun.com, *Mexican Train dominoes rules*, Sept 2015 (the rules used at their tournaments). https://www.mexicantrainfun.com/content/large_print_domino_rules_mexicantrainfun.com_sep2015.pdf | Accessory seller / events |
| PAG | Pagat, *Mexican Train* (based on Bauguess/Puremco, with listed variations). https://www.pagat.com/domino/train.html | Rules site |
| CEL | Joe Celko on Pagat, *Mexican Train* (2001/2006). https://www.pagat.com/tile/wdom/mextrain-c.html | Rules site |
| WP | Wikipedia, *Mexican Train*, including a hand-size table that cites University Games 2014, Fundex 2003, Endless 2020 and others. https://en.wikipedia.org/wiki/Mexican_Train | Aggregator. Used only for rule sets I could not fetch directly |

## Tiles dealt per player: double-12 (91 tiles)

| Players | PUR (Puremco/Bauguess) | CAR (Cardinal/Galt) | DD | CEL | PAG | MTF | Univ. Games 2014 [WP] | Fundex 2003 [WP] |
|---|---|---|---|---|---|---|---|---|
| 2 | 16 | 15 | 15 | 15 | 15 | (use double-9, 8 each) | 16 | 15 |
| 3 | 16 | 15 | 15 | 15 | 15 | (use double-9, 8 each) | 15 | 15 |
| 4 | 15 | 15 | 15 | 15 | 15 | 12 | 14 | 15 |
| 5 | 14 | 12 | 12 | 12 | 12 | 12 | 12 | 11 |
| 6 | 12 | 12 | 12 | 12 | 12 | 12 | 11 | 11 |
| 7 | 10 | 11 | 11 | 11 | 10 | 10 | 10 | 8 |
| 8 | 9 | 11 | 11 | 11 | 10 | 10 | 9 | 8 |

**Consensus:** 15 tiles each for 2–4 players, 12 for 5–6, and 10 or 11 for 7–8. This is the Cardinal/DillyDally/Celko/Pagat line. Puremco/Bauguess deals more to 2–3 players (16) and tapers to 9 at 8 players.

**Wikipedia mislabel:** Wikipedia shows the PUR row (16/16/15/14/12/10/9) without an attribution. The chart in the 2012 Bauguess PDF itself is the source for it [PUR].

**Boneyard check:** At 8 players × 11 tiles = 88, only 2 of the 90 non-engine tiles are left in the boneyard. CAR also sets aside no engine (the engine comes from a hand), so an 8-player Cardinal deal leaves almost no boneyard. That is a reason to prefer 10 for 7–8 players. Puremco also deals 15/13/10 on double-9 for 2/3/4 players [PUR].

### Double-15 (136 tiles) and double-18 (190 tiles)

- **Double-15, Celko:** 15 each for 2–6 players, 13 for 7–8, 11 for 9–12 [CEL].
- **Double-15, MTF:** 11 each for 9–12 players [MTF].
- **Double-15, DillyDally:** default 9 each, with an option of 12–13 at 3 players [DD]. With fewer players it suggests allowing extra personal trains per player, or "draw until you can play".
- **Double-18:** 11 each, from MTF (13–14 players) and DillyDally (6–9 players) [MTF][DD]. Playing one round per double would be 19 rounds, so DillyDally suggests capping the game at best of 3 or best of 6. It also suggests adding 2–3 public trains *or* extra personal trains, not both [DD].
- **Hub limit:** Hubs have 8 spokes, so the usual player range is 2–8 on double-12. Larger sets exist mainly for more players [WP].

## Core flow (majority rules)

1. **Engine:** Set aside the highest double before shuffling and place it in the hub. Each later round uses the next lower double, down to 0-0. On double-12 that makes 13 rounds [PUR][PAG][CEL][MTF].
2. **First player and order:** The first player rotates clockwise each round [PUR][CAR]. Play is clockwise.
3. **Legal plays:** Match pips on one of three kinds of train: your own train, the Mexican Train, or any train with a marker on it [PUR][CAR][PAG].
4. **Must play:** If you can play, you must play. Otherwise draw one tile and play it if you can. If you still can't, place a marker on your train and your turn ends [PUR][CAR][PAG][DD].
5. **Markers:** A marker opens your train to everyone. It stays until you play on your own train, and then you must remove it [PUR][PAG][DD].
6. **Doubles:** A double must be followed by another tile in the same turn. An open double must be satisfied before any other play on the table. Whoever cannot satisfy it draws once, then places a marker [PUR][CAR][PAG].
7. **Empty boneyard:** If you cannot play, pass and place a marker [PUR][PAG][MTF].
8. **Round end:** A player goes out ("dominoes"), or the boneyard is empty and nobody can play [PUR][PAG][MTF].
9. **Scoring:** Each player scores the pips left in their hand, and the player who went out scores 0. The lowest total after all rounds wins [PUR][CAR][PAG][MTF][DD].

## Variant matrix

| Rule point | Common options (sources) | Most common |
|---|---|---|
| Engine per round | (a) Highest double set aside, then descending each round [PUR][PAG][CEL][MTF]. (b) The first player places their highest double from hand; if no one has one, players draw until a double turns up [CAR][DD]. | (a), descending 12→0 |
| Who starts a round | (a) Rotate clockwise [PUR][CAR]. (b) Whoever holds or finds the engine [PAG][MTF][CEL]. (c) Highest-pip draw [DD]. | (a) for a digital game. (b) is common at the table |
| Number of rounds | 13 on double-12 [PUR][PAG][MTF]. 3 rounds [DD]. "End whenever you like" [MTF]. Any agreed number [CAR]. | 13, often shortened |
| First turn | (a) One tile, like any turn [PUR][MTF][DD]. (b) Build your own train with as many tiles as possible; no play on the Mexican Train or others' trains; a double at the end has no effect until everyone has played [CAR][PAG][CEL]. | Split. Puremco's text uses (a). Cardinal and Pagat use (b). Pagat lists (a) as a variation |
| Mexican Train start | (a) Any turn, including the starter's first, instead of your own train [PUR]. (b) Only after the first round of turns [PAG][DD]. (c) Any time, but only one per game [MTF]. Mexican Train is loosely defined in CAR. | (b) when the first turn is multi-tile, (a) when it is one tile |
| Marker on the Mexican Train | Its own marker (a nickel or big train) to show it is always open [PAG][MTF]. Optional [PUR]. | Cosmetic |
| Marker removal | (a) Only when the owner plays on their own train [PUR][CAR][PAG][DD]. Variations: removed after any opponent adds one tile, or when the owner plays anywhere [PAG]. | (a) |
| Marker when unable to satisfy someone else's double | Yes, place a marker [PUR][CAR][PAG]. No marker, just pass [MTF]. Pagat also lists "no marker" as a variation [PAG]. | Place a marker |
| Tile after a double | (a) Any eligible train [PUR][PAG]. (b) Must go on that double [CAR][MTF]. | (a) in Puremco. (b) at the table |
| Must doubles be satisfied before other plays? | (a) Yes, all other trains are frozen until it is covered [PUR][PAG][CAR][DD]. (b) Not required (variation) [PAG]. (c) Chicken-foot style: three tiles on the double [MTF]. | (a) |
| Exceptions to satisfying | It is the last tile of its number [PUR][CAR][DD]. It was the player's last tile [CAR][DD]. It was played to lift your own marker [CAR][DD]. | The last-of-its-number exception is universal |
| Multiple doubles in one turn (double on double) | (a) Unlimited in succession, ending with a non-double, satisfied in the order played [PUR][PAG]. (b) One double per turn (variation) [PAG]. (c) Satisfy in reverse order (variation) [PAG]. Older Parsons text: at most two [WP]. | (a) |
| Junctions | A double is not a junction; no branching except at the engine [PAG]. "Branching doubles" is a documented variation [WP]. | No branching |
| Going out on a double | Allowed, ends the round immediately [PUR][CAR][PAG]. Not allowed; you must answer it first [MTF]. | Allowed |
| Drawing | Draw one tile per turn [all]. "Draw until playable" for large sets [DD]. | Draw one |
| Going out on the first turn (multi-tile variant) | Play continues until everyone has had a first turn [PAG]. | n/a |
| Last-tile warning | Tap or announce it [PUR][MTF], with optional penalties [MTF]. | Not needed digitally |
| Scoring | (a) Pips left in hand; lowest total wins; 0-0 scores 0 [PUR][CAR][PAG]. (b) 0-0 = 25 or 50 [MTF] (WP also mentions blanks = 25). (c) Positive scoring: the winner takes everyone else's pips (variation) [PAG]. Tie-break: more zero rounds, then lowest non-zero round [MTF]. | (a) |

## Trade-offs for a digital version

- **Defaults:** Use the Puremco/Pagat core: descending engine, a marker on failure, doubles must be satisfied, unlimited doubles satisfied in order, going out on a double allowed, and pip-penalty scoring. A small set of toggles covers most house rules:
  - first turn: one tile or multi-tile
  - double-blank value: 0, 25 or 50
  - round count
  - hand size
- **Hand size:** Compute it from the player count and set: 15/15/15/12/12/10/10 on double-12. Using 10 rather than 11 at 7–8 keeps a usable boneyard. Expose it as an override.
- **Session length:** 13 rounds is long for remote sessions. Offer short (3 rounds, as DD does) and full (13) games, and pick the engine sequence to match.
- **Multi-tile first turn:** It speeds up play, but needs a "stage several tiles, then confirm" UI and a rule for doubles ending the first train. One tile per turn is simpler to build and is what the Puremco text says, so it suits v1.
- **Double queue:** "Satisfy open doubles in the order played" needs an explicit FIFO of open doubles in game state. The last-of-its-number exception should be detected automatically, which is easy in software but often missed at the table.
- **Enforcement:** The engine can enforce must-play, no voluntary pass, and draw-once. That makes infraction and penalty rules [PUR][MTF] and the last-tile tap unnecessary; show tile counts instead.
- **Blocked rounds:** Detect them as boneyard empty plus no legal move for any player, then score immediately.
- **Hidden information (remote mode):** Hands and the boneyard must stay server-side. Clients see only tile counts, layout and markers.

## Gaps

- **Original Parsons text:** The 1994 Parsons/Puremco text (archived dominoes.com page) was not fetched. Statements about it come via [WP] and [PUR]'s summary.
- **Other rule sets:** University Games, Fundex and Endless PDFs were blocked (403 or HTML), so their numbers come from Wikipedia's table.
