function log({ level = 'INFO', action = 'app', errorCode = null, message = '' }) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    action,
    'error code': errorCode,
    message,
  };

  const output = JSON.stringify(entry);

  if (level === 'ERROR') {
    console.error(output);
  } else {
    console.log(output);
  }
}

module.exports = {
  info: (action, message) => log({ level: 'INFO', action, message }),
  error: (action, errorCode, message) => log({ level: 'ERROR', action, errorCode, message }),
};