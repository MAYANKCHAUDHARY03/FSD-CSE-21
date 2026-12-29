const fs = require("fs");
const { performance } = require("perf_hooks");

/**
 * Demonstrates Node.js Event Loop phase ordering:
 * 1. Synchronous call stack
 * 2. process.nextTick queue (highest priority microtask)
 * 3. Promise microtask queue
 * 4. Timers phase (setTimeout) vs Check phase (setImmediate)
 */
function runEventLoopVisualization({ silent = false } = {}) {
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const trace = [];
    let mainTimersDone = false;
    let mainImmediateDone = false;
    let ioTimerDone = false;

    const record = (phase, label) => {
      const entry = {
        step: trace.length + 1,
        phase,
        label,
        elapsedMs: Number((performance.now() - start).toFixed(3))
      };
      trace.push(entry);
      if (!silent) {
        console.log(`${entry.step}. [${phase}] ${label} (+${entry.elapsedMs}ms)`);
      }
    };

    const finishIfReady = () => {
      if (mainTimersDone && mainImmediateDone && ioTimerDone) {
        const indexOf = (label) => trace.findIndex((e) => e.label === label);
        const checks = {
          syncBeforeNextTick:
            indexOf("Script end (call stack cleared)") <
            indexOf("process.nextTick() executed before Promises and I/O"),
          nextTickBeforePromise:
            indexOf("process.nextTick() executed before Promises and I/O") <
            indexOf("Promise.then() resolved"),
          ioNextTickBeforeCheck:
            indexOf("process.nextTick() runs immediately after I/O callback") <
            indexOf("setImmediate() runs before setTimeout inside I/O"),
          ioCheckBeforeTimer:
            indexOf("setImmediate() runs before setTimeout inside I/O") <
            indexOf("setTimeout(..., 0) runs after setImmediate")
        };
        const phaseCounts = {};
        for (const entry of trace) {
          phaseCounts[entry.phase] = (phaseCounts[entry.phase] || 0) + 1;
        }
        const totalDurationMs = Number((performance.now() - start).toFixed(3));
        resolve({ trace, checks, summary: { totalSteps: trace.length, totalDurationMs, phaseCounts } });
      }
    };

    if (!silent) {
      console.log("=== Part 3: Event Loop Visualization ===");
    }
    record("Sync", "Script start");

    setTimeout(() => {
      record("Timers", "setTimeout(..., 0) in main module");
      mainTimersDone = true;
      finishIfReady();
    }, 0);

    setImmediate(() => {
      record("Check", "setImmediate() in main module");
      mainImmediateDone = true;
      finishIfReady();
    });

    Promise.resolve().then(() => {
      record("Microtask", "Promise.then() resolved");
    });

    process.nextTick(() => {
      record("nextTick", "process.nextTick() executed before Promises and I/O");
    });

    // Inside an I/O callback, Check phase (setImmediate) always runs before Timers (setTimeout 0)
    fs.readFile(__filename, (err) => {
      if (err) {
        reject(err);
        return;
      }
      record("Poll / I/O", "fs.readFile callback entered");

      setTimeout(() => {
        record("Timers inside I/O", "setTimeout(..., 0) runs after setImmediate");
        ioTimerDone = true;
        finishIfReady();
      }, 0);

      setImmediate(() => {
        record("Check inside I/O", "setImmediate() runs before setTimeout inside I/O");
      });

      process.nextTick(() => {
        record("nextTick inside I/O", "process.nextTick() runs immediately after I/O callback");
      });
    });

    record("Sync", "Script end (call stack cleared)");
  });
}

if (require.main === module) {
  runEventLoopVisualization().then(({ checks }) => {
    console.log("[checks]", checks);
  });
}

module.exports = { runEventLoopVisualization };
