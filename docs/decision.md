# Why the revision matters

A reviewer approves a particular difference. If another coordinator moves the start time before publication, the original review is stale. The current time could even return to its original value after two changes. The increasing version catches that case.

The schedule owns its copy of the events. Each immutable proposal has an identity known only to the in-memory schedule. A retry returns the original receipt, including after a reversal. Undo creates a new entry and advances the version so an old request cannot become valid again.

The reviewer and coordinator are simulated. A service with multiple writers would need authenticated roles, persistent idempotency keys, an atomic conditional update and a durable audit record written in the same transaction. Object identity only works inside this process.
