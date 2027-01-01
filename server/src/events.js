const { EventEmitter } = require('events');
const { createClient } = require('redis');
const CHANNEL = 'jobpilot:changed';
const local = new EventEmitter();
const useRedis = () => process.env.REDIS_URL && process.env.NODE_ENV !== 'test';

function connect() {
  const client = createClient({ url: process.env.REDIS_URL });
  client.on('error', (e) => console.error('Redis:', e.message));
  client.connect().catch(console.error);
  return client;
}

let publisher;
function notify() {
  if (!useRedis()) return local.emit(CHANNEL);
  publisher ??= connect();
  publisher.publish(CHANNEL, '1').catch(console.error);
}

function onChange(fn) {
  if (!useRedis()) return local.on(CHANNEL, fn);
  connect().subscribe(CHANNEL, fn).catch(console.error);
}

module.exports = { notify, onChange };
