const test = require("node:test");
const assert = require("node:assert/strict");

const { GreeterEmitter } = require("../1_custom_event_emitter");
const { VirtualDOMElement } = require("../2_dom_like_events");
const { runEventLoopVisualization } = require("../3_event_loop_visualization");

test("GreeterEmitter emits greet, tracks stats, and handles invalid input", () => {
  const emitter = new GreeterEmitter();
  const greetings = [];
  const errors = [];

  emitter.on("greet", (payload) => greetings.push(payload));
  emitter.on("error", (err) => errors.push(err));

  assert.equal(emitter.greet("  Alice  "), true);
  assert.equal(greetings.length, 1);
  assert.equal(greetings[0].name, "Alice");
  assert.equal(greetings[0].count, 1);

  assert.equal(emitter.greet("   "), false);
  assert.equal(errors.length, 1);
  assert.equal(errors[0] instanceof TypeError, true);

  assert.throws(() => emitter.exit("bad code", 1.5), TypeError);
  assert.deepEqual(emitter.getStats(), { greet: 1, exit: 0, error: 1 });
  const exitPayload = emitter.exit("done");
  assert.equal(exitPayload.totalGreetings, 1);
  assert.deepEqual(emitter.resetStats(), { greet: 0, exit: 0, error: 0 });
});

test("GreeterEmitter throws on invalid name when no error listener is attached", () => {
  const emitter = new GreeterEmitter();
  assert.throws(() => emitter.greet(""), TypeError);
});

test("VirtualDOMElement supports bubbling, stopPropagation, preventDefault, once, and cycle guard", () => {
  const form = new VirtualDOMElement("form", "f1");
  const button = new VirtualDOMElement("button", "b1");
  form.appendChild(button);

  assert.throws(() => form.appendChild(form), /itself/);
  assert.throws(() => button.appendChild(form), /Circular/);

  let formClicks = 0;
  form.addEventListener("click", () => {
    formClicks += 1;
  });

  let onceCalls = 0;
  button.addEventListener("focus", () => {
    onceCalls += 1;
  }, { once: true });

  button.dispatchEvent("focus");
  button.dispatchEvent("focus");
  assert.equal(onceCalls, 1);

  const evt = button.dispatchEvent("click");
  assert.equal(formClicks, 1);
  assert.equal(evt.defaultPrevented, false);

  button.addEventListener("submit", (e) => {
    e.preventDefault();
    e.stopPropagation();
  });

  let formSubmitted = false;
  form.addEventListener("submit", () => {
    formSubmitted = true;
  });

  const submitEvt = button.dispatchEvent("submit");
  assert.equal(submitEvt.defaultPrevented, true);
  assert.equal(formSubmitted, false);

  assert.equal(button.listenerCount("submit"), 1);
  button.removeAllListeners("submit");
  assert.equal(button.listenerCount("submit"), 0);
});

test("Event loop visualization satisfies phase ordering invariants", async () => {
  // Run from a fresh Check-phase macrotask so Node drains nextTick before Promises
  // (inside an active Promise microtask queue, chained Promise.then callbacks flush first)
  const { trace, checks, summary } = await new Promise((resolve, reject) => {
    setImmediate(() => {
      runEventLoopVisualization({ silent: true }).then(resolve, reject);
    });
  });
  assert.equal(trace.length, 10);
  assert.equal(summary.totalSteps, 10);
  assert.equal(typeof summary.totalDurationMs, "number");
  assert.equal(summary.phaseCounts.Sync, 2);
  assert.equal(checks.syncBeforeNextTick, true);
  assert.equal(checks.nextTickBeforePromise, true);
  assert.equal(checks.ioNextTickBeforeCheck, true);
  assert.equal(checks.ioCheckBeforeTimer, true);
});
