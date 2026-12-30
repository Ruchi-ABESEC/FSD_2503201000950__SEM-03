const EventEmitter = require('events');

// Simulate a DOM element
class DOMElement extends EventEmitter {
  constructor(tag, id) {
    super();
    this.tag = tag;
    this.id = id;
  }

  // DOM-like method alias
  addEventListener(eventName, callback) {
    this.on(eventName, callback);
  }

  // Simulate user dispatching an event
  dispatchEvent(eventName, data) {
    const event = {
      type: eventName,
      target: `<${this.tag} id="${this.id}">`,
      detail: data,
      timestamp: new Date().toLocaleTimeString()
    };
    this.emit(eventName, event);
  }
}

// Create simulated DOM elements
const submitBtn = new DOMElement('button', 'submit-btn');
const nameInput = new DOMElement('input', 'username');

// Attach DOM-like event listeners
nameInput.addEventListener('input', (e) => {
  console.log(`[${e.timestamp}] ${e.target} fired '${e.type}' -> Value: "${e.detail}"`);
});

submitBtn.addEventListener('click', (e) => {
  console.log(`[${e.timestamp}] ${e.target} fired '${e.type}' -> Message: "${e.detail}"`);
});

// Simulate user actions
nameInput.dispatchEvent('input', 'JohnDoe');
submitBtn.dispatchEvent('click', 'Form submitted!');
