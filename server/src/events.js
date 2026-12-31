const { createClient } = require('redis');
const CHANNEL = 'jobpilot:changed';

function connect() {
  const client = createClient({ url: process.env.REDIS_URL });
  client.on('error', (e) => console.error('Redis:', e.message));
  client.connect().catch(console.error);
  return client;
}

let publisher;
function notify() {
  if (!process.env.REDIS_URL || process.env.NODE_ENV === 'test') return;
  publisher ??= connect();
  publisher.publish(CHANNEL, '1').catch(console.error);
}

function onChange(fn) {
  if (!process.env.REDIS_URL || process.env.NODE_ENV === 'test') return;
  connect().subscribe(CHANNEL, fn).catch(console.error);
}

module.exports = { notify, onChange };
