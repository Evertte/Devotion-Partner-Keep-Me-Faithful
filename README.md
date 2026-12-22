# Devotion Partner: Keep Me Faithful

A mobile app that helps Christians read the Bible and pray every day, kept faithful by accountability partners.

- **What we're building:** [docs/product/PRODUCT_SPEC.md](docs/product/PRODUCT_SPEC.md)
- **When:** [docs/product/ROADMAP.md](docs/product/ROADMAP.md)
- **How the AI agent team works:** [AGENTS.md](AGENTS.md)
- **What's happening now:** [work/BOARD.md](work/BOARD.md)
- **Code:** https://github.com/Evertte/Devotion-Partner-Keep-Me-Faithful
- **Decisions:** [docs/decisions/DECISIONS.md](docs/decisions/DECISIONS.md)

## Running the team

**Autonomous (default):** open any AI tool in this folder and say:
```
Run Devotion Partner in autonomous mode.
```
The agents work through the board. At each gate the **Authority** approves, requests changes or rejects, **Release** pushes approved work to GitHub, and the loop **stops only when something needs you**: scope or new decisions, money and accounts, privacy and security rules, or publishing.

**Your controls** ([work/CONTROL.md](work/CONTROL.md)):
- `MODE: autonomous` / `manual` (you approve every gate) / `paused`
- `override <TASK-ID>: <what>` beats any Authority verdict; pushed work is reverted with a new commit

**Where to look:** [work/PROGRESS.md](work/PROGRESS.md) (status) · [work/verdicts/](work/verdicts/) (every gate decision) · [work/reports/](work/reports/) (summaries)

## Tech stack (approved)

React Native (Expo, development builds) · Supabase (auth, Postgres, realtime, storage) · Push notifications.
