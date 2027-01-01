require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { onChange } = require('./events');
const { startWorker } = require('./loop');

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL } });
onChange(() => io.emit('jobs:changed'));

const port = process.env.PORT || 4200;
server.listen(port, () => {
  console.log(`JobPilot API running on ${port}`);
  if (process.env.RUN_WORKER === 'true')
    for (let i = 1; i <= Number(process.env.WORKERS || 1); i++) startWorker(`worker-api-${i}`);
});
