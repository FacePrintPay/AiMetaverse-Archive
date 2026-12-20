# Ai Metaverse / DeVa-DevOps — Context Doc

## Runtime & Workspace
- **App root:** `~/aimetaverse-vite` (React 19, Vite 6, Tailwind CSS v4, relative `base: "./"`, `dist/404.html` copy on build)
- **Archive / flat-file mirror:** `~/AiMetaverse-Archive` (`manifest.json`, `404.html`, 43 subpage `index.html` entrypoints)
- **Single-file hub:** `~/deployed_pages_hub.html`
- **URL inventory:** `~/all_deployed_urls.txt` (mirrored to `~/aimetaverse-vite/public/all_deployed_urls.txt`)
- **Verified Termux runtimes:** Node.js `v26.15.1`, Python `3.14.11`

## Design Tokens
- `--bg`: `#0d1117`
- `--panel`: `#161b22`
- `--border`: `#30363d`
- `--text`: `#e6edf3`
- `--muted`: `#8b949e`
- `--accent`: `#58a6ff`

## Verified GitHub Pages Inventory (442 URLs)
| Host | Count | Share |
|---|---:|---:|
| `faceprintpay.github.io` | 286 | 64.7% |
| `constellation25.github.io` | 140 | 31.7% |
| `kre8tive-space.github.io` | 8 | 1.8% |
| `thekre8tive.github.io` | 4 | 0.9% |
| `videocourts.github.io` | 2 | 0.5% |
| `kre8tive-konceptz.github.io` | 2 | 0.5% |

## Subpage Routes (44 including overview)
`overview`, `why-ai`, `enterprise`, `tools`, `ai-labs`, `education`, `aiedu`, `avatar-clone`, `twin-studio`, `voice-studio`, `my-avatar`, `agent-live`, `metabox`, `prompter`, `worlds`, `friends`, `shop`, `gadgets`, `records`, `mars`, `real-estate`, `bitbucks`, `learn-earn`, `crm`, `store-builder`, `commz`, `telemarketers`, `app-builder`, `web-studio`, `faceforge`, `ai4reelz`, `creator-toolkit`, `vr-hub`, `world-directory`, `dev-repo`, `apikonnect`, `devzone`, `news`, `contact`, `signup`, `signin`, `privacy`, `terms`, `deva-devops`

## Execution & Fallback Contract
1. **Routing:** Hash routes (`#/deva-devops`) in the SPA; flat `*/index.html` + `404.html` resolver in the static archive.
2. **Inference:** Attempt `POST http://127.0.0.1:11434/api/generate` (`qwen2.5-coder:3b`, `stream: false`).
3. **Persistence:** On error or offline state, queue locally and persist the last 20 entries per route in `localStorage` (`aimv:logs` in SPA, `aimv:<slug>:log` in static subpages).
