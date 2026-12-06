# Graysen Language Tool

An AI-assisted Spanish learning app. It uses progressive, encouraging training
methods: spaced-repetition vocabulary, grammar and conjugation drills,
conversation practice with an AI tutor, and pronunciation practice. It supports
learners from A1 through B2.

## Getting Started

Prerequisites:
- Node.js 22+ and pnpm 12.18 (`npm install -g pnpm@12.18`)
- A Foundry license

1. `pnpm install`
2. Copy [`example.env`](example.env) to `.env` at the repo root and fill in the values. `.env` is gitignored, so never commit it.

## Usage

- `pnpm dev` — starts the API (http://localhost:3001) and the web app (http://localhost:5173)
- `pnpm build` — type-checks and builds all workspaces
- `pnpm test` — runs all tests
- `pnpm lint` — lints the repo

## Development

This project uses the [HelpIRL Claude Template](https://github.com/HelpIRL/ClaudeTemplateV1)
for AI-assisted development. See `ClaudeTemplate.md` for details.

### Commands

- `/brain` — Scaffold a new feature with intent breakdown
- `/commit` — Smart commit with conventional format
- `/review` — Code review
- `/status` — Project status overview

## License

MIT — see [LICENSE](LICENSE).
