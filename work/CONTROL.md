# Control: the Owner's switch

Every agent reads this file **before each step**. Only the **Owner** changes it.

```
MODE: autonomous
```

| Mode | What happens |
|---|---|
| `autonomous` | The **Authority** decides each gate ([agents/authority.md](../agents/authority.md)). The loop keeps going until something must be ESCALATED to the Owner, or a task is BLOCKED. |
| `manual` | The Owner decides every gate (`approve` / `change: …` / `reject`). The Authority doesn't run. |
| `paused` | Agents finish the step they're on, log it, and stop. Nothing new starts. |

## Owner overrides
At any time the Owner can say **`override <TASK-ID>: <what>`**. That beats any Authority verdict:
- To undo pushed work, the **Release** agent reverts it with a new commit (`git revert`), never a force-push.
- The override is logged in [PROGRESS.md](PROGRESS.md) and, if it changes a rule, in [DECISIONS.md](../docs/decisions/DECISIONS.md).
