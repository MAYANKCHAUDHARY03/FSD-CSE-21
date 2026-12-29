# Experiment 01: Events and Event Loop

Demonstrates Node.js event-driven programming across three focused modules:

1. **`1_custom_event_emitter.js`** — Custom `GreeterEmitter` extending `EventEmitter` with input validation, handled `"error"` event emission, `.once("exit")` semantics, and event count tracking (`getStats()`).
2. **`2_dom_like_events.js`** — Minimal `VirtualDOMElement` abstraction supporting `addEventListener` (including `{ once: true }`), `removeEventListener`, event bubbling, `stopPropagation()`, `preventDefault()`, and circular-hierarchy guards.
3. **`3_event_loop_visualization.js`** — Structured event-loop phase tracer capturing elapsed time (`perf_hooks.performance.now()`) and verifying phase ordering guarantees.

## Run & Test

```bash
npm start
npm run part1
npm run part2
npm run part3
npm test
```

## Verified Observations (Node.js v24.14.1)

- Synchronous logs execute before `process.nextTick`, which executes before `Promise.then` when started from a fresh turn (CLI or macrotask).
- Subtlety observed under `node --test`: when an `async` test handler is already executing inside the Promise microtask queue, chained `Promise.then` callbacks can flush before `process.nextTick`; scheduling the check via `setImmediate` starts a fresh macrotask and restores `nextTick` → `Promise` ordering.
- Inside an `fs.readFile` I/O callback, `process.nextTick` runs first, then `setImmediate` (Check phase), then `setTimeout(..., 0)` (Timers phase).
- `GreeterEmitter` emits `"error"` when an error listener is registered and throws `TypeError` otherwise; invalid integer exit codes are rejected.
- `VirtualDOMElement` blocks self-parenting and circular DOM chains while respecting `stopPropagation()`, `preventDefault()`, and `{ once: true }`.
