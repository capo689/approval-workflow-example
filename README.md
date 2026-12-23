# Who approved the new start time?

**Independent TypeScript teaching example** · Simulated proposals · Node.js 24 · No dependencies, credentials or network calls

A community center coordinator wants to move pottery night from 6:00 to 6:30. A second coordinator publishes 6:15 while the first request is under review. Can the original approval still change the schedule?

## Run the example

From this directory, run the following commands with Node.js 24. Node runs the erasable TypeScript directly.

```sh
npm run demo
npm test
```

1. [Propose](src/proposal.ts) a single change from 18:00 to 18:30. The [reviewer](src/review.ts) approves that exact difference.
2. A separate approved change makes the current time 18:15. [Apply](src/apply.ts) stops the stale request.
3. Review the new difference, 18:15 to 18:30. Publish once. The retry returns the original receipt.
4. [Undo](src/history.ts) restores 18:15 and advances the revision. A later independent edit blocks an old undo.

[Read the demo](demo/run.ts) · [Inspect the tests](tests/workflow.test.ts) · [Design decision](docs/decision.md)

The [schedule](fixtures/events.json) and [requests](fixtures/requests.json) are invented. Restarting resets everything. The example uses a single process with simulated review choices and no external side effects. It contains no client code, model prompts or production account data.
