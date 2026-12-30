console.log('1. [Sync] Start of script');

setTimeout(() => {
  console.log('4. [Timer] setTimeout callback (0ms delay)');
}, 0);

setImmediate(() => {
  console.log('5. [Check] setImmediate callback');
});

process.nextTick(() => {
  console.log('3. [Microtask] process.nextTick callback (highest priority)');
});

console.log('2. [Sync] End of script');
