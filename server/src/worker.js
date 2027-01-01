require('dotenv').config();
const { startWorker } = require('./loop');

startWorker(`worker-${require('os').hostname()}-${process.pid}`);
