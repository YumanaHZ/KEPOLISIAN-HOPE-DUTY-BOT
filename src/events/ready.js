const logger = require('../utils/logger');
const { initDatabase } = require('../database/db');
const { isSheetsEnabled } = require('../services/googleSheets');

module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    initDatabase();
    logger.info(`Bot online sebagai ${client.user.tag}`);
    logger.info(`Google Sheets: ${isSheetsEnabled() ? 'aktif' : 'belum aktif / mode SQLite saja'}`);
  },
};
