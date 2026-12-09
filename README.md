# geometry

> **Re-entry for AI & collaborators:** start at [`AGENTS.md`](./AGENTS.md) and [`fieldwork/index.yml`](./fieldwork/index.yml). Round 001 is closed with a scoped epistemic toolkit and no active unified Geometry theory ([closeout](./fieldwork/synthesis/003-round-001-close.md)).

`geometry` has two coupled but distinct surfaces, paired with a conversational foreground:

1. **Foreground — intellectual conversation:** curiosity, intuition, dialogue, disagreement, and informal reconstruction without mandatory rituals or publication pressure (see [`AGENTS.md`](./AGENTS.md)).
2. **Background — `fieldwork/`:** the research substrate, operating selectively under [`fieldwork/acceleration.md`](./fieldwork/acceleration.md) so the system carries the frontier while the human carries the consequences.
3. **Publication — `content/` + `src/`:** the separate publication surface at `toni.ltd`. Publication is an output when earned, never the objective of exploration.

## Fieldwork

Current state lives in [`fieldwork/index.yml`](./fieldwork/index.yml), the selective routing model in [`fieldwork/acceleration.md`](./fieldwork/acceleration.md), and the background substrate guide in [`fieldwork/README.md`](./fieldwork/README.md).

The operating constitution is:

> Attraction chooses where to look.  
> Native understanding comes before translation.  
> Difference decides what deserves attention.  
> Contact decides what survives.

Round 001 tested the frozen starting thesis ([`fieldwork/seed.md`](./fieldwork/seed.md)) and closed by subtracting commitments: no unified Geometry theory is active, and full deep cycles (`seed → divergence → native pass → stress → collision → probe → source-closed synthesis → revision`) are now **Lane 3** machinery, invoked selectively rather than by default.

Published writing in `content/writing/` is never modified automatically by exploration; publication remains separate unless explicitly resumed.

## Site quick start

```bash
pnpm install
pnpm pool:build   # compile content/*.md → pool.json
pnpm dev          # http://localhost:5173
```

## Scripts

| Command | Purpose |
|---------|---------|
| `pnpm dev` | Local dev server |
| `pnpm pool:build` | Rebuild `public/pool.json` after content edits |
| `pnpm test` | Vitest unit tests |
| `pnpm test:browser` | agent-browser smoke test (needs `pnpm dev` running) |
| `pnpm lint` | oxlint — baseline is zero warnings |
| `pnpm typecheck` | TypeScript |
| `pnpm build` | Production static export → `dist/` |
| `pnpm preview` | Preview production build |

## Publication architecture

- **Content:** `content/{cluster}/{id}.md`
- **Home:** `src/cosmic/CosmicHome.tsx` (see `docs/cosmic-home.md`)
- **Reader:** `src/essaySystem/`
- **Routes:** `/`, `/thesis`, `/encounters`, `/work`, `/essays`, `/play`, `/who`, `/now`, `/hi`, `/read/:id`, `/essay-system`
- **Design tokens:** `src/design/tokens.css`
- **Pool placement:** `src/pool/field.ts`

See [`AGENTS.md`](./AGENTS.md) for both research and publication rules.

## Deploy

```bash
pnpm build
pnpm deploy
```

Cloudflare Pages serves `dist/`.