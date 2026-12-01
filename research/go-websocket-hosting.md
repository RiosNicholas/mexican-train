# Hosting for the Go WebSocket server

Research for [#5](https://github.com/RiosNicholas/mexican-train/issues/5). Researched 2026-11-30 against official docs and pricing pages; prices are USD and change often, so re-check before committing.

**Constraints from the project:** Go server on `coder/websocket` (v1.8.15 in `server/go.mod`), games live in process memory, so there must be exactly one instance and it must not restart or sleep mid-game. The React/Vite frontend is on Vercel, so the WebSocket is cross-origin. Hobby project for friends: cheap or free matters more than scale.

## Comparison

| | Fly.io | Railway | Render | Koyeb | Google Cloud Run |
|---|---|---|---|---|---|
| **WebSocket limits / timeouts** | No idle timeout: "Fly Proxy doesn't close idle WebSocket connections." Closed only by proxy restarts, autostop, app deploys, or outside networks. 30 s heartbeat recommended. [^fly-ws] | WebSockets "exempt from these duration and inactivity limits" (the 15 min HTTP cap and 5 min idle cap don't apply). [^rw-limits] | "Render does not enforce a maximum duration for WebSocket connections." Closed when the instance is replaced (deploys). [^render-ws] | No official timeout doc found. A Koyeb feedback post and community threads report a 120 s cut on connections; keep pings well under that. [^koyeb-120] | Each WebSocket is an HTTP request capped by the service timeout: default 5 min, **max 60 min**. Clients must reconnect. [^cr-ws] |
| **Idle sleep / cold start; drops in-memory games?** | Autostop is configurable. With `auto_stop_machines = "off"` it never stops. With autostop on, a Machine with no traffic is stopped (games lost). Since Apr 2026 the proxy sends a close frame first. [^fly-auto] [^fly-autoref] [^fly-chlog] | Serverless sleep is **opt-in** on paid plans. Sleeps 5–10 min after the last *outbound* packet; first request may 502. [^rw-sleep] On the **Free plan, sleep is forced** and always-on needs Hobby. [^rw-free] | **Free:** spins down after 15 min with no inbound traffic, ~1 min spin-up. WS messages count as traffic, so live games keep it up, but an empty server sleeps and loses state. [^render-free] Paid instances don't sleep. | **Free instance:** scales to zero after 1 h with no traffic (not configurable). An open WebSocket counts as a held connection and keeps it awake. Deep-sleep wake 1–5 s. [^koyeb-inst] [^koyeb-s2z] | Scales to zero by default. An open WS keeps the instance active. Always-on needs min instances = 1 plus instance-based billing. [^cr-ws] |
| **Tiny always-on instance cost** | `shared-cpu-1x` 256 MB: **$2.19/mo** (iad/ewr). Shared IPv4 is free. Free plan: $5/mo of usage once a card is on file, which covers it. [^fly-price] | Hobby **$5/mo**, includes $5 of usage. RAM $10/GB-mo, CPU $20/vCPU-mo. An idle Go server fits inside the $5. Free plan is $1/mo and forces sleep. [^rw-plans] [^rw-free] | Free (with sleep) or the cheapest paid web service at **$7/mo** (512 MB). Hobby workspace fee is $0. [^render-price] | Free instance (512 MB, 0.1 vCPU, one per org, Frankfurt or Washington DC). Paid `eco-nano` **$1.61/mo**, `nano` $2.68/mo. [^koyeb-inst] | Instance-based billing in us-central1 is $0.000018/vCPU-s and $0.000002/GiB-s, with 240k vCPU-s and 450k GiB-s free. 1 vCPU / 512 MiB 24/7 is about **$44/mo** after the free tier (my arithmetic). [^cr-price] |
| **GitHub deploy** | No native integration. GitHub Actions with `flyctl deploy --remote-only` and a `FLY_API_TOKEN` secret. [^fly-gha] | Native: deploys on push to the connected branch, with optional "Wait for CI". [^rw-gh] | Native: auto-deploy on commit or after CI passes. [^render-deploys] | Native: builds on push to the production branch. Buildpack or Dockerfile, with a work directory for subfolders like `server/`. [^koyeb-git] | Via Cloud Build triggers or Actions (not researched further, since it was ruled out on timeout and cost). |
| **Single-instance pinning** | `fly launch` makes **2 Machines by default** for HA. Use `fly launch --ha=false` or `fly scale count 1`. [^fly-ha] | Replica count is set per service; the Free plan allows only 1 replica. [^rw-plans] | One instance unless you scale. Zero-downtime deploys briefly run old and new instances side by side. [^render-deploys] | Free instance is fixed at one, with no custom scaling. [^koyeb-inst] | Set max instances = 1. Session affinity is only "best effort". [^cr-ws] |

### Notes that affect in-memory games on any host

- **Deploys always drop games.** Every host restarts or replaces the process on deploy. Fly closes sockets with code `1012` for the client and `1001` for the app [^fly-ws]. Render sends SIGTERM to the old instance about 60 s after cutover, then allows a 30 s grace period [^render-deploys] [^render-ws]. A reconnect plus "game not found" path is needed regardless of host. Deploy between game nights.
- **Render's zero-downtime deploy** runs the new instance while the old one still serves [^render-deploys]. New connections land on a fresh, empty process while existing games finish on the old one, until SIGTERM. That is harmless for a hobby app, but it is briefly not single-instance.
- **Heartbeats:** send a ping about every 30 s. Fly recommends it [^fly-ws], Render's examples use 30 s [^render-ws], and the reported Koyeb 120 s limit makes it mandatory there [^koyeb-120]. `coder/websocket` has `Conn.Ping`, which can run on a ticker.

## Cross-origin WebSocket from Vercel

Browsers don't apply CORS to WebSocket upgrades. They send an `Origin` header, and the server decides whether to accept it. `coder/websocket` rejects cross-origin upgrades by default: "Accept will not allow cross origin requests by default", and "the request host is always authorized" [^cws]. With the frontend on `*.vercel.app` and the server on, for example, `*.fly.dev`, every handshake fails until origins are allowed explicitly:

```go
websocket.Accept(w, r, &websocket.AcceptOptions{
	OriginPatterns: []string{"mexican-train.vercel.app", "localhost:5173"},
})
```

From the `AcceptOptions` docs [^cws]:

- Patterns are matched case-insensitively with `path.Match` against the origin **host**. If the pattern contains `://`, it is matched against `scheme://host` instead.
- `"*.vercel.app"` would also allow every other Vercel user's site. Prefer the exact production host, plus a narrower pattern for previews (Vercel preview hosts include the project and team slugs).
- "Do not use * as a pattern to allow any origin". `InsecureSkipVerify` disables the check entirely, and the docs steer you to `OriginPatterns` instead.
- Read the allowed origins from an env var so local dev (`localhost:5173`), previews and production can differ without code changes.

The client connects with `wss://<server-host>/...`. All of these hosts terminate TLS for you. No cookies are involved unless you add auth later; if you do, a cross-site cookie would need `SameSite=None; Secure`.

## Recommendation

**Fly.io: one `shared-cpu-1x` 256 MB Machine with autostop off.**

- **Matches the in-memory model directly.** `auto_stop_machines = "off"` means the process only restarts on deploys and the occasional proxy restart [^fly-ws] [^fly-auto]. There is no idle timeout on sockets and no duration cap.
- **Cheapest always-on option** at $2.19/mo [^fly-price]. With a card on file, the Free plan's $5/mo usage allowance covers it, so the expected bill is $0.
- **Pitfalls:** run `fly launch --ha=false` (or `fly scale count 1`) so you don't get two Machines with split game state [^fly-ha]. Set `auto_start_machines = false` along with autostop off [^fly-auto]. GitHub deploy is a small Actions workflow rather than a dashboard toggle [^fly-gha].

**Runner-up: Railway Hobby ($5/mo flat).** It has the nicest GitHub integration, sleep is opt-in, and WebSockets are exempt from all timeouts [^rw-limits] [^rw-sleep]. It costs more than Fly in practice and has no free path for always-on: the Free plan forces sleep [^rw-free].

**Free with caveats: Koyeb free instance.** An open WebSocket keeps it awake, and it only sleeps after an hour with no traffic [^koyeb-s2z]. That is fine for game nights, but the reported 120 s connection cut needs testing first [^koyeb-120]. It's a good fallback if a card on Fly is a problem.

**Ruled out:**
- **Render Free:** sleeps 15 minutes after the last player leaves, with about 1 min cold starts [^render-free]. Paid Render ($7) works but costs more than Fly or Railway.
- **Cloud Run:** the 60-minute hard cap per WebSocket breaks long games, and always-on costs about $44/mo [^cr-ws] [^cr-price].

## Sources

[^fly-ws]: Fly.io, "WebSockets": https://docs.fly.io/networking/websockets
[^fly-auto]: Fly.io, "Autostop/autostart Machines": https://docs.fly.io/launch/autostop-autostart
[^fly-autoref]: Fly.io, "How Fly Proxy autostop/autostart works": https://docs.fly.io/reference/fly-proxy-autostop-autostart
[^fly-chlog]: Fly.io changelog, 2026-04-09, "fly-proxy now gracefully terminates WebSocket connections before stopping/suspending a machine": https://fly.io/changelog/websocket-graceful-shutdown-autostop/
[^fly-price]: Fly.io, "Pricing": https://docs.fly.io/about/pricing
[^fly-gha]: Fly.io, "Continuous deployment with GitHub Actions": https://docs.fly.io/launch/continuous-deployment-with-github-actions
[^fly-ha]: Fly.io, "App availability" (two Machines by default; `--ha=false`): https://fly.io/docs/apps/app-availability/
[^rw-limits]: Railway, "Public networking specs and limits": https://docs.railway.com/networking/public-networking/specs-and-limits
[^rw-sleep]: Railway, "Serverless / app sleeping": https://docs.railway.com/reference/app-sleeping
[^rw-free]: Railway, "Free trial" (Free plan forced sleep; always-on requires Hobby): https://docs.railway.com/reference/pricing/free-trial
[^rw-plans]: Railway, "Pricing plans": https://docs.railway.com/reference/pricing/plans
[^rw-gh]: Railway, "GitHub autodeploys": https://docs.railway.com/guides/github-autodeploys
[^render-ws]: Render, "WebSockets": https://render.com/docs/websocket
[^render-free]: Render, "Deploy for free": https://render.com/docs/free
[^render-price]: Render, "Pricing": https://render.com/pricing
[^render-deploys]: Render, "Deploying on Render": https://render.com/docs/deploys
[^koyeb-inst]: Koyeb, "Instances": https://www.koyeb.com/docs/reference/instances
[^koyeb-s2z]: Koyeb, "Scale to zero": https://www.koyeb.com/docs/run-and-scale/scale-to-zero
[^koyeb-git]: Koyeb, "Deploy with Git": https://www.koyeb.com/docs/build-and-deploy/deploy-with-git
[^koyeb-120]: Koyeb feedback board, "WebSockets shouldn't timeout when the connection is active" (unofficial; no official doc found): https://feedback.koyeb.com/feature-requests/p/websockets-shouldnt-timeout-when-the-connection-is-active, and the community thread https://community.koyeb.com/t/websockets-disconnecting-after-a-minute-or-so/569
[^cr-ws]: Google Cloud, "Using WebSockets" (Cloud Run): https://docs.cloud.google.com/run/docs/triggering/websockets
[^cr-price]: Google Cloud, "Cloud Run pricing": https://cloud.google.com/run/pricing
[^cws]: `coder/websocket` `AcceptOptions` / `Accept` docs: https://pkg.go.dev/github.com/coder/websocket#AcceptOptions
