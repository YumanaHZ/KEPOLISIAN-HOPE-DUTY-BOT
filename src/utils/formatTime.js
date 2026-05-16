const { DateTime } = require('luxon');
const { config } = require('../config');

function now() {
  return DateTime.now().setZone(config.system.timezone);
}

function parseISO(iso) {
  return DateTime.fromISO(iso, { zone: config.system.timezone });
}

function formatDate(dt) {
  return dt.setZone(config.system.timezone).toFormat('dd/MM/yyyy');
}

function formatDateDash(dt) {
  return dt.setZone(config.system.timezone).toFormat('dd-MM-yyyy');
}

function formatTime(dt) {
  return dt.setZone(config.system.timezone).toFormat('HH:mm');
}

function formatDateTime(dt) {
  return dt.setZone(config.system.timezone).toFormat('dd/MM/yyyy HH:mm');
}

function minutesBetween(startISO, endISO) {
  const start = parseISO(startISO);
  const end = parseISO(endISO);
  return Math.max(0, Math.floor(end.diff(start, 'minutes').minutes));
}

module.exports = {
  now,
  parseISO,
  formatDate,
  formatDateDash,
  formatTime,
  formatDateTime,
  minutesBetween,
};
