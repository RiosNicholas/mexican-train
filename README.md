# Mexican Train

A virtual, multiplayer version of the Mexican Train dominoes game. It's also my project for learning Go.

**Status:** early setup. The frontend has a design system (see [DESIGN.md](DESIGN.md)) and the Go server has no code yet.

## Ideas

- Join a game with a setup code
- Players stay in sync in real time
- Trains rendered as generated SVGs
- Support any number of players (open question: how many dominoes for each count?)
- **Presenter mode:** a TV shows the board while each player holds their hand on their phone
- **Remote mode** (name TBD): players aren't in the same room, so board and hand share one device
- Layouts that work on both mobile and desktop
- Game settings, such as a time limit per turn (possibly on by default in remote mode)

## Tech stack

**Frontend**

- React and TypeScript, built with Vite
- Tailwind CSS and shadcn/ui (Base UI) for styling, Radix Icons for icons
- TanStack Router for routing
- Zustand for state
- Zod for validation
- Biome for linting and formatting

**Backend**

- Go
- [coder/websocket](https://github.com/coder/websocket) for real-time sync

## Getting started

Requires Node.js and npm. The server will need Go 1.27.4 or later.

```sh
npm install
npm run dev
```

Before committing:

```sh
npm run lint    # check
npm run format  # apply safe fixes
```

GitHub Actions runs lint and build on pull requests and pushes to `main`, plus Go format, vet and test checks once there is Go code.
