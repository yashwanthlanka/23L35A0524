const fs = require('fs');
const path = require('path');

const logFile = path.join(__dirname, 'access.log');

function logger(req, res, next) {
  const { method, url } = req;
  const logEntry = `[${new Date().toISOString()}] ${method} ${url}\n`;
  fs.appendFile(logFile, logEntry, err => {
    // Silently ignore logging errors.
  });
  next();
}

module.exports = logger;