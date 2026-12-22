# Devotion Partner: Keep Me Faithful

A mobile app that helps Christians read the Bible and pray every day, kept faithful by accountability partners.

- **What we're building:** [docs/product/PRODUCT_SPEC.md](docs/product/PRODUCT_SPEC.md)
- **When:** [docs/product/ROADMAP.md](docs/product/ROADMAP.md)
- **How the AI agent team works:** [AGENTS.md](AGENTS.md)
- **What's happening now:** [work/BOARD.md](work/BOARD.md)
- **Code:** https://github.com/Evertte/Devotion-Partner-Keep-Me-Faithful
- **Decisions:** [docs/decisions/DECISIONS.md](docs/decisions/DECISIONS.md)

## Running a phase

1. Check [work/BOARD.md](work/BOARD.md) for the next `TODO` task and its role.
2. Open any AI tool and paste:
   ```
   You are the <ROLE> agent for Devotion Partner.
   Read AGENTS.md, then agents/<role>.md, then the skills it lists.
   Your task is <TASK-ID> on work/BOARD.md.
   Stop at the gate and wait for the Owner's approval.
   ```
3. When the agent stops, run the **Reporter** agent for a summary.
4. Reply `approve`, `change: …` or `reject`.
5. After `approve`, run the **Release** agent to commit and push the approved work to GitHub.

## Tech stack (approved)

React Native (Expo, development builds) · Supabase (auth, Postgres, realtime, storage) · Push notifications.
