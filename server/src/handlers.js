const wait = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = {
  log: async (payload) => console.log('  message:', payload.msg),
  sleep: async () => wait(2000),
  slow: async () => wait(20000),
  fail: async () => { throw new Error('This job always fails'); },
};
