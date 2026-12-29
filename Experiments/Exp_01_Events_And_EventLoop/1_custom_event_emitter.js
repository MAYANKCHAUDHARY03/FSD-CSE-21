const EventEmitter = require("events");

/**
 * Custom EventEmitter supporting "greet" and "exit" events.
 */
class GreeterEmitter extends EventEmitter {
  constructor() {
    super();
    this._stats = { greet: 0, exit: 0, error: 0 };
  }

  greet(name = "Student") {
    if (typeof name !== "string" || !name.trim()) {
      const err = new TypeError("Name must be a non-empty string");
      this._stats.error += 1;
      if (this.listenerCount("error") > 0) {
        this.emit("error", err);
      } else {
        throw err;
      }
      return false;
    }

    this._stats.greet += 1;
    this.emit("greet", {
      name: name.trim(),
      count: this._stats.greet,
      timestamp: new Date().toISOString()
    });
    return true;
  }

  exit(reason = "Session completed", code = 0) {
    if (typeof code !== "number" || !Number.isInteger(code)) {
      throw new TypeError("Exit code must be an integer");
    }

    this._stats.exit += 1;
    const payload = {
      reason: String(reason).trim() || "Session completed",
      code,
      totalGreetings: this._stats.greet,
      timestamp: new Date().toISOString()
    };
    this.emit("exit", payload);
    return payload;
  }

  getStats() {
    return { ...this._stats };
  }

  resetStats() {
    this._stats = { greet: 0, exit: 0, error: 0 };
    return this.getStats();
  }
}

function runCustomEventEmitterDemo() {
  console.log("=== Part 1: Custom EventEmitter (greet & exit) ===");
  const emitter = new GreeterEmitter();

  emitter.on("greet", ({ name, count, timestamp }) => {
    console.log(`[greet #${count}] Hello, ${name}! Welcome to Node.js Events (${timestamp})`);
  });

  emitter.on("error", (err) => {
    console.error(`[error] Handled emitter error: ${err.message}`);
  });

  emitter.once("exit", ({ reason, code, timestamp }) => {
    console.log(`[exit] Goodbye! Reason: "${reason}" | Exit code: ${code} (${timestamp})`);
  });

  emitter.greet("Zaid");
  emitter.greet("Developer");
  emitter.greet("   "); // Demonstrates handled error event
  emitter.exit("All greetings delivered");
  // Second exit will not trigger because .once() was used
  emitter.exit("Duplicate exit ignored");
  console.log("[stats]", emitter.getStats());
}

if (require.main === module) {
  runCustomEventEmitterDemo();
}

module.exports = { GreeterEmitter, runCustomEventEmitterDemo };
