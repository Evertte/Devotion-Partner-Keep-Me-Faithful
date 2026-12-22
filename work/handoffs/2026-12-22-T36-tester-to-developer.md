# T36 · Tester → Developer · M1 and M2 regression maintenance

- **Date** 2026-12-22
- **Task** [T36 request](2026-12-22-T36-developer-to-tester.md) during T36–T39 integration
- **Status** AWAITING_APPROVAL with the joint Developer handoff

## Summary

All 32 simulated checks passed, 17 for M1 and 15 for M2. The suite follows both invitation choices through daily setup without sending an invitation, creating a group or accepting a code. A failed chat lookup preserves completion and Skip, and a recovered private reflection stays in the journal.

## What was produced

- [M1 host fixtures](../../tests/m1/render.cjs) record invitation commands, simulate a new solo account and dispatch taps on a scheduled reminder.
- [M1 screens](../../tests/m1/screens.test.cjs) cover verification, retries, optional invitation routes, solo setup, local reminder navigation and the reader’s full scroll event.
- [M2 screens](../../tests/m2/screens.test.cjs) model empty rooms and reflection status. Mixed rows exercise both journal filters. Two added cases cover lookup failure and recovering an existing private entry after a lost finish reply.

Run the [M2 reproduction steps](../../docs/testing/TEST_PLAN-M2.md#reproduction) for the screen suite in the app directory with the temporary testing tools on `NODE_PATH`.

```sh
TZ=Asia/Tokyo node --import tsx --test ../tests/m1/screens.test.cjs ../tests/m1/unconfigured.test.cjs ../tests/m2/screens.test.cjs
```

## Decisions

None.

## Open questions for the Owner

None.

## Known gaps / risks

The renderer reports a deprecation warning. Native rendering, actual notification delivery, backend authorization and live Supabase remain outside these simulations. The independent T42–T43 gate has not started.

## Rework loop

The initial run passed 27 of 30. Two assertions expected the old invitation behavior and the scroll fixture lacked the dimensions now consumed by Page. Following the fixture update, three checks exposed the expected gaps in the pre-integration journal around lookup failure, status reads and posted rows. All passed after the Developer integrated T39. No unresolved app defect surfaced in this run.

## What the next role should do first

Rerun the screen suite after integrating T41, including the local reminder tap. Include the result in the joint Developer handoff.
