const EventEmitter = require('events');

// Create a custom EventEmitter class
class CustomEmitter extends EventEmitter {
  greet(name) {
    this.emit('greet', name);
  }

  exitApp(reason) {
    this.emit('exit', reason);
  }
}

const myEmitter = new CustomEmitter();

// Register event listeners
myEmitter.on('greet', (name) => {
  console.log(`Hello, ${name}! Welcome to Node.js EventEmitter.`);
});

myEmitter.on('exit', (reason) => {
  console.log(`Exiting application. Reason: ${reason}`);
});

// Trigger the events
myEmitter.greet('Student');
myEmitter.exitApp('Experiment completed successfully');
