const EventEmitter = require("events");

/**
 * Minimal DOM-like Element abstraction built on Node's EventEmitter.
 * Supports addEventListener, removeEventListener, dispatchEvent, and parent bubbling.
 */
class VirtualDOMElement {
  constructor(tagName, id = "") {
    this.tagName = tagName.toUpperCase();
    this.id = id;
    this.parent = null;
    this._emitter = new EventEmitter();
  }

  appendChild(child) {
    if (!(child instanceof VirtualDOMElement)) {
      throw new TypeError("Child must be a VirtualDOMElement instance");
    }
    if (child === this) {
      throw new Error("An element cannot be appended to itself");
    }
    let ancestor = this.parent;
    while (ancestor) {
      if (ancestor === child) {
        throw new Error("Circular DOM hierarchy is not allowed");
      }
      ancestor = ancestor.parent;
    }
    child.parent = this;
    return child;
  }

  addEventListener(eventType, handler, options = {}) {
    if (typeof handler !== "function") {
      throw new TypeError("Event handler must be a function");
    }
    if (options.once) {
      this._emitter.once(eventType, handler);
    } else {
      this._emitter.on(eventType, handler);
    }
  }

  removeEventListener(eventType, handler) {
    this._emitter.off(eventType, handler);
  }

  removeAllListeners(eventType) {
    if (eventType !== undefined) {
      this._emitter.removeAllListeners(eventType);
    } else {
      this._emitter.removeAllListeners();
    }
  }

  listenerCount(eventType) {
    return this._emitter.listenerCount(eventType);
  }

  dispatchEvent(eventType, detail = {}) {
    let propagationStopped = false;
    let defaultPrevented = false;

    const event = {
      type: eventType,
      target: this,
      currentTarget: this,
      detail,
      get defaultPrevented() {
        return defaultPrevented;
      },
      preventDefault() {
        defaultPrevented = true;
      },
      stopPropagation() {
        propagationStopped = true;
      }
    };

    const MAX_DEPTH = 100;
    let depth = 0;
    let current = this;
    while (current && !propagationStopped && depth < MAX_DEPTH) {
      event.currentTarget = current;
      current._emitter.emit(eventType, event);
      current = current.parent;
      depth += 1;
    }

    return event;
  }
}

function runDomLikeEventDemo() {
  console.log("=== Part 2: DOM-like Event Handling in Node.js ===");

  const form = new VirtualDOMElement("form", "studentForm");
  const submitButton = new VirtualDOMElement("button", "submitBtn");
  const nameInput = new VirtualDOMElement("input", "nameInput");

  form.appendChild(nameInput);
  form.appendChild(submitButton);

  form.addEventListener("click", (e) => {
    console.log(
      `[Bubbled to <${e.currentTarget.tagName}#${e.currentTarget.id}>] from <${e.target.tagName}#${e.target.id}>`
    );
  });

  const onInput = (e) => {
    console.log(
      `[<${e.target.tagName}#${e.target.id}> input] value = "${e.detail.value}"`
    );
  };
  nameInput.addEventListener("input", onInput);

  submitButton.addEventListener("click", (e) => {
    console.log(
      `[<${e.target.tagName}#${e.target.id}> click] Button clicked -> "${e.detail.label}"`
    );
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    console.log(
      `[<${e.target.tagName}#${e.target.id}> submit] Form submitted for student: ${e.detail.studentName} (defaultPrevented=${e.defaultPrevented})`
    );
  });

  submitButton.addEventListener(
    "focus",
    (e) => {
      console.log(`[<${e.target.tagName}#${e.target.id}> focus] Handled once`);
    },
    { once: true }
  );

  nameInput.dispatchEvent("input", { value: "Zaid Khan" });
  nameInput.removeEventListener("input", onInput);
  // Listener removed, so this produces no output
  nameInput.dispatchEvent("input", { value: "Ignored" });

  submitButton.dispatchEvent("focus");
  submitButton.dispatchEvent("focus"); // Ignored because { once: true }
  submitButton.dispatchEvent("click", { label: "Save Student" });
  form.dispatchEvent("submit", { studentName: "Zaid Khan" });
}

if (require.main === module) {
  runDomLikeEventDemo();
}

module.exports = { VirtualDOMElement, runDomLikeEventDemo };
