function info(message, meta = null) {
  console.log(`[INFO] ${message}`, meta || '');
}

function warn(message, meta = null) {
  console.warn(`[WARN] ${message}`, meta || '');
}

function error(message, err = null) {
  console.error(`[ERROR] ${message}`);
  if (err) console.error(err);
}

module.exports = { info, warn, error };
